// ReportDetail.tsx
import { useState, useEffect } from 'react';
import {
  ReportDetailData,
  ReportListItem,
} from '../../types/interfaces/mypage';
import apiController from '../../api/apiController';

interface ReportDetailProps {
  selectedReport?: ReportListItem;
}

interface ReportData {
  logic: string;
  problems: string;
  improvements: string;
  starMethod: string;
  expectedQuestions: string[];
}

export default function ReportDetail({ selectedReport }: ReportDetailProps) {
  const [apiData, setApiData] = useState<ReportDetailData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchReportDetail = async () => {
      if (!selectedReport?.id) return;

      try {
        setLoading(true);
        setError(null);

        const response = await apiController({
          method: 'GET' as const,
          url: `/reports/${selectedReport.id}`,
        });

        const reportData = response.data.result;

        if (reportData && typeof reportData.content === 'string') {
          try {
            const parsed = JSON.parse(reportData.content);
            setApiData(parsed);
          } catch (e) {
            console.error('JSON 파싱 실패:', e);
            setError('리포트 정보 파싱에 실패했습니다.');
          }
        } else {
          console.warn('API 응답이 예상한 형태가 아닙니다:', reportData);
          setError('리포트 정보를 불러오는데 실패했습니다.');
        }
      } catch (err) {
        console.error('리포트 상세 정보 조회 실패:', err);
        setError('리포트 정보를 불러오는데 실패했습니다.');
      } finally {
        setLoading(false);
      }
    };

    fetchReportDetail();
  }, [selectedReport]);

  const getTransformedData = (): ReportData => {
    if (
      apiData &&
      Array.isArray(apiData.key_points) &&
      Array.isArray(apiData.star_method)
    ) {
      return {
        logic: apiData.key_points[0] || '',
        problems: apiData.key_points[1] || '',
        improvements: apiData.key_points[2] || '',
        starMethod: apiData.star_method.join('\n'),
        expectedQuestions: Array.isArray(apiData.additional_questions)
          ? apiData.additional_questions
          : [],
      };
    }

    return {
      logic: '',
      problems: '',
      improvements: '',
      starMethod: '',
      expectedQuestions: [],
    };
  };

  const transformedData = getTransformedData();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-watermelon">로딩 중...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-red-500">{error}</div>
      </div>
    );
  }

  return (
    <div className="space-y-4 h-full">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <DetailBlock title="논리성" content={transformedData.logic} />
        <DetailBlock title="문제점" content={transformedData.problems} />
        <DetailBlock title="STAR 기법" content={transformedData.starMethod} />
        <DetailBlock title="개선점" content={transformedData.improvements} />
      </div>

      <div className="bg-black bg-opacity-30 p-8 rounded-xl mt-8 mb-8">
        <h3 className="font-semibold text-base mb-4">추가 예상 질문</h3>
        <ul className="text-sm space-y-3">
          {transformedData.expectedQuestions.map((question, index) => (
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
      <p className="text-sm text-my-white leading-relaxed whitespace-pre-wrap">
        {content}
      </p>
    </div>
  );
}
