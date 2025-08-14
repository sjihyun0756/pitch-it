// src/components/room/VideoMeetingScreen.tsx

import { RefObject } from 'react';
import VideoBig from '../layout/videos/VideoBig';
import VideoSmallLists from '../layout/videos/VideoSmallLists';
import Timer from '../common/Timer';
import type { VideoTrackInfo } from '../../types/interfaces/rooms';
import { LocalVideoTrack, RemoteVideoTrack } from 'livekit-client';
import { PreparationOverlay } from '../room/PreparationOverlayProps';

interface VideoMeetingScreenProps {
  roomId: string;
  presentationEndTime: string | null;
  onPresentationExpire: () => void;

  // 발표자 관련
  currentPresenter: string | null;
  isMyTurn: boolean;
  isLastPresenter: boolean;
  onNextPresenter: () => void;

  // 사용자 식별
  myKey: string;

  // 비디오 트랙 관련
  presenterVideoTrack: {
    type: 'local' | 'remote';
    track: LocalVideoTrack | RemoteVideoTrack | null;
  } | null;
  otherVideoTracks: VideoTrackInfo[];

  // 오디오 싱크 참조
  audioSinkRef: RefObject<HTMLDivElement | null>;

  isPreparationPhase: boolean;
  preparationEndTime: string | null;
  onPreparationComplete: () => void;
}

const VideoMeetingScreen = ({
  roomId,
  presentationEndTime,
  onPresentationExpire,
  currentPresenter,
  isMyTurn,
  isLastPresenter,
  onNextPresenter,
  myKey,
  presenterVideoTrack,
  otherVideoTracks,
  audioSinkRef,
  isPreparationPhase,
  preparationEndTime,
  onPreparationComplete,
}: VideoMeetingScreenProps) => {
  return (
    <div>
      <div className="relative h-screen">
        {/* 타이머 */}
        <div className="sticky top-0 h-24 bg-my-black flex justify-between items-center px-8 z-50">
          <span className="text-2xl w-[100px] bg-watermelon rounded-full p-2 text-center font-bold">
            <Timer
              endTime={presentationEndTime}
              onExpire={onPresentationExpire}
            />
          </span>
        </div>

        <div className="m-4">
          {/* 다음 발표자 버튼 */}
          {!isLastPresenter && isMyTurn && (
            <div style={{ marginBottom: 16 }}>
              <button
                onClick={onNextPresenter}
                style={{
                  marginTop: 8,
                  padding: '4px 8px',
                  backgroundColor: '#007bff',
                  color: 'white',
                  border: 'none',
                  borderRadius: 4,
                  cursor: 'pointer',
                }}
              >
                다음 발표자
              </button>
            </div>
          )}

          {/* 발표자 비디오 */}
          <VideoBig
            localTrack={
              presenterVideoTrack?.type === 'local'
                ? (presenterVideoTrack.track as LocalVideoTrack | null)
                : null
            }
            remoteTrack={
              presenterVideoTrack?.type === 'remote'
                ? (presenterVideoTrack.track as RemoteVideoTrack | null)
                : null
            }
            presenterName={currentPresenter}
          />

          {/* 다른 참가자들 비디오 */}
          <VideoSmallLists videoTracks={otherVideoTracks} myKey={myKey} />

          {/* 숨김 오디오 컨테이너 */}
          <div ref={audioSinkRef} className="sr-only" aria-hidden="true" />
        </div>
        {/* 발표 준비 오버레이 */}
        {isPreparationPhase && preparationEndTime && (
          <PreparationOverlay
            endTime={preparationEndTime}
            onComplete={onPreparationComplete}
            isMyTurn={isMyTurn}
          />
        )}
      </div>
    </div>
  );
};

export default VideoMeetingScreen;
