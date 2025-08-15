// src/pages/room/RoomWaiting.tsx
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMediaStore } from '../../stores/useMediaStore';
import FilledButton from '../../components/common/FilledButton';
import Timer from '../../components/common/Timer';
import { useRoom } from '../../hooks/useRooms';

type MD = { deviceId: string; label: string };

export default function RoomWaiting() {
  const { roomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();

  const {
    isCameraOn,
    isMicOn,
    setCameraOn,
    setMicOn,
    videoDeviceId,
    audioDeviceId,
    setVideoDevice,
    setAudioDevice,
  } = useMediaStore();

  const [cams, setCams] = useState<MD[]>([]);
  const [mics, setMics] = useState<MD[]>([]);
  const [permError, setPermError] = useState<string | null>(null);

  // 프리뷰용
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const previewStreamRef = useRef<MediaStream | null>(null);

  // 마이크 레벨계
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const micSrcRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const rafRef = useRef<number | null>(null);

  // 방 정보 가져오기
  const { room } = useRoom(roomId || '');

  // 초기 설정
  useEffect(() => {
    let mounted = true;
    const setup = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });
        if (!mounted) return;

        previewStreamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }

        const devices = await navigator.mediaDevices.enumerateDevices();
        setCams(
          devices
            .filter((d) => d.kind === 'videoinput')
            .map((d) => ({
              deviceId: d.deviceId,
              label: d.label || 'Camera',
            })),
        );
        setMics(
          devices
            .filter((d) => d.kind === 'audioinput')
            .map((d) => ({
              deviceId: d.deviceId,
              label: d.label || 'Microphone',
            })),
        );

        // 오디오 분석기 설정
        setupAudioAnalyzer(stream);
      } catch (e) {
        console.error(e);
        setPermError('카메라/마이크 권한이 필요합니다.');
      }
    };

    setup();
    return () => {
      mounted = false;
      cleanup();
    };
  }, []);

  // 오디오 분석기 설정 함수
  const setupAudioAnalyzer = (stream: MediaStream) => {
    try {
      audioCtxRef.current = new AudioContext();
      analyserRef.current = audioCtxRef.current.createAnalyser();
      analyserRef.current.fftSize = 512;
      micSrcRef.current = audioCtxRef.current.createMediaStreamSource(stream);
      micSrcRef.current.connect(analyserRef.current);

      const draw = () => {
        if (!canvasRef.current || !analyserRef.current) return;
        const c = canvasRef.current;
        const g = c.getContext('2d')!;
        const data = new Uint8Array(analyserRef.current.fftSize);
        analyserRef.current.getByteTimeDomainData(data);
        g.clearRect(0, 0, c.width, c.height);
        g.fillStyle = '#222';
        g.fillRect(0, 0, c.width, c.height);

        let sum = 0;
        for (let i = 0; i < data.length; i++) {
          const v = (data[i] - 128) / 128;
          sum += v * v;
        }
        const rms = Math.sqrt(sum / data.length);
        const level = Math.min(1, rms * 3);
        const barH = level * c.height;
        g.fillStyle = '#FC6C86';
        g.fillRect(0, c.height - barH, c.width, barH);
        rafRef.current = requestAnimationFrame(draw);
      };
      draw();
    } catch (error) {
      console.warn('오디오 분석기 설정 실패:', error);
    }
  };

  // cleanup 함수
  const cleanup = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (micSrcRef.current) micSrcRef.current.disconnect();
    if (analyserRef.current) analyserRef.current.disconnect();
    if (audioCtxRef.current) audioCtxRef.current.close();
    previewStreamRef.current?.getTracks().forEach((t) => t.stop());
  };

  // 카메라 켜기/끄기
  const handleCameraToggle = async () => {
    if (!previewStreamRef.current) return;

    const videoTrack = previewStreamRef.current.getVideoTracks()[0];

    if (isCameraOn) {
      // 카메라 끄기 - 트랙만 정지
      if (videoTrack) {
        videoTrack.stop();
        previewStreamRef.current.removeTrack(videoTrack);
      }
      setCameraOn(false);
    } else {
      // 카메라 켜기 - 새 비디오 트랙 추가
      try {
        const videoStream = await navigator.mediaDevices.getUserMedia({
          video: videoDeviceId ? { deviceId: { exact: videoDeviceId } } : true,
        });

        const newVideoTrack = videoStream.getVideoTracks()[0];
        if (newVideoTrack) {
          previewStreamRef.current.addTrack(newVideoTrack);

          // 비디오 엘리먼트 업데이트
          if (videoRef.current) {
            videoRef.current.srcObject = previewStreamRef.current;
            await videoRef.current.play().catch(() => {});
          }
        }
        setCameraOn(true);
      } catch (error) {
        console.error('카메라 켜기 실패:', error);
      }
    }
  };

  // 마이크 켜기/끄기
  const handleMicToggle = async () => {
    if (!previewStreamRef.current) return;

    const audioTrack = previewStreamRef.current.getAudioTracks()[0];

    if (isMicOn) {
      // 마이크 끄기 - 트랙만 정지
      if (audioTrack) {
        audioTrack.stop();
        previewStreamRef.current.removeTrack(audioTrack);
        // 오디오 분석기 연결 해제
        if (micSrcRef.current) {
          micSrcRef.current.disconnect();
          micSrcRef.current = null;
        }
      }
      setMicOn(false);
    } else {
      // 마이크 켜기 - 새 오디오 트랙 추가
      try {
        const audioStream = await navigator.mediaDevices.getUserMedia({
          audio: audioDeviceId ? { deviceId: { exact: audioDeviceId } } : true,
        });

        const newAudioTrack = audioStream.getAudioTracks()[0];
        if (newAudioTrack) {
          previewStreamRef.current.addTrack(newAudioTrack);

          // 오디오 분석기 다시 연결
          if (audioCtxRef.current && analyserRef.current) {
            micSrcRef.current = audioCtxRef.current.createMediaStreamSource(
              previewStreamRef.current,
            );
            micSrcRef.current.connect(analyserRef.current);
          }
        }
        setMicOn(true);
      } catch (error) {
        console.error('마이크 켜기 실패:', error);
      }
    }
  };

  // 디바이스 변경 처리
  const handleVideoDeviceChange = async (deviceId: string) => {
    setVideoDevice(deviceId || undefined);

    if (!isCameraOn || !previewStreamRef.current) return;

    try {
      // 기존 비디오 트랙 제거
      const oldVideoTrack = previewStreamRef.current.getVideoTracks()[0];
      if (oldVideoTrack) {
        oldVideoTrack.stop();
        previewStreamRef.current.removeTrack(oldVideoTrack);
      }

      // 새 비디오 트랙 추가
      const videoStream = await navigator.mediaDevices.getUserMedia({
        video: deviceId ? { deviceId: { exact: deviceId } } : true,
      });

      const newVideoTrack = videoStream.getVideoTracks()[0];
      if (newVideoTrack) {
        previewStreamRef.current.addTrack(newVideoTrack);

        if (videoRef.current) {
          videoRef.current.srcObject = previewStreamRef.current;
          await videoRef.current.play().catch(() => {});
        }
      }
    } catch (error) {
      console.error('비디오 디바이스 변경 실패:', error);
    }
  };

  const handleAudioDeviceChange = async (deviceId: string) => {
    setAudioDevice(deviceId || undefined);

    if (!isMicOn || !previewStreamRef.current) return;

    try {
      // 기존 오디오 트랙 제거
      const oldAudioTrack = previewStreamRef.current.getAudioTracks()[0];
      if (oldAudioTrack) {
        oldAudioTrack.stop();
        previewStreamRef.current.removeTrack(oldAudioTrack);
        if (micSrcRef.current) {
          micSrcRef.current.disconnect();
          micSrcRef.current = null;
        }
      }

      // 새 오디오 트랙 추가
      const audioStream = await navigator.mediaDevices.getUserMedia({
        audio: deviceId ? { deviceId: { exact: deviceId } } : true,
      });

      const newAudioTrack = audioStream.getAudioTracks()[0];
      if (newAudioTrack) {
        previewStreamRef.current.addTrack(newAudioTrack);

        // 오디오 분석기 다시 연결
        if (audioCtxRef.current && analyserRef.current) {
          micSrcRef.current = audioCtxRef.current.createMediaStreamSource(
            previewStreamRef.current,
          );
          micSrcRef.current.connect(analyserRef.current);
        }
      }
    } catch (error) {
      console.error('오디오 디바이스 변경 실패:', error);
    }
  };

  const enterMeeting = () => navigate(`/meeting/${roomId}`);

  const exitMeeting = () => {
    cleanup();
    previewStreamRef.current = null;
    setCameraOn(false);
    setMicOn(false);
    setVideoDevice(undefined);
    setAudioDevice(undefined);
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    navigate(`/mypage`);
  };

  return (
    <div className="w-full min-h-screen bg-my-black flex flex-col">
      {/* 상단 헤더 영역 */}
      <div className="flex items-center justify-between p-6">
        {/* 왼쪽 타이머 */}
        <div className="bg-watermelon rounded-3xl min-w-24 px-4 py-2 text-my-black text-center font-bold text-xl">
          <Timer
            endTime={room?.scheduledTime || null}
            onExpire={enterMeeting}
          />
        </div>

        {/* 중앙 제목 */}
        <h1 className="text-my-white text-2xl font-medium">
          카메라 / 오디오 상태 점검
        </h1>

        {/* 오른쪽 퇴장 버튼 */}
        <button
          onClick={exitMeeting}
          className="bg-watermelon hover:bg-watermelon text-my-black rounded-full w-12 h-12 flex items-center justify-center transition-colors"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8.25 9V5.25A2.25 2.25 0 0 1 10.5 3h6a2.25 2.25 0 0 1 2.25 2.25v13.5A2.25 2.25 0 0 1 16.5 21h-6a2.25 2.25 0 0 1-2.25-2.25V15m-3 0-3-3m0 0 3-3m-3 3H15"
            />
          </svg>
        </button>
      </div>

      {/* 메인 콘텐츠 영역 */}
      <div className="flex-1 flex flex-col xl:flex-row gap-6 p-6">
        {/* 비디오 프리뷰 영역 */}
        <div className="flex-1 flex flex-col items-center">
          <div className="w-full max-w-4xl">
            {permError ? (
              <div className="w-full aspect-video flex text-watermelon text-xl items-center justify-center text-center bg-my-black rounded-3xl border-2 border-watermelon">
                {permError}
              </div>
            ) : (
              <video
                ref={videoRef}
                playsInline
                muted
                className="w-full aspect-video object-cover rounded-3xl border-2 border-watermelon"
              />
            )}
          </div>
        </div>

        {/* 컨트롤 패널 */}
        <div className="h-full min-w-0 flex flex-col items-stretch justify-between gap-6">
          <div className="flex flex-col justify-between gap-3">
            <label className="block">
              <div className="mb-1 text-xl">카메라</div>
              <select
                value={videoDeviceId || ''}
                onChange={(e) => handleVideoDeviceChange(e.target.value)}
                className="w-full bg-my-black rounded-full p-2 pr-8 
                  ring-1 ring-watermelon focus:ring-2 focus:ring-watermelon outline-none
                "
              >
                <option value="">기본</option>
                {cams.map((d) => (
                  <option key={d.deviceId} value={d.deviceId}>
                    {d.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <div className="mb-1 text-xl">마이크</div>
              <select
                value={audioDeviceId || ''}
                onChange={(e) => handleAudioDeviceChange(e.target.value)}
                className="w-full bg-my-black rounded-full p-2 pr-8 
                  ring-1 ring-watermelon focus:ring-2 focus:ring-watermelon outline-none"
              >
                <option value="">기본</option>
                {mics.map((d) => (
                  <option key={d.deviceId} value={d.deviceId}>
                    {d.label}
                  </option>
                ))}
              </select>
            </label>

            <div>
              <label className="block mb-2 font-medium text-xl">
                마이크 입력 레벨
              </label>
              <canvas
                ref={canvasRef}
                width={220}
                height={30}
                className="w-full bg-gray-700 rounded-3xl border border-watermelon"
              />
            </div>
          </div>

          {/* 하단 컨트롤 버튼들 */}
          <div className="flex justify-center space-x-4">
            <button
              onClick={handleCameraToggle}
              className={`w-16 h-16 rounded-full border-2 border-watermelon flex items-center justify-center bg-watermelon`}
            >
              <svg
                className="w-8 h-8 text-my-black"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                {isCameraOn ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="m15.75 10.5 4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M12 18.75H4.5a2.25 2.25 0 0 1-2.25-2.25V9m12.841 9.091L16.5 19.5m-1.409-1.409c.407-.407.659-.97.659-1.591v-9a2.25 2.25 0 0 0-2.25-2.25h-9c-.621 0-1.184.252-1.591.659m12.182 12.182L2.909 5.909M1.5 4.5l1.409 1.409"
                  />
                )}
              </svg>
            </button>
            <button
              onClick={handleMicToggle}
              className={`w-16 h-16 rounded-full border-2 border-watermelon flex items-center justify-center bg-watermelon`}
            >
              <svg
                className="w-8 h-8 text-my-black"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                {isMicOn ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 0 1-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 0 0-1.091-.852H4.5A2.25 2.25 0 0 0 2.25 4.5v2.25Z"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15.75 3.75 18 6m0 0 2.25 2.25M18 6l2.25-2.25M18 6l-2.25 2.25m1.5 13.5c-8.284 0-15-6.716-15-15V4.5A2.25 2.25 0 0 1 4.5 2.25h1.372c.516 0 .966.351 1.091.852l1.106 4.423c.11.44-.054.902-.417 1.173l-1.293.97a1.062 1.062 0 0 0-.38 1.21 12.035 12.035 0 0 0 7.143 7.143c.441.162.928-.004 1.21-.38l.97-1.293a1.125 1.125 0 0 1 1.173-.417l4.423 1.106c.5.125.852.575.852 1.091V19.5a2.25 2.25 0 0 1-2.25 2.25h-2.25Z"
                  />
                )}
              </svg>
            </button>
            <FilledButton
              label="회의 입장"
              onClick={enterMeeting}
              size="text-lg px-4"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
