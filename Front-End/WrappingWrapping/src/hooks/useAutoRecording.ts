// src/hooks/useAutoRecording.ts

import { useState, useEffect, useRef, useCallback } from 'react';
import { Room, LocalAudioTrack } from 'livekit-client';

interface UseAutoRecordingProps {
  room: Room | null;
  isConnected: boolean;
  currentPresenter: string | null;
  myKey: string;
  isPreparationPhase: boolean;
  presentationEndTime: string | null;
  isLastPresenter: boolean;
  currentPresenterIndex: number;
}

interface RecordingInfo {
  presenterIndex: number;
  startTime: string;
  endTime?: string;
  fileName: string;
}

export const useAutoRecording = ({
  room,
  isConnected,
  currentPresenter,
  myKey,
  isPreparationPhase,
  presentationEndTime,
  isLastPresenter,
  currentPresenterIndex,
}: UseAutoRecordingProps) => {
  const [isRecording, setIsRecording] = useState(false);
  const [currentRecordingPresenter, setCurrentRecordingPresenter] = useState<
    string | null
  >(null);
  const [recordingStartTime, setRecordingStartTime] = useState<string | null>(
    null,
  );
  const [recordedPresenters, setRecordedPresenters] = useState<RecordingInfo[]>(
    [],
  );

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const currentRecordingInfoRef = useRef<RecordingInfo | null>(null);

  // 본인 발표 시작시 녹음 시작
  const startRecording = useCallback(async () => {
    if (!room || !isConnected) {
      console.warn('⚠️ Room이 연결되지 않아 녹음을 시작할 수 없습니다.');
      return;
    }

    try {
      // 본인의 로컬 오디오 트랙 가져오기
      const localAudioTrack = room.localParticipant.audioTrackPublications
        .values()
        .next().value?.audioTrack as LocalAudioTrack;

      if (!localAudioTrack) {
        console.warn('⚠️ 로컬 오디오 트랙을 찾을 수 없습니다.');
        return;
      }

      // MediaStream 생성 (본인 음성만)
      const mediaStream = new MediaStream();
      const audioElement = localAudioTrack.mediaStreamTrack;

      if (audioElement) {
        mediaStream.addTrack(audioElement);
      } else {
        console.warn('⚠️ 오디오 트랙의 MediaStreamTrack을 찾을 수 없습니다.');
        return;
      }

      // MediaRecorder 설정
      const options = {
        mimeType: 'audio/webm;codecs=opus',
        audioBitsPerSecond: 128000,
      };

      // 브라우저 호환성 확인
      if (!MediaRecorder.isTypeSupported(options.mimeType)) {
        options.mimeType = 'audio/webm';
        if (!MediaRecorder.isTypeSupported(options.mimeType)) {
          options.mimeType = 'audio/mp4';
        }
      }

      mediaRecorderRef.current = new MediaRecorder(mediaStream, options);
      recordedChunksRef.current = [];

      // 녹음 데이터 수집
      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      // 녹음 완료 처리
      mediaRecorderRef.current.onstop = () => {
        saveRecording();
      };

      // 녹음 시작
      mediaRecorderRef.current.start(1000); // 1초마다 데이터 수집

      const startTime = new Date().toISOString();
      const fileName = `presentation_${currentPresenterIndex + 1}_${Date.now()}.webm`;

      currentRecordingInfoRef.current = {
        presenterIndex: currentPresenterIndex,
        startTime,
        fileName,
      };

      setIsRecording(true);
      setCurrentRecordingPresenter(myKey);
      setRecordingStartTime(startTime);

      console.log(
        `🔴 녹음 시작: 발표자 ${currentPresenterIndex + 1}번째, 파일명: ${fileName}`,
      );
    } catch (error) {
      console.error('❌ 녹음 시작 실패:', error);
    }
  }, [room, isConnected, myKey, currentPresenterIndex]);

  // 녹음 중지
  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      try {
        mediaRecorderRef.current.stop();

        if (currentRecordingInfoRef.current) {
          currentRecordingInfoRef.current.endTime = new Date().toISOString();
        }

        setIsRecording(false);
        setCurrentRecordingPresenter(null);
        setRecordingStartTime(null);

        console.log('⏹️ 녹음 중지');
      } catch (error) {
        console.error('❌ 녹음 중지 실패:', error);
      }
    }
  }, [isRecording]);

  // 녹음 파일 저장
  const saveRecording = useCallback(() => {
    if (
      recordedChunksRef.current.length === 0 ||
      !currentRecordingInfoRef.current
    ) {
      console.warn('⚠️ 저장할 녹음 데이터가 없습니다.');
      return;
    }

    try {
      const blob = new Blob(recordedChunksRef.current, {
        type: 'audio/webm',
      });

      // 다운로드 링크 생성
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = currentRecordingInfoRef.current.fileName;

      // 자동 다운로드
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // 메모리 정리
      URL.revokeObjectURL(url);

      // 녹음 정보 저장
      setRecordedPresenters((prev) => [
        ...prev,
        { ...currentRecordingInfoRef.current! },
      ]);

      console.log(
        `💾 녹음 파일 저장 완료: ${currentRecordingInfoRef.current.fileName}`,
      );

      // 참조 초기화
      recordedChunksRef.current = [];
      currentRecordingInfoRef.current = null;
    } catch (error) {
      console.error('❌ 녹음 파일 저장 실패:', error);
    }
  }, []);

  // 본인 발표 시작 감지 및 녹음 시작
  useEffect(() => {
    const isMyTurn = currentPresenter === myKey;
    const shouldStartRecording =
      isMyTurn && !isPreparationPhase && !isRecording;

    if (shouldStartRecording) {
      console.log('🎤 본인 발표 시작 감지 - 녹음 시작');
      startRecording();
    }
  }, [
    currentPresenter,
    myKey,
    isPreparationPhase,
    isRecording,
    startRecording,
  ]);

  // 발표 시간 종료 또는 발표자 변경시 녹음 중지
  useEffect(() => {
    const isMyTurn = currentPresenter === myKey;
    const shouldStopRecording =
      isRecording && (!isMyTurn || isPreparationPhase);

    if (shouldStopRecording) {
      console.log('🛑 발표 종료 감지 - 녹음 중지');
      stopRecording();
    }
  }, [currentPresenter, myKey, isPreparationPhase, isRecording, stopRecording]);

  // 발표 시간 타이머 종료시 녹음 중지
  useEffect(() => {
    if (!presentationEndTime || !isRecording) return;

    const endTime = new Date(presentationEndTime).getTime();
    const now = Date.now();
    const timeRemaining = endTime - now;

    if (timeRemaining <= 0) {
      console.log('⏰ 발표 시간 종료 - 녹음 중지');
      stopRecording();
      return;
    }

    const timer = setTimeout(() => {
      console.log('⏰ 발표 시간 종료 타이머 - 녹음 중지');
      stopRecording();
    }, timeRemaining);

    return () => clearTimeout(timer);
  }, [presentationEndTime, isRecording, stopRecording]);

  // 컴포넌트 언마운트시 정리
  useEffect(() => {
    return () => {
      if (isRecording) {
        stopRecording();
      }
      if (mediaRecorderRef.current) {
        mediaRecorderRef.current = null;
      }
    };
  }, [isRecording, stopRecording]);

  // 수동 녹음 중지 함수 (필요시 외부에서 호출)
  const manualStopRecording = useCallback(() => {
    if (isRecording) {
      console.log('🖱️ 수동 녹음 중지');
      stopRecording();
    }
  }, [isRecording, stopRecording]);

  return {
    isRecording,
    currentRecordingPresenter,
    recordingStartTime,
    recordedPresenters,
    manualStopRecording,
  };
};
