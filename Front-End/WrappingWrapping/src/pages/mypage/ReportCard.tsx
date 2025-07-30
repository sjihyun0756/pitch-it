import { TrashIcon } from '@heroicons/react/24/outline';

interface ReportCardProps {
  date: string;
  job: string;
  topic: string;
  participants: number;
  onDeleteClick: () => void;
}

export default function ReportCard({
  date,
  job,
  topic,
  participants,
  onDeleteClick,
}: ReportCardProps) {
  return (
    <div className="border border-watermelon rounded-2xl p-4 flex items-center">
      <div className="flex-1 flex justify-center items-center">
        {date} | 직무: {job} | PT 주제: {topic} | 참여인원: {participants}
      </div>

      <button
        className="text-white hover:text-watermelon ml-2"
        aria-label="삭제"
        onClick={onDeleteClick}
      >
        <TrashIcon className="w-5 h-5 text-white" />
      </button>
    </div>
  );
}
