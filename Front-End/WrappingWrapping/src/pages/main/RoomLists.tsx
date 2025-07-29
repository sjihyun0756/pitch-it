import { FC } from 'react';
import RoomListsHeader from './RoomListsHeader';
import RoomList from './RoomList';
import { roomDummyData } from '../../utils/roomDummyData.ts';
import {
  formatToKoreanDate,
  formatToKoreanTime,
} from '../../utils/dateUtils.ts';
import RoomListMobileView from './RoomListMobileView.tsx';

const RoomLists: FC = () => {
  return (
    <div className={`my-5`}>
      <RoomListsHeader display={`hidden sm:block`} />
      <div className="hidden sm:block">
        {roomDummyData.rooms.map((room, index) => (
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
      <div className="sm:hidden">
        {roomDummyData.rooms.map((room, index) => (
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
    </div>
  );
};

export default RoomLists;
