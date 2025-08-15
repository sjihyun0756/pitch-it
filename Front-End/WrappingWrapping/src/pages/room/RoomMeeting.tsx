// src/pages/room/RoomMeeting.tsx

import { useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';

import { useMediaStore } from '../../stores/useMediaStore';
import { useRoom } from '../../hooks/useRooms';
import { usePresentationOrder } from '../../hooks/usePresentationOrder';
import { useLiveKitRoom } from '../../hooks/useLiveKitRoom';
import { usePresentationFlow } from '../../hooks/usePresentationFlow';
import { useMicrophoneControl } from '../../hooks/useMicrophoneControl';
import { useVideoTracks } from '../../hooks/useVideoTracks';
import { useAutoRecording } from '../../hooks/useAutoRecording';

import VideoMeetingScreen from '../../components/room/VideoMeetingScreen';
import RequirementDisplay from '../../components/room/RequirementDisplay';

export default function RoomMeeting() {
  const { roomId } = useParams<{ roomId: string }>();
  const { isCameraOn, isMicOn, videoDeviceId, audioDeviceId } = useMediaStore();

  if (!roomId) return <div>방 ID가 없습니다.</div>;

  // 방/순서 정보
  const { room } = useRoom(roomId);
  const { order } = usePresentationOrder(roomId);

  // LiveKit 연결
  const {
    liveKitRoom,
    localTrack,
    remoteTracks,
    myKey,
    isConnected,
    audioSinkRef,
    updateMediaSettings,
  } = useLiveKitRoom({
    roomId,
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
    skipToVideo,
    handleRequirementExpire,
    handlePreparationComplete,
    handlePresentationExpire,
    nextPresenter,
  } = usePresentationFlow({ order });

  // 🔑 실제 "발표 중" 여부(요구사항/준비 단계 제외)
  const canRecord = useMemo(
    () =>
      !showRequirements &&
      !isPreparationPhase &&
      !!currentPresenter &&
      isConnected,
    [showRequirements, isPreparationPhase, currentPresenter, isConnected],
  );

  // 자동 녹음 (로컬 다운로드)
  const { isRecording, currentRecordingPresenter, recordingStartTime } =
    useAutoRecording({
      room: liveKitRoom,
      isConnected,
      currentPresenter,
      myKey,
      canRecord, // ✅ 발표 구간에서만 시작
      presentationEndTime, // 발표 종료 시각(ISO)
      currentPresenterIndex,
      roomId, // 파일명에 포함
      audioDeviceId, // 선택된 마이크로 녹음
      autoDownload: true,
    });

  // 마이크 제어(요구사항 화면에서 강제 mute → 종료 시 복원)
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

  // 미디어 설정(요구사항 화면이 아닐 때만 반영)
  useEffect(() => {
    if (!showRequirements) {
      updateMediaSettings(isCameraOn, isMicOn);
    }
  }, [showRequirements, isCameraOn, isMicOn, updateMediaSettings]);

  // 초기 로딩 로그
  useEffect(() => {
    if (room && order.length > 0) {
      console.log('✅ 방 정보 로드 완료:', room);
      console.log('✅ 발표 순서 로드 완료:', order);
    }
  }, [room, order]);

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
    <VideoMeetingScreen
      roomId={roomId}
      presentationEndTime={presentationEndTime}
      onPresentationExpire={handlePresentationExpire}
      currentPresenter={currentPresenter}
      isMyTurn={isMyTurn}
      isLastPresenter={isLastPresenter}
      onNextPresenter={nextPresenter} // 곧 제거 예정이어도 유지 가능
      myKey={myKey}
      presenterVideoTrack={presenterVideoTrack}
      otherVideoTracks={otherVideoTracks}
      audioSinkRef={audioSinkRef}
      isPreparationPhase={isPreparationPhase}
      preparationEndTime={preparationEndTime}
      onPreparationComplete={handlePreparationComplete}
      // 녹음 표시
      isRecording={isRecording}
      currentRecordingPresenter={currentRecordingPresenter}
      recordingStartTime={recordingStartTime}
    />
  );
}
