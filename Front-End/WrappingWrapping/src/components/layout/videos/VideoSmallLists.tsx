import { useEffect, useRef } from 'react';
import type { VideoTrackInfo } from '../../../types/interfaces/rooms';
import { getIndexByParticipantId } from '../../../utils/roomUtils';

interface VideoSmallListsProps {
  videoTracks: VideoTrackInfo[];
}

const VideoSmallLists = ({ videoTracks }: VideoSmallListsProps) => {
  return (
    <div>
      <div className="flex flex-wrap gap-4 justify-center">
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
        {getIndexByParticipantId(track.participantIdentity) + 1}번 참가자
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
