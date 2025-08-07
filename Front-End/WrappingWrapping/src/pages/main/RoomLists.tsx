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

  const itemsPerPage = 12; // 페이지당 아이템 개수
  const totalItems = rooms.length; // 총 아이템 개수
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  // 현재 페이지 번호를 URL 파라미터에서 가져옴(기본값 1)
  const pageParam = parseInt(searchParams.get('page') || '1');
  const currentPage = validatePageNumber(pageParam, totalPages);

  // API 응답 받아오기
  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const response = await apiController.get('/reservations');
        const data: RoomData[] = response.data.result.detailInfoList;

        setRooms(data);
      } catch (error) {
        console.error('방 리스트 조회 실패:', error);
      }
    };

    fetchRooms();
  }, []);

  
  useEffect(() => {
    const pagedRooms = getSlicedData(
      rooms,
      currentPage,
      itemsPerPage,
    );
    setCurrentRooms(pagedRooms);
  }, [rooms, currentPage]);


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
