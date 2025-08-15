// src/contexts/RoomContext.tsx

import React, {
  createContext,
  useContext,
  useCallback,
  ReactNode,
} from 'react';
import { useNavigate } from 'react-router-dom';
import { Room } from 'livekit-client';
import { useRoomStore } from '../stores/useRoomStore';
import { useMediaStore } from '../stores/useMediaStore';

interface RoomContextType {
  leaveRoom: (
    liveKitRoom?: Room | null,
    isRecording?: boolean,
    manualStopRecording?: () => void,
  ) => Promise<void>;
}

const RoomContext = createContext<RoomContextType | undefined>(undefined);

interface RoomProviderProps {
  children: ReactNode;
}

export const RoomProvider: React.FC<RoomProviderProps> = ({ children }) => {
  const navigate = useNavigate();

  const leaveRoom = useCallback(
    async (
      liveKitRoom?: Room | null,
      isRecording?: boolean,
      manualStopRecording?: () => void,
    ) => {
      try {
        console.log('🚪 방 나가기 시작...');

        // 1. 녹음 중이면 중지
        if (isRecording && manualStopRecording) {
          manualStopRecording();
          console.log('✅ 녹음 중지 완료');
        }

        // 2. LiveKit 연결 해제
        if (liveKitRoom) {
          await liveKitRoom.disconnect();
          console.log('✅ LiveKit 연결 해제 완료');
        }

        // 3. 방 스토어 초기화
        const roomStore = useRoomStore.getState();
        roomStore.clearRoom();
        console.log('✅ 방 스토어 초기화 완료');

        // 4. 미디어 스토어 초기화 (선택사항 - waiting에서 하는 것처럼)
        const mediaStore = useMediaStore.getState();
        mediaStore.setCameraOn(false);
        mediaStore.setMicOn(false);
        mediaStore.setVideoDevice(undefined);
        mediaStore.setAudioDevice(undefined);
        console.log('✅ 미디어 스토어 초기화 완료');

        console.log('✅ 방 나가기 완료');

        // 5. 마이페이지로 이동
        navigate('/mypage');
      } catch (error) {
        console.error('❌ 방 나가기 실패:', error);
        // 실패해도 페이지는 이동
        navigate('/mypage');
      }
    },
    [navigate],
  );

  return (
    <RoomContext.Provider value={{ leaveRoom }}>
      {children}
    </RoomContext.Provider>
  );
};

export const useRoomContext = () => {
  const context = useContext(RoomContext);
  if (context === undefined) {
    throw new Error('useRoomContext must be used within a RoomProvider');
  }
  return context;
};
