import { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { useMediaStore } from '../../stores/useMediaStore';
import { getToken } from '../../utils/roomUtils';
import VideoBig from '../../components/layout/videos/VideoBig';
import VideoSmallLists from '../../components/layout/videos/VideoSmallLists';
import RequirementDisplay from '../../components/room/RequirementDisplay';

import type { TrackInfo } from '../../types/interfaces/rooms';

import {
  LocalVideoTrack,
  Room,
  RoomEvent,
  RemoteTrack,
  RemoteParticipant,
  RemoteTrackPublication,
} from 'livekit-client';

import { useRoom } from '../../hooks/useRooms';
import { usePresentationOrder } from '../../hooks/usePresentationOrder';

const LIVEKIT_URL = 'wss://pitch-it.co.kr/livekit/';
const REQUIREMENT_DISPLAY_TIME = 10 * 60 * 1000; // 10분

export default function RoomMeeting() {
  const { roomId } = useParams<{ roomId: string }>();
  const { isCameraOn, isMicOn, videoDeviceId, audioDeviceId } = useMediaStore();

  if (!roomId) {
    return <div>방 ID가 없습니다.</div>;
  }

  // 화면 상태 관리
  const [showRequirements, setShowRequirements] = useState(true);

  // 방 상태 관리
  const [roomState, setRoomState] = useState({
    liveKitRoom: null as Room | null,
    localTrack: null as LocalVideoTrack | null,
    remoteTracks: [] as TrackInfo[],
    myKey: '',
    isConnected: false,
  });

  const isConnecting = useRef(false);
  const cleanupRef = useRef<(() => void) | null>(null);
  const startTimeRef = useRef<number>(Date.now());

  // 방 정보 가져오기
  const { room } = useRoom(roomId);
  const { order } = usePresentationOrder(roomId);

  // 요구사항 화면 타이머를 위한 endTime 계산
  const requirementEndTime = useMemo(() => {
    return new Date(
      startTimeRef.current + REQUIREMENT_DISPLAY_TIME,
    ).toISOString();
  }, []);

  // 수동으로 비디오 화면으로 전환하는 함수
  const skipToVideo = useCallback(() => {
    setShowRequirements(false);
  }, []);

  // 로그 최적화 - 데이터가 모두 로드된 후에만 출력
  useEffect(() => {
    if (room && order.length > 0) {
      console.log('✅ 방 정보 로드 완료:', room);
      console.log('✅ 발표 순서 로드 완료:', order);
    }
  }, [room, order]);

  // 이벤트 핸들러들을 useCallback으로 메모이제이션
  const handleConnected = useCallback((room: Room) => {
    console.log('✅ LiveKit 서버 연결 성공');
    const identity = room.localParticipant.identity;

    setRoomState((prev) => ({
      ...prev,
      isConnected: true,
      myKey: identity,
    }));

    console.log('내 참가자 ID:', identity);
    console.log('=== 기존 참가자 트랙 상태 ===');
    room.remoteParticipants.forEach((participant) => {
      console.log(`참가자 ${participant.identity}`);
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
          const audioElement = document.createElement('audio');
          audioElement.autoplay = true;
          audioElement.controls = true;
          audioElement.style.display = 'block';
          audioElement.style.margin = '10px';

          track.attach(audioElement);
          document.body.appendChild(audioElement);

          console.log('🔊 오디오 엘리먼트에 연결됨');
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
      _track: RemoteTrack,
      publication: RemoteTrackPublication,
      _participant: RemoteParticipant,
    ) => {
      console.log('📹 원격 트랙 구독 해제됨');

      setRoomState((prev) => ({
        ...prev,
        remoteTracks: prev.remoteTracks.filter(
          (track) => track.trackPublication.trackSid !== publication.trackSid,
        ),
      }));
    },
    [],
  );

  const handleLocalTrackPublished = useCallback((publication: any) => {
    console.log('📹 로컬 트랙 발행됨:', publication.kind);

    if (publication.kind === 'video' && publication.videoTrack) {
      setRoomState((prev) => ({
        ...prev,
        localTrack: publication.videoTrack,
      }));
    }
  }, []);

  const handleLocalTrackUnpublished = useCallback((publication: any) => {
    console.log('📹 로컬 트랙 발행 해제됨:', publication.kind);

    if (publication.kind === 'video') {
      setRoomState((prev) => ({
        ...prev,
        localTrack: null,
      }));
    }
  }, []);

  // Room 초기 연결 (요구사항 화면과 상관없이 백그라운드에서 진행)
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
        r.on(RoomEvent.Connected, () => handleConnected(r!));
        r.on(RoomEvent.Disconnected, handleDisconnected);
        r.on(RoomEvent.ParticipantConnected, handleParticipantConnected);
        r.on(RoomEvent.ParticipantDisconnected, handleParticipantDisconnected);
        r.on(RoomEvent.TrackSubscribed, handleTrackSubscribed);
        r.on(RoomEvent.TrackUnsubscribed, handleTrackUnsubscribed);
        r.on(RoomEvent.LocalTrackPublished, handleLocalTrackPublished);
        r.on(RoomEvent.LocalTrackUnpublished, handleLocalTrackUnpublished);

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

        setRoomState((prev) => ({
          ...prev,
          liveKitRoom: r,
        }));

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

        setRoomState({
          liveKitRoom: null,
          localTrack: null,
          remoteTracks: [],
          myKey: '',
          isConnected: false,
        });

        console.log('✅ Room 정리 완료');
      }
    };

    return () => {
      cleanupRef.current?.();
    };
  }, [
    roomId,
    videoDeviceId,
    audioDeviceId,
    handleConnected,
    handleDisconnected,
    handleParticipantConnected,
    handleParticipantDisconnected,
    handleTrackSubscribed,
    handleTrackUnsubscribed,
    handleLocalTrackPublished,
    handleLocalTrackUnpublished,
  ]);

  // 미디어 설정 변경 처리
  useEffect(() => {
    if (!roomState.liveKitRoom || !roomState.isConnected) return;

    const updateMediaSettings = async () => {
      try {
        await roomState.liveKitRoom!.localParticipant.setCameraEnabled(
          isCameraOn,
        );
        await roomState.liveKitRoom!.localParticipant.setMicrophoneEnabled(
          isMicOn,
        );
        console.log('⚙️ 미디어 설정 업데이트:', { isCameraOn, isMicOn });
      } catch (error) {
        console.error('❌ 미디어 설정 업데이트 실패:', error);
      }
    };

    updateMediaSettings();
  }, [roomState.liveKitRoom, roomState.isConnected, isCameraOn, isMicOn]);

  // 메모이제이션된 값들
  const participantCount = useMemo(() => {
    return roomState.liveKitRoom
      ? roomState.liveKitRoom.remoteParticipants.size + 1
      : 0;
  }, [roomState.liveKitRoom]);

  const connectionStatus = useMemo(() => {
    return roomState.isConnected ? '연결됨' : '연결 안됨';
  }, [roomState.isConnected]);

  // 요구사항 화면 표시
  if (showRequirements && room) {
    return (
      <RequirementDisplay
        room={{
          question: room.question || null,
          situation: room.situation || null,
          requirements: room.requirements || null,
          title: room.title,
        }}
        endTime={requirementEndTime}
        onSkip={skipToVideo}
      />
    );
  }

  // 비디오 회의 화면
  return (
    <div style={{ padding: 24 }}>
      <h2>회의실 {roomId}</h2>

      <div style={{ marginBottom: 16 }}>
        연결 상태: {connectionStatus}
        {roomState.myKey && ` | 내 ID: ${roomState.myKey}`}
      </div>

      {roomState.liveKitRoom && (
        <div style={{ marginBottom: 16 }}>참가자 수: {participantCount}</div>
      )}

      {/* 내 비디오 */}
      <VideoBig localTrack={roomState.localTrack} />

      {/* 다른 참가자들의 비디오 */}
      <VideoSmallLists remoteTracks={roomState.remoteTracks} />
    </div>
  );
}
