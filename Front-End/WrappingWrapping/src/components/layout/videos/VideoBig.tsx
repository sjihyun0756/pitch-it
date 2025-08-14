import { useEffect, useRef } from 'react';
import { LocalVideoTrack, RemoteVideoTrack } from 'livekit-client';
import { getIndexByParticipantId } from '../../../utils/roomUtils';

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
      <div className="flex gap-1">
        {presenterName && (
          <h3 className="mb-2">
            발표자: {getIndexByParticipantId(presenterName) + 1}
          </h3>
        )}
        {localTrack && <span className="text-watermelon font-bold"> (나)</span>}
      </div>
      <video
        ref={videoRef}
        className="w-full max-w-[800px] rounded-2xl scale-x-[-1]"
        autoPlay
        playsInline
        muted={!!localTrack} // 로컬 트랙일 때 음소거
      />
    </div>
  );
};

export default VideoBig;
