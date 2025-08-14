// src/hooks/usePresentationFlow.ts

import { useState, useCallback, useMemo, useRef } from 'react';

const REQUIREMENT_DISPLAY_TIME = 10 * 1000; // TODO: 10분으로 수정 필요
const PRESENTATION_TIME = 10 * 1000; // TODO: 5분으로 수정 필요

interface UsePresentationFlowProps {
  order: string[];
}

export const usePresentationFlow = ({ order }: UsePresentationFlowProps) => {
  const [showRequirements, setShowRequirements] = useState(true);
  const [currentPresenterIndex, setCurrentPresenterIndex] = useState(0);
  const [presentationStartTime, setPresentationStartTime] = useState<
    number | null
  >(null);

  const startTimeRef = useRef<number>(Date.now());

  const currentPresenter = useMemo(() => {
    if (order.length === 0) return null;
    return order[currentPresenterIndex];
  }, [order, currentPresenterIndex]);

  const requirementEndTime = useMemo(
    () =>
      new Date(startTimeRef.current + REQUIREMENT_DISPLAY_TIME).toISOString(),
    [],
  );

  const presentationEndTime = useMemo(() => {
    if (!presentationStartTime) return null;
    return new Date(presentationStartTime + PRESENTATION_TIME).toISOString();
  }, [presentationStartTime]);

  const isLastPresenter = useMemo(
    () => currentPresenterIndex >= order.length - 1,
    [currentPresenterIndex, order.length],
  );

  const skipToVideo = useCallback(() => {
    setShowRequirements(false);
    setPresentationStartTime(Date.now());
  }, []);

  const handleRequirementExpire = useCallback(() => {
    setShowRequirements(false);
    setPresentationStartTime(Date.now());
  }, []);

  const handlePresentationExpire = useCallback(() => {
    if (!isLastPresenter) {
      setCurrentPresenterIndex((prev) => prev + 1);
      setPresentationStartTime(Date.now());
    }
  }, [isLastPresenter]);

  const nextPresenter = useCallback(() => {
    if (!isLastPresenter) {
      setCurrentPresenterIndex((prev) => prev + 1);
      setPresentationStartTime(Date.now());
    }
  }, [isLastPresenter]);

  return {
    showRequirements,
    currentPresenterIndex,
    currentPresenter,
    requirementEndTime,
    presentationEndTime,
    isLastPresenter,
    skipToVideo,
    handleRequirementExpire,
    handlePresentationExpire,
    nextPresenter,
  };
};
