import { FC, useState, useEffect } from 'react';
import RoomListsHeader from './RoomListsHeader';
import RoomList from './RoomList';
import { roomDummyData } from '../../utils/roomDummyData.ts';
import {
  formatToKoreanDate,
  formatToKoreanTime,
} from '../../utils/dateUtils.ts';
import RoomListMobileView from './RoomListMobileView.tsx';
import Pagination from '../../components/layout/Pagination.tsx';
import { useSearchParams } from 'react-router-dom';
import {
  getSlicedData,
  validatePageNumber,
} from '../../utils/paginationUtils.ts';

const RoomLists: FC = () => {
  // 페이지네이션 설정
  const [searchParams] = useSearchParams();
  const [currentRooms, setCurrentRooms] = useState<any[]>([]);

  const itemsPerPage = 12; // 페이지당 아이템 개수
  const totalItems = roomDummyData.rooms.length; // 총 아이템 개수
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  // 현재 페이지 번호를 URL 파라미터에서 가져옴(기본값 1)
  const pageParam = parseInt(searchParams.get('page') || '1');
  const currentPage = validatePageNumber(pageParam, totalPages);

  useEffect(() => {
    const pagedRooms = getSlicedData(
      roomDummyData.rooms,
      currentPage,
      itemsPerPage,
    );
    setCurrentRooms(pagedRooms);
  }, [currentPage]);

  return (
    <div className={`flex flex-col justify-between h-full`}>
      <div>
        <RoomListsHeader display={`hidden sm:block`} />
        <div className="hidden sm:block">
          {currentRooms.map((room, index) => (
            <RoomList
              key={index}
              date={formatToKoreanDate(room.date)}
              time={formatToKoreanTime(room.date)}
              job={room.job}
              title={room.title}
              participants={`${room.participants}/${room.max_participants}`}
              inActive={room.participants < room.max_participants}
              onclick={() => console.log('Room clicked')}
            />
          ))}
        </div>
      </div>
      <div className="sm:hidden">
        {currentRooms.map((room, index) => (
          <RoomListMobileView
            key={index}
            date={formatToKoreanDate(room.date)}
            time={formatToKoreanTime(room.date)}
            job={room.job}
            title={room.title}
            participants={`${room.participants}/${room.max_participants}`}
            inActive={room.participants < room.max_participants}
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
