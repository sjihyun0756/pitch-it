import { useEffect, useCallback, useRef } from 'react';
import { useTimerStore } from '../stores/useTimerStore';

const MEETING_DURATION_SECONDS = 300; // 10분
const PRESENTATION_DURATION_SECONDS = 60; // 5분

export const useTimer = (order: number[]) => {
  const {
    countdown,
    currentSpeakerIndex,
    isPresentationActive,
    meetingCompleted,
    meetingStartedAt,
    roomId,
    setCountdown,
    setCurrentSpeakerIndex,
    setIsPresentationActive,
  } = useTimerStore();

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // 상태 최신화를 위한 ref
  const currentSpeakerIndexRef = useRef(currentSpeakerIndex);
  const isPresentationActiveRef = useRef(isPresentationActive);
  const orderRef = useRef(order);

  currentSpeakerIndexRef.current = currentSpeakerIndex;
  isPresentationActiveRef.current = isPresentationActive;
  orderRef.current = order;

  // 메인 타이머: countdown 의존성 제거, 필요한 상태만 넣음
  useEffect(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    if (countdown <= 0) return;

    timerRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          if (!isPresentationActiveRef.current) {
            // 주제 읽기 완료 → 발표 모드 전환
            if (orderRef.current.length > 0) {
              setIsPresentationActive(true);
              setCurrentSpeakerIndex(0);
              return PRESENTATION_DURATION_SECONDS;
            }
            return 0; // 발표자가 없으면 종료
          } else {
            // 발표자 시간 종료 → 다음 발표자 전환
            const nextSpeakerIndex = currentSpeakerIndexRef.current + 1;
            if (nextSpeakerIndex >= orderRef.current.length) {
              setCurrentSpeakerIndex(0);
              return PRESENTATION_DURATION_SECONDS;
            } else {
              setCurrentSpeakerIndex(nextSpeakerIndex);
              return PRESENTATION_DURATION_SECONDS;
            }
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isPresentationActive, currentSpeakerIndex, order.length, setCountdown, setIsPresentationActive, setCurrentSpeakerIndex]);

  // 타이머 상태 복원 (필요시 호출)
  const restoreTimerState = useCallback(() => {
    if (!meetingStartedAt || !roomId) return;

    const now = new Date();
    const startedTime = new Date(meetingStartedAt);
    const elapsedSeconds = Math.floor((now.getTime() - startedTime.getTime()) / 1000);

    if (elapsedSeconds < 60) {
      setCountdown(MEETING_DURATION_SECONDS);
      setIsPresentationActive(false);
      setCurrentSpeakerIndex(0);
      return;
    }

    if (elapsedSeconds >= MEETING_DURATION_SECONDS) {
      if (order.length > 0) {
        setIsPresentationActive(true);
        const presentationElapsed = elapsedSeconds - MEETING_DURATION_SECONDS;
        const currentSpeakerElapsed = Math.floor(presentationElapsed / PRESENTATION_DURATION_SECONDS);
        const remainingInCurrentSpeaker = PRESENTATION_DURATION_SECONDS - (presentationElapsed % PRESENTATION_DURATION_SECONDS);
        if (currentSpeakerElapsed < order.length) {
          setCurrentSpeakerIndex(currentSpeakerElapsed);
          setCountdown(Math.max(remainingInCurrentSpeaker, 1));
        } else {
          setCurrentSpeakerIndex(0);
          setCountdown(PRESENTATION_DURATION_SECONDS);
        }
      } else {
        setIsPresentationActive(false);
        setCurrentSpeakerIndex(0);
        setCountdown(0);
      }
    } else {
      const remaining = Math.max(MEETING_DURATION_SECONDS - elapsedSeconds, 1);
      setCountdown(remaining);
      setIsPresentationActive(false);
      setCurrentSpeakerIndex(0);
    }
  }, [meetingStartedAt, roomId, order.length, setCountdown, setIsPresentationActive, setCurrentSpeakerIndex]);

  // 타이머 초기화 (컴포넌트에서 호출)
  const initializeTimer = useCallback((_roomId: string, startedAt: string) => {
    const now = new Date();
    const startedTime = new Date(startedAt);
    const elapsedSeconds = Math.floor((now.getTime() - startedTime.getTime()) / 1000);

    if (elapsedSeconds < 60) {
      setCountdown(MEETING_DURATION_SECONDS);
      setIsPresentationActive(false);
      setCurrentSpeakerIndex(0);
      return;
    }

    if (elapsedSeconds >= MEETING_DURATION_SECONDS) {
      if (order.length > 0) {
        setIsPresentationActive(true);
        const presentationElapsed = elapsedSeconds - MEETING_DURATION_SECONDS;
        const currentSpeakerElapsed = Math.floor(presentationElapsed / PRESENTATION_DURATION_SECONDS);
        const remainingInCurrentSpeaker = PRESENTATION_DURATION_SECONDS - (presentationElapsed % PRESENTATION_DURATION_SECONDS);
        if (currentSpeakerElapsed < order.length) {
          setCurrentSpeakerIndex(currentSpeakerElapsed);
          setCountdown(Math.max(remainingInCurrentSpeaker, 1));
        } else {
          setCurrentSpeakerIndex(0);
          setCountdown(PRESENTATION_DURATION_SECONDS);
        }
      } else {
        setIsPresentationActive(false);
        setCurrentSpeakerIndex(0);
        setCountdown(0);
      }
    } else {
      const remaining = Math.max(MEETING_DURATION_SECONDS - elapsedSeconds, 1);
      setCountdown(remaining);
      setIsPresentationActive(false);
      setCurrentSpeakerIndex(0);
    }
  }, [order.length, setCountdown, setIsPresentationActive, setCurrentSpeakerIndex]);

  return {
    countdown,
    currentSpeakerIndex,
    isPresentationActive,
    meetingCompleted,
    restoreTimerState,
    initializeTimer,
  };
};
