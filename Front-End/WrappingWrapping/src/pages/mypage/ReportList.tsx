import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import ReportCard from './ReportCard';
import { reportsData } from '../../utils/report';
import Pagination from '../../components/layout/Pagination';
import ReportModal from '../report/ReportModal';
import { validatePageNumber } from '../../utils/paginationUtils';

const PER_PAGE = 5;

interface ReportListProps {
  nickname: string;
}

export default function ReportList({ nickname }: ReportListProps) {
  const [reports, setReports] = useState(reportsData);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<any>(null);
  const [searchParams] = useSearchParams();

  const totalPages = Math.ceil(reports.length / PER_PAGE);

  // URL 파라미터에서 현재 페이지 가져오기
  const pageParam = parseInt(searchParams.get('page') || '1');
  const currentPage = validatePageNumber(pageParam, totalPages);

  const currentReports = reports.slice(
    (currentPage - 1) * PER_PAGE,
    currentPage * PER_PAGE,
  );

  const handleCardClick = (report: any) => {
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
        {/* 카드 영역 - 완전 고정 높이 */}
        <div className="h-[380px] flex flex-col space-y-4 overflow-y-auto">
          {currentReports.map((report) => (
            <ReportCard
              key={report.id}
              {...report}
              onClick={() => handleCardClick(report)}
              onDeleteClick={() => {
                const updatedReports = reports.filter(
                  (r) => r.id !== report.id,
                );
                setReports(updatedReports);
              }}
            />
          ))}
        </div>

        {/* 페이지네이션 - 완전 고정 */}
        <div className="h-5 flex items-center justify-center">
          {totalPages > 1 && (
            <Pagination
              totalItems={reports.length}
              itemsPerPage={PER_PAGE}
              currentPage={currentPage}
            />
          )}
        </div>
      </div>

      {/* 리포트 모달 */}
      {isModalOpen && (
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
