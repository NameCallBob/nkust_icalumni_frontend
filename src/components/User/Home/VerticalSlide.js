import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Axios from 'common/Axios';
import { SkeletonCards } from 'ui';
import { cn } from 'ui';
import { handleImageError, getImageSrc, DEFAULT_IMAGES } from '../../../utils/imageDefaults';

// 公司卡片組件
const CompanyCard = ({ company, onClick, index }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [hoveredProductIndex, setHoveredProductIndex] = useState(null);
  const [showAllProducts, setShowAllProducts] = useState(false);

  // 最大顯示產品數
  const MAX_VISIBLE_PRODUCTS = 3;

  // 檢測是否為小螢幕
  const isMobile = window.innerWidth <= 768;

  // 確保 company 存在
  if (!company) {
    return null;
  }

  // 安全地獲取 photo URL
  const photoUrl = company && company.photo
    ? `${process.env.REACT_APP_BASE_URL}${company.photo}`
    : DEFAULT_IMAGES.company;

  // 樣式（皆為 Tailwind class；isMobile 沿用原本的 JS 判斷）
  const infoItemClass = cn(
    'mb-[0.4rem] flex leading-normal text-fg-muted',
    isMobile ? 'text-[0.85rem]' : 'text-[0.9rem]',
  );
  const labelClass = cn('text-left text-[inherit] font-medium text-fg-subtle', isMobile ? 'min-w-[3rem]' : 'min-w-[3.5rem]');
  const productClass = (more) =>
    cn(
      'inline-block break-words rounded-control border px-[0.4rem] py-[0.2rem] leading-[1.3] transition-all duration-fast',
      isMobile ? 'max-w-[120px] text-[0.7rem]' : 'max-w-[150px] text-[0.75rem]',
      more ? 'cursor-pointer border-brand/20 bg-brand-soft text-brand-soft-fg' : 'border-line bg-surface-muted text-fg-muted',
    );

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        'relative mx-auto mb-6 flex h-auto max-w-full cursor-pointer overflow-hidden rounded-control border border-line bg-surface shadow-soft transition-all duration-slow',
        isMobile ? 'min-h-[200px] flex-col' : 'min-h-[180px] flex-row',
        isHovered && !isMobile && '-translate-y-2 scale-[1.02]',
      )}
    >
      <div className={cn('relative shrink-0 overflow-hidden', isMobile ? 'h-[180px] w-full' : 'h-full w-[250px]')}>
        <img
          src={getImageSrc(photoUrl, 'company')}
          alt={company.name || '公司'}
          className={cn('h-full w-full object-cover transition-transform duration-slow', isHovered && !isMobile ? 'scale-[1.08]' : 'scale-100')}
          onError={(e) => handleImageError(e, 'company')}
        />
      </div>
      <div className={cn('flex min-h-0 grow flex-col overflow-visible bg-surface', isMobile ? 'justify-start p-4' : 'justify-between p-5')}>
        <div>
          <h5 className={cn('line-clamp-2 overflow-hidden text-left font-semibold leading-[1.4] text-fg', isMobile ? 'mb-2 text-[1.1rem]' : 'mb-3 text-[1.2rem]')}>{company.name || '未命名公司'}</h5>
          <div className={infoItemClass}>
            <span className={labelClass}>系級：</span>
            <span className="grow pl-2 text-left">{company.graduate_grade || '未提供'}</span>
          </div>
          <div className={infoItemClass}>
            <span className={labelClass}>系友：</span>
            <span className="grow pl-2 text-left">{company.member_name || '未提供'}</span>
          </div>
        </div>
        <div>
          <div className={cn(infoItemClass, 'mt-4 items-start')}>
            <span className={labelClass}>產品：</span>
            <div className="mt-[0.3rem] flex w-full flex-wrap items-start gap-[0.4rem] overflow-visible">
              {company.products ?
                (() => {
                  const productList = company.products.split(',').map(p => p.trim()).filter(p => p);
                  const visibleProducts = showAllProducts ? productList : productList.slice(0, MAX_VISIBLE_PRODUCTS);

                  return (
                    <>
                      {visibleProducts.map((product, idx) => (
                        <span
                          key={idx}
                          className={productClass(false)}
                          onMouseEnter={() => setHoveredProductIndex(idx)}
                          onMouseLeave={() => setHoveredProductIndex(null)}
                        >
                          {product || '未提供'}
                        </span>
                      ))}

                      {!showAllProducts && productList.length > MAX_VISIBLE_PRODUCTS && (
                        <span
                          className={productClass(true)}
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowAllProducts(true);
                          }}
                        >
                          +{productList.length - MAX_VISIBLE_PRODUCTS} 更多
                        </span>
                      )}

                      {showAllProducts && productList.length > MAX_VISIBLE_PRODUCTS && (
                        <span
                          className={productClass(true)}
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowAllProducts(false);
                          }}
                        >
                          收起
                        </span>
                      )}
                    </>
                  );
                })() :
                <span className={productClass(false)}>未提供產品資訊</span>
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const VerticalCarousel = ({ title }) => {
  const [companies, setCompanies] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);
  const [viewMode, setViewMode] = useState('cards'); // 'cards' or 'list'
  const navigate = useNavigate();
  const isMobile = window.innerWidth <= 768;
  const itemsPerView = isMobile ? 1 : 2;

  const apilist = {
    "最多點閱": "company/data/mostView/",
    "最新上架": "company/data/newUpload/"
  };

  const handleItemClick = (id) => {
    navigate(`/alumni/${id}`);
  };

  // 自動播放邏輯
  useEffect(() => {
    if (isAutoPlaying && companies.length > itemsPerView) {
      const interval = setInterval(() => {
        setCurrentIndex(prev => (prev + 1) % (companies.length - itemsPerView + 1));
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [isAutoPlaying, companies.length, itemsPerView]);

  // 觸控手勢處理
  const handleTouchStart = (e) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;

    if (isLeftSwipe && currentIndex < companies.length - itemsPerView) {
      setCurrentIndex(prev => prev + 1);
    }
    if (isRightSwipe && currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  // 獲取數據
  useEffect(() => {
    setIsLoading(true);
    Axios().get(apilist[title])
      .then((res) => {
        setCompanies(res.data || []);
        setIsLoading(false);
      })
      .catch(error => {
        console.error("Error fetching companies:", error);
        setCompanies([]);
        setIsLoading(false);
      });
  }, [title]);

  return (
    <div
      className={cn(
        'relative overflow-hidden border border-line bg-surface-muted shadow-lift before:absolute before:inset-x-0 before:top-0 before:h-[3px] before:bg-brand before:content-[""]',
        isMobile ? 'mb-5 rounded-control p-[15px]' : 'mb-[30px] rounded-card p-[30px]',
      )}
    >
      {/* 標題區域 */}
      <div className={cn('mb-[25px] flex flex-wrap justify-between', isMobile ? 'flex-col items-start gap-[10px]' : 'items-center gap-[15px]')}>
        <h4 className={cn('relative m-0 font-bold text-fg', isMobile ? 'text-2xl' : 'text-[1.8rem]')}>
          {title}
          <div className="absolute -bottom-2 left-0 h-[3px] w-3/5 rounded-chip bg-brand"></div>
        </h4>

        <div className={cn('flex items-center gap-[15px]', isMobile && 'self-end')}>
          {!isMobile && (
            <div className="flex rounded-chip bg-surface/80 p-1 shadow-soft">
              <button
                className={cn('min-w-[40px] rounded-chip px-3 py-2 text-base transition-all duration-calm', viewMode === 'cards' ? 'bg-brand text-fg-on-brand shadow-soft' : 'bg-transparent')}
                onClick={() => setViewMode('cards')}
                title="卡片視圖"
              >
                ⊞
              </button>
              <button
                className={cn('min-w-[40px] rounded-chip px-3 py-2 text-base transition-all duration-calm', viewMode === 'list' ? 'bg-brand text-fg-on-brand shadow-soft' : 'bg-transparent')}
                onClick={() => setViewMode('list')}
                title="列表視圖"
              >
                ☰
              </button>
            </div>
          )}

          <button
            className={cn('flex h-[45px] w-[45px] items-center justify-center rounded-chip text-lg shadow-soft transition-all duration-calm hover:scale-105 hover:shadow-lift', isAutoPlaying ? 'bg-ok text-fg-on-brand' : 'bg-surface/90')}
            onClick={() => setIsAutoPlaying(!isAutoPlaying)}
            title={isAutoPlaying ? '暫停自動播放' : '開始自動播放'}
          >
            {isAutoPlaying ? '⏸️' : '▶️'}
          </button>
        </div>
      </div>

      {/* 內容區域 */}
      <div className={cn('relative', isMobile ? 'min-h-[250px]' : 'min-h-[300px]')}>
        {isLoading ? (
          <SkeletonCards count={2} className="grid gap-4 sm:grid-cols-2" />
        ) : companies.length > 0 ? (
          <>
            {/* 桌面版輪播 */}
            {!isMobile ? (
              <div className="relative">
                <div className="relative overflow-hidden rounded-control">
                  <div
                    className="flex transition-transform duration-slow ease-soft"
                    style={{
                      transform: `translateX(-${currentIndex * (100 / itemsPerView)}%)`,
                      width: `${(companies.length / itemsPerView) * 100}%`
                    }}
                  >
                    {companies.map((company, index) => (
                      <div
                        key={index}
                        className={cn('box-border px-2.5', viewMode === 'list' && '!w-full')}
                        style={{ width: `${100 / companies.length}%` }}
                      >
                        <CompanyCard
                          company={company}
                          onClick={() => handleItemClick(company.member)}
                          index={index}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* 桌面版導航 */}
                {companies.length > itemsPerView && (
                  <div className="pointer-events-none absolute inset-x-0 top-1/2 z-10 flex -translate-y-1/2 justify-between">
                    <button
                      className="pointer-events-auto flex h-[50px] w-[50px] cursor-pointer items-center justify-center rounded-chip bg-surface/90 text-lg shadow-soft transition-all duration-calm enabled:hover:scale-110 enabled:hover:bg-surface enabled:hover:shadow-lift disabled:cursor-not-allowed disabled:opacity-30 -ml-[25px]"
                      onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
                      disabled={currentIndex === 0}
                    >
                      ◀
                    </button>
                    <button
                      className="pointer-events-auto flex h-[50px] w-[50px] cursor-pointer items-center justify-center rounded-chip bg-surface/90 text-lg shadow-soft transition-all duration-calm enabled:hover:scale-110 enabled:hover:bg-surface enabled:hover:shadow-lift disabled:cursor-not-allowed disabled:opacity-30 -mr-[25px]"
                      onClick={() => setCurrentIndex(Math.min(companies.length - itemsPerView, currentIndex + 1))}
                      disabled={currentIndex >= companies.length - itemsPerView}
                    >
                      ▶
                    </button>
                  </div>
                )}
              </div>
            ) : (
              /* 移動版觸控輪播 */
              <div
                className="relative touch-pan-y"
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
              >
                <div className="overflow-hidden rounded-control">
                  <div
                    className="flex transition-transform duration-slow ease-soft"
                    style={{
                      transform: `translateX(-${currentIndex * 100}%)`,
                      width: `${companies.length * 100}%`
                    }}
                  >
                    {companies.map((company, index) => (
                      <div
                        key={index}
                        className="box-border px-[5px]"
                        style={{ width: `${100 / companies.length}%` }}
                      >
                        <CompanyCard
                          company={company}
                          onClick={() => handleItemClick(company.member)}
                          index={index}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* 移動版指示器 */}
                {companies.length > 1 && (
                  <div className="mt-5 flex justify-center gap-2">
                    {companies.map((_, index) => (
                      <button
                        key={index}
                        className={cn('h-3 w-3 cursor-pointer rounded-chip transition-all duration-calm', index === currentIndex ? 'scale-[1.2] bg-brand shadow-soft' : 'bg-brand/30 hover:bg-brand/60')}
                        onClick={() => setCurrentIndex(index)}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center px-5 py-[60px] text-fg-muted">
            <div className="mb-[15px] text-5xl opacity-60">📭</div>
            <p>暫無{title}資料</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default VerticalCarousel;
