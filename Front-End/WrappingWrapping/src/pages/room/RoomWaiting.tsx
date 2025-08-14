// src/pages/room/RoomWaiting.tsx
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMediaStore } from '../../stores/useMediaStore';
import FilledButton from '../../components/common/FilledButton';
import PreviewFrame from '../../components/layout/videos/PreviewFrame';
import LinedButton from '../../components/common/LinedButton';
import ControlButtons from './ControlButtons';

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

  const [camButton, setCamButton] = useState<string>('카메라 켜기');
  const [micButton, setMicButton] = useState<string>('마이크 켜기');

  // 프리뷰용
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const previewStreamRef = useRef<MediaStream | null>(null);

  // 마이크 레벨계
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const micSrcRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const rafRef = useRef<number | null>(null);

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
      } catch (e) {
        console.error(e);
        setPermError('카메라/마이크 권한이 필요합니다.');
      }
    };

    setup();
    return () => {
      mounted = false;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (micSrcRef.current) micSrcRef.current.disconnect();
      if (analyserRef.current) analyserRef.current.disconnect();
      if (audioCtxRef.current) audioCtxRef.current.close();
      previewStreamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  useEffect(() => {
    const applyDevices = async () => {
      const constraints: MediaStreamConstraints = {
        video: isCameraOn
          ? videoDeviceId
            ? { deviceId: { exact: videoDeviceId } }
            : true
          : false,
        audio: isMicOn
          ? audioDeviceId
            ? { deviceId: { exact: audioDeviceId } }
            : true
          : false,
      };
      try {
        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        previewStreamRef.current?.getTracks().forEach((t) => t.stop());
        previewStreamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        if (audioCtxRef.current && analyserRef.current) {
          micSrcRef.current?.disconnect();
          micSrcRef.current =
            audioCtxRef.current.createMediaStreamSource(stream);
          micSrcRef.current.connect(analyserRef.current);
        }
      } catch (e) {
        console.warn('장치 적용 실패:', e);
      }
    };
    applyDevices();
  }, [isCameraOn, isMicOn, videoDeviceId, audioDeviceId]);

  const enterMeeting = () => navigate(`/meeting/${roomId}`);

  return (
    <div className="w-full min-h-full py-8 justify-center flex flex-col items-center">
      <div className="w-full max-w-7xl h-full mx-auto px-4">
        <h2 className="w-full text-2xl text-center font-semibold mb-6">
          카메라와 마이크 상태를 확인해주세요.
        </h2>

        {/* 메인 레이아웃: 1열 -> md에서 (프리뷰 1fr | 패널 280px) */}
        <div className="w-full h-full grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_280px] gap-6 items-start">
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
          <div className="min-w-0 grid gap-4">
            <label className="block">
              <div className="mb-1">카메라</div>
              <select
                value={videoDeviceId || ''}
                onChange={(e) => setVideoDevice(e.target.value || undefined)}
                className="w-full bg-my-black rounded-md p-2"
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
                onChange={(e) => setAudioDevice(e.target.value || undefined)}
                className="w-full bg-my-black rounded-md p-2"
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

            <div className="flex justify-between items-center gap-8">
              <ControlButtons
                camLabel={camButton}
                micLabel={micButton}
                isCameraOn={isCameraOn}
                isMicOn={isMicOn}
                toggleCamera={() => {
                  setCameraOn(!isCameraOn);
                  setCamButton(isCameraOn ? '카메라 켜기' : '카메라 끄기');
                }}
                toggleMic={() => {
                  setMicOn(!isMicOn);
                  setMicButton(isMicOn ? '마이크 켜기' : '마이크 끄기');
                }}
              />
            </div>

            <FilledButton
              onClick={enterMeeting}
              label="회의 입장"
              size="w-full h-8"
            />
          </div>
        </div>

        {/* <small className="block mt-4 opacity-70">
          * 일부 브라우저에서는 오디오 출력 장치 전환에 <code>setSinkId</code>{' '}
          지원이 필요합니다(HTTPS 권장).
        </small> */}
      </div>
    </div>
  );
}
