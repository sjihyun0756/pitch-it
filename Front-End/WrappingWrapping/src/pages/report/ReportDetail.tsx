import { useState, useEffect } from 'react';
import { ReportDetailData } from '../../types/interfaces/mypage';
import apiController from '../../api/apiController';

interface ReportDetailProps {
  selectedReport?: { id: number };
}

interface ReportData {
  logic: string;
  problems: string;
  improvements: string;
  starMethod: string;
  expectedQuestions: string[];
}

export default function ReportDetail({ selectedReport }: ReportDetailProps) {
  const [parsedData, setParsedData] = useState<ReportDetailData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetail = async () => {
      if (!selectedReport?.id) return;

      try {
        setError(null);
        setLoading(true);

        const response = await apiController({
          method: 'GET',
          url: `/reports/${selectedReport.id}`,
        });

        const content = response.data?.result?.content;

        if (typeof content === 'string') {
          try {
            const parsed = JSON.parse(content);
            setParsedData(parsed);
          } catch (e) {
            console.error('JSON 파싱 실패:', e);
            setError('리포트 내용을 파싱하는 데 실패했습니다.');
          }
        } else {
          setError('리포트 내용이 비어있거나 잘못된 형식입니다.');
        }
      } catch (e) {
        console.error('상세 리포트 요청 실패:', e);
        setError('리포트 정보를 불러오는 데 실패했습니다.');
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
  }, [selectedReport]);

  const getTransformedData = (): ReportData => {
    if (
      parsedData &&
      Array.isArray(parsedData.key_points) &&
      Array.isArray(parsedData.star_method)
    ) {
      return {
        logic: parsedData.key_points[0] || '',
        problems: parsedData.key_points[1] || '',
        improvements: parsedData.key_points[2] || '',
        starMethod: parsedData.star_method.join('\n'),
        expectedQuestions: Array.isArray(parsedData.additional_questions)
          ? parsedData.additional_questions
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
