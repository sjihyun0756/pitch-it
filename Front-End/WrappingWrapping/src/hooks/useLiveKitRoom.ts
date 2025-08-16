// src/hooks/useLiveKitRoom.ts

import { useState, useRef, useCallback, useEffect } from 'react';
import {
  Room,
  RoomEvent,
  LocalVideoTrack,
  RemoteTrack,
  RemoteParticipant,
  RemoteTrackPublication,
} from 'livekit-client';
import { getToken } from '../utils/roomUtils';
import { useRoomStore } from '../stores/useRoomStore';
import { useNavigate } from 'react-router-dom';
import type { TrackInfo } from '../types/interfaces/rooms';

const LIVEKIT_URL = 'wss://pitch-it.co.kr/livekit/';

interface RoomState {
  liveKitRoom: Room | null;
  localTrack: LocalVideoTrack | null;
  remoteTracks: TrackInfo[];
  myKey: string;
  isConnected: boolean;
}

interface UseLiveKitRoomProps {
  roomId: string;
  videoDeviceId?: string;
  audioDeviceId?: string;
  isCameraOn: boolean;
  isMicOn: boolean;
}

export const useLiveKitRoom = ({
  roomId,
  videoDeviceId,
  audioDeviceId,
  isCameraOn,
  isMicOn,
}: UseLiveKitRoomProps) => {
  const [roomState, setRoomState] = useState<RoomState>({
    liveKitRoom: null,
    localTrack: null,
    remoteTracks: [],
    myKey: '',
    isConnected: false,
  });

  const isConnecting = useRef(false);
  const isDisconnecting = useRef(false);
  const cleanupRef = useRef<(() => void) | null>(null);
  const audioSinkRef = useRef<HTMLDivElement>(null);
  const mountedRef = useRef(true); // 컴포넌트 마운트 상태 추적
  const roomInstanceRef = useRef<Room | null>(null); // Room 인스턴스 직접 참조

  const navigate = useNavigate();

  // store에서 참가자 관리 함수들 가져오기
  const { addParticipant, removeParticipant, setMyParticipantId } =
    useRoomStore();

  const handleConnected = useCallback(
    (room: Room) => {
      if (!mountedRef.current) {
        console.log('⏸️ 컴포넌트 언마운트됨, 연결 핸들러 스킵');
        return;
      }

      console.log('✅ LiveKit 서버 연결 성공');
      const identity = room.localParticipant.identity;

      setRoomState((prev) => ({
        ...prev,
        isConnected: true,
        myKey: identity,
      }));

      setMyParticipantId(identity);
      addParticipant({
        id: identity,
        joinedAt: new Date(),
        role: 'presenter',
      });

      console.log('내 참가자 ID:', identity);

      room.remoteParticipants.forEach((p) => {
        console.log(`참가자 ${p.identity}`);
        addParticipant({
          id: p.identity,
          joinedAt: new Date(),
          role: 'presenter',
        });

        const videoPublication = Array.from(p.trackPublications.values()).find(
          (pub) => pub.kind === 'video' && pub.isSubscribed,
        );

        if (videoPublication) {
          setRoomState((prev) => ({
            ...prev,
            remoteTracks: [
              ...prev.remoteTracks,
              {
                trackPublication: videoPublication,
                participantIdentity: p.identity,
              },
            ],
          }));
        } else {
          setRoomState((prev) => ({
            ...prev,
            remoteTracks: [
              ...prev.remoteTracks,
              {
                trackPublication: {
                  trackSid: `dummy-${p.identity}`,
                  kind: 'video',
                  isSubscribed: false,
                  videoTrack: null,
                } as any,
                participantIdentity: p.identity,
              },
            ],
          }));
        }
      });
    },
    [addParticipant, setMyParticipantId],
  );

  const handleDisconnected = useCallback((reason?: any) => {
    console.log('❌ 연결 해제:', reason);
    if (mountedRef.current) {
      setRoomState((prev) => ({ ...prev, isConnected: false }));
    }
  }, []);

  const handleParticipantConnected = useCallback(
    (participant: RemoteParticipant) => {
      if (!mountedRef.current) return;

      console.log('👤 참가자 입장:', participant.identity);

      addParticipant({
        id: participant.identity,
        joinedAt: new Date(),
        role: 'presenter',
      });

      setRoomState((prev) => ({
        ...prev,
        remoteTracks: [
          ...prev.remoteTracks.filter(
            (t) => t.participantIdentity !== participant.identity,
          ),
          {
            trackPublication: {
              trackSid: `dummy-${participant.identity}`,
              kind: 'video',
              isSubscribed: false,
              videoTrack: null,
            } as any,
            participantIdentity: participant.identity,
          },
        ],
      }));
    },
    [addParticipant],
  );

  const handleParticipantDisconnected = useCallback(
    (participant: RemoteParticipant) => {
      if (!mountedRef.current) return;

      console.log('👤 참가자 퇴장:', participant.identity);

      removeParticipant(participant.identity);

      setRoomState((prev) => ({
        ...prev,
        remoteTracks: prev.remoteTracks.filter(
          (t) => t.participantIdentity !== participant.identity,
        ),
      }));
    },
    [removeParticipant],
  );

  const handleTrackSubscribed = useCallback(
    (
      track: RemoteTrack,
      publication: RemoteTrackPublication,
      participant: RemoteParticipant,
    ) => {
      if (!mountedRef.current) return;

      if (publication.kind === 'audio') {
        try {
          const sid = publication.trackSid;
          const exists = audioSinkRef.current?.querySelector<HTMLAudioElement>(
            `audio[data-track-sid="${sid}"]`,
          );
          if (!exists && audioSinkRef.current) {
            const el = document.createElement('audio');
            el.autoplay = true;
            el.controls = false;
            el.dataset.trackSid = sid;
            track.attach(el as HTMLMediaElement);
            audioSinkRef.current.appendChild(el);
          }
          console.log('🔊 오디오 attached:', publication.trackSid);
        } catch (error) {
          console.error('오디오 연결 실패:', error);
        }
      }

      if (publication.kind === 'video') {
        setRoomState((prev) => ({
          ...prev,
          remoteTracks: [
            ...prev.remoteTracks.filter(
              (t) =>
                !(
                  t.participantIdentity === participant.identity &&
                  t.trackPublication.trackSid.startsWith('dummy-')
                ),
            ),
            {
              trackPublication: publication,
              participantIdentity: participant.identity,
            },
          ],
        }));
      } else {
        setRoomState((prev) => ({
          ...prev,
          remoteTracks: [
            ...prev.remoteTracks,
            {
              trackPublication: publication,
              participantIdentity: participant.identity,
            },
          ],
        }));
      }
    },
    [],
  );

  const handleTrackUnsubscribed = useCallback(
    (
      track: RemoteTrack,
      publication: RemoteTrackPublication,
      participant: RemoteParticipant,
    ) => {
      if (!mountedRef.current) return;

      if (publication.kind === 'audio') {
        const sid = publication.trackSid;
        const el = audioSinkRef.current?.querySelector<HTMLAudioElement>(
          `audio[data-track-sid="${sid}"]`,
        );
        if (el) {
          try {
            track.detach(el as HTMLMediaElement);
          } catch (e) {
            // console.error('오디오 detach 실패:', e);
          }
          el.remove();
        }
      }

      if (publication.kind === 'video') {
        setRoomState((prev) => ({
          ...prev,
          remoteTracks: [
            ...prev.remoteTracks.filter(
              (t) => t.trackPublication.trackSid !== publication.trackSid,
            ),
            {
              trackPublication: {
                trackSid: `dummy-${participant.identity}`,
                kind: 'video',
                isSubscribed: false,
                videoTrack: null,
              } as any,
              participantIdentity: participant.identity,
            },
          ],
        }));
      } else {
        setRoomState((prev) => ({
          ...prev,
          remoteTracks: prev.remoteTracks.filter(
            (t) => t.trackPublication.trackSid !== publication.trackSid,
          ),
        }));
      }
    },
    [],
  );

  const handleLocalTrackPublished = useCallback((publication: any) => {
    if (!mountedRef.current) return;

    console.log('📹 로컬 트랙 발행됨:', publication.kind);
    if (publication.kind === 'video' && publication.videoTrack) {
      setRoomState((prev) => ({ ...prev, localTrack: publication.videoTrack }));
    }
  }, []);

  const handleLocalTrackUnpublished = useCallback((publication: any) => {
    if (!mountedRef.current) return;

    console.log('📹 로컬 트랙 발행 해제됨:', publication.kind);
    if (publication.kind === 'video') {
      setRoomState((prev) => ({ ...prev, localTrack: null }));
    }
  }, []);

  const updateMediaSettings = useCallback(
    async (cameraEnabled: boolean, micEnabled: boolean) => {
      if (
        !roomState.liveKitRoom ||
        !roomState.isConnected ||
        !mountedRef.current
      )
        return;

      try {
        await roomState.liveKitRoom.localParticipant.setCameraEnabled(
          cameraEnabled,
        );
        await roomState.liveKitRoom.localParticipant.setMicrophoneEnabled(
          micEnabled,
        );
        console.log('⚙️ 미디어 설정 업데이트:', { cameraEnabled, micEnabled });
      } catch (error) {
        console.error('❌ 미디어 설정 업데이트 실패:', error);
      }
    },
    [roomState.liveKitRoom, roomState.isConnected],
  );

  // 초기 연결
  useEffect(() => {
    if (isConnecting.current || isDisconnecting.current || !roomId) {
      console.log('⏸️ 연결/정리 중이거나 roomId 없음, 스킵');
      return;
    }

    // 컴포넌트 마운트 상태 설정
    mountedRef.current = true;
    isConnecting.current = true;
    let r: Room | null = null;

    const initializeRoom = async () => {
      try {
        if (!mountedRef.current) {
          console.log('⏸️ 컴포넌트 언마운트됨, Room 초기화 중단');
          return;
        }

        r = new Room({
          videoCaptureDefaults: videoDeviceId
            ? { deviceId: videoDeviceId }
            : undefined,
          audioCaptureDefaults: audioDeviceId
            ? { deviceId: audioDeviceId }
            : undefined,
        });

        // Room 인스턴스 저장
        roomInstanceRef.current = r;

        r.on(RoomEvent.Connected, () => handleConnected(r!));
        r.on(RoomEvent.Disconnected, handleDisconnected);
        r.on(RoomEvent.ParticipantConnected, handleParticipantConnected);
        r.on(RoomEvent.ParticipantDisconnected, handleParticipantDisconnected);
        r.on(RoomEvent.TrackSubscribed, handleTrackSubscribed);
        r.on(RoomEvent.TrackUnsubscribed, handleTrackUnsubscribed);
        r.on(RoomEvent.LocalTrackPublished, handleLocalTrackPublished);
        r.on(RoomEvent.LocalTrackUnpublished, handleLocalTrackUnpublished);

        const token = await getToken(roomId);
        console.log('🗝️ 토큰 획득:', token);

        // 컴포넌트가 언마운트되었는지 다시 확인
        if (!mountedRef.current) {
          console.log('⏸️ 컴포넌트 언마운트됨, 연결 중단');
          await r.disconnect();
          return;
        }

        await r.connect(LIVEKIT_URL, token, {
          autoSubscribe: true,
          maxRetries: 5,
        });

        // 연결 후 다시 확인
        if (!mountedRef.current) {
          console.log('⏸️ 컴포넌트 언마운트됨, 미디어 활성화 스킵');
          await r.disconnect();
          return;
        }

        await r.localParticipant.enableCameraAndMicrophone();
        await r.localParticipant.setCameraEnabled(isCameraOn);
        await r.localParticipant.setMicrophoneEnabled(isMicOn);

        if (mountedRef.current) {
          setRoomState((prev) => ({ ...prev, liveKitRoom: r }));
          console.log('✅ Room 초기화 완료');
        }
      } catch (error) {
        if (mountedRef.current) {
          console.error('Room 초기화 실패:', error);
        } else {
          console.log('ℹ️ 컴포넌트 언마운트로 인한 연결 중단');
        }

        if (r) {
          try {
            await r.disconnect();
          } catch (disconnectError) {
            console.warn('연결 해제 중 오류:', disconnectError);
          }
        }
      } finally {
        isConnecting.current = false;
      }
    };

    initializeRoom();

    // 개선된 cleanup 함수
    cleanupRef.current = async () => {
      if (isDisconnecting.current) {
        console.log('⏸️ 이미 정리 중, 스킵');
        return;
      }

      isDisconnecting.current = true;
      mountedRef.current = false; // 컴포넌트 언마운트 상태로 설정
      console.log('🧹 cleanup 시작...');

      // 현재 Room 인스턴스 확인 (state와 ref 모두 확인)
      const roomToCleanup = roomInstanceRef.current || r;

      if (roomToCleanup) {
        try {
          // 연결 상태 확인
          const roomState = roomToCleanup.state;
          console.log('🔍 Room 상태:', roomState);

          // 연결 중인 상태라면 잠깐 대기
          if (roomState === 'connecting') {
            console.log('⏳ 연결 중... 잠깐 대기');
            await new Promise((resolve) => setTimeout(resolve, 500));
          }

          // 로컬 참가자가 있고 연결된 상태에서만 트랙 정리
          if (roomState === 'connected' && roomToCleanup.localParticipant) {
            console.log('🎯 연결된 상태에서 트랙 정리 시작');

            try {
              const localParticipant = roomToCleanup.localParticipant;
              const audioTracks = localParticipant.audioTrackPublications;
              const videoTracks = localParticipant.videoTrackPublications;

              for (const [, publication] of audioTracks) {
                if (publication.track) {
                  publication.track.stop();
                  console.log('🔇 cleanup - 오디오 트랙 정지');
                }
              }

              for (const [, publication] of videoTracks) {
                if (publication.track) {
                  publication.track.stop();
                  console.log('📹 cleanup - 비디오 트랙 정지');
                }
              }
            } catch (trackError) {
              console.warn('cleanup - 트랙 정리 실패:', trackError);
            }
          }

          // 이벤트 리스너 제거
          roomToCleanup.removeAllListeners();

          // Room 연결 해제
          await roomToCleanup.disconnect();
          console.log('🔌 Room 연결 해제 완료');
        } catch (cleanupError) {
          console.warn('cleanup - Room 정리 실패:', cleanupError);
        }
      }

      // 오디오 엘리먼트 정리
      try {
        audioSinkRef.current
          ?.querySelectorAll('audio')
          .forEach((a) => a.remove());
      } catch (audioError) {
        console.warn('cleanup - 오디오 엘리먼트 정리 실패:', audioError);
      }

      // 상태 초기화
      setRoomState({
        liveKitRoom: null,
        localTrack: null,
        remoteTracks: [],
        myKey: '',
        isConnected: false,
      });

      // 참조 정리
      roomInstanceRef.current = null;
      isConnecting.current = false;
      isDisconnecting.current = false;

      console.log('✅ Room 정리 완료');
    };

    return () => {
      if (cleanupRef.current) {
        cleanupRef.current();
      }
    };
  }, [roomId, videoDeviceId, audioDeviceId, isCameraOn, isMicOn]);

  const manualCleanup = useCallback(() => {
    if (cleanupRef.current) {
      cleanupRef.current();
      navigate('/mypage');
    }
  }, [navigate]);

  return {
    ...roomState,
    audioSinkRef,
    updateMediaSettings,
    cleanup: manualCleanup,
  };
};
