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
import {
  getSlicedData,
  validatePageNumber,
} from '../../utils/paginationUtils.ts';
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
  const [currentRooms, setCurrentRooms] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  const itemsPerPage = 12;
  const totalItems = rooms.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  const pageParam = parseInt(searchParams.get('page') || '1');
  const currentPage = validatePageNumber(pageParam, totalPages);

  const selectedJobs = useFilterStore((state) => state.selectedJobs);
  const selectedDate = useFilterStore((state) => state.selectedDate);

  // API 호출 함수를 하나로 통합
  const fetchRooms = useCallback(
    async (filters?: { jobs?: string[]; date?: string }) => {
      setError(null);

      try {
        const params: any = {};
        if (filters?.jobs && filters.jobs.length > 0) {
          // 배열을 각각 개별 파라미터로 전송하거나 올바른 형태로 변환
          params.jobs = filters.jobs;
        }
        if (filters?.date) {
          params.date = filters.date;
        }

        const response = await apiController({
          method: 'GET' as const,
          url: '/reservations',
          params: Object.keys(params).length > 0 ? params : undefined,
          // axios가 배열을 올바르게 처리하도록 설정
          paramsSerializer: {
            indexes: null, // jobs[]=Research&jobs[]=Sales 형태로 전송
          },
        });

        const data: RoomData[] = response.data.result.detailInfoList;

        setRooms(data);
      } catch (error: any) {
        // console.error('방 리스트 조회 실패:', error);
        setError('방 리스트를 불러오는데 실패했습니다.');
      }
    },
    [],
  );

  // 초기 데이터 로드
  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  // 필터 변경 시 데이터 재로드
  useEffect(() => {
    const filters = {
      jobs: selectedJobs.length > 0 ? selectedJobs : undefined,
      date: selectedDate || undefined,
    };

    // 필터가 하나라도 있을 때만 재호출
    if (filters.jobs || filters.date) {
      fetchRooms(filters);
    } else {
      // 필터가 모두 제거된 경우 전체 데이터 다시 로드
      fetchRooms();
    }
  }, [selectedJobs, selectedDate, fetchRooms]);

  // 페이지네이션 처리
  useEffect(() => {
    const pagedRooms = getSlicedData(rooms, currentPage, itemsPerPage);
    setCurrentRooms(pagedRooms);
  }, [rooms, currentPage]);

  useEffect(() => {
    const filters = {
      jobs: selectedJobs.length > 0 ? selectedJobs : undefined,
      date: selectedDate || undefined,
    };

    fetchRooms(filters);
  }, [rooms]);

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
          {currentRooms.map((room) => (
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
        {currentRooms.map((room) => (
          <RoomListMobileView
            key={room.id}
            date={formatToKoreanDate(room.scheduledTime)}
            time={formatToKoreanTime(room.scheduledTime)}
            job={room.jobCategory}
            title={room.title}
            participants={`${room.participants}/${room.maxParticipant}`} // 수정됨
            inActive={room.participants < room.maxParticipant} // 수정됨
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
