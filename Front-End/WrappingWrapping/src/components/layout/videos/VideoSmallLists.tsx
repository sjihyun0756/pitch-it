import type { TrackInfo } from '../../../types/interfaces/rooms';

interface VideoSmallListsProps {
  remoteTracks: TrackInfo[];
}

const VideoSmallLists = ({ remoteTracks }: VideoSmallListsProps) => {
  return (
    <div>
      <h3>다른 참가자들 ({remoteTracks.length / 2})</h3>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        {remoteTracks.map((remoteTrack) => (
          <div key={remoteTrack.trackPublication.trackSid} className="mb-4">
            {remoteTrack.trackPublication.kind === 'video' ? (
              <video
                ref={(videoElement) => {
                  if (videoElement && remoteTrack.trackPublication.videoTrack) {
                    remoteTrack.trackPublication.videoTrack.attach(
                      videoElement,
                    );
                  }
                }}
                className="w-[100px] scale-x-[-1]"
                autoPlay
              />
            ) : (
              ''
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default VideoSmallLists;
