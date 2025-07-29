import { FC, useEffect } from 'react';
import { filterTexts } from '../../types/MainTexts';
import { theme } from '../../styles/theme';
import Checkbox from '../../components/common/Checkbox';
import { useFilterStore } from '../../stores/useFilterStore';
import DatePicker from '../../components/common/DatePicker';

const Filters: FC = () => {
  // Zustand store로 직무 필터 상태 관리
  const { selectedJobs, toggleJob, isJobSelected, clearAllJobs } =
    useFilterStore();

  useEffect(() => {
    console.log('Selected jobs:', selectedJobs);
  }, [selectedJobs]);

  // 직무
  const jobs = [
    '경영·사무',
    '마케팅·광고·홍보',
    '무역·유통',
    'IT·인터넷',
    '생산·제조',
    '연구개발·설계',
    '건설',
    '영업·고객상담',
    '금융',
    '미디어',
    '디자인',
    '전문·특수직',
  ];

  return (
    <div className="flex flex-col items-center w-[350px] md:w-full md:flex-row lg:flex-col lg:w-[350px] gap-4">
      <div className="">
        <DatePicker />
      </div>
      <div className="flex flex-col justify-center w-full md:h-full lg:h-auto border border-watermelon rounded-2xl p-4">
        <div
          className={`py-3 px-4 font-semibold text-lg text-${theme.primary}`}
        >
          {filterTexts.jobFilterLabel}
        </div>
        <div className="items-center my-2 px-3 py-2 grid grid-cols-2 gap-4">
          {jobs.map((job) => (
            <Checkbox
              key={job}
              label={job}
              checked={isJobSelected(job)}
              onChange={(checked) => {
                toggleJob(job);
                console.log(`${job} checked: ${checked}`);
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Filters;
