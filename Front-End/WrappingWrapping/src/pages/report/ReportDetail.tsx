// ReportDetail.tsx
import { useState, useEffect } from 'react';
import { reportDataByTopic, ReportData } from '../../utils/reportData';

interface ReportDetailProps {
  selectedReport?: {
    id: number;
    date: string;
    job: string;
    topic: string;
    participants: number;
  };
}

export default function ReportDetail({ selectedReport }: ReportDetailProps) {
  const [data, setData] = useState<ReportData>(reportDataByTopic['default']);

  // 선택된 리포트의 주제에 맞는 데이터 가져오기
  const getReportData = (): ReportData => {
    if (!selectedReport) {
      return reportDataByTopic['default'];
    }

    // 주제에 맞는 데이터가 있으면 사용, 없으면 기본 데이터 사용
    return (
      reportDataByTopic[selectedReport.topic] || reportDataByTopic['default']
    );
  };

  // selectedReport가 변경될 때마다 데이터 업데이트
  useEffect(() => {
    setData(getReportData());
  }, [selectedReport]);

  return (
    <div className="space-y-4 h-full">
      {/* 상단 4개 카드 - 2x2 그리드 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <DetailBlock title="논리성" content={data.logic} />
        <DetailBlock title="문제점" content={data.problems} />
        <DetailBlock title="STAR 기법" content={data.starMethod} />
        <DetailBlock title="개선점" content={data.improvements} />
      </div>

      {/* 하단 추가 예상 질문 카드 - 전체 너비 */}
      <div className="bg-my-black bg-opacity-30 p-8 rounded-xl mt-8 mb-4">
        <h3 className="font-semibold text-base mb-4">추가 예상 질문</h3>
        <ul className="text-sm space-y-3">
          {data.expectedQuestions.map((question, index) => (
            <li key={index} className="flex items-start">
              <span className="text-watermelon font-bold mr-3 min-w-[20px]">
                {index + 1}.
              </span>
              <span className="text-my-white leading-relaxed">{question}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function DetailBlock({ title, content }: { title: string; content: string }) {
  return (
    <div className="bg-black bg-opacity-30 p-4 rounded-xl">
      <h3 className="font-semibold text-base text-my-white mb-3">{title}</h3>
      <p className="text-sm text-my-white leading-relaxed">{content}</p>
    </div>
  );
}
