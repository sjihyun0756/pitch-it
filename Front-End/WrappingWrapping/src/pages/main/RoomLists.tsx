import { useState, useEffect, useCallback } from 'react';
import RoomListsHeader from './RoomListsHeader';
import RoomList from './RoomList';
import {
  formatToKoreanDate,
  formatToKoreanTime,
} from '../../utils/dateUtils.ts';
import RoomListMobileView from './RoomListMobileView.tsx';
import Pagination from '../../components/layout/Pagination.tsx';
import { useSearchParams } from 'react-router-dom';
import apiController from '../../api/apiController';
import { validatePageNumber } from '../../utils/paginationUtils.ts';
import { useFilterStore } from '../../stores/useFilterStore.ts';

type RoomData = {
  active: boolean;
  creatorId: number;
  id: number;
  title: string;
  scheduledTime: string;
  jobCategory: string;
  modeType: string;
  maxParticipant: number;
  participants: number;
  _participant: boolean;
};

const RoomLists = () => {
  // 페이지네이션 설정
  const [searchParams] = useSearchParams();
  const [rooms, setRooms] = useState<RoomData[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const itemsPerPage = 12;
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  const pageParam = parseInt(searchParams.get('page') || '1');
  const currentPage = validatePageNumber(pageParam, totalPages);

  const selectedJobs = useFilterStore((state) => state.selectedJobs);
  const selectedDate = useFilterStore((state) => state.selectedDate);

  // API 호출 함수를 하나로 통합 (서버 사이드 페이지네이션)
  const fetchRooms = useCallback(
    async (filters?: { jobs?: string[]; date?: string }, page = 0) => {
      setError(null);

      try {
        const params: any = {
          page: page,
          size: itemsPerPage,
        };

        if (filters?.jobs && filters.jobs.length > 0) {
          params.jobs = filters.jobs;
        }
        if (filters?.date) {
          params.date = filters.date;
        }

        const response = await apiController({
          method: 'GET' as const,
          url: '/reservations',
          params,
          paramsSerializer: {
            indexes: null, // jobs[]=Research&jobs[]=Sales 형태로 전송
          },
        });

        const data = response.data.result;

        setRooms(data.detailInfoList);
        setTotalItems(data.totalElements); // 서버에서 전체 개수 받기
      } catch (error: any) {
        // console.error('방 리스트 조회 실패:', error);
        setError('방 리스트를 불러오는데 실패했습니다.');
      }
    },
    [],
  );

  // 초기 데이터 로드
  useEffect(() => {
    fetchRooms(undefined, currentPage - 1); // 1-based를 0-based로 변환
  }, [fetchRooms, currentPage]);

  // 필터 변경 시 데이터 재로드 (첫 페이지로 이동)
  useEffect(() => {
    const filters = {
      jobs: selectedJobs.length > 0 ? selectedJobs : undefined,
      date: selectedDate || undefined,
    };

    // 필터가 하나라도 있을 때만 재호출
    if (filters.jobs || filters.date) {
      fetchRooms(filters, 0); // 필터 변경 시 첫 페이지로
    } else {
      // 필터가 모두 제거된 경우 전체 데이터 다시 로드
      fetchRooms(undefined, 0);
    }
  }, [selectedJobs, selectedDate, fetchRooms]);

  if (error) {
    return <div>에러: {error}</div>;
  }

  const handleEnterRoom = async (roomId: number) => {
    try {
      const reservationResponse = await apiController({
        method: 'POST' as const,
        url: `/reservations/${roomId}`,
      });

      const data = reservationResponse.data;

      if (data.isSuccess) {
        alert('예약 성공');
        // 예약 후 현재 페이지 새로고침
        const filters = {
          jobs: selectedJobs.length > 0 ? selectedJobs : undefined,
          date: selectedDate || undefined,
        };
        fetchRooms(filters, currentPage - 1);
      } else {
        alert(`예약 실패: ${data.message}`);
      }
    } catch (error: any) {
      if (error.data.code === 'RESERVATION4002') {
        alert('예약 실패: 겹치는 시간');
      }
    }
  };

  return (
    <div className={`flex flex-col justify-between h-full`}>
      <div>
        <RoomListsHeader display={`hidden sm:block`} />
        <div className="hidden sm:block">
          {rooms.map((room) => (
            <RoomList
              key={room.id}
              date={formatToKoreanDate(room.scheduledTime)}
              time={formatToKoreanTime(room.scheduledTime)}
              job={room.jobCategory}
              title={room.title}
              participants={`${room.participants}/${room.maxParticipant}`}
              inActive={room.participants < room.maxParticipant}
              isParticipanted={room._participant}
              onclick={() => handleEnterRoom(room.id)}
            />
          ))}
        </div>
      </div>
      <div className="sm:hidden">
        {rooms.map((room) => (
          <RoomListMobileView
            key={room.id}
            date={formatToKoreanDate(room.scheduledTime)}
            time={formatToKoreanTime(room.scheduledTime)}
            job={room.jobCategory}
            title={room.title}
            participants={`${room.participants}/${room.maxParticipant}`}
            inActive={room.participants < room.maxParticipant}
            isParticipanted={room._participant}
            onclick={() => handleEnterRoom(room.id)}
          />
        ))}
      </div>
      <div className="">
        <Pagination
          totalItems={totalItems}
          itemsPerPage={itemsPerPage}
          currentPage={currentPage}
          delta={2}
        />
      </div>
    </div>
  );
};

export default RoomLists;
