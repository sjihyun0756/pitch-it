// src/pages/room/RoomWaiting.tsx
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMediaStore } from '../../stores/useMediaStore';
import FilledButton from '../../components/common/FilledButton';
import { theme } from '../../styles/theme';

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

  // 장치 나열 + 권한 요청 + 프리뷰/레벨계 구성
  useEffect(() => {
    let mounted = true;
    const setup = async () => {
      try {
        // 권한 요청 (초기 장치 모름 → 기본값으로 요청)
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

        // 장치 목록
        const devices = await navigator.mediaDevices.enumerateDevices();
        setCams(
          devices
            .filter((d) => d.kind === 'videoinput')
            .map((d) => ({ deviceId: d.deviceId, label: d.label || 'Camera' })),
        );
        setMics(
          devices
            .filter((d) => d.kind === 'audioinput')
            .map((d) => ({
              deviceId: d.deviceId,
              label: d.label || 'Microphone',
            })),
        );

        // 마이크 레벨 미터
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
          // 단순 RMS 바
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
      } catch (e: any) {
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

  // 장치 변경 시 프리뷰 스트림 갱신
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
        // 기존 스트림 정리
        previewStreamRef.current?.getTracks().forEach((t) => t.stop());
        previewStreamRef.current = stream;

        // 비디오 프리뷰 교체
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        // 마이크 레벨계 입력 교체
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
    // 카메라/마이크 on/off 또는 deviceId 바뀔 때마다 반영
    applyDevices();
  }, [isCameraOn, isMicOn, videoDeviceId, audioDeviceId]);

  const enterMeeting = () => navigate(`/meeting/${roomId}`);

  return (
    <div style={{ padding: 24, display: 'grid', gap: 16 }}>
      <h2>대기실 - 장치 확인</h2>
      {permError && <p style={{ color: 'tomato' }}>{permError}</p>}

      <div
        style={{ display: 'grid', gridTemplateColumns: '1fr 240px', gap: 16 }}
      >
        {/* 비디오 프리뷰 */}
        <div>
          <video
            ref={videoRef}
            playsInline
            muted
            className="w-[100%] rounded-lg scale-x-[-1]"
          />
        </div>

        {/* 컨트롤 패널 */}
        <div className="grid gap-4">
          <label>
            카메라
            <select
              value={videoDeviceId || ''}
              onChange={(e) => setVideoDevice(e.target.value || undefined)}
              className="w-[100%] bg-my-black"
            >
              <option value="">기본</option>
              {cams.map((d) => (
                <option key={d.deviceId} value={d.deviceId}>
                  {d.label}
                </option>
              ))}
            </select>
          </label>

          <label>
            마이크
            <select
              value={audioDeviceId || ''}
              onChange={(e) => setAudioDevice(e.target.value || undefined)}
              className="w-[100%] bg-my-black"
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
            <label style={{ display: 'block', marginBottom: 6 }}>
              마이크 입력 레벨
            </label>
            <canvas
              ref={canvasRef}
              width={220}
              height={30}
              className="w-[100%] bg-my-black rounded-lg"
            />
          </div>

          <div className="flex justify-between items-center">
            <label>
              <input
                type="checkbox"
                checked={isCameraOn}
                onChange={(e) => setCameraOn(e.target.checked)}
              />{' '}
              카메라 켜기
            </label>
            <label>
              <input
                type="checkbox"
                checked={isMicOn}
                onChange={(e) => setMicOn(e.target.checked)}
              />{' '}
              마이크 켜기
            </label>
          </div>

          <FilledButton onClick={enterMeeting} label={'회의 입장'} />
        </div>
      </div>

      <small style={{ opacity: 0.7 }}>
        * 일부 브라우저에서는 오디오 출력 장치 전환에 <code>setSinkId</code>{' '}
        지원이 필요합니다(HTTPS 권장).
      </small>
    </div>
  );
}
