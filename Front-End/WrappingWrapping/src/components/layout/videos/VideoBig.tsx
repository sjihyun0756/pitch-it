import { useEffect, useRef } from 'react';
import { LocalVideoTrack, RemoteVideoTrack } from 'livekit-client';

interface VideoBigProps {
  localTrack?: LocalVideoTrack | RemoteVideoTrack | null;
  remoteTrack?: LocalVideoTrack | RemoteVideoTrack | null;
  presenterName?: string | null;
}

const VideoBig = ({
  localTrack,
  remoteTrack,
  presenterName,
}: VideoBigProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!videoRef.current) return;

    // 로컬 트랙 우선, 없으면 원격 트랙
    const track = localTrack || remoteTrack;

    if (track) {
      track.attach(videoRef.current);

      // cleanup 함수에서 detach 호출하되 반환값은 무시
      return () => {
        track.detach();
      };
    }
  }, [localTrack, remoteTrack]);

  return (
    <div style={{ marginBottom: 16 }}>
      {presenterName && (
        <h3 style={{ marginBottom: 8 }}>발표자: {presenterName}</h3>
      )}
      <video
        ref={videoRef}
        style={{
          width: '100%',
          maxWidth: 800,
          height: 450,
          backgroundColor: '#000',
          borderRadius: 8,
        }}
        autoPlay
        playsInline
        muted={!!localTrack} // 로컬 트랙일 때만 음소거
      />
    </div>
  );
};

export default VideoBig;
