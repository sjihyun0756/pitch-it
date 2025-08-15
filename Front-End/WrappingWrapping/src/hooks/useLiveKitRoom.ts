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
  const cleanupRef = useRef<(() => void) | null>(null);
  const audioSinkRef = useRef<HTMLDivElement>(null);

  const handleConnected = useCallback((room: Room) => {
    console.log('✅ LiveKit 서버 연결 성공');
    const identity = room.localParticipant.identity;

    setRoomState((prev) => ({
      ...prev,
      isConnected: true,
      myKey: identity,
    }));

    console.log('내 참가자 ID:', identity);
    room.remoteParticipants.forEach((p) => {
      console.log(`참가자 ${p.identity}`);
    });
  }, []);

  const handleDisconnected = useCallback((reason?: any) => {
    console.log('❌ 연결 해제:', reason);
    setRoomState((prev) => ({ ...prev, isConnected: false }));
  }, []);

  const handleParticipantConnected = useCallback(
    (participant: RemoteParticipant) => {
      console.log('👤 참가자 입장:', participant.identity);
    },
    [],
  );

  const handleParticipantDisconnected = useCallback(
    (participant: RemoteParticipant) => {
      console.log('👤 참가자 퇴장:', participant.identity);
    },
    [],
  );

  const handleTrackSubscribed = useCallback(
    (
      track: RemoteTrack,
      publication: RemoteTrackPublication,
      participant: RemoteParticipant,
    ) => {
      if (publication.kind === 'audio') {
        try {
          const sid = publication.trackSid;
          const exists = audioSinkRef.current?.querySelector<HTMLAudioElement>(
            `audio[data-track-sid="${sid}"]`,
          );
          if (!exists) {
            const el = document.createElement('audio');
            el.autoplay = true;
            el.controls = false;
            el.dataset.trackSid = sid;
            track.attach(el as HTMLMediaElement);
            audioSinkRef.current?.appendChild(el);
          }
          console.log('🔊 오디오 attached:', publication.trackSid);
        } catch (error) {
          console.error('오디오 연결 실패:', error);
        }
      }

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
    },
    [],
  );

  const handleTrackUnsubscribed = useCallback(
    (
      track: RemoteTrack,
      publication: RemoteTrackPublication,
      _participant: RemoteParticipant,
    ) => {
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
          // console.log('🔇 오디오 detached & removed:', sid);
        }
      }

      setRoomState((prev) => ({
        ...prev,
        remoteTracks: prev.remoteTracks.filter(
          (t) => t.trackPublication.trackSid !== publication.trackSid,
        ),
      }));
    },
    [],
  );

  const handleLocalTrackPublished = useCallback((publication: any) => {
    console.log('📹 로컬 트랙 발행됨:', publication.kind);
    if (publication.kind === 'video' && publication.videoTrack) {
      setRoomState((prev) => ({ ...prev, localTrack: publication.videoTrack }));
    }
  }, []);

  const handleLocalTrackUnpublished = useCallback((publication: any) => {
    console.log('📹 로컬 트랙 발행 해제됨:', publication.kind);
    if (publication.kind === 'video') {
      setRoomState((prev) => ({ ...prev, localTrack: null }));
    }
  }, []);

  const updateMediaSettings = useCallback(
    async (cameraEnabled: boolean, micEnabled: boolean) => {
      if (!roomState.liveKitRoom || !roomState.isConnected) return;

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

        await r.connect(LIVEKIT_URL, token, {
          autoSubscribe: true,
          maxRetries: 5,
        });

        await r.localParticipant.enableCameraAndMicrophone();
        await r.localParticipant.setCameraEnabled(isCameraOn);
        await r.localParticipant.setMicrophoneEnabled(isMicOn);

        setRoomState((prev) => ({ ...prev, liveKitRoom: r }));
        console.log('✅ Room 초기화 완료');
      } catch (error) {
        console.error('Room 초기화 실패:', error);
        if (r) await r.disconnect();
      } finally {
        isConnecting.current = false;
      }
    };

    initializeRoom();

    cleanupRef.current = async () => {
      if (r) {
        r.removeAllListeners();
        await r.disconnect();
      }
      audioSinkRef.current
        ?.querySelectorAll('audio')
        .forEach((a) => a.remove());

      setRoomState({
        liveKitRoom: null,
        localTrack: null,
        remoteTracks: [],
        myKey: '',
        isConnected: false,
      });

      console.log('✅ Room 정리 완료');
    };

    return () => {
      cleanupRef.current?.();
    };
  }, [
    roomId,
    videoDeviceId,
    audioDeviceId,
    isCameraOn,
    isMicOn,
    handleConnected,
    handleDisconnected,
    handleParticipantConnected,
    handleParticipantDisconnected,
    handleTrackSubscribed,
    handleTrackUnsubscribed,
    handleLocalTrackPublished,
    handleLocalTrackUnpublished,
  ]);

  return {
    ...roomState,
    audioSinkRef,
    updateMediaSettings,
  };
};
