import { useEffect, useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useMediaStore } from '../../stores/useMediaStore';
import { getToken } from '../../utils/roomUtils';
<<<<<<< Updated upstream
=======
import VideoSmall from '../../components/layout/videos/VideoSmall';
// import { useRooms } from '../../hooks/useRooms';
// import { useRoomStore } from '../../stores/useRoomStore';

import type { TrackInfo } from '../../types/interfaces/rooms';
// import type { RoomInfo } from '../../types/interfaces/rooms';
>>>>>>> Stashed changes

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
<<<<<<< Updated upstream
=======
  // const navigate = useNavigate();
>>>>>>> Stashed changes
  const { isCameraOn, isMicOn, videoDeviceId, audioDeviceId } = useMediaStore();

  if (!roomId) {
    return;
  }

  // 방 상태 관리
  const [liveKitRoom, setLiveKitRoom] = useState<Room | null>(null);
  // 로컬 비디오 트랙
  const [localTrack, setLocalTrack] = useState<LocalVideoTrack | null>(null);
  // 발표자 비디오 상태
  // const [presenter, setPresenter] = useState<string | null>(null);
  // 다른 참여자들의 트랙 정보
  const [remoteTracks, setRemoteTracks] = useState<TrackInfo[]>([]);

  // 참여자 key
  const [myKey, setMyKey] = useState<string>('');

  // const [connectionError, setConnectionError] = useState<string | null>(null);

  // 중복 연결 방지
  const [isConnected, setIsConnected] = useState(false);
  const isConnecting = useRef(false);
  const cleanupRef = useRef<(() => void) | null>(null);

  // const { room, order } = useRooms(roomId);

  // console.log('방 정보:', room);
  // console.log('발표 순서:', order);

  // 1. Room 초기 연결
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
        });

        // 이벤트 리스너 등록
        r.on(RoomEvent.Connected, () => {
          console.log('✅ LiveKit 서버 연결 성공');
          // setConnectionError(null);
          setIsConnected(true);
        });

        r.on(RoomEvent.Disconnected, (reason) => {
          console.log('❌ 연결 해제:', reason);
          setIsConnected(false);
        });

        r.on(RoomEvent.Reconnecting, () => {
          console.log('🔄 재연결 중...');
        });

        r.on(RoomEvent.Reconnected, () => {
          console.log('✅ 재연결 성공');
          setIsConnected(true);
        });

        // 참가자 연결/해제 이벤트
        r.on(RoomEvent.ParticipantConnected, (participant) => {
          console.log('👤 참가자 입장:', participant.identity);
        });

        r.on(RoomEvent.ParticipantDisconnected, (participant) => {
          console.log('👤 참가자 퇴장:', participant.identity);
        });

        // 2. 원격 트랙 구독 이벤트 (다른 참가자의 비디오/오디오)
        r.on(
          RoomEvent.TrackSubscribed,
          (
            _track: RemoteTrack,
            publication: RemoteTrackPublication,
            participant: RemoteParticipant,
          ) => {
            console.log(
              '📹 원격 트랙 구독됨:',
              publication.kind,
              participant.identity,
            );

            setRemoteTracks((prev) => [
              ...prev,
              {
                trackPublication: publication,
                participantIdentity: participant.identity,
              },
            ]);
          },
        );

        // 3. 원격 트랙 구독 해제 이벤트
        r.on(
          RoomEvent.TrackUnsubscribed,
          (_track: RemoteTrack, publication: RemoteTrackPublication) => {
            console.log('📹 원격 트랙 구독 해제됨:', publication.trackSid);

            setRemoteTracks((prev) =>
              prev.filter(
                (track) =>
                  track.trackPublication.trackSid !== publication.trackSid,
              ),
            );
          },
        );

        // 4. 로컬 트랙 발행 이벤트 (내 비디오/오디오)
        r.on(RoomEvent.LocalTrackPublished, (publication) => {
          console.log('📹 로컬 트랙 발행됨:', publication.kind);

          // 비디오 트랙인 경우 localTrack 상태에 저장
          if (publication.kind === 'video' && publication.videoTrack) {
            setLocalTrack(publication.videoTrack);
          }
        });

        // 5. 로컬 트랙 발행 해제 이벤트
        r.on(RoomEvent.LocalTrackUnpublished, (publication) => {
          console.log('📹 로컬 트랙 발행 해제됨:', publication.kind);

          if (publication.kind === 'video') {
            setLocalTrack(null);
          }
        });

        // =====================================

        // 토큰 획득
        const token = await getToken(roomId);
        console.log('🗝️ 토큰 획득: ', token);

        // LiveKit 서버에 연결
        await r.connect(LIVEKIT_URL, token, {
          autoSubscribe: true,
          maxRetries: 5,
        });

        // 카메라, 마이크 활성화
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
        console.log('🧹 Room 정리 중...');

        // 이벤트 리스너 제거
        r.removeAllListeners();

        // 연결 해제
        await r.disconnect();

        // 상태 초기화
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

  // 미디어 설정 변경 처리 (연결된 후에만 실행)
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

<<<<<<< Updated upstream
      {/* 내 비디오 */}
      <div className="mb-4">
        <h3>내 비디오</h3>
        {localTrack ? (
          <video
            ref={(videoElement) => {
              if (videoElement && localTrack) {
                localTrack.attach(videoElement);
              }
            }}
            className="w-[300px] h-[200px] scale-x-[-1]"
            autoPlay
            muted
          />
        ) : (
          <div
            style={{
              width: 300,
              height: 200,
              border: '2px dashed gray',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            카메라 꺼짐
          </div>
        )}
      </div>
=======
      {/* 발표자 비디오 */}
      <VideoBig localTrack={localTrack} />
>>>>>>> Stashed changes

      {/* 다른 참가자들의 비디오 */}
      <div>
        <h3>다른 참가자들 ({remoteTracks.length / 2})</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          {remoteTracks.map((remoteTrack) => (
            <div key={remoteTrack.trackPublication.trackSid} className="mb-4">
              {remoteTrack.trackPublication.kind === 'video' ? (
                <video
                  ref={(videoElement) => {
                    if (
                      videoElement &&
                      remoteTrack.trackPublication.videoTrack
                    ) {
                      remoteTrack.trackPublication.videoTrack.attach(
                        videoElement,
                      );
                    }
                  }}
                  className="w-[100px] scale-x-[-1]"
                  autoPlay
                />
              ) : (
                ''
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
