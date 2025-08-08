import FilledButton from '../../components/common/FilledButton';
import LinedButton from '../../components/common/LinedButton';
import { theme } from '../../styles/theme';

interface RoomListProps {
  date: string;
  time: string;
  job: string;
  title: string;
  participants: string;
  inActive: boolean;
  isParticipanted: boolean;
  onclick?: () => void;
}

const RoomList = ({
  date,
  time,
  job,
  title,
  participants,
  inActive,
  isParticipanted,
  onclick = () => alert('Room clicked'),
}: RoomListProps) => {
  return (
    <div>
      <div
        className={`sm:grid sm:grid-cols-[80px_40px_1fr_3fr_40px_50px] sm:gap-6
              justify-center items-center p-3
              hover:bg-${theme.primary} hover:bg-opacity-20
              `}
      >
        <div className="text-center">{date}</div>
        <div className="text-center font-semibold">{time}</div>
        <div className="text-center font-semibold truncate">{job}</div>
        <div className="truncate">{title}</div>
        <div className="text-center">{participants}</div>
        {inActive ? (
          isParticipanted ? (
            <FilledButton label="참여" disabled={true} size="py-1 text-sm" />
          ) : (
            <FilledButton
              label="예약"
              onClick={onclick}
              disabled={false}
              size="py-1 text-sm"
            />
          )
        ) : (
          <LinedButton label="예약" disabled={true} size="py-1 px-2 text-sm" />
        )}
      </div>
    </div>
  );
};

export default RoomList;
