import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import ReportCard from './ReportCard';
import Pagination from '../../components/layout/Pagination';
import ReportModal from '../report/ReportModal';
import { validatePageNumber } from '../../utils/paginationUtils';
import { ReportListItem } from '../../types/interfaces/mypage';
import apiController from '../../api/apiController';

const PER_PAGE = 5;

const extractReports = (data: any): ReportListItem[] => {
  if (Array.isArray(data)) return data;
  if (data?.result?.reports && Array.isArray(data.result.reports))
    return data.result.reports;
  return [];
};

export default function ReportList({ nickname }: { nickname: string }) {
  const [reports, setReports] = useState<ReportListItem[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<ReportListItem | null>(
    null,
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const fetchReports = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await apiController({
          method: 'GET' as const,
          url: '/reports',
        });

        setReports(extractReports(response.data));
      } catch (err) {
        console.error('리포트 목록 조회 실패:', err);
        setError('리포트 목록을 불러오는데 실패했습니다.');
        setReports([]);
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, []);

  const totalPages = Math.ceil(reports.length / PER_PAGE);
  const pageParam = parseInt(searchParams.get('page') || '1');
  const currentPage = validatePageNumber(pageParam, totalPages);

  const currentReports = reports.slice(
    (currentPage - 1) * PER_PAGE,
    currentPage * PER_PAGE,
  );

  const handleCardClick = (report: ReportListItem) => {
    let parsedReport = { ...report };
    try {
      if (report.content) {
        const content =
          typeof report.content === 'string'
            ? JSON.parse(report.content)
            : report.content;
        parsedReport = {
          ...report,
          job_category: content.job_category,
          question: content.question,
        };
      }
    } catch (e) {
      console.error('리포트 content 파싱 실패', e);
    }

    setSelectedReport(parsedReport);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedReport(null);
  };

  const handleDeleteReport = async (id: number) => {
    const confirmed = window.confirm('정말 삭제하시겠습니까?');
    if (!confirmed) return;

    try {
      await apiController({
        method: 'DELETE' as const,
        url: `/reports/${id}`,
      });

      const response = await apiController({
        method: 'GET' as const,
        url: '/reports',
      });
      setReports(extractReports(response.data));
    } catch (err) {
      console.error('리포트 삭제 실패:', err);
      setReports(reports.filter((r) => r.id !== id));
    }
  };

  if (loading) return <div>로딩 중...</div>;
  if (error) return <div>{error}</div>;

  return (
    <div className="flex flex-col h-full">
      <h2 className="text-xl font-semibold mb-4">내 리포트</h2>
      <div className="h-[380px] flex flex-col space-y-4 overflow-y-auto">
        {currentReports.length > 0 ? (
          currentReports.map((report) => {
            let parsedContent: any = {};
            try {
              if (report.content) {
                parsedContent =
                  typeof report.content === 'string'
                    ? JSON.parse(report.content)
                    : report.content;
              }
            } catch (e) {
              console.error('리포트 content 파싱 실패:', e);
            }

            const job = parsedContent?.job_category || '';
            const topic = parsedContent?.question || '';

            const formattedDate = report.created_at
              ? new Date(report.created_at).toLocaleString('ko-KR', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  weekday: 'short',
                  hour: '2-digit',
                  minute: '2-digit',
                })
              : '날짜 없음';

            return (
              <ReportCard
                key={report.id}
                date={formattedDate}
                job={job}
                topic={topic}
                onClick={() => handleCardClick(report)}
                onDeleteClick={() => handleDeleteReport(report.id)}
              />
            );
          })
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500">
            리포트가 없습니다.
          </div>
        )}
      </div>
      {totalPages > 1 && (
        <Pagination
          totalItems={reports.length}
          itemsPerPage={PER_PAGE}
          currentPage={currentPage}
        />
      )}
      {isModalOpen && selectedReport && (
        <ReportModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          nickname={nickname}
          selectedReport={selectedReport}
        />
      )}
    </div>
  );
}
