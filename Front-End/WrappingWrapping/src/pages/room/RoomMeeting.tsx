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
// const REQUIREMENT_DISPLAY_TIME = 10 * 60 * 1000;
const REQUIREMENT_DISPLAY_TIME = 10 * 1000;
// const PRESENTATION_TIME = 5 * 60 * 1000;
const PRESENTATION_TIME = 10 * 1000;

export default function RoomMeeting() {
  const { roomId } = useParams<{ roomId: string }>();
  const { isCameraOn, isMicOn, videoDeviceId, audioDeviceId } = useMediaStore();

  if (!roomId) return <div>방 ID가 없습니다.</div>;

  // 화면 상태
  const [showRequirements, setShowRequirements] = useState(true);
  const [currentPresenterIndex, setCurrentPresenterIndex] = useState(0);
  const [presentationStartTime, setPresentationStartTime] = useState<
    number | null
  >(null);

  // 요구사항 화면 전 마이크 상태 저장
  const [micStateBeforeRequirements, setMicStateBeforeRequirements] = useState<
    boolean | null
  >(null);

  // 방 상태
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

  // 🔊 오디오 엘리먼트를 숨겨서 보관할 컨테이너
  const audioSinkRef = useRef<HTMLDivElement>(null);

  // 방/순서
  const { room } = useRoom(roomId);
  const { order } = usePresentationOrder(roomId);

  const requirementEndTime = useMemo(
    () =>
      new Date(startTimeRef.current + REQUIREMENT_DISPLAY_TIME).toISOString(),
    [],
  );

  const presentationEndTime = useMemo(() => {
    if (!presentationStartTime) return null;
    return new Date(presentationStartTime + PRESENTATION_TIME).toISOString();
  }, [presentationStartTime]);

  const currentPresenter = useMemo(() => {
    if (order.length === 0) return null;
    return order[currentPresenterIndex];
  }, [order, currentPresenterIndex]);

  const isMyTurn = useMemo(
    () => roomState.myKey === currentPresenter,
    [roomState.myKey, currentPresenter],
  );

  const skipToVideo = useCallback(() => {
    setShowRequirements(false);
    setPresentationStartTime(Date.now());
  }, []);

  const handleRequirementExpire = useCallback(() => {
    setShowRequirements(false);
    setPresentationStartTime(Date.now());
  }, []);

  const handlePresentationExpire = useCallback(() => {
    if (currentPresenterIndex < order.length - 1) {
      setCurrentPresenterIndex((prev) => prev + 1);
      setPresentationStartTime(Date.now());
    }
  }, [currentPresenterIndex, order.length]);

  const nextPresenter = useCallback(() => {
    if (currentPresenterIndex < order.length - 1) {
      setCurrentPresenterIndex((prev) => prev + 1);
      setPresentationStartTime(Date.now());
    }
  }, [currentPresenterIndex, order.length]);

  useEffect(() => {
    if (room && order.length > 0) {
      console.log('✅ 방 정보 로드 완료:', room);
      console.log('✅ 발표 순서 로드 완료:', order);
    }
  }, [room, order]);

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

  // ⬇️ 오디오를 body에 붙이지 말고 숨긴 컨테이너에 관리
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
            el.controls = false; // 화면에 노출 금지
            el.dataset.trackSid = sid; // 중복 방지 키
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
      _track: RemoteTrack,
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
            _track.detach(el as HTMLMediaElement);
          } catch (e) {
            console.error('오디오 detach 실패:', e);
          }
          el.remove();
          console.log('🔇 오디오 detached & removed:', sid);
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

        // 초기 미디어 상태 반영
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
      // 🔥 숨김 컨테이너 정리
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
    handleConnected,
    handleDisconnected,
    handleParticipantConnected,
    handleParticipantDisconnected,
    handleTrackSubscribed,
    handleTrackUnsubscribed,
    handleLocalTrackPublished,
    handleLocalTrackUnpublished,
  ]);

  // 요구사항 화면에 따른 마이크 상태 관리
  useEffect(() => {
    if (!roomState.liveKitRoom || !roomState.isConnected) return;

    const handleRequirementsDisplay = async () => {
      try {
        if (showRequirements && micStateBeforeRequirements === null) {
          // 요구사항 화면 시작: 현재 마이크 상태 저장 후 음소거
          setMicStateBeforeRequirements(isMicOn);
          await roomState.liveKitRoom!.localParticipant.setMicrophoneEnabled(
            false,
          );
          console.log(
            '🔇 요구사항 화면 시작: 마이크 음소거, 이전 상태 저장:',
            isMicOn,
          );
        } else if (!showRequirements && micStateBeforeRequirements !== null) {
          // 요구사항 화면 종료: 저장된 상태로 복원
          await roomState.liveKitRoom!.localParticipant.setMicrophoneEnabled(
            micStateBeforeRequirements,
          );
          console.log(
            '🔊 요구사항 화면 종료: 마이크 상태 복원:',
            micStateBeforeRequirements,
          );
          setMicStateBeforeRequirements(null);
        }
      } catch (error) {
        console.error('❌ 요구사항 화면 마이크 처리 실패:', error);
      }
    };

    handleRequirementsDisplay();
  }, [
    roomState.liveKitRoom,
    roomState.isConnected,
    showRequirements,
    isMicOn,
    micStateBeforeRequirements,
  ]);

  // 미디어 설정 변경 (요구사항 화면이 아닐 때만 사용자 설정 반영)
  useEffect(() => {
    if (!roomState.liveKitRoom || !roomState.isConnected || showRequirements)
      return;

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
  }, [
    roomState.liveKitRoom,
    roomState.isConnected,
    isCameraOn,
    isMicOn,
    showRequirements,
  ]);

  const participantCount = useMemo(() => {
    if (!roomState.liveKitRoom) return 0;
    return roomState.liveKitRoom.remoteParticipants.size + 1;
  }, [roomState.liveKitRoom]);

  const connectionStatus = useMemo(
    () => (roomState.isConnected ? '연결됨' : '연결 안됨'),
    [roomState.isConnected],
  );

  const presenterVideoTrack = useMemo(() => {
    if (isMyTurn)
      return { type: 'local' as const, track: roomState.localTrack };

    const presenterTrack = roomState.remoteTracks.find(
      (t) =>
        t.participantIdentity === currentPresenter &&
        t.trackPublication.kind === 'video',
    );

    return presenterTrack
      ? {
          type: 'remote' as const,
          track: presenterTrack.trackPublication.videoTrack,
        }
      : null;
  }, [
    isMyTurn,
    currentPresenter,
    roomState.localTrack,
    roomState.remoteTracks,
  ]);

  const otherVideoTracks = useMemo(() => {
    const tracks: VideoTrackInfo[] = [];
    if (!isMyTurn && roomState.localTrack) {
      tracks.push({
        type: 'local',
        track: roomState.localTrack,
        participantIdentity: roomState.myKey,
        trackSid: 'local',
      });
    }
    const remoteVideoTracks = roomState.remoteTracks.filter(
      (t) =>
        t.trackPublication.kind === 'video' &&
        t.participantIdentity !== currentPresenter,
    );
    remoteVideoTracks.forEach((t) => {
      tracks.push({
        type: 'remote',
        track: t.trackPublication.videoTrack,
        participantIdentity: t.participantIdentity,
        trackSid: t.trackPublication.trackSid,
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

  // 요구사항 화면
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
    <div>
      {/* 타이머 */}
      <div className="sticky top-0 h-24 bg-my-black flex justify-between items-center px-8 z-50">
        <span className="text-2xl w-[100px] bg-watermelon rounded-full p-2 text-center font-bold">
          <Timer
            endTime={presentationEndTime}
            onExpire={handlePresentationExpire}
          />
        </span>
      </div>

      {/* <h2>회의실 {roomId}</h2>
     <div style={{ marginBottom: 16 }}>
       연결 상태: {connectionStatus}
       {roomState.myKey && ` | 내 ID: ${roomState.myKey}`}
     </div> */}

      <div className="m-4">
        {order.length > 0 && (
          <div style={{ marginBottom: 16 }}>
            {currentPresenterIndex < order.length - 1 &&
              currentPresenter === roomState.myKey && ( // 내 차례일 때만 버튼 표시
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

        {/* 다른 참가자들 비디오 */}
        <VideoSmallLists videoTracks={otherVideoTracks} />

        {/* 🔇 숨김 오디오 컨테이너: 여기로만 오디오 엘리먼트를 붙임 */}
        <div ref={audioSinkRef} className="sr-only" aria-hidden="true" />
      </div>
    </div>
  );
}
