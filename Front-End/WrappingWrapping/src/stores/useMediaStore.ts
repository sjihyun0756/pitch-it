// stores/useMediaStore.ts
import { create } from 'zustand';

interface MediaStore {
  localStreamRef: { current: MediaStream | null };
  isStreamInitialized: boolean;
  initializeStream: () => Promise<MediaStream>;
  cleanUpStream: () => void;
  getStream: () => MediaStream | null;
}

export const useMediaStore = create<MediaStore>((set, get) => ({
  // 일반 객체로 ref 구현 (React.createRef 사용 X)
  localStreamRef: { current: null },
  isStreamInitialized: false,

  // 스트림 초기화
  initializeStream: async () => {
    const state = get();

    // 이미 스트림이 있으면 반환
    if (state.localStreamRef.current) {
      console.log('Stream already exists, returning existing stream');
      return state.localStreamRef.current;
    }

    try {
      console.log('Requesting media devices...');

      // 사용자 미디어 장치 접근 요청
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { min: 640, ideal: 1280, max: 1920 },
          height: { min: 480, ideal: 720, max: 1080 },
          frameRate: { ideal: 30, max: 60 },
        },
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      console.log('Media stream obtained:', stream.id);
      console.log(
        'Tracks:',
        stream.getTracks().map((t) => `${t.kind}: ${t.label}`),
      );

      // 스트림 저장
      set({
        localStreamRef: { current: stream },
        isStreamInitialized: true,
      });

      return stream;
    } catch (error) {
      console.error('Failed to get media devices:', error);
      throw error;
    }
  },

  // 스트림 정리
  cleanUpStream: () => {
    const state = get();
    if (state.localStreamRef.current) {
      console.log('Cleaning up media stream...');
      state.localStreamRef.current.getTracks().forEach((track) => {
        console.log(`Stopping track: ${track.kind}`);
        track.stop();
      });

      set({
        localStreamRef: { current: null },
        isStreamInitialized: false,
      });
    }
  },

  // 현재 스트림 가져오기
  getStream: () => {
    return get().localStreamRef.current;
  },
}));
