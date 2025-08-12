// src/pages/mypage/ReportList.tsx
import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import ReportCard from './ReportCard';
import Pagination from '../../components/layout/Pagination';
import ReportModal from '../report/ReportModal';
import { validatePageNumber } from '../../utils/paginationUtils';
import { getReports, type Report } from '../../api/report';

const PER_PAGE = 5;

interface ReportListProps {
  nickname: string;
}

export default function ReportList({ nickname }: ReportListProps) {
  const [reports, setReports] = useState<Report[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);

  const [searchParams, setSearchParams] = useSearchParams();
  const pageParam = Number(searchParams.get('page') ?? '1') || 1;
  const currentPage = validatePageNumber(pageParam, totalPages || 1);

  useEffect(() => {
    let ignore = false;

    (async () => {
      try {
        const cur = await getReports(currentPage, PER_PAGE);
        const nxt = await getReports(currentPage + 1, 1);

        if (ignore) return;

        const curCount = cur.items?.length ?? 0;
        const hasNext = (nxt.items?.length ?? 0) > 0;

        setReports(cur.items || []);

        const base = (currentPage - 1) * PER_PAGE + curCount;
        const displayTotal = hasNext ? base + 1 : base;

        setTotalItems(displayTotal);
        setTotalPages(Math.max(1, Math.ceil(displayTotal / PER_PAGE)));

        if (curCount === 0 && currentPage > 1) {
          setSearchParams({ page: '1' });
        }
      } catch (e) {
        console.error('리포트 불러오기 실패:', e);
        if (!ignore) {
          setReports([]);
          setTotalItems(0);
          setTotalPages(1);
          if (currentPage !== 1) setSearchParams({ page: '1' });
        }
      }
    })();

    return () => {
      ignore = true;
    };
  }, [currentPage, setSearchParams]);

  const handleCardClick = (report: Report) => {
    setSelectedReport(report);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedReport(null);
  };

  return (
    <div className="flex flex-col h-full">
      <h2 className="text-xl font-semibold mb-4">내 리포트</h2>

      <div className="flex flex-col h-full">
        <div className="h-[380px] flex flex-col space-y-4 overflow-y-auto">
          {reports.length === 0 ? (
            <div className="h-full flex items-center justify-center text-gray-500">
              리포트가 없습니다.
            </div>
          ) : (
            reports.map((report) => (
              <ReportCard
                key={report.id}
                date={report.date}
                job={report.job}
                topic={report.topic}
                pt={report.question ?? ''}
                onClick={() => handleCardClick(report)}
                onDeleteClick={() => {
                  setReports((prev) => prev.filter((r) => r.id !== report.id));
                  setTotalItems((n) => Math.max(0, n - 1));
                }}
              />
            ))
          )}
        </div>

        <div className="h-5 flex items-center justify-center">
          {totalPages > 1 && (
            <Pagination
              totalItems={totalItems}
              itemsPerPage={PER_PAGE}
              currentPage={currentPage}
            />
          )}
        </div>
      </div>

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
