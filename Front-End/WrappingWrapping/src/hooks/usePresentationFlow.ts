// src/hooks/usePresentationFlow.ts
import { useState, useCallback, useMemo, useRef } from 'react';

const REQUIREMENT_DISPLAY_TIME = 10 * 1000;
const PRESENTATION_TIME = 20 * 1000;
const PRESENTER_PREPARATION_TIME = 5 * 1000; // 5초 준비 시간

interface UsePresentationFlowProps {
  order: string[];
}

export const usePresentationFlow = ({ order }: UsePresentationFlowProps) => {
  const [showRequirements, setShowRequirements] = useState(true);
  const [currentPresenterIndex, setCurrentPresenterIndex] = useState(0);
  const [presentationStartTime, setPresentationStartTime] = useState<
    number | null
  >(null);
  const [isPreparationPhase, setIsPreparationPhase] = useState(false);
  const [preparationEndTime, setPreparationEndTime] = useState<string | null>(
    null,
  );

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
    setIsPreparationPhase(true);
    const endTime = Date.now() + PRESENTER_PREPARATION_TIME;
    setPreparationEndTime(new Date(endTime).toISOString());
  }, []);

  const handleRequirementExpire = useCallback(() => {
    setShowRequirements(false);
    setIsPreparationPhase(true);
    const endTime = Date.now() + PRESENTER_PREPARATION_TIME;
    setPreparationEndTime(new Date(endTime).toISOString());
  }, []);

  const handlePreparationComplete = useCallback(() => {
    setIsPreparationPhase(false);
    setPreparationEndTime(null);
    setPresentationStartTime(Date.now());
  }, []);

  const handlePresentationExpire = useCallback(() => {
    if (!isLastPresenter) {
      setCurrentPresenterIndex((prev) => prev + 1);
      setIsPreparationPhase(true);
      const endTime = Date.now() + PRESENTER_PREPARATION_TIME;
      setPreparationEndTime(new Date(endTime).toISOString());
    }
  }, [isLastPresenter]);

  const nextPresenter = useCallback(() => {
    if (!isLastPresenter) {
      setCurrentPresenterIndex((prev) => prev + 1);
      setIsPreparationPhase(true);
      const endTime = Date.now() + PRESENTER_PREPARATION_TIME;
      setPreparationEndTime(new Date(endTime).toISOString());
    }
  }, [isLastPresenter]);

  return {
    showRequirements,
    currentPresenterIndex,
    currentPresenter,
    requirementEndTime,
    presentationEndTime,
    isLastPresenter,
    isPreparationPhase,
    preparationEndTime,
    skipToVideo,
    handleRequirementExpire,
    handlePreparationComplete,
    handlePresentationExpire,
    nextPresenter,
  };
};
