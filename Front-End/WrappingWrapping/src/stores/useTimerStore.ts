// src/stores/useTimerStore.ts

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface TimerState {
  countdown: number;
  currentSpeakerIndex: number;
  isPresentationActive: boolean;
  meetingCompleted: boolean;
  meetingStartedAt: string | null;
  roomId: string | null;
  lastUpdateTime: number;
}

interface TimerActions {
  setCountdown: (countdown: number | ((prev: number) => number)) => void;
  setCurrentSpeakerIndex: (index: number) => void;
  setIsPresentationActive: (active: boolean) => void;
  setMeetingCompleted: (completed: boolean) => void;
  setMeetingStartedAt: (startedAt: string) => void;
  setRoomId: (roomId: string) => void;
  updateLastUpdateTime: () => void;
  resetTimer: () => void;
  initializeTimer: (roomId: string, startedAt: string) => void;
  clearAllData: () => void; // 새로운 회의 시작 시 모든 데이터 초기화
}

export const useTimerStore = create<TimerState & TimerActions>()(
  persist(
    (set, get) => ({
      // 초기 상태
      countdown: 600, // 10분
      currentSpeakerIndex: 0,
      isPresentationActive: false,
      meetingCompleted: false,
      meetingStartedAt: null,
      roomId: null,
      lastUpdateTime: Date.now(),

      // 액션들
      setCountdown: (countdown) => {
        const newCountdown = typeof countdown === 'function' ? countdown(get().countdown) : countdown;
        console.log('setCountdown 호출:', get().countdown, '->', newCountdown);
        set((state) => ({ 
          countdown: newCountdown,
          lastUpdateTime: Date.now() // setCountdown과 함께 lastUpdateTime 업데이트
        }));
      },
      setCurrentSpeakerIndex: (index) => {
        console.log('setCurrentSpeakerIndex 호출:', get().currentSpeakerIndex, '->', index);
        set({ 
          currentSpeakerIndex: index,
          lastUpdateTime: Date.now() // setCurrentSpeakerIndex와 함께 lastUpdateTime 업데이트
        });
      },
      setIsPresentationActive: (active) => {
        console.log('setIsPresentationActive 호출:', get().isPresentationActive, '->', active);
        set({ 
          isPresentationActive: active,
          lastUpdateTime: Date.now() // setIsPresentationActive와 함께 lastUpdateTime 업데이트
        });
      },
      setMeetingCompleted: (completed) => set({ meetingCompleted: completed }),
      setMeetingStartedAt: (startedAt) => set({ meetingStartedAt: startedAt }),
      setRoomId: (roomId) => set({ roomId }),
      updateLastUpdateTime: () => set({ lastUpdateTime: Date.now() }),
      
      resetTimer: () => set({
        countdown: 600, // 10분
        currentSpeakerIndex: 0,
        isPresentationActive: false,
        meetingCompleted: false,
        meetingStartedAt: null,
        roomId: null,
        lastUpdateTime: Date.now(),
      }),

      initializeTimer: (roomId, startedAt) => {
        const currentState = get();
        
        // 같은 방이거나 처음 입장하는 경우에만 상태 설정
        if (!currentState.roomId || currentState.roomId === roomId) {
          console.log('타이머 초기화 - 주제 읽기 모드로 시작');
          set({
            roomId,
            meetingStartedAt: startedAt,
            countdown: 600, // 10분으로 초기화
            isPresentationActive: false, // 무조건 주제 읽기 모드로 시작
            currentSpeakerIndex: 0,
            lastUpdateTime: Date.now(),
          });
        }
        // 다른 방으로 이동하는 경우는 상태를 건드리지 않음 (새로고침 방지)
      },

      clearAllData: () => {
        console.log('모든 타이머 데이터 초기화');
        set({
          countdown: 600, // 10분
          currentSpeakerIndex: 0,
          isPresentationActive: false,
          meetingCompleted: false,
          meetingStartedAt: null,
          roomId: null,
          lastUpdateTime: Date.now(),
        });
      },
    }),
    {
      name: 'timer-storage',
      partialize: (state) => ({
        countdown: state.countdown,
        currentSpeakerIndex: state.currentSpeakerIndex,
        isPresentationActive: state.isPresentationActive,
        meetingCompleted: state.meetingCompleted,
        meetingStartedAt: state.meetingStartedAt,
        roomId: state.roomId,
        lastUpdateTime: state.lastUpdateTime,
      }),
      // localStorage 사용 (브라우저 탭별로 독립)
      storage: {
        getItem: (name) => {
          try {
            const item = localStorage.getItem(name);
            return item ? JSON.parse(item) : null;
          } catch {
            return null;
          }
        },
        setItem: (name, value) => {
          try {
            localStorage.setItem(name, JSON.stringify(value));
          } catch {
            // 에러 무시
          }
        },
        removeItem: (name) => {
          try {
            localStorage.removeItem(name);
          } catch {
            // 에러 무시
          }
        },
      },
      // 상태 복원 시 초기화 방지
      onRehydrateStorage: () => (state) => {
        console.log('타이머 상태 복원됨:', state);
      },
    }
  )
);
