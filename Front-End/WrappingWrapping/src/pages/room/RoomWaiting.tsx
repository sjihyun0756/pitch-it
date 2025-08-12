import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MicOff, Mic, VideoOff, Video, LogOut } from 'lucide-react';
import { theme } from '../../styles/theme';
import { AuthUtils } from '../../utils/authUtils';
import { useMediaStore } from '../../stores/useMediaStore';
import { RoomHeader } from '../../components/layout/videos/RoomHeader';
import apiController from '../../api/apiController';

interface SubjectResult {
  situation: string;
  requirements: string;
  question: string;
}

const RoomWaiting = () => {
  const navigate = useNavigate();
  const { roomId } = useParams<{ roomId: string }>();

  const initializeStream = useMediaStore((state) => state.initializeStream);
  const localStream = useMediaStore((state) => state.localStreamRef.current);

  const [videoOn, setVideoOn] = useState(true);
  const [audioOn, setAudioOn] = useState(true);

  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const [speakingVolumes, setSpeakingVolumes] = useState<
    Record<string, number>
  >({});

  const user = AuthUtils.getUserData();
  const myKey = user?.nickname || 'unknown';

  const [remainingTime, setRemainingTime] = useState('00:00');
  const [meetingStartTime, setMeetingStartTime] = useState<Date | null>(null);

  const [subjectResult, setSubjectResult] = useState<SubjectResult | null>(
    null,
  );

  // 1. 예약 상세 정보 및 주제 API 호출
  useEffect(() => {
    const fetchReservationAndSubject = async () => {
      if (!roomId) return;

      try {
        const res = await apiController.get(`/reservations/detail/${roomId}`);
        const roomInfo = res.data?.result;

        if (roomInfo?.scheduledTime) {
          setMeetingStartTime(new Date(roomInfo.scheduledTime));
        }

        // PT 주제 API 호출
        const response = await apiController.post('/subject', {
          job: roomInfo.jobCategory,
          mode: roomInfo.modeType,
        });

        if (response.data.isSuccess) {
          setSubjectResult(response.data.result);
        }
      } catch (e) {
        // console.error(e);
      }
    };

    fetchReservationAndSubject();
  }, [roomId]);

  // 2. 남은 시간 카운트다운 (회의 시작시간 기준)
  useEffect(() => {
    if (!meetingStartTime) return;

    const updateTimer = () => {
      const now = new Date();
      const diff = Math.floor(
        (meetingStartTime.getTime() - now.getTime()) / 1000,
      ); // 남은 초 계산

      if (diff <= 0) {
        setRemainingTime('00:00');
        navigate(`/meeting/${roomId}`, {
          state: {
            subjectResult,
            meetingStartedAt: meetingStartTime.toISOString(),
          },
        });
        return;
      }

      const minutes = Math.floor(diff / 60);
      const seconds = diff % 60;
      setRemainingTime(
        `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`,
      );
    };

    updateTimer();
    const intervalId = setInterval(updateTimer, 1000);
    return () => clearInterval(intervalId);
  }, [meetingStartTime, navigate, roomId, subjectResult]);

  // 3. 미디어 스트림 초기화 및 음성 탐지 세팅
  useEffect(() => {
    const setup = async () => {
      try {
        const stream = await initializeStream();
        setupVoiceDetection(stream, myKey);
      } catch (error) {
        // console.error('미디어 장치 접근 실패:', error);
      }
    };
    setup();
  }, [initializeStream, myKey]);

  const setupVoiceDetection = (stream: MediaStream, userId: string) => {
    const audioContext = new AudioContext();
    const analyser = audioContext.createAnalyser();
    audioContext.createMediaStreamSource(stream).connect(analyser);
    analyser.fftSize = 512;
    const buffer = new Uint8Array(analyser.frequencyBinCount);
    analyserRef.current = analyser;

    const detect = () => {
      analyser.getByteFrequencyData(buffer);
      const avg = buffer.reduce((a, b) => a + b, 0) / buffer.length;
      setSpeakingVolumes((prev) => ({ ...prev, [userId]: avg }));
      requestAnimationFrame(detect);
    };
    detect();
  };

  useEffect(() => {
    if (localStream && localVideoRef.current) {
      localVideoRef.current.srcObject = localStream;
    }
  }, [localStream]);

  const getRingClass = (volume?: number) => {
    if (!volume || volume < 10) return '';
    if (volume < 25) return `ring-2 ring-${theme.primary}`;
    if (volume < 50) return `ring-4 ring-${theme.primary}`;
    return `ring-8 ring-${theme.primary}`;
  };

  const handleExit = () => {
    if (localStream) {
      localStream.getTracks().forEach((track) => track.stop());
    }
    useMediaStore.getState().cleanUpStream();
    navigate('/mypage');
  };

  const toggleAudio = () => {
    if (!localStream) return;
    const audioTrack = localStream.getAudioTracks()[0];
    audioTrack.enabled = !audioTrack.enabled;
    setAudioOn(audioTrack.enabled);
  };

  const toggleVideo = async () => {
    if (!localStream) return;

    if (videoOn) {
      localStream.getVideoTracks().forEach((track) => track.stop());
      setVideoOn(false);
    } else {
      try {
        const newStream = await navigator.mediaDevices.getUserMedia({
          video: true,
        });
        const newVideoTrack = newStream.getVideoTracks()[0];
        const updatedStream = new MediaStream([
          ...localStream.getAudioTracks(),
          newVideoTrack,
        ]);
        useMediaStore.getState().localStreamRef.current = updatedStream;
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = updatedStream;
        }
        setVideoOn(true);
        setupVoiceDetection(updatedStream, myKey);
      } catch (error) {
        // console.error('카메라 재시작 실패:', error);
      }
    }
  };

  return (
    <div
      className={`min-h-screen w-full bg-${theme.myBlack} text-${theme.myWhite} flex flex-col px-6`}
    >
      {/* 타이머 & 종료 버튼 */}
      <div className="flex justify-between items-center mb-8">
        <RoomHeader timer={remainingTime} onExit={handleExit} />
        <button
          className={`fixed right-5 top-5 bg-${theme.primary} p-3 rounded-full hover:scale-110 transition`}
          onClick={handleExit}
        >
          <LogOut
            className={`text-${theme.myBlack} w-6 h-6`}
            strokeWidth={2.5}
          />
        </button>
      </div>

      {/* 전체 레이아웃 */}
      <div className="flex flex-col flex-1">
        <div className="flex-1 flex flex-col justify-center order-1">
          <p className="mb-5 text-xl font-light text-center">
            <span className={`text-${theme.primary} font-medium`}>카메라</span>{' '}
            / <span className={`text-${theme.primary} font-medium`}>음성</span>{' '}
            상태를 점검하세요.
          </p>

          <div
            className={`w-full max-w-[800px] aspect-video border border-${theme.primary} rounded-3xl relative mx-auto ${getRingClass(speakingVolumes[myKey])}`}
          >
            {videoOn && localStream ? (
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover rounded-3xl"
              />
            ) : (
              <div
                className={`text-${theme.primary} bg-${theme.myBlack} w-full h-full flex items-center justify-center rounded-3xl text-xl font-semibold`}
              >
                카메라 꺼짐
              </div>
            )}
            {!audioOn && (
              <div className="absolute bottom-4 right-4">
                <MicOff className={`text-${theme.primary} w-5 h-5`} />
              </div>
            )}
          </div>

          <div className="flex justify-center mt-6 space-x-5">
            <button
              onClick={toggleAudio}
              className={`bg-${theme.primary} p-2 rounded-full hover:scale-110 transition`}
            >
              {audioOn ? (
                <Mic
                  className={`text-${theme.myBlack} w-5 h-5`}
                  strokeWidth={2.5}
                />
              ) : (
                <MicOff
                  className={`text-${theme.myBlack} w-5 h-5`}
                  strokeWidth={2.5}
                />
              )}
            </button>
            <button
              onClick={toggleVideo}
              className={`bg-${theme.primary} p-2 rounded-full hover:scale-110 transition`}
            >
              {videoOn ? (
                <Video
                  className={`text-${theme.myBlack} w-5 h-5`}
                  strokeWidth={2.5}
                />
              ) : (
                <VideoOff
                  className={`text-${theme.myBlack} w-5 h-5`}
                  strokeWidth={2.5}
                />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoomWaiting;
