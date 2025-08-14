// src/pages/room/RoomWaiting.tsx
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMediaStore } from '../../stores/useMediaStore';
import FilledButton from '../../components/common/FilledButton';
import Checkbox from '../../components/common/Checkbox';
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

  return (
    <div className="w-full min-h-full py-8 justify-center flex flex-col items-center">
      <div className="flex flex-col w-full max-w-7xl h-full mx-auto px-4">
        <h2 className="w-full text-3xl text-center font-light mb-1">
          카메라와 마이크 상태를 확인해주세요.
        </h2>
        <div className="flex gap-2 text-2xl font-thin justify-center mb-4">
          <div>회의 시작까지</div>
          <Timer
            endTime={room?.scheduledTime || null}
            onExpire={enterMeeting}
          />
        </div>

        {/* 메인 레이아웃: 1열 -> md에서 (프리뷰 1fr | 패널 280px) */}
        <div className="w-full h-full min-h-fit grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_280px] gap-6 items-start">
          {/* 비디오 프리뷰 */}
          <div className="w-full h-full">
            {permError ? (
              <div className="w-full aspect-video flex text-watermelon text-xl items-center justify-center text-center bg-black/50 rounded-lg">
                {permError}
              </div>
            ) : (
              <video
                ref={videoRef}
                playsInline
                muted
                className="w-full aspect-video object-cover rounded-lg scale-x-[-1]"
              />
            )}
          </div>

          {/* 컨트롤 패널 */}
          <div className="h-full min-w-0 flex flex-col items-stretch justify-between gap-6">
            <div className="flex flex-col justify-between gap-3">
              <label className="block">
                <div className="mb-1">카메라</div>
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
                <div className="mb-1">마이크</div>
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
                <label className="block mb-1">마이크 입력 레벨</label>
                <canvas
                  ref={canvasRef}
                  width={220}
                  height={30}
                  className="w-full bg-my-black rounded-lg"
                />
              </div>

              <div className="flex md:justify-between items-center gap-8">
                <Checkbox
                  label="카메라 켜기"
                  checked={isCameraOn}
                  onChange={handleCameraToggle}
                />
                <Checkbox
                  label="마이크 켜기"
                  checked={isMicOn}
                  onChange={handleMicToggle}
                />
              </div>
            </div>

            <FilledButton
              onClick={enterMeeting}
              label="회의 입장"
              size="w-full h-10"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
