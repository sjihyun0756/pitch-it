import { filterTexts } from '../../types/texts/MainTexts';
import { theme } from '../../styles/theme';
import Checkbox from '../../components/common/Checkbox';
import { useFilterStore } from '../../stores/useFilterStore';
import DatePicker from '../../components/common/DatePicker';

const Filters = () => {
  // Zustand store로 직무 필터 상태 관리
  const { toggleJob, isJobSelected } = useFilterStore();

  // 직무
  const jobs = [
    { label: '경영·사무', value: 'MANAGEMENT' },
    { label: '마케팅·광고·홍보', value: 'MARKETING' },
    { label: '무역·유통', value: 'TRADE' },
    { label: 'IT·인터넷', value: 'DEVELOPER' },
    { label: '생산·제조', value: 'MANUFACTURING' },
    { label: '연구개발·설계', value: 'RESEARCH' },
    { label: '건설', value: 'CONSTRUCTION' },
    { label: '영업·고객상담', value: 'SALES' },
    { label: '금융', value: 'FINANCE' },
    { label: '미디어', value: 'MEDIA' },
    { label: '디자인', value: 'DESIGN' },
    { label: '전문·특수직', value: 'SPECIALIST' },
  ];

  return (
    <div className="flex flex-col items-center w-[350px] md:w-full md:flex-row lg:flex-col lg:w-[350px] gap-4">
      <div className="">
        <DatePicker parent="filters" />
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
              key={job.value}
              label={job.label}
              checked={isJobSelected(job.value)}
              onChange={(checked) => {
                toggleJob(job.value);
                console.log(`${job.label} checked: ${checked}`);
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Filters;
