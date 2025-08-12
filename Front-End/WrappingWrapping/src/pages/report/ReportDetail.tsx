// src/pages/mypage/ReportDetail.tsx
import { useState, useEffect } from 'react';
import apiController from '../../api/apiController';
import type { ReportDetailData } from '../../types/interfaces/mypage';

// Chart.js & React Chart.js 2
import { Radar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
);

interface ReportDetailProps {
  selectedReport?: { id: number };
}

interface ReportDetailResponse {
  situation?: string;
  requirements?: string;
  question?: string;
  content?: string | ReportDetailData; // 문자열(JSON) 또는 객체
}

function tryJSONParse(s: string) {
  try {
    return JSON.parse(s);
  } catch {
    return null;
  }
}

/* 데이터 파싱 */
function safeParseContent(raw: unknown): ReportDetailData | null {
  if (!raw) return null;

  if (typeof raw === 'object') {
    return raw as ReportDetailData;
  }

  if (typeof raw === 'string') {
    let parsed = tryJSONParse(raw);

    if (!parsed && raw.startsWith('"') && raw.endsWith('"')) {
      const outer = tryJSONParse(raw);
      if (typeof outer === 'string') parsed = tryJSONParse(outer);
    }

    if (!parsed) {
      const unescaped = raw.replace(/\\n/g, '\n').replace(/\\"/g, '"');
      parsed = tryJSONParse(unescaped);
    }

    return (parsed ?? null) as ReportDetailData | null;
  }

  return null;
}

export default function ReportDetail({ selectedReport }: ReportDetailProps) {
  const [script, setScript] = useState('');
  const [condition, setCondition] = useState('');
  const [ptQuestion, setPtQuestion] = useState('');
  const [content, setContent] = useState<ReportDetailData | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const fetchDetail = async () => {
      if (!selectedReport?.id) return;

      try {
        setError(null);
        setLoading(true);

        const response = await apiController({
          method: 'GET' as const,
          url: `/reports/${selectedReport.id}`,
        });

        const result: ReportDetailResponse = response?.data?.result ?? {};

        // 백 키를 그대로 사용(situation/requirements/question/content)
        const _script = result.situation ?? '';
        const _condition = result.requirements ?? '';
        const _ptQuestion = result.question ?? '';

        const parsed = safeParseContent(result.content);

        if (!cancelled) {
          setScript(_script);
          setCondition(_condition);
          setPtQuestion(_ptQuestion);
          setContent(parsed);
        }

        if (!parsed) {
          console.warn('content 파싱 실패. 원본:', result.content);
        }
      } catch (e) {
        console.error('상세 리포트 요청 실패:', e);
        if (!cancelled) setError('리포트 정보를 불러오는 데 실패했습니다.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchDetail();
    return () => {
      cancelled = true;
    };
  }, [selectedReport?.id]);

  const summary = content?.summary ?? '';
  const problems = content?.pros_and_cons?.단점 ?? '';
  const improvements = content?.pros_and_cons?.장점 ?? '';
  const starText = (content?.star_method ?? []).join('\n');

  // 항상 3개 보장
  const expected = [...(content?.additional_questions ?? [])];
  while (expected.length < 3) expected.push('');

  // --- 레이더 차트 데이터 ---
  const radarLabels: string[] = [
    '논리력',
    '완성도',
    '표현력',
    '창의성',
    '적합성',
  ];
  const radarMax = 20;

  const radarValues: number[] = radarLabels.map((k) => {
    const v = Number((content as any)?.scores?.[k] ?? 0);
    return Number.isFinite(v) ? Math.min(Math.max(v, 0), radarMax) : 0;
  });

  const radarData = {
    labels: radarLabels,
    datasets: [
      {
        label: '점수',
        data: radarValues,
        borderWidth: 2,
        borderColor: 'rgba(255, 99, 132, 0.9)',
        backgroundColor: 'rgba(255, 99, 132, 0.2)',
        pointBackgroundColor: 'rgba(255, 99, 132, 1)',
        pointBorderColor: 'rgba(255, 255, 255, 0.9)',
        pointRadius: 3,
        fill: true,
      },
    ],
  };

  const radarOptions: any = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx: any) => `${ctx.label}: ${ctx.parsed.r} / ${radarMax}`,
        },
      },
    },
    scales: {
      r: {
        suggestedMin: 0,
        suggestedMax: radarMax,
        ticks: {
          display: false,
          stepSize: 5,
          color: '#e5e7eb',
          backdropColor: 'rgba(0,0,0,0)',
        },
        grid: { color: 'rgba(255,255,255,0.15)' },
        angleLines: { color: 'rgba(255,255,255,0.15)' },
        pointLabels: {
          color: '#f5f5f5',
          font: { size: 12, weight: '600' },
        },
      },
    },
  };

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
    <div className="space-y-6 h-full overflow-y-auto pr-2">
      {/* 1) 스크립트 */}
      <DetailBlock title="스크립트" content={script} />

      {/* 2) 조건 */}
      <DetailBlock title="조건" content={condition} />

      {/* 3) PT 질문 */}
      <DetailBlock title="질문" content={ptQuestion} />

      {/* 4) 차트 */}
      <section className="bg-black/30 p-4 rounded-xl">
        <h3 className="font-semibold text-base text-my-white mb-3">차트</h3>
        <div className="h-64 rounded-lg">
          <Radar data={radarData} options={radarOptions} />
        </div>
        {/* 5) 한줄요약 */}
        <section className="py-2">
          <p className="text-center text-base text-my-white font-semibold">
            {summary || ' '}
          </p>
        </section>
      </section>

      {/* 6) 문제점 / 개선점 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <DetailBlock title="문제점" content={problems} />
        <DetailBlock title="개선점" content={improvements} />
      </div>

      {/* 7) STAR 기법 */}
      <DetailBlock title="STAR 기법" content={starText} />

      {/* 8) 추가 예상 질문 */}
      <section className="bg-black/30 p-6 rounded-xl">
        <h3 className="font-semibold text-base mb-4">추가 예상 질문</h3>
        <ul className="text-sm space-y-3">
          {expected.slice(0, 3).map((q, idx) => (
            <li key={idx} className="flex items-start">
              <span className="text-watermelon font-bold mr-3 min-w-[20px]">
                {idx + 1}.
              </span>
              <span className="text-my-white leading-relaxed">{q || ' '}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function DetailBlock({ title, content }: { title: string; content: string }) {
  return (
    <section className="bg-black/30 p-4 rounded-xl">
      <h3 className="font-semibold text-base text-my-white mb-3">{title}</h3>
      <p className="text-sm text-my-white leading-relaxed whitespace-pre-wrap">
        {content}
      </p>
    </section>
  );
}
