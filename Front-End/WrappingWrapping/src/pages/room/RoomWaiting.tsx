import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MicOff, Mic, VideoOff, Video, LogOut } from 'lucide-react';
import { theme } from '../../styles/theme';
import FilledButton from '../../components/common/FilledButton';
import { AuthUtils } from '../../utils/authUtils';
import { useMediaStore } from '../../stores/useMediaStore';
import { RoomHeader } from '../../components/layout/videos/RoomHeader';
import apiController from '../../api/apiController';  

const RoomWaiting = () => {
  const navigate = useNavigate();
  const { roomId } = useParams<{ roomId: string }>();

  const initializeStream = useMediaStore((state) => state.initializeStream);
  const localStream = useMediaStore((state) => state.localStreamRef.current);

  const [videoOn, setVideoOn] = useState(true);
  const [audioOn, setAudioOn] = useState(true);

  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const [speakingVolumes, setSpeakingVolumes] = useState<Record<string, number>>({});

  const user = AuthUtils.getUserData();
  const myKey = user?.nickname || 'unknown';
  const nickname = user?.nickname || '사용자';

  const [remainingTime, setRemainingTime] = useState('00:00');
  const [meetingStartTime, setMeetingStartTime] = useState<Date | null>(null);

    // 1. API 호출하여 scheduledTime 불러오기
  useEffect(() => {
    const fetchReservationDetail = async () => {
      try {
        const res = await apiController.get(`/reservations/detail/${roomId}`);
        const scheduledTime = res.data?.result?.scheduledTime;
        if (scheduledTime) {
          setMeetingStartTime(new Date(scheduledTime));
        }
      } catch (error) {
        // console.error('예약 상세 조회 실패:', error);
      }
    };

    if (roomId) {
      fetchReservationDetail();
    }
  }, [roomId]);

  useEffect(() => {
    if (!meetingStartTime) return;

    const updateTimer = () => {
      const now = new Date();
      const diff = Math.floor((meetingStartTime.getTime() - now.getTime()) / 1000); // 남은 초 계산

      if (diff <= 0) {
        setRemainingTime('00:00');
        navigate(`/meeting/${roomId}`); // 자동 이동
        return;
      }

      const minutes = Math.floor(diff / 60);
      const seconds = diff % 60;
      setRemainingTime(`${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`);
    };

    updateTimer();
    const intervalId = setInterval(updateTimer, 1000);
    return () => clearInterval(intervalId);
  }, [meetingStartTime, navigate, roomId]);

  // 아래는 기존 setupVoiceDetection 등 기존 기능 유지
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

  const handleStart = () => {
    if (!localStream) {
      alert('카메라 또는 마이크가 비활성화되어 있습니다.');
      return;
    }
    navigate(`/meeting/${roomId}`);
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
        const newStream = await navigator.mediaDevices.getUserMedia({ video: true });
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
    <div className={`min-h-screen w-full bg-${theme.myBlack} text-${theme.myWhite} flex flex-col px-6`}>
      {/* 타이머 & 종료 버튼 */}
      <div className="flex justify-between items-center mb-8">
        <RoomHeader timer={remainingTime} onExit={handleExit} />
        <button
          className={`fixed right-5 top-5 bg-${theme.primary} p-3 rounded-full hover:scale-110 transition`}
          onClick={handleExit}
        >
          <LogOut className={`text-${theme.myBlack} w-6 h-6`} strokeWidth={2.5} />
        </button>
      </div>

      {/* 전체 레이아웃 */}
      <div className="flex flex-col flex-1">
        <div className="flex-1 flex flex-col justify-center order-1">
          <p className="mb-5 text-xl font-light text-center">
            <span className={`text-${theme.primary} font-medium`}>카메라</span> /{' '}
            <span className={`text-${theme.primary} font-medium`}>음성</span> 상태를 점검하세요.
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
                <Mic className={`text-${theme.myBlack} w-5 h-5`} strokeWidth={2.5} />
              ) : (
                <MicOff className={`text-${theme.myBlack} w-5 h-5`} strokeWidth={2.5} />
              )}
            </button>
            <button
              onClick={toggleVideo}
              className={`bg-${theme.primary} p-2 rounded-full hover:scale-110 transition`}
            >
              {videoOn ? (
                <Video className={`text-${theme.myBlack} w-5 h-5`} strokeWidth={2.5} />
              ) : (
                <VideoOff className={`text-${theme.myBlack} w-5 h-5`} strokeWidth={2.5} />
              )}
            </button>
            <FilledButton
              label="회의 참여"
              onClick={handleStart}
              size="pl-2 pr-2 pt-2 pb-2"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoomWaiting;
