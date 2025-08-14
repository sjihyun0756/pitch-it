// src/components/common/Timer.tsx

import { useEffect, useState } from 'react';

interface TimerProps {
  endTime: string | null;
}

const Timer = ({ endTime }: TimerProps) => {
  const [minute, setMinute] = useState<number | null>(null);
  const [second, setSecond] = useState<number | null>(null);

  useEffect(() => {
    if (!endTime) return;

    const interval = setInterval(() => {
      const currentTime = new Date().getTime();
      const targetTime = new Date(endTime).getTime();
      const timeRemain = Math.floor((targetTime - currentTime) / 1000);

      if (timeRemain <= 0) {
        setMinute(0);
        setSecond(0);
        clearInterval(interval);
        return;
      }

      const minuteRemaining = Math.floor(timeRemain / 60);
      const secondRemaining = timeRemain % 60;

      setMinute(minuteRemaining);
      setSecond(secondRemaining);
    }, 1000);

    return () => clearInterval(interval);
  }, [endTime]);

  return (
    <div>
      {minute !== null && second !== null ? (
        <span>{`${minute}:${second < 10 ? '0' : ''}${second}`}</span>
      ) : (
        <span>계산 중...</span>
      )}
    </div>
  );
};

export default Timer;
