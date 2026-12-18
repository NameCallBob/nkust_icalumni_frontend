import React, { useEffect, useRef, useState } from 'react';
import Axios from 'common/Axios';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronLeft, ChevronRight, Building2 } from 'lucide-react';

function CategoryDropdown() {
  const [currentPage, setCurrentPage] = useState(0);
  const [categories, setCategories] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const navigator = useNavigate();
  const dropdownRef = useRef(null);
  const itemsPerPage = 11;

  const totalPages = Math.ceil(categories.length / itemsPerPage);

  const handleOnClick = (id) => {
    navigator("/search", {
      state: {
        type_id: id,
        search_text: null
      }
    });
    setIsOpen(false);
  };

  // 防止頁面切換時下拉菜單關閉
  const handleNextPage = (e) => {
    e.stopPropagation();
    e.preventDefault();
    if (currentPage < totalPages - 1) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handlePrevPage = (e) => {
    e.stopPropagation();
    e.preventDefault();
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
    }
  };

  const currentItems = categories.slice(
    currentPage * itemsPerPage,
    (currentPage + 1) * itemsPerPage
  );

  useEffect(() => {
    Axios().get('company/industry/all/')
      .then((res) => {
        setCategories(res.data);
      })
      .catch(error => {
        console.error('獲取行業別數據失敗:', error);
      });
  }, []);

  // 點擊下拉選單外部時關閉（取代 react-bootstrap 內建的 onToggle 收合行為）
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleDropdown = () => {
    setIsOpen(!isOpen);
  };

  return (
    <div ref={dropdownRef} className="relative w-full">
      <button
        type="button"
        id="category-dropdown"
        onClick={toggleDropdown}
        aria-haspopup="true"
        aria-expanded={isOpen}
        className={`group flex w-full items-center justify-between gap-2 rounded-control border px-4 py-2.5 text-base font-semibold shadow-soft transition-all duration-200
          ${isOpen
            ? 'border-brand bg-brand text-fg-on-brand shadow-soft'
            : 'border-line bg-surface text-fg hover:border-brand/40 hover:shadow-soft'}`}
      >
        <span className="flex items-center gap-2">
          <Building2 className={`h-4 w-4 ${isOpen ? 'text-fg-on-brand' : 'text-brand'}`} />
          行業別
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div className="absolute left-0 right-0 top-full z-[1000] mt-2 origin-top overflow-hidden rounded-card border border-line bg-surface shadow-lift ring-1 ring-line">
          <div className="grid max-h-72 grid-cols-1 gap-1 overflow-y-auto p-2 sm:grid-cols-2">
            {currentItems.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => handleOnClick(category.id)}
                className="w-full truncate rounded-control px-4 py-2.5 text-center text-sm font-medium text-fg transition-colors duration-150 hover:bg-brand/5 hover:text-brand focus:bg-brand/10 focus:outline-none sm:text-left"
              >
                {category.title}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-line bg-surface-muted/60 px-3 py-2.5">
            <button
              type="button"
              onClick={handlePrevPage}
              disabled={currentPage === 0}
              className="inline-flex items-center gap-1 rounded-control border border-line bg-surface px-3 py-1.5 text-sm font-medium text-brand shadow-soft transition-colors hover:border-brand/40 disabled:cursor-not-allowed disabled:border-line disabled:text-fg-subtle disabled:shadow-none"
            >
              <ChevronLeft className="h-4 w-4" />
              上一頁
            </button>

            <span className="text-xs font-semibold tabular-nums text-fg-muted">
              {currentPage + 1} / {totalPages}
            </span>

            <button
              type="button"
              onClick={handleNextPage}
              disabled={currentPage === totalPages - 1}
              className="inline-flex items-center gap-1 rounded-control border border-line bg-surface px-3 py-1.5 text-sm font-medium text-brand shadow-soft transition-colors hover:border-brand/40 disabled:cursor-not-allowed disabled:border-line disabled:text-fg-subtle disabled:shadow-none"
            >
              下一頁
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default CategoryDropdown;
