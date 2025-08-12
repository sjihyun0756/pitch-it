import { TrashIcon } from '@heroicons/react/24/outline';
import { theme } from '../../styles/theme';
import { findLabelByValue } from '../../utils/roomUtils';

interface ReportCardProps {
  date: string;
  job: string;
  topic: string;
  pt?: string;
  onClick: () => void;
  onDeleteClick: () => void;
}

export default function ReportCard({
  date,
  job,
  topic,
  pt,
  onClick,
  onDeleteClick,
}: ReportCardProps) {
  return (
    <div
      className={`border border-watermelon rounded-2xl p-4 flex items-center cursor-pointer hover:bg-${theme.primaryLight} hover:bg-opacity-20 transition-colors duration-200`}
      onClick={onClick}
    >
      {/* ⬇️ 내용을 세로로 묶는 래퍼 */}
      <div className="flex-1 flex flex-col justify-center">
        <div className="text-center">
          {date} | 직무: {findLabelByValue(job)} | 회의 제목: {topic}
        </div>

        {/* PT 주제는 값 있을 때만 표시 */}
        {pt && (
          <div className="mt-1 text-sm text-my-white text-center">
            PT 주제: {pt}
          </div>
        )}
      </div>

      <button
        className="text-white hover:text-watermelon ml-2"
        aria-label="삭제"
        onClick={(e) => {
          e.stopPropagation();
          onDeleteClick();
        }}
      >
        <TrashIcon className="w-5 h-5 text-white" />
      </button>
    </div>
  );
}
