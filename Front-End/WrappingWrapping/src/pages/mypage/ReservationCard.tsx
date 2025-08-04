import FilledButton from '../../components/common/FilledButton';

interface ReservationCardProps {
  id: number;
  date: string;
  job: string;
  title: string;
  onCancel: (id: number) => void;
}

export default function ReservationCard({
  id,
  date,
  job,
  title,
  onCancel,
}: ReservationCardProps) {
  const handleCancel = () => {
    onCancel(id);
  };

  return (
    <div className="border border-watermelon rounded-2xl p-6 h-32 relative">
      {/* 텍스트 영역 - 중앙 정렬 */}
      <div className="h-full flex items-center">
        <div className="text-left">
          <p className="text-sm">{date}</p>
          <p className="text-sm break-words">{title}</p>
          <p className="font-medium">직무 : {job}</p>
        </div>
      </div>

      {/* 버튼 영역 - 절대 위치로 하단 우측에서 위로 */}
      <div className="absolute bottom-4 right-6">
        <FilledButton onClick={handleCancel} label="취소" size="px-2 py-1" />
      </div>
    </div>
  );
}
