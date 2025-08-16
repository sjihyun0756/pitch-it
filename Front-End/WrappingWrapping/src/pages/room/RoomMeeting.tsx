import { useEffect, useMemo, useCallback, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

import { useMediaStore } from '../../stores/useMediaStore';
import { useRoom } from '../../hooks/useRooms';
import { usePresentationOrder } from '../../hooks/usePresentationOrder';
import { useLiveKitRoom } from '../../hooks/useLiveKitRoom';
import { usePresentationFlow } from '../../hooks/usePresentationFlow';
import { useMicrophoneControl } from '../../hooks/useMicrophoneControl';
import { useVideoTracks } from '../../hooks/useVideoTracks';
import { useAutoRecording } from '../../hooks/useAutoRecording';
import { validateRoomAccess } from '../../utils/roomUtils';

import VideoMeetingScreen from '../../components/room/VideoMeetingScreen';
import RequirementDisplay from '../../components/room/RequirementDisplay';
import QAScreen from '../../components/room/QAScreen';
import RoomExitModal from '../../components/room/RoomExitModal';

export default function RoomMeeting() {
  const { roomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const { isCameraOn, isMicOn, videoDeviceId, audioDeviceId } = useMediaStore();
  const [isValidating, setIsValidating] = useState(true);

  // 커스텀 나가기 모달 상태
  const [showExitModal, setShowExitModal] = useState(false);

  // 방/순서 정보
  const { room } = useRoom(roomId || '');
  const { order } = usePresentationOrder(roomId || '');

  // LiveKit 연결
  const {
    liveKitRoom,
    localTrack,
    remoteTracks,
    myKey,
    isConnected,
    audioSinkRef,
    updateMediaSettings,
    cleanup: cleanupLiveKit, // 내부에서 navigate('/mypage') 처리
  } = useLiveKitRoom({
    roomId: roomId || '',
    videoDeviceId,
    audioDeviceId,
    isCameraOn,
    isMicOn,
  });

  // 발표 플로우
  const {
    showRequirements,
    currentPresenter,
    currentPresenterIndex,
    requirementEndTime,
    presentationEndTime,
    isLastPresenter,
    isPreparationPhase,
    preparationEndTime,
    allPresentationsComplete,
    skipToVideo,
    handleRequirementExpire: originalHandleRequirementExpire,
    handlePreparationComplete,
    handlePresentationExpire,
    nextPresenter,
  } = usePresentationFlow();

  // 실제 녹음 가능 조건
  const canRecord = useMemo(
    () =>
      !showRequirements &&
      !allPresentationsComplete &&
      !!currentPresenter &&
      isConnected,
    [showRequirements, allPresentationsComplete, currentPresenter, isConnected],
  );

  // 자동 녹음
  const { isRecording, currentRecordingPresenter, recordingStartTime } =
    useAutoRecording({
      room: liveKitRoom,
      isConnected,
      currentPresenter,
      myKey,
      canRecord,
      presentationEndTime,
      currentPresenterIndex,
      roomId: roomId || '',
      autoDownload: false,
    });

  // 마이크 제어
  useMicrophoneControl({
    room: liveKitRoom,
    isConnected,
    showRequirements,
    isMicOn,
  });

  // 비디오 트랙
  const { isMyTurn, presenterVideoTrack, otherVideoTracks } = useVideoTracks({
    currentPresenter,
    myKey,
    localTrack,
    remoteTracks,
  });

  // 질의응답용 모든 비디오 트랙
  const allVideoTracks = useMemo(() => {
    const tracks: {
      type: 'local' | 'remote';
      track: any;
      participantIdentity: string;
      trackSid: string;
    }[] = [];

    if (localTrack) {
      tracks.push({
        type: 'local',
        track: localTrack,
        participantIdentity: myKey,
        trackSid: 'local',
      });
    }

    const remoteVideoTracks = remoteTracks.filter(
      (t) => t.trackPublication.kind === 'video',
    );

    remoteVideoTracks.forEach((t) => {
      tracks.push({
        type: 'remote',
        track: t.trackPublication.videoTrack || null,
        participantIdentity: t.participantIdentity,
        trackSid: t.trackPublication.trackSid,
      });
    });

    return tracks;
  }, [localTrack, remoteTracks, myKey]);

  // 통합된 방 나가기(버튼 클릭 시 모달 오픈)
  const handleLeaveRoom = useCallback(() => {
    setShowExitModal(true);
  }, []);

  // 모달: 확인 → cleanup (정리 후 /mypage 이동)
  const confirmLeave = useCallback(() => {
    setShowExitModal(false);
    cleanupLiveKit();
  }, [cleanupLiveKit]);

  // 모달: 취소 → 체류
  const cancelLeave = useCallback(() => {
    setShowExitModal(false);
    // 뒤로가기로 띄운 경우를 대비해 현재 히스토리로 복귀
    history.pushState(null, '', location.href);
  }, []);

  // 초기 접근 검증
  useEffect(() => {
    const initialize = async () => {
      const result = await validateRoomAccess(roomId);
      if (!result || !result.isValid) {
        navigate('/mypage');
        return;
      }
      setIsValidating(false);
    };
    initialize();
  }, [roomId, navigate]);

  // 미디어 설정 (요구사항 화면이 아닐 때만 반영)
  useEffect(() => {
    if (!showRequirements) {
      updateMediaSettings(isCameraOn, isMicOn);
    }
  }, [showRequirements, isCameraOn, isMicOn, updateMediaSettings]);

  /**
   * 하드 언로드(F5/창닫기) 보호:
   *  - 네이티브 확인창만 띄움 (문구 커스텀 불가)
   *  - 여기서는 절대 disconnect/cleanup 호출하지 말 것
   */
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, []);

  /**
   * 브라우저 뒤로가기 가드(SPA 이동):
   *  - 네이티브 confirm 대신 커스텀 `RoomExitModal` 표시
   */
  useEffect(() => {
    // 현재 주소를 한 번 더 push하여 popstate만 발생하도록
    history.pushState(null, '', location.href);

    const onPopState = (e: PopStateEvent) => {
      e.preventDefault();
      setShowExitModal(true);
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // 요구사항 만료 시 미디어 활성화
  const handleRequirementExpire = useCallback(async () => {
    if (liveKitRoom) {
      try {
        await liveKitRoom.localParticipant.enableCameraAndMicrophone();
      } catch (error) {
        console.warn('⚠️ 미디어 활성화 실패:', error);
      }
    }
    originalHandleRequirementExpire();
  }, [liveKitRoom, originalHandleRequirementExpire]);

  if (!roomId) return <div>방 ID가 없습니다.</div>;

  // 검증 중 로딩
  if (isValidating) {
    return (
      <div className="w-full min-h-screen bg-my-black flex items-center justify-center">
        <div className="text-my-white text-xl">
          회의 접근 권한을 확인하는 중...
        </div>
      </div>
    );
  }

  // 요구사항 화면
  if (showRequirements && room) {
    return (
      <>
        <RequirementDisplay
          room={{
            question: room.question || null,
            situation: room.situation || null,
            requirements: room.requirements || null,
          }}
          endTime={requirementEndTime!}
          onSkip={skipToVideo}
          onExpire={handleRequirementExpire}
          onLeave={handleLeaveRoom}
        />
        <RoomExitModal
          isOpen={showExitModal}
          onConfirm={confirmLeave}
          onCancel={cancelLeave}
        />
      </>
    );
  }

  // 질의응답 화면
  if (allPresentationsComplete) {
    return (
      <>
        <QAScreen
          roomId={roomId}
          allVideoTracks={allVideoTracks}
          audioSinkRef={audioSinkRef}
          myKey={myKey}
          onLeave={handleLeaveRoom}
          order={order}
        />
        <RoomExitModal
          isOpen={showExitModal}
          onConfirm={confirmLeave}
          onCancel={cancelLeave}
        />
      </>
    );
  }

  // 비디오 회의 화면
  return (
    <>
      <VideoMeetingScreen
        roomId={roomId}
        presentationEndTime={presentationEndTime}
        onPresentationExpire={handlePresentationExpire}
        currentPresenter={currentPresenter}
        isMyTurn={isMyTurn}
        isLastPresenter={isLastPresenter}
        onNextPresenter={nextPresenter}
        myKey={myKey}
        presenterVideoTrack={presenterVideoTrack}
        otherVideoTracks={otherVideoTracks}
        audioSinkRef={audioSinkRef}
        isPreparationPhase={isPreparationPhase}
        preparationEndTime={preparationEndTime}
        onPreparationComplete={handlePreparationComplete}
        isRecording={isRecording}
        currentRecordingPresenter={currentRecordingPresenter}
        recordingStartTime={recordingStartTime}
        onLeave={handleLeaveRoom}
      />
      <RoomExitModal
        isOpen={showExitModal}
        onConfirm={confirmLeave}
        onCancel={cancelLeave}
      />
    </>
  );
}
