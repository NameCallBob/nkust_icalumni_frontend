import React, { useState, useEffect } from 'react';
import { CSSTransition, TransitionGroup } from 'react-transition-group';
import { useNavigate } from 'react-router-dom';
import { ChevronsLeft, ChevronLeft, ChevronRight, ChevronsRight, GraduationCap, User, Package } from 'lucide-react';
import { handleImageError, getImageSrc } from '../../../utils/imageDefaults';
import { Badge, EmptyState, Card } from 'ui';
import { Skeleton } from 'ui';

// 公司卡片子組件
const CompanyCard = ({ company, onCardClick }) => {
  return (
    <Card
      padding="none"
      hover
      onClick={() => onCardClick(company.member)}
      className="group flex h-full cursor-pointer flex-col overflow-hidden"
    >
      {/* 圖片區 */}
      <div className="relative h-52 w-full overflow-hidden bg-surface-muted">
        <img
          src={getImageSrc(company.photo, 'company')}
          alt={company.name}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          onError={(e) => handleImageError(e, 'company')}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-fg/10 via-transparent to-transparent" />
      </div>

      {/* 內容區 */}
      <div className="flex flex-grow flex-col justify-between p-5">
        <div>
          <h3 className="mb-3 text-center font-serif text-lg font-bold text-fg line-clamp-2">
            {company.name}
          </h3>
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-fg-muted">
              <GraduationCap className="h-4 w-4 shrink-0 text-brand" />
              <span className="shrink-0 font-medium text-fg-muted">系級</span>
              <span className="truncate text-fg-muted">{company.graduate_grade}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-fg-muted">
              <User className="h-4 w-4 shrink-0 text-brand" />
              <span className="shrink-0 font-medium text-fg-muted">系友</span>
              <span className="truncate text-fg-muted">{company.member_name}</span>
            </div>
          </div>
        </div>

        {/* 產品標籤 */}
        <div className="mt-4 border-t border-line pt-3">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-fg-muted">
            <Package className="h-3.5 w-3.5 text-brand" />
            <span>主要產品</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {company.products.split(',').map((product, idx) => (
              <Badge key={idx} variant="primary">
                {product.trim()}
              </Badge>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
};

// 每頁顯示數量（真實列表與骨架共用，載入前後卡片數一致）
const ITEMS_PER_PAGE_DESKTOP = 8;
const ITEMS_PER_PAGE_MOBILE = 1;

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  return isMobile;
}

/** 與 CompanyCard 同結構（h-52 圖 + 標題 + 兩行資訊 + 產品標籤），格狀排列與真實列表相同 */
export const CompanyListSkeleton = () => {
  const isMobile = useIsMobile();
  const count = isMobile ? ITEMS_PER_PAGE_MOBILE : ITEMS_PER_PAGE_DESKTOP;
  return (
    <div className="w-full" role="status" aria-label="載入中" aria-busy="true">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: count }).map((_, i) => (
          <div
            key={i}
            className="flex h-full flex-col overflow-hidden rounded-card border border-line bg-surface shadow-soft"
            aria-hidden="true"
          >
            <Skeleton rounded="rounded-none" className="h-52 w-full" />
            <div className="flex flex-grow flex-col justify-between p-5">
              <div>
                <Skeleton className="mx-auto mb-3 h-7 w-2/3" />
                <div className="space-y-2">
                  <Skeleton className="h-5 w-1/2" />
                  <Skeleton className="h-5 w-3/5" />
                </div>
              </div>
              <div className="mt-4 border-t border-line pt-3">
                <Skeleton className="mb-2 h-4 w-20" />
                <div className="flex gap-1.5">
                  <Skeleton rounded="rounded-chip" className="h-6 w-16" />
                  <Skeleton rounded="rounded-chip" className="h-6 w-14" />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      {/* 預留分頁列高度（h-10 + mt-10），資料回來後下方內容不被推動 */}
      {!isMobile && <div className="mt-10 h-10" />}
    </div>
  );
};

const CompanyListWithPagination = ({ companies }) => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const isMobile = useIsMobile();

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    // 滾動到頁面頂部以提升用戶體驗
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderPagination = (totalPages) => {
    let startPage = Math.max(1, currentPage - 1);
    let endPage = Math.min(totalPages, currentPage + 1);

    const numBtnBase =
      'inline-flex h-10 w-10 items-center justify-center rounded-chip text-sm font-medium transition-all duration-200';
    const numBtn = `${numBtnBase} bg-surface-muted text-fg-muted hover:bg-brand-soft hover:text-brand`;
    const numBtnActive = `${numBtnBase} bg-brand text-fg-on-brand shadow-soft`;
    const ctrlBtn =
      'inline-flex h-10 items-center justify-center gap-1 rounded-chip px-3 text-sm font-medium text-fg-muted transition-all duration-200 hover:bg-brand-soft hover:text-brand disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-fg-muted';

    return (
      <div className="mt-10 flex flex-wrap items-center justify-center gap-1.5">
        <button
          onClick={() => handlePageChange(1)}
          className={ctrlBtn}
          disabled={currentPage === 1}
        >
          <ChevronsLeft className="h-4 w-4" />
          <span className="hidden sm:inline">首頁</span>
        </button>
        <button
          onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
          className={ctrlBtn}
          disabled={currentPage === 1}
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="hidden sm:inline">上一頁</span>
        </button>

        {startPage > 1 && (
          <>
            <button
              onClick={() => handlePageChange(1)}
              className={currentPage === 1 ? numBtnActive : numBtn}
            >
              1
            </button>
            {startPage > 2 && <span className="px-1 text-fg-subtle">…</span>}
          </>
        )}

        {Array.from({ length: endPage - startPage + 1 }, (_, i) => startPage + i).map((page) => (
          <button
            key={page}
            onClick={() => handlePageChange(page)}
            className={currentPage === page ? numBtnActive : numBtn}
          >
            {page}
          </button>
        ))}

        {endPage < totalPages && (
          <>
            {endPage < totalPages - 1 && <span className="px-1 text-fg-subtle">…</span>}
            <button
              onClick={() => handlePageChange(totalPages)}
              className={currentPage === totalPages ? numBtnActive : numBtn}
            >
              {totalPages}
            </button>
          </>
        )}

        <button
          onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
          className={ctrlBtn}
          disabled={currentPage === totalPages}
        >
          <span className="hidden sm:inline">下一頁</span>
          <ChevronRight className="h-4 w-4" />
        </button>
        <button
          onClick={() => handlePageChange(totalPages)}
          className={ctrlBtn}
          disabled={currentPage === totalPages}
        >
          <span className="hidden sm:inline">末頁</span>
          <ChevronsRight className="h-4 w-4" />
        </button>
      </div>
    );
  };

  const itemsPerPage = isMobile ? ITEMS_PER_PAGE_MOBILE : ITEMS_PER_PAGE_DESKTOP;
  const totalItems = companies.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const currentCompanies = companies.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleItemClick = (id) => {
    navigate(`/alumni/${id}`);
  };

  return (
    <div className="w-full">
      {totalItems === 0 ? (
        <EmptyState
          title="沒有找到此類別的公司資料。"
          description="請嘗試切換其他類別，或稍後再回來查看。"
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <TransitionGroup component={null}>
              {currentCompanies.map((company, index) => (
                <CSSTransition key={index} timeout={500} classNames="fade">
                  <div className="h-full">
                    <CompanyCard company={company} onCardClick={handleItemClick} />
                  </div>
                </CSSTransition>
              ))}
            </TransitionGroup>
          </div>

          {/* 分頁控制 */}
          {totalPages > 1 && renderPagination(totalPages)}
        </>
      )}

      {/* 添加淡入淡出動畫的 CSS */}
      <style jsx="true">{`
        .fade-enter {
          opacity: 0;
          transform: translateY(20px);
        }
        .fade-enter-active {
          opacity: 1;
          transform: translateY(0);
          transition: opacity 500ms, transform 500ms;
        }
        .fade-exit {
          opacity: 1;
          transform: translateY(0);
        }
        .fade-exit-active {
          opacity: 0;
          transform: translateY(-20px);
          transition: opacity 500ms, transform 500ms;
        }
      `}</style>
    </div>
  );
};

export default CompanyListWithPagination;
