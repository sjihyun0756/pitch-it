// src/pages/room/RoomMeeting.tsx

import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useMediaStore } from '../../stores/useMediaStore';
import { useRoom } from '../../hooks/useRooms';
import { usePresentationOrder } from '../../hooks/usePresentationOrder';
import { useLiveKitRoom } from '../../hooks/useLiveKitRoom';
import { usePresentationFlow } from '../../hooks/usePresentationFlow';
import { useMicrophoneControl } from '../../hooks/useMicrophoneControl';
import { useVideoTracks } from '../../hooks/useVideoTracks';
import VideoMeetingScreen from '../../components/room/VideoMeetingScreen';
import RequirementDisplay from '../../components/room/RequirementDisplay';
import { useAutoRecording } from '../../hooks/useAutoRecording';

export default function RoomMeeting() {
  const { roomId } = useParams<{ roomId: string }>();
  const { isCameraOn, isMicOn, videoDeviceId, audioDeviceId } = useMediaStore();

  if (!roomId) return <div>방 ID가 없습니다.</div>;

  // 방/순서 정보
  const { room } = useRoom(roomId);
  const { order } = usePresentationOrder(roomId);

  // LiveKit 연결 관리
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

  // 발표 플로우 관리
  const {
    showRequirements,
    currentPresenter,
    currentPresenterIndex, // 추가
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

  // 자동 녹음 관리
  const { isRecording, currentRecordingPresenter, recordingStartTime } =
    useAutoRecording({
      room: liveKitRoom,
      isConnected,
      currentPresenter,
      myKey,
      isPreparationPhase,
      presentationEndTime,
      isLastPresenter,
      currentPresenterIndex,
    });

  // 마이크 제어
  useMicrophoneControl({
    room: liveKitRoom,
    isConnected,
    showRequirements,
    isMicOn,
  });

  // 비디오 트랙 관리
  const { isMyTurn, presenterVideoTrack, otherVideoTracks } = useVideoTracks({
    currentPresenter,
    myKey,
    localTrack,
    remoteTracks,
  });

  // 미디어 설정 변경 (요구사항 화면이 아닐 때만)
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
    />
  );
}
