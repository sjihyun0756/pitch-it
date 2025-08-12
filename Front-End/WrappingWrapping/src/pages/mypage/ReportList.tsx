import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import ReportCard from './ReportCard';
import Pagination from '../../components/layout/Pagination';
import ReportModal from '../report/ReportModal';
import { validatePageNumber } from '../../utils/paginationUtils';
import { getReports } from '../../api/report';
import { Report } from '../../api/report';

const PER_PAGE = 5;

interface ReportListProps {
  nickname: string;
}

export default function ReportList({ nickname }: ReportListProps) {
  const [reports, setReports] = useState<Report[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [searchParams] = useSearchParams();

  const totalPages = Math.ceil(reports.length / PER_PAGE);
  const pageParam = parseInt(searchParams.get('page') || '1');
  const currentPage = validatePageNumber(pageParam, totalPages || 1);

  const currentReports = reports.slice(
    (currentPage - 1) * PER_PAGE,
    currentPage * PER_PAGE,
  );

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const data = await getReports(currentPage, PER_PAGE);
        setReports(data.items || []);
      } catch (err) {
        console.error('리포트 불러오기 실패:', err);
        setReports([]);
      }
    };
    fetchReports();
  }, [currentPage]);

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
          {currentReports.length === 0 ? (
            <div className="h-full flex items-center justify-center text-gray-500">
              리포트가 없습니다.
            </div>
          ) : (
            currentReports.map((report) => (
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
            ))
          )}
        </div>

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
