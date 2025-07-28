import React, { useState, useEffect, useRef } from 'react';

interface SelectTimeProps {
  initialTime?: string;
  onSelect: (time: string) => void;
}

const ITEM_HEIGHT = 40;
const VISIBLE_ITEMS = 3;

const SelectTime: React.FC<SelectTimeProps> = ({
  initialTime = '12:00',
  onSelect,
}) => {
  const timeList = Array.from({ length: 48 }, (_, i) => {
    const h = Math.floor(i / 2)
      .toString()
      .padStart(2, '0');
    const m = i % 2 === 0 ? '00' : '30';
    return `${h}:${m}`;
  });

  const [selectedTime, setSelectedTime] = useState(initialTime);
  const scrollRef = useRef<HTMLDivElement>(null);
  const targetScroll = useRef(0); // 목표 스크롤 위치
  const isAnimating = useRef(false); // 애니메이션 중 여부

  /** 초기 위치를 선택 시간 중앙에 맞춤 */
  useEffect(() => {
    const idx = timeList.indexOf(initialTime);
    if (idx !== -1 && scrollRef.current) {
      const offset = (idx - 1) * ITEM_HEIGHT;
      scrollRef.current.scrollTop = offset;
      targetScroll.current = offset;
      setSelectedTime(initialTime);
    }
  }, [initialTime]);

  /** 휠 이벤트 - N번 휠을 빠르게 해도 부드럽게 누적 이동 */
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!scrollRef.current) return;

    const direction = e.deltaY > 0 ? 1 : -1;
    targetScroll.current += direction * ITEM_HEIGHT;

    // 범위 제한
    const maxScroll = (timeList.length - VISIBLE_ITEMS) * ITEM_HEIGHT;
    targetScroll.current = Math.max(
      0,
      Math.min(targetScroll.current, maxScroll),
    );

    // 부드러운 스크롤 애니메이션
    if (!isAnimating.current) {
      isAnimating.current = true;
      animateScroll();
    }
  };

  /** requestAnimationFrame으로 부드럽게 스크롤 */
  const animateScroll = () => {
    if (!scrollRef.current) return;
    const current = scrollRef.current.scrollTop;
    const diff = targetScroll.current - current;

    if (Math.abs(diff) < 1) {
      scrollRef.current.scrollTop = targetScroll.current;
      isAnimating.current = false;
      return;
    }

    scrollRef.current.scrollTop = current + diff * 0.2; // 보간 이동
    requestAnimationFrame(animateScroll);
  };

  /** 아이템 클릭 시 중앙 정렬 */
  const handleClick = (idx: number) => {
    if (!scrollRef.current) return;

    const centerOffset = (idx - 1) * ITEM_HEIGHT;
    targetScroll.current = centerOffset;
    scrollRef.current.scrollTo({ top: centerOffset, behavior: 'smooth' });
    setSelectedTime(timeList[idx]);
    onSelect(timeList[idx]);
  };

  return (
    <div className="bg-my-black p-3 rounded-3xl border border-watermelon w-100">
      <div
        className="relative overflow-hidden"
        style={{ height: `${ITEM_HEIGHT * VISIBLE_ITEMS}px` }}
      >
        {/* 중앙 가이드 라인 */}
        <div className="absolute top-[40px] left-5 right-10 border-t border-watermelon"></div>
        <div className="absolute top-[80px] left-5 right-10 border-t border-watermelon"></div>

        {/* 스크롤 영역 */}
        <div
          ref={scrollRef}
          onWheel={handleWheel}
          style={{
            height: `${ITEM_HEIGHT * VISIBLE_ITEMS}px`,
            overflowY: 'auto', // 스크롤바 다시 활성화
          }}
        >
          {timeList.map((t, idx) => (
            <div
              key={t}
              className={`h-[40px] flex items-center justify-center cursor-pointer transition-colors ${
                selectedTime === t ? 'text-white font-bold' : 'text-gray-400'
              }`}
              onClick={() => handleClick(idx)}
            >
              {t}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SelectTime;

// 문제 1: 스크롤 바를 사용해서 이동해도 선택된 시간으로 되돌아감.
// 문제 2: 휠을 1번 돌리면 자연스럽게 한칸씩 잘 이동하나, 휠을 N번 돌리면 N칸으로 갈 때 버벅임.
// 문제 3: 스크롤 바 위로 구분선이 지나감.
// 문제 4: 전체적으로 길게 디자인 되었으면 좋겠음 가로로.
