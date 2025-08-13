// src/pages/mypage/ReportList.tsx
import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import ReportCard from './ReportCard';
import Pagination from '../../components/layout/Pagination';
import ReportModal from '../report/ReportModal';
import { validatePageNumber } from '../../utils/paginationUtils';
import { getReports, type Report } from '../../api/report';
import apiController from '../../api/apiController';
import WithdrawModal from '../../components/common/WithdrawModal';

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

  // 삭제 확인 모달(메시지 제거, 제목만 사용)
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [confirmTitle, setConfirmTitle] = useState('확인'); // 제목만 유지
  const [targetId, setTargetId] = useState<number | null>(null);
  const [confirmText, setConfirmText] = useState('삭제');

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

  // 먼저 확인 모달만 띄우기(메시지 없이)
  const askDeleteReport = (id: number) => {
    setTargetId(id);
    setConfirmTitle('리포트를 삭제할까요?');
    setConfirmText('삭제');
    setIsConfirmOpen(true);
  };

  // 모달 확인 → 실제 삭제 API
  const confirmDeleteReport = async () => {
    if (targetId == null) return;
    try {
      setConfirmText('삭제 중...');
      await apiController({
        method: 'DELETE' as const,
        url: `reports/${targetId}`,
      });

      setReports((prev) => prev.filter((r) => r.id !== targetId));
      setTotalItems((n) => Math.max(0, n - 1));

      if (reports.length === 1 && currentPage > 1) {
        setSearchParams({ page: '1' });
      }
    } catch (e) {
      console.error('리포트 삭제 실패:', e);
    } finally {
      setConfirmText('삭제');
      setIsConfirmOpen(false);
      setTargetId(null);
    }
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
                participants={(report as any).participants ?? 0}
                onClick={() => handleCardClick(report)}
                onDeleteClick={() => askDeleteReport(report.id)}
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

      {/* 삭제 확인 모달 */}
      <WithdrawModal
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={confirmDeleteReport}
        title={confirmTitle}
        confirmText={confirmText}
        cancelText="취소"
      />
    </div>
  );
}
