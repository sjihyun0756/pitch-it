import { useState, useRef, useCallback, useEffect } from 'react';
import { Room } from 'livekit-client';

interface UsePresentationRecordingProps {
  room: Room | null;
  isConnected: boolean;
  currentPresenter: string | null;
  isMyTurn: boolean;
  showRequirements: boolean;
  roomId: string;
}

export const usePresentationRecording = ({
  room,
  isConnected,
  currentPresenter,
  isMyTurn,
  showRequirements,
  roomId,
}: UsePresentationRecordingProps) => {
  const [isRecording, setIsRecording] = useState(false);
  const [sttStatus, setSttStatus] = useState<
    'idle' | 'recording' | 'uploading' | 'processing' | 'completed' | 'error'
  >('idle');

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // STT 서버로 자동 업로드
  const uploadToSTTServer = useCallback(
    async (
      audioBlob: Blob,
      presenterName: string,
      startTime: Date,
      endTime: Date,
    ) => {
      setSttStatus('uploading');

      try {
        // 로컬 저장 (확인용)
        const link = document.createElement('a');
        link.href = URL.createObjectURL(audioBlob);
        link.download = `${roomId}_${presenterName}_${startTime.toISOString().slice(0, 19)}.webm`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(link.href);
        console.log(`💾 ${presenterName} 발표 음성 로컬 저장 완료`);

        const formData = new FormData();
        formData.append(
          'audio',
          audioBlob,
          `${presenterName}_presentation.webm`,
        );
        formData.append('roomId', roomId);
        formData.append('presenterName', presenterName);
        formData.append('startTime', startTime.toISOString());
        formData.append('endTime', endTime.toISOString());

        const response = await fetch(
          'https://pitch-it.co.kr/stt/process-interview',
          {
            method: 'POST',
            body: formData,
          },
        );

        if (response.ok) {
          setSttStatus('processing');
          console.log(`✅ ${presenterName} 발표 음성 STT 서버 업로드 완료`);

          // STT 처리 결과 대기 (선택사항)
          const result = await response.json();
          if (result.success) {
            setSttStatus('completed');
            console.log(`✅ ${presenterName} STT 처리 완료`);
          }
        } else {
          throw new Error('STT 서버 업로드 실패');
        }
      } catch (error) {
        setSttStatus('error');
        console.error('STT 업로드 실패:', error);
      }
    },
    [roomId],
  );

  // 자동 녹음 시작 (내가 발표할 때만)
  const startAutoRecording = useCallback(async () => {
    if (!room || !currentPresenter || showRequirements || !isMyTurn) return;

    try {
      const audioTrack = room.localParticipant.audioTrackPublications
        .values()
        .next().value?.audioTrack;

      if (!audioTrack || !audioTrack.mediaStreamTrack) {
        console.warn('내 오디오 트랙을 찾을 수 없습니다.');
        return;
      }

      const mediaStream = new MediaStream();
      mediaStream.addTrack(audioTrack.mediaStreamTrack);

      const mediaRecorder = new MediaRecorder(mediaStream, {
        mimeType: 'audio/webm;codecs=opus',
      });

      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      const startTime = new Date();

      mediaRecorder.onstop = async () => {
        const endTime = new Date();
        const audioBlob = new Blob(audioChunksRef.current, {
          type: 'audio/webm',
        });

        // 자동으로 STT 서버에 업로드
        await uploadToSTTServer(
          audioBlob,
          currentPresenter,
          startTime,
          endTime,
        );
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start(1000);

      setIsRecording(true);
      setSttStatus('recording');
      console.log(`🎙️ ${currentPresenter} 발표 음성 자동 녹음 시작 (STT용)`);
    } catch (error) {
      setSttStatus('error');
      console.error('자동 녹음 시작 실패:', error);
    }
  }, [room, currentPresenter, isMyTurn, showRequirements, uploadToSTTServer]);

  // 자동 녹음 중지
  const stopAutoRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      console.log('🎙️ 발표 음성 자동 녹음 중지');
    }
  }, [isRecording]);

  // 내 발표 차례일 때만 자동 녹음
  useEffect(() => {
    if (!room || !isConnected || showRequirements) {
      if (isRecording) {
        stopAutoRecording();
      }
      return;
    }

    if (isMyTurn && currentPresenter && !isRecording) {
      // 내 차례 시작 → 자동 녹음 시작
      startAutoRecording();
    } else if (!isMyTurn && isRecording) {
      // 내 차례 끝남 → 자동 녹음 중지 및 STT 서버 전송
      stopAutoRecording();
    }
  }, [
    isMyTurn,
    currentPresenter,
    room,
    isConnected,
    showRequirements,
    isRecording,
    startAutoRecording,
    stopAutoRecording,
  ]);

  const forceStopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      console.log('🎙️ 강제 녹음 중지');
    }
  }, [isRecording]);

  // 컴포넌트 언마운트 시 정리
  useEffect(() => {
    return () => {
      if (isRecording) {
        stopAutoRecording();
      }
    };
  }, [isRecording, stopAutoRecording]);

  return {
    isRecording,
    sttStatus,
    forceStopRecording,
  };
};
