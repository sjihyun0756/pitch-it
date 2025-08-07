import { useState, useEffect } from 'react';
import ReservationCard from './ReservationCard';
import apiController from '../../api/apiController';
import type { ReservationInfo } from '../../types/interfaces/mypage';

const formatKoreanDateTime = (isoString: string): string => {
  const date = new Date(isoString);
  return date.toLocaleString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
};

export default function ReservationList() {
  const [reservations, setReservations] = useState<ReservationInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 예약 목록 조회
  useEffect(() => {
    const fetchReservations = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const response = await apiController({
          method: 'GET' as const,
          url: '/users/reservations',
        });

        console.log('API 응답:', response.data);

        // 응답 데이터 안전하게 처리
        const reservationsData = response.data.result.simpleInfoList;
        if (Array.isArray(reservationsData)) {
          setReservations(reservationsData);
        } else {
          console.error('예약 데이터가 배열이 아닙니다:', reservationsData);
          setReservations([]);
        }
      } catch (err) {
        console.error('예약 목록 조회 실패:', err);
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
        url: `/reservations/delete/${id}`,
      });

      setReservations((prev) => prev.filter((res) => res.id !== id));
    } catch (err) {
      console.error('예약 취소 실패:', err);
    }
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
          <div className="text-my-white text-center py-8">
            예약된 방이 없습니다.
          </div>
        ) : (
          reservations.map((res) => (
            <ReservationCard
              key={res.id}
              id={res.id}
              date={formatKoreanDateTime(res.scheduledTime)}
              job={res.jobCategory}
              title={res.title}
              onCancel={handleCancel}
            />
          ))
        )}
      </div>
    </div>
  );
}
