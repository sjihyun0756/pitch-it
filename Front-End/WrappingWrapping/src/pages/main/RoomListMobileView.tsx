import { FC } from 'react';
import FilledButton from '../../components/common/FilledButton';
import LinedButton from '../../components/common/LinedButton';

interface RoomListMobileViewProps {
  date: string;
  time: string;
  job: string;
  title: string;
  participants: string;
  inActive: boolean;
  onclick?: () => void;
}

const RoomListMobileView: FC<RoomListMobileViewProps> = ({
  date,
  time,
  job,
  title,
  participants,
  inActive,
  onclick = () => console.log('Room clicked'),
}) => {
  return (
    <div>
      <div
        className={`sm:grid sm:grid-cols-[80px_40px_50px_1fr_60px_60px] sm:gap-4
					justify-center items-center`}
      >
        <div className="text-center">{date}</div>
        <div className="text-center">{time}</div>
        <div className="text-center">{job}</div>
        <div className="truncate">{title}</div>
        <div className="text-center">{participants}</div>
        {inActive ? (
          <FilledButton
            label="예약"
            onClick={onclick}
            disabled={false}
            size="py-1"
          />
        ) : (
          <LinedButton label="예약" disabled={false} size="py-1 px-2" />
        )}
      </div>
    </div>
  );
};

export default RoomListMobileView;
