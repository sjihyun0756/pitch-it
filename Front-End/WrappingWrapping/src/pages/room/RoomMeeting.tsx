import { useEffect, useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useMediaStore } from '../../stores/useMediaStore';
import { getToken } from '../../utils/roomUtils';
import VideoBig from '../../components/layout/videos/VideoBig';
import VideoSmallLists from '../../components/layout/videos/VideoSmallLists';

import type { TrackInfo } from '../../types/interfaces/rooms';

import {
  LocalVideoTrack,
  Room,
  RoomEvent,
  RemoteTrack,
  RemoteParticipant,
  RemoteTrackPublication,
} from 'livekit-client';

const LIVEKIT_URL = 'wss://pitch-it.co.kr/livekit/';

export default function RoomMeeting() {
  const { roomId } = useParams<{ roomId: string }>();
  const { isCameraOn, isMicOn, videoDeviceId, audioDeviceId } = useMediaStore();

  if (!roomId) {
    return;
  }

  // 방 상태 관리
  const [liveKitRoom, setLiveKitRoom] = useState<Room | null>(null);
  const [localTrack, setLocalTrack] = useState<LocalVideoTrack | null>(null);
  const [remoteTracks, setRemoteTracks] = useState<TrackInfo[]>([]);
  const [myKey, setMyKey] = useState<string>('');
  const [isConnected, setIsConnected] = useState(false);

  const isConnecting = useRef(false);
  const cleanupRef = useRef<(() => void) | null>(null);

  // Room 초기 연결
  useEffect(() => {
    if (isConnecting.current || !roomId) return;

    isConnecting.current = true;
    let r: Room | null = null;

    const initializeRoom = async () => {
      try {
        r = new Room({
          videoCaptureDefaults: videoDeviceId
            ? { deviceId: videoDeviceId }
            : undefined,
          audioCaptureDefaults: audioDeviceId
            ? { deviceId: audioDeviceId }
            : undefined,
          // 오디오 자동 재생 설정 추가
          // autoPlayAudio: true,
        });

        // 연결 이벤트
        r.on(RoomEvent.Connected, () => {
          console.log('✅ LiveKit 서버 연결 성공');
          setIsConnected(true);

          const identity = r!.localParticipant.identity;
          setMyKey(identity);
          console.log('내 참가자 ID:', identity);

          // 연결 후 기존 참가자들의 트랙 상태 확인
          console.log('=== 기존 참가자 트랙 상태 ===');
          r!.remoteParticipants.forEach((participant) => {
            console.log(`참가자 ${participant.identity}`);
          });
        });

        r.on(RoomEvent.Disconnected, (reason) => {
          console.log('❌ 연결 해제:', reason);
          setIsConnected(false);
        });

        // 참가자 이벤트
        r.on(RoomEvent.ParticipantConnected, (participant) => {
          console.log('👤 참가자 입장:', participant.identity);
        });

        r.on(RoomEvent.ParticipantDisconnected, (participant) => {
          console.log('👤 참가자 퇴장:', participant.identity);
        });

        // 트랙 구독 이벤트
        r.on(
          RoomEvent.TrackSubscribed,
          (
            track: RemoteTrack,
            publication: RemoteTrackPublication,
            participant: RemoteParticipant,
          ) => {
            if (publication.kind === 'audio') {
              // 오디오 엘리먼트에 연결 시도
              try {
                const audioElement = document.createElement('audio');
                audioElement.autoplay = true;
                audioElement.controls = true;
                audioElement.style.display = 'block';
                audioElement.style.margin = '10px';

                track.attach(audioElement);
                document.body.appendChild(audioElement); // 임시로 body에 추가

                console.log('🔊 오디오 엘리먼트에 연결됨');
              } catch (error) {
                console.error('오디오 연결 실패:', error);
              }
            }

            setRemoteTracks((prev) => [
              ...prev,
              {
                trackPublication: publication,
                participantIdentity: participant.identity,
              },
            ]);
          },
        );

        // 트랙 구독 해제 이벤트
        r.on(
          RoomEvent.TrackUnsubscribed,
          (
            _track: RemoteTrack,
            publication: RemoteTrackPublication,
            _participant: RemoteParticipant,
          ) => {
            console.log('📹 원격 트랙 구독 해제됨:');

            setRemoteTracks((prev) =>
              prev.filter(
                (track) =>
                  track.trackPublication.trackSid !== publication.trackSid,
              ),
            );
          },
        );

        // 로컬 트랙 발행 이벤트
        r.on(RoomEvent.LocalTrackPublished, (publication) => {
          console.log('📹 로컬 트랙 발행됨:', publication.kind);

          if (publication.kind === 'video' && publication.videoTrack) {
            setLocalTrack(publication.videoTrack);
          }
        });

        r.on(RoomEvent.LocalTrackUnpublished, (publication) => {
          console.log('📹 로컬 트랙 발행 해제됨:', publication.kind);

          if (publication.kind === 'video') {
            setLocalTrack(null);
          }
        });

        // 토큰 획득 및 연결
        const token = await getToken(roomId);
        console.log('🗝️ 토큰 획득:', token);

        await r.connect(LIVEKIT_URL, token, {
          autoSubscribe: true,
          maxRetries: 5,
        });

        // 카메라와 마이크 활성화
        await r.localParticipant.enableCameraAndMicrophone();

        // 초기 설정 적용
        await r.localParticipant.setCameraEnabled(isCameraOn);
        await r.localParticipant.setMicrophoneEnabled(isMicOn);

        setLiveKitRoom(r);
        console.log('✅ Room 초기화 완료');
      } catch (error) {
        console.error('Room 초기화 실패:', error);
        if (r) {
          await r.disconnect();
        }
      } finally {
        isConnecting.current = false;
      }
    };

    initializeRoom();

    // cleanup 함수
    cleanupRef.current = async () => {
      if (r) {
        r.removeAllListeners();
        await r.disconnect();

        setLiveKitRoom(null);
        setLocalTrack(null);
        setRemoteTracks([]);
        setIsConnected(false);
        setMyKey('');

        console.log('✅ Room 정리 완료');
      }
    };

    return () => {
      cleanupRef.current?.();
    };
  }, [roomId, isCameraOn, isMicOn, videoDeviceId, audioDeviceId]);

  // 미디어 설정 변경 처리
  useEffect(() => {
    if (!liveKitRoom || !isConnected) return;

    const updateMediaSettings = async () => {
      try {
        await liveKitRoom.localParticipant.setCameraEnabled(isCameraOn);
        await liveKitRoom.localParticipant.setMicrophoneEnabled(isMicOn);
        console.log('⚙️ 미디어 설정 업데이트:', { isCameraOn, isMicOn });
      } catch (error) {
        console.error('❌ 미디어 설정 업데이트 실패:', error);
      }
    };

    updateMediaSettings();
  }, [liveKitRoom, isConnected, isCameraOn, isMicOn]);

  return (
    <div style={{ padding: 24 }}>
      <h2>회의실 {roomId}</h2>

      <div style={{ marginBottom: 16 }}>
        연결 상태: {isConnected ? '연결됨' : '연결 안됨'}
        {myKey && ` | 내 ID: ${myKey}`}
      </div>

      {liveKitRoom && (
        <div style={{ marginBottom: 16 }}>
          참가자 수: {liveKitRoom.remoteParticipants.size + 1}
        </div>
      )}

      {/* 내 비디오 */}
      <VideoBig localTrack={localTrack} />

      {/* 다른 참가자들의 비디오 */}
      <VideoSmallLists remoteTracks={remoteTracks} />
    </div>
  );
}
