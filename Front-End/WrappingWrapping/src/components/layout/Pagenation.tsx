import { FC } from 'react';
import { Link } from 'react-router-dom';
import { theme } from '../../styles/theme';
import {
  generatePageNumbers,
  calculatePagenationInfo,
  generatePagenationUrl,
} from '../../utils/pagenationUtils';
import LinedButton from '../common/LinedButton';
import FilledButton from '../common/FilledButton';

interface PagenationProps {
  totalItems: number; // 아이템 총 개수
  itemsPerPage: number; // 페이지당 아이템 개수
  currentPage: number; // 현재 페이지
  delta?: number; // 현재 페이지 전후로 표시할 페이지 수(페이지네이션 버튼)
}

const Pagenation: FC<PagenationProps> = ({
  totalItems,
  itemsPerPage,
  currentPage,
  delta = 2,
}) => {
  const pagenationInfo = calculatePagenationInfo(
    currentPage,
    totalItems,
    itemsPerPage,
  );

  const { totalPages, hasNextPage, hasPreviousPage } = pagenationInfo;

  const pageNumbers = generatePageNumbers({
    currentPage,
    totalPages,
    delta,
  });

  return (
    <nav className="flex justify-center mt-4">
      <ul className="flex items-center space-x-1">
        {/* 이전 페이지 버튼 */}
        <li>
          {hasPreviousPage ? (
            <Link to={generatePagenationUrl(currentPage - 1)}>
              <LinedButton label="<" size="w-8 h-8"></LinedButton>
            </Link>
          ) : (
            <LinedButton label="<" disabled={true} size="w-8 h-8"></LinedButton>
          )}
        </li>

        {/* 페이지 번호 버튼 */}
        {pageNumbers.map((page, index) => {
          if (page === '...') {
            return (
              <li key={`ellipsis-${index}`}>
                <span className={`px-3 py-2 text-sm text-${theme.primary}`}>
                  {page}
                </span>
              </li>
            );
          }

          const pageNum = page as number;
          const isActive = currentPage === pageNum;

          return (
            <li key={`page-${pageNum}`}>
              <Link to={generatePagenationUrl(pageNum)}>
                {isActive ? (
                  <FilledButton
                    label={pageNum.toString()}
                    size="min-w-8 h-8 text-sm"
                  ></FilledButton>
                ) : (
                  <LinedButton
                    label={pageNum.toString()}
                    size="min-w-8 h-8 text-sm"
                  ></LinedButton>
                )}
              </Link>
            </li>
          );
        })}

        {/* 다음 페이지 버튼 */}
        <li>
          {hasNextPage ? (
            <Link to={generatePagenationUrl(currentPage - 1)}>
              <LinedButton label=">" size="w-8 h-8"></LinedButton>
            </Link>
          ) : (
            <LinedButton label=">" disabled={true} size="w-8 h-8"></LinedButton>
          )}
        </li>
      </ul>
    </nav>
  );
};

export default Pagenation;
