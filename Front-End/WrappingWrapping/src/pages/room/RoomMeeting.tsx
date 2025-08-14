import { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { useMediaStore } from '../../stores/useMediaStore';
import { getToken } from '../../utils/roomUtils';
import VideoBig from '../../components/layout/videos/VideoBig';
import VideoSmallLists from '../../components/layout/videos/VideoSmallLists';
import RequirementDisplay from '../../components/room/RequirementDisplay';
import Timer from '../../components/common/Timer';

import type { TrackInfo, VideoTrackInfo } from '../../types/interfaces/rooms';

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
// const REQUIREMENT_DISPLAY_TIME = 10 * 60 * 1000; // 10분
const REQUIREMENT_DISPLAY_TIME = 20 * 1000; // 10분
// const PRESENTATION_TIME = 5 * 60 * 1000; // 5분 (발표 시간)
const PRESENTATION_TIME = 20 * 1000; // 5분 (발표 시간)

export default function RoomMeeting() {
  const { roomId } = useParams<{ roomId: string }>();
  const { isCameraOn, isMicOn, videoDeviceId, audioDeviceId } = useMediaStore();

  if (!roomId) {
    return <div>방 ID가 없습니다.</div>;
  }

  // 화면 상태 관리
  const [showRequirements, setShowRequirements] = useState(true);
  const [currentPresenterIndex, setCurrentPresenterIndex] = useState(0);
  const [presentationStartTime, setPresentationStartTime] = useState<
    number | null
  >(null);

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

  // 발표 타이머를 위한 endTime 계산
  const presentationEndTime = useMemo(() => {
    if (!presentationStartTime) return null;
    return new Date(presentationStartTime + PRESENTATION_TIME).toISOString();
  }, [presentationStartTime]);

  // 현재 발표자 정보
  const currentPresenter = useMemo(() => {
    if (order.length === 0) return null;
    return order[currentPresenterIndex];
  }, [order, currentPresenterIndex]);

  // 내가 현재 발표자인지 확인
  const isMyTurn = useMemo(() => {
    return roomState.myKey === currentPresenter;
  }, [roomState.myKey, currentPresenter]);

  // 수동으로 비디오 화면으로 전환하는 함수
  const skipToVideo = useCallback(() => {
    setShowRequirements(false);
    setPresentationStartTime(Date.now());
  }, []);

  // 요구사항 표시 시간 만료 시 자동으로 발표 시작
  const handleRequirementExpire = useCallback(() => {
    setShowRequirements(false);
    setPresentationStartTime(Date.now());
  }, []);

  // 발표 시간 만료 시 다음 발표자로 이동
  const handlePresentationExpire = useCallback(() => {
    if (currentPresenterIndex < order.length - 1) {
      setCurrentPresenterIndex((prev) => prev + 1);
      setPresentationStartTime(Date.now());
    }
  }, [currentPresenterIndex, order.length]);

  // 수동으로 다음 발표자로 이동
  const nextPresenter = useCallback(() => {
    if (currentPresenterIndex < order.length - 1) {
      setCurrentPresenterIndex((prev) => prev + 1);
      setPresentationStartTime(Date.now());
    }
  }, [currentPresenterIndex, order.length]);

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
    if (!roomState.liveKitRoom) return 0;
    return roomState.liveKitRoom.remoteParticipants.size + 1;
  }, [roomState.liveKitRoom]);

  const connectionStatus = useMemo(() => {
    return roomState.isConnected ? '연결됨' : '연결 안됨';
  }, [roomState.isConnected]);

  // 현재 발표자의 비디오 트랙 찾기
  const presenterVideoTrack = useMemo(() => {
    if (isMyTurn) {
      return { type: 'local', track: roomState.localTrack };
    }

    const presenterTrack = roomState.remoteTracks.find(
      (track) =>
        track.participantIdentity === currentPresenter &&
        track.trackPublication.kind === 'video',
    );

    return presenterTrack
      ? {
          type: 'remote',
          track: presenterTrack.trackPublication.videoTrack,
        }
      : null;
  }, [
    isMyTurn,
    currentPresenter,
    roomState.localTrack,
    roomState.remoteTracks,
  ]);

  // 나머지 참가자들의 비디오 트랙들 (발표자 제외)
  const otherVideoTracks = useMemo(() => {
    const tracks: VideoTrackInfo[] = [];

    // 로컬 트랙 (내가 발표자가 아닐 때만)
    if (!isMyTurn && roomState.localTrack) {
      tracks.push({
        type: 'local',
        track: roomState.localTrack,
        participantIdentity: roomState.myKey,
        trackSid: 'local',
      });
    }

    // 원격 트랙들 (현재 발표자 제외)
    const remoteVideoTracks = roomState.remoteTracks.filter(
      (track) =>
        track.trackPublication.kind === 'video' &&
        track.participantIdentity !== currentPresenter,
    );

    remoteVideoTracks.forEach((track) => {
      tracks.push({
        type: 'remote',
        track: track.trackPublication.videoTrack,
        participantIdentity: track.participantIdentity,
        trackSid: track.trackPublication.trackSid,
      });
    });

    return tracks;
  }, [
    isMyTurn,
    currentPresenter,
    roomState.localTrack,
    roomState.remoteTracks,
    roomState.myKey,
  ]);

  // 요구사항 화면 표시
  if (showRequirements && room) {
    return (
      <RequirementDisplay
        room={{
          question: room.question || null,
          situation: room.situation || null,
          requirements: room.requirements || null,
        }}
        endTime={requirementEndTime}
        onSkip={skipToVideo}
        onExpire={handleRequirementExpire}
      />
    );
  }

  // 비디오 회의 화면
  return (
    <div style={{ padding: 24, position: 'relative' }}>
      {/* 타이머 */}
      <div
        style={{
          position: 'absolute',
          top: 24,
          left: 24,
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          color: 'white',
          padding: '8px 12px',
          borderRadius: 8,
          fontSize: 18,
          fontWeight: 'bold',
          zIndex: 10,
        }}
      >
        <Timer
          endTime={presentationEndTime}
          onExpire={handlePresentationExpire}
        />
      </div>

      <h2>회의실 {roomId}</h2>

      <div style={{ marginBottom: 16 }}>
        연결 상태: {connectionStatus}
        {roomState.myKey && ` | 내 ID: ${roomState.myKey}`}
      </div>

      {roomState.liveKitRoom && (
        <div style={{ marginBottom: 16 }}>참가자 수: {participantCount}</div>
      )}

      {/* 발표 순서 정보 */}
      {order.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <div>
            현재 발표자: {currentPresenter} ({currentPresenterIndex + 1}/
            {order.length})
          </div>
          <div>발표 순서: {order.join(' → ')}</div>
          {currentPresenterIndex < order.length - 1 && (
            <button
              onClick={nextPresenter}
              style={{
                marginTop: 8,
                padding: '4px 8px',
                backgroundColor: '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: 4,
                cursor: 'pointer',
              }}
            >
              다음 발표자
            </button>
          )}
        </div>
      )}

      {/* 발표자 비디오 */}
      <VideoBig
        localTrack={
          presenterVideoTrack?.type === 'local'
            ? presenterVideoTrack.track
            : null
        }
        remoteTrack={
          presenterVideoTrack?.type === 'remote'
            ? presenterVideoTrack.track
            : null
        }
        presenterName={currentPresenter}
      />

      {/* 다른 참가자들의 비디오 */}
      <VideoSmallLists videoTracks={otherVideoTracks} />
    </div>
  );
}
