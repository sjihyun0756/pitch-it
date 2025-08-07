import { useState, useEffect } from 'react';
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
  id: number;
  title: string;
  scheduledTime: string;
  creatorId: number;
  jobCategory: string;
  modeType: string;
  active: boolean;
  maxParticipant: number;
  participant: number;
};

const RoomLists = () => {
  // 페이지네이션 설정
  const [searchParams] = useSearchParams();
  const [rooms, setRooms] = useState<RoomData[]>([]);
  const [currentRooms, setCurrentRooms] = useState<any[]>([]);
  const [isInitialized, setIsInitialized] = useState(false); // 초기화 상태 추가

  const itemsPerPage = 12; // 페이지당 아이템 개수
  const totalItems = rooms.length; // 총 아이템 개수
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  // 현재 페이지 번호를 URL 파라미터에서 가져옴(기본값 1)
  const pageParam = parseInt(searchParams.get('page') || '1');
  const currentPage = validatePageNumber(pageParam, totalPages);

  const selectedJobs = useFilterStore((state) => state.selectedJobs);
  const selectedDate = useFilterStore((state) => state.selectedDate);

  // 초기 API 응답 받아오기
  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const response = await apiController({
          method: 'GET' as const,
          url: '/reservations',
        });
        const data: RoomData[] = response.data.result.detailInfoList;

        setRooms(data);
        setIsInitialized(true); // 초기화 완료 표시
      } catch (error) {
        console.error('방 리스트 조회 실패:', error);
        setIsInitialized(true); // 에러가 나도 초기화는 완료
      }
    };

    fetchRooms();
  }, []);

  useEffect(() => {
    const pagedRooms = getSlicedData(rooms, currentPage, itemsPerPage);
    setCurrentRooms(pagedRooms);
  }, [rooms, currentPage]);

  // 필터 값이 변경될 때마다 자동으로 API 호출 (초기화 후에만)
  useEffect(() => {
    // 초기화가 완료된 후에만 필터 API 호출
    if (!isInitialized) return;

    const filters = {
      jobs: selectedJobs.length > 0 ? selectedJobs : undefined,
      date: selectedDate ? selectedDate : undefined,
    };

    const fetchFilteredRooms = async () => {
      try {
        const response = await apiController({
          method: 'GET' as const,
          url: '/reservations',
          params: {
            jobs: filters.jobs,
            date: filters.date,
          },
        });

        const data: RoomData[] = response.data.result.detailInfoList;
        setRooms(data);
      } catch (error) {
        console.error('필터링 조회 실패:', error);
      }
    };

    console.log('필터 변경 감지:', filters);
    fetchFilteredRooms();
  }, [selectedJobs, selectedDate, isInitialized]); // isInitialized 의존성 추가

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
              onclick={() => console.log('Room clicked')}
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
            participants={`${room.participants}/${room.maxParticipant}`}
            inActive={room.participants < room.maxParticipant}
            onclick={() => console.log('Room clicked')}
          />
        ))}
      </div>
      {/* Pagination component */}
      <div className="">
        <Pagination
          totalItems={totalItems}
          itemsPerPage={itemsPerPage}
          currentPage={currentPage}
          delta={2} // Show 2 pages around current page
        />
      </div>
    </div>
  );
};

export default RoomLists;
