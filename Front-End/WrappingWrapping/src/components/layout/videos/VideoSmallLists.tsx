import { useEffect, useRef } from 'react';
import type { VideoTrackInfo } from '../../../types/interfaces/rooms';

interface VideoSmallListsProps {
  videoTracks: VideoTrackInfo[];
}

const VideoSmallLists = ({ videoTracks }: VideoSmallListsProps) => {
  return (
    <div>
      <h3>다른 참가자들 ({videoTracks.length})</h3>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        {videoTracks.map((track) => (
          <VideoSmallItem key={track.trackSid} track={track} />
        ))}
      </div>
    </div>
  );
};

// 개별 비디오 아이템 컴포넌트
const VideoSmallItem = ({ track }: { track: VideoTrackInfo }) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!videoRef.current || !track.track) return;

    track.track.attach(videoRef.current);
    return () => track.track.detach();
  }, [track.track]);

  return (
    <div className="mb-4">
      <div style={{ fontSize: 12, marginBottom: 4 }}>
        {track.participantIdentity}
      </div>
      <video
        ref={videoRef}
        className="w-[150px] h-[100px] scale-x-[-1] bg-black rounded"
        style={{ objectFit: 'cover' }}
        autoPlay
        playsInline
        muted
      />
    </div>
  );
};

export default VideoSmallLists;
