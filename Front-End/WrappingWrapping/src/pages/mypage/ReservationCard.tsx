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
    <div className="border border-watermelon rounded-2xl p-7 flex justify-between items-center">
      <div>
        <p className="text-sm">{date}</p>
        <p className="text-sm">{title}</p>
        <p className="font-medium">직무 : {job}</p>
      </div>
      <FilledButton onClick={handleCancel} label="취소" size="px-2 py-1" />
    </div>
  );
}
