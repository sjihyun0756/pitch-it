import { useState, useEffect } from 'react';
import ReservationCard from './ReservationCard';
import apiController from '../../api/apiController';
import type { ReservationInfo } from '../../types/interfaces/mypage';

const formatKoreanDateTime = (isoString: string): string => {
  const date = new Date(isoString); // 백엔드가 ISO로 준다고 가정
  return date.toLocaleString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    // timeZone: 'Asia/Seoul', // 필요 시 고정
  });
};

export default function ReservationList() {
  const [reservations, setReservations] = useState<ReservationInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 예약 목록 조회 (초기 로딩 시 과거 예약 제거)
  useEffect(() => {
    const fetchReservations = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const response = await apiController({
          method: 'GET' as const,
          url: '/users/reservations',
        });

        const reservationsData: ReservationInfo[] =
          response.data?.result?.simpleInfoList ?? [];

        const now = Date.now();

        // 과거(= 예약 정각이 이미 지난 항목)는 처음부터 제외
        // 만약 정각~정각+1분 사이도 보여주고 싶으면: const GRACE = 60_000; 그리고 > now - GRACE 로 변경
        const futureOnly = reservationsData.filter(
          (r) => new Date(r.scheduledTime).getTime() > now,
        );

        // 가까운 일정이 위(오름차순)
        const sorted = futureOnly.sort(
          (a, b) =>
            new Date(a.scheduledTime).getTime() -
            new Date(b.scheduledTime).getTime(),
        );

        setReservations(sorted);
      } catch (err) {
        setError('예약 목록을 불러오는데 실패했습니다.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchReservations();
  }, []);

  const handleCancel = async (id: number) => {
    try {
      await apiController({
        method: 'DELETE' as const,
        url: `/reservations/cancel/${id}`,
      });
      setReservations((prev) => prev.filter((res) => res.id !== id));
    } catch (err) {
      console.error('예약 취소 실패:', err);
    }
  };

  // 카드 내부에서 시간이 지나 숨겨질 때 호출됨
  const handleHide = (id: number) => {
    setReservations((prev) => prev.filter((res) => res.id !== id));
  };

  if (isLoading) {
    return (
      <div className="flex flex-col h-full">
        <h2 className="text-xl font-semibold mb-4">내 예약</h2>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-my-white">로딩 중...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col h-full">
        <h2 className="text-xl font-semibold mb-4">내 예약</h2>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-my-white">{error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <h2 className="text-xl font-semibold mb-4">내 예약</h2>
      <div className="flex-1 overflow-y-auto pr-2 space-y-4">
        {reservations.length === 0 ? (
          <div className="h-[380px] flex items-center justify-center text-gray-500">
            예약된 방이 없습니다.
          </div>
        ) : (
          reservations.map((res) => (
            <ReservationCard
              key={res.id}
              id={res.id}
              date={formatKoreanDateTime(res.scheduledTime)} // 표시용
              job={res.jobCategory} // 예: "Developer"
              title={res.title}
              scheduledTime={res.scheduledTime} // ISO 그대로
              onCancel={handleCancel}
              onHide={handleHide} // 사라지면 목록에서 제거
            />
          ))
        )}
      </div>
    </div>
  );
}
