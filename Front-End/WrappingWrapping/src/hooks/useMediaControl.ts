// src/hooks/useMediaControl.ts

import { useState, useCallback, useEffect } from 'react';

interface MediaControlState {
  isMicOn: boolean;
  isVideoOn: boolean;
  isSpeakerOn: boolean;
}

interface UseMediaControlProps {
  localStream: MediaStream | null;
}

export const useMediaControl = ({ localStream }: UseMediaControlProps) => {
  const [mediaState, setMediaState] = useState<MediaControlState>({
    isMicOn: true,
    isVideoOn: true,
    isSpeakerOn: true,
  });

  // 초기 상태 동기화
  useEffect(() => {
    if (localStream) {
      const audioTracks = localStream.getAudioTracks();
      const videoTracks = localStream.getVideoTracks();

      setMediaState({
        isMicOn: audioTracks.length > 0 && audioTracks[0].enabled,
        isVideoOn: videoTracks.length > 0 && videoTracks[0].enabled,
        isSpeakerOn: true,
      });
    }
  }, [localStream]);

  const toggleMic = useCallback(() => {
    if (!localStream) return;

    const audioTracks = localStream.getAudioTracks();
    audioTracks.forEach((track) => {
      track.enabled = !track.enabled;
    });

    setMediaState((prev) => ({
      ...prev,
      isMicOn: !prev.isMicOn,
    }));
  }, [localStream]);

  const toggleVideo = useCallback(() => {
    if (!localStream) return;

    const videoTracks = localStream.getVideoTracks();
    videoTracks.forEach((track) => {
      track.enabled = !track.enabled;
    });

    setMediaState((prev) => ({
      ...prev,
      isVideoOn: !prev.isVideoOn,
    }));
  }, [localStream]);

  const toggleSpeaker = useCallback(() => {
    // 스피커 제어는 브라우저 정책상 제한적
    // 볼륨 조절이나 mute 처리만 가능
    setMediaState((prev) => ({
      ...prev,
      isSpeakerOn: !prev.isSpeakerOn,
    }));
  }, []);

  const setMicEnabled = useCallback(
    (enabled: boolean) => {
      if (!localStream) return;

      const audioTracks = localStream.getAudioTracks();
      audioTracks.forEach((track) => {
        track.enabled = enabled;
      });

      setMediaState((prev) => ({
        ...prev,
        isMicOn: enabled,
      }));
    },
    [localStream],
  );

  const setVideoEnabled = useCallback(
    (enabled: boolean) => {
      if (!localStream) return;

      const videoTracks = localStream.getVideoTracks();
      videoTracks.forEach((track) => {
        track.enabled = enabled;
      });

      setMediaState((prev) => ({
        ...prev,
        isVideoOn: enabled,
      }));
    },
    [localStream],
  );

  return {
    ...mediaState,
    toggleMic,
    toggleVideo,
    toggleSpeaker,
    setMicEnabled,
    setVideoEnabled,
  };
};
