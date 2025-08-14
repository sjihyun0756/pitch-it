import { LocalVideoTrack } from 'livekit-client';

interface VideoBigProps {
  localTrack: LocalVideoTrack | null;
}

const VideoBig = ({ localTrack }: VideoBigProps) => {
  return (
    <div className="mb-4">
      <h3>내 비디오</h3>
      {localTrack ? (
        <video
          ref={(videoElement) => {
            if (videoElement && localTrack) {
              localTrack.attach(videoElement);
            }
          }}
          className="w-[300px] h-[200px] scale-x-[-1]"
          autoPlay
          muted
        />
      ) : (
        <div
          style={{
            width: 300,
            height: 200,
            border: '2px dashed gray',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          카메라 꺼짐
        </div>
      )}
    </div>
  );
};

export default VideoBig;
