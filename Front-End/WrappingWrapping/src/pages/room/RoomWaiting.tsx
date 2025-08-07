import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MicOff, Mic, VideoOff, Video, LogOut } from 'lucide-react';
import { OverlayScrollbarsComponent } from 'overlayscrollbars-react';
import 'overlayscrollbars/overlayscrollbars.css';
import { theme } from '../../styles/theme';

const RoomWaiting = () => {
  const navigate = useNavigate();
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [videoOn, setVideoOn] = useState(true);
  const [audioOn, setAudioOn] = useState(true);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const myKey = 'user1';
  const [speakingVolumes, setSpeakingVolumes] = useState<
    Record<string, number>
  >({});

  const participants = [
    { id: 'user2', name: '2번 지원자' },
    { id: 'user3', name: '3번 지원자' },
    { id: 'user4', name: '4번 지원자' },
    { id: 'user5', name: '5번 지원자' },
  ];

  useEffect(() => {
    navigator.mediaDevices
      .getUserMedia({ video: true, audio: true })
      .then((stream) => {
        setLocalStream(stream);
        setupVoiceDetection(stream, myKey);
      })
      .catch((error) => {
        console.error('미디어 장치 접근 실패:', error);
      });
  }, []);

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

  const handleExit = () => navigate('/mypage');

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
        setLocalStream(updatedStream);
        if (localVideoRef.current)
          localVideoRef.current.srcObject = updatedStream;
        setVideoOn(true);
        setupVoiceDetection(updatedStream, myKey);
      } catch (error) {
        console.error('카메라 재시작 실패:', error);
      }
    }
  };

  return (
    <div
      className={`min-h-screen w-full bg-${theme.myBlack} text-${theme.myWhite} flex flex-col px-6 md:px-32`}
    >
      {/* 타이머 & 종료 버튼 */}
      <div className="flex justify-between items-center mb-8">
        <div
          className={`fixed left-5 top-5 bg-${theme.primary} text-${theme.myBlack} font-bold px-4 py-1 rounded-full text-xl`}
        >
          04:42
        </div>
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
      <div className="flex flex-col lg:flex-row flex-1">
        {/* 참가자 목록 */}
        <div className="w-full lg:w-[25%] order-2 lg:order-1 flex justify-center items-center">
          <OverlayScrollbarsComponent className="w-full overflow-x-auto">
            <div className="flex flex-row lg:flex-col gap-4 px-1 pb-2 justify-center">
              {participants.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-col items-center flex-shrink-0"
                >
                  <div
                    className={`border border-${theme.primary} rounded-2xl w-[150px] h-[90px] flex items-center justify-center ${getRingClass(speakingVolumes[p.id])}`}
                  >
                    <video
                      autoPlay
                      playsInline
                      className="w-full h-full object-cover rounded-2xl"
                    />
                  </div>
                  <span className="text-xs mt-2">{p.name}</span>
                </div>
              ))}
            </div>
          </OverlayScrollbarsComponent>
        </div>

        {/* 본인 비디오 */}
        <div className="flex-1 flex flex-col justify-center order-1">
          <p className="mb-5 text-xl md:text-2xl font-light text-center">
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

          {/* 컨트롤 버튼 */}
          <div className="flex justify-center mt-6 space-x-5 md:space-x-7">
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
