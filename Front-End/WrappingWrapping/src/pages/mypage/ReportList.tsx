import { useState } from 'react';
import ReportCard from './ReportCard';
import { reportsData } from '../../utils/report';
import Pagination from '../../components/layout/Pagination';

const PER_PAGE = 5;

export default function ReportList() {
  const [reports, setReports] = useState(reportsData);
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.ceil(reports.length / PER_PAGE);
  const currentReports = reports.slice(
    (currentPage - 1) * PER_PAGE,
    currentPage * PER_PAGE,
  );

  return (
    <div className="flex flex-col flex-1">
      <h2 className="text-xl font-semibold mb-4">내 리포트</h2>

      <div className="flex flex-col justify-between flex-1 min-h-[400px]">
        {/* 카드 영역 */}
        <div className="flex flex-col space-y-4">
          {currentReports.map((report) => (
            <ReportCard
              key={report.id}
              {...report}
              onDeleteClick={() => {
                const updatedReports = reports.filter(
                  (r) => r.id !== report.id,
                );
                const newTotalPages = Math.ceil(
                  updatedReports.length / PER_PAGE,
                );
                if (currentPage > newTotalPages) {
                  setCurrentPage(Math.max(1, currentPage - 1));
                }
                setReports(updatedReports);
              }}
            />
          ))}
        </div>

        {/* 페이지네이션 */}
        {totalPages > 1 && (
          <Pagination
            totalItems={reports.length}
            itemsPerPage={PER_PAGE}
            currentPage={currentPage}
          />
        )}
      </div>
    </div>
  );
}
