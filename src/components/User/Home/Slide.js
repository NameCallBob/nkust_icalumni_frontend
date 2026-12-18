import React, { useState, useEffect, useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";
import {
  ZoomIn,
  ZoomOut,
  Download,
  ChevronLeft,
  ChevronRight,
  Info,
  Grid,
  Globe,
} from "lucide-react";
import Axios from "common/Axios";
import { Modal as AppModal } from 'ui';
import { Skeleton } from 'ui';
import { Button, cn } from "ui";
import { handleImageError, getImageSrc } from "../../../utils/imageDefaults";

/**
 * 增強版照片輪播元件 v2.1
 * 修改功能：
 * 1. 移除複雜的自定義控制器，改用 Swiper 左右控制器。
 * 2. 新增右上角圖庫按鈕，點擊後以全螢幕網格模式顯示所有照片。
 * 3. 調整輪播標題位置，避免與控制器重疊。
 * 4. 優化整體樣式與使用者體驗。
 */
function Slide() {
  const [showModal, setShowModal] = useState(false);
  const [slideImage, setSlideImage] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [showInfo, setShowInfo] = useState(true);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [showAllPhotosModal, setShowAllPhotosModal] = useState(false);
  const imageRef = useRef(null);
  const carouselRef = useRef(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const fallbackImage = {
    id: 0,
    image: "/images/events-preparing.png",
    title: "活動整理中",
    description: "目前沒有活動照片",
  };

  // 將圖片路徑解析為完整網址，並安全處理 image 為 null 的情況
  const resolveImageUrl = (image) => {
    if (!image) return fallbackImage.image;
    return image.startsWith("/images/")
      ? image
      : process.env.REACT_APP_BASE_URL + image;
  };

  // 處理圖片點擊，如果有連結則跳轉，否則顯示模態框
  const handleImageClick = (slide, index) => {
    if (slide.link_url) {
      window.open(slide.link_url, "_blank", "noopener,noreferrer");
      return;
    }
    const imageUrl = resolveImageUrl(slide.image);
    setSelectedImage(imageUrl);
    setSelectedIndex(index);
    setShowModal(true);
    setZoomLevel(1);
    setPosition({ x: 0, y: 0 });
  };

  // 關閉模態框
  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedImage(null);
    setZoomLevel(1);
    setPosition({ x: 0, y: 0 });
  };

  // 放大圖片
  const handleZoomIn = () => {
    if (zoomLevel < 3) {
      setZoomLevel((prev) => Math.min(prev + 0.25, 3));
      setPosition({ x: 0, y: 0 });
    }
  };

  // 縮小圖片
  const handleZoomOut = () => {
    if (zoomLevel > 0.5) {
      setZoomLevel((prev) => Math.max(prev - 0.25, 0.5));
      setPosition({ x: 0, y: 0 });
    }
  };

  // 下載當前圖片
  const handleDownload = () => {
    if (!selectedImage) return;
    const link = document.createElement("a");
    link.href = selectedImage;
    link.download = `image-${slideImage[selectedIndex]?.title || "download"}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // 切換到下一張圖片
  const handleNextImage = () => {
    if (slideImage.length <= 1) return;
    const nextIndex = (selectedIndex + 1) % slideImage.length;
    const nextImage = slideImage[nextIndex];
    setSelectedIndex(nextIndex);
    setSelectedImage(resolveImageUrl(nextImage.image));
    setZoomLevel(1);
    setPosition({ x: 0, y: 0 });
  };

  // 切換到上一張圖片
  const handlePrevImage = () => {
    if (slideImage.length <= 1) return;
    const prevIndex =
      selectedIndex === 0 ? slideImage.length - 1 : selectedIndex - 1;
    const prevImage = slideImage[prevIndex];
    setSelectedIndex(prevIndex);
    setSelectedImage(resolveImageUrl(prevImage.image));
    setZoomLevel(1);
    setPosition({ x: 0, y: 0 });
  };

  const toggleInfo = () => setShowInfo(!showInfo);

  const handleKeyDown = (e) => {
    if (!showModal) return;
    switch (e.key) {
      case "Escape":
        handleCloseModal();
        break;
      case "ArrowLeft":
        handlePrevImage();
        break;
      case "ArrowRight":
        handleNextImage();
        break;
      case "+":
        handleZoomIn();
        break;
      case "-":
        handleZoomOut();
        break;
      case "i":
        toggleInfo();
        break;
      default:
        break;
    }
  };

  const handleWheel = (e) => {
    if (!showModal) return;
    e.preventDefault();
    if (e.deltaY < 0) handleZoomIn();
    else handleZoomOut();
  };

  const handleMouseDown = (e) => {
    if (zoomLevel > 1) {
      setIsDragging(true);
      setDragStart({ x: e.clientX, y: e.clientY });
      e.preventDefault();
    }
  };

  const handleTouchStart = (e) => {
    if (zoomLevel > 1) {
      setIsDragging(true);
      setDragStart({ x: e.touches[0].clientX, y: e.touches[0].clientY });
    }
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;
    setPosition((prev) => ({ x: prev.x + dx, y: prev.y + dy }));
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleTouchMove = (e) => {
    if (!isDragging) return;
    const dx = e.touches[0].clientX - dragStart.x;
    const dy = e.touches[0].clientY - dragStart.y;
    setPosition((prev) => ({ x: prev.x + dx, y: prev.y + dy }));
    setDragStart({ x: e.touches[0].clientX, y: e.touches[0].clientY });
  };

  const handleMouseUp = () => setIsDragging(false);
  const handleTouchEnd = () => setIsDragging(false);

  const handleDoubleClick = () => {
    if (zoomLevel > 1) {
      setZoomLevel(1);
      setPosition({ x: 0, y: 0 });
    } else {
      setZoomLevel(2);
    }
  };

  useEffect(() => {
    Axios()
      .get("/picture/slide-images/active/")
      .then((res) => {
        if (res.data && res.data.length > 0) setSlideImage(res.data);
        else setSlideImage([fallbackImage]);
        setLoading(false);
      })
      .catch(() => {
        setSlideImage([fallbackImage]);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showModal, selectedIndex]);

  useEffect(() => {
    if (showModal || showAllPhotosModal) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [showModal, showAllPhotosModal]);

  const m = isMobile;
  const swiperClass = cn(
    "relative overflow-hidden bg-brand-soft shadow-lift",
    m ? "rounded-control" : "rounded-card",
    // Swiper 控制器（箭頭 / 分頁點）
    "[&_.swiper-button-prev]:text-fg-on-brand [&_.swiper-button-next]:text-fg-on-brand",
    "[&_.swiper-button-prev]:opacity-50 [&_.swiper-button-next]:opacity-50",
    "[&_.swiper-button-prev]:transition-opacity [&_.swiper-button-next]:transition-opacity",
    "[&:hover_.swiper-button-prev]:opacity-90 [&:hover_.swiper-button-next]:opacity-90",
    "[&_.swiper-button-prev::after]:rounded-chip [&_.swiper-button-next::after]:rounded-chip",
    "[&_.swiper-button-prev::after]:bg-fg/30 [&_.swiper-button-next::after]:bg-fg/30",
    m
      ? "[&_.swiper-button-prev::after]:p-3.5 [&_.swiper-button-next::after]:p-3.5 [&_.swiper-button-prev::after]:text-[20px] [&_.swiper-button-next::after]:text-[20px]"
      : "[&_.swiper-button-prev::after]:p-[18px] [&_.swiper-button-next::after]:p-[18px] [&_.swiper-button-prev::after]:text-[26px] [&_.swiper-button-next::after]:text-[26px]",
    "[&_.swiper-pagination-bullet]:mx-[5px] [&_.swiper-pagination-bullet]:h-2.5 [&_.swiper-pagination-bullet]:w-2.5",
    "[&_.swiper-pagination-bullet]:bg-surface [&_.swiper-pagination-bullet]:opacity-70",
    "[&_.swiper-pagination-bullet.swiper-pagination-bullet-active]:scale-[1.2] [&_.swiper-pagination-bullet.swiper-pagination-bullet-active]:bg-brand [&_.swiper-pagination-bullet.swiper-pagination-bullet-active]:opacity-100",
  );
  const linkIconClass = (thumb) =>
    cn(
      "absolute z-10 flex cursor-pointer items-center justify-center rounded-chip bg-surface/80 text-brand shadow-soft",
      "transition-all duration-calm hover:scale-110 hover:bg-surface hover:shadow-lift",
      thumb
        ? m
          ? "left-[5px] top-[5px] h-6 w-6 [&_svg]:h-3.5 [&_svg]:w-3.5"
          : "left-2 top-2 h-[30px] w-[30px] [&_svg]:h-[18px] [&_svg]:w-[18px]"
        : m
          ? "left-2 top-2 h-8 w-8"
          : "left-3 top-3 h-10 w-10",
    );

  return (
    <div className="relative w-full">
      {loading ? (
        // 高度必須與 .slide-image-container-v2 完全一致，資料回來時才不會跳動
        <Skeleton
          rounded={isMobile ? "rounded-control" : "rounded-card"}
          className="w-full"
          style={{ height: isMobile ? "40vh" : "650px" }}
        />
      ) : (
        <>
          <Swiper
            modules={[Navigation, Pagination, Autoplay]}
            navigation={slideImage.length > 1}
            pagination={slideImage.length > 1 ? { clickable: true } : false}
            autoplay={{
              delay: 4000,
              disableOnInteraction: false,
              pauseOnMouseEnter: true,
            }}
            loop={slideImage.length > 1}
            onSwiper={(s) => {
              carouselRef.current = s;
            }}
            onSlideChange={(s) => setCurrentSlide(s.realIndex)}
            className={swiperClass}
          >
            {slideImage.map((slide, index) => (
              <SwiperSlide key={slide.id}>
                <div className={cn("relative overflow-hidden", m ? "h-[40vh]" : "h-[650px]")}>
                  <div className="h-full w-full">
                    <img
                      loading="lazy"
                      className="h-full w-full object-cover"
                      src={getImageSrc(resolveImageUrl(slide.image), "activity")}
                      alt={slide.title || "圖片"}
                      onClick={() => handleImageClick(slide, index)}
                      onError={(e) => handleImageError(e, "activity")}
                      style={{ cursor: slide.link_url ? "pointer" : "zoom-in" }}
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-fg/40 to-transparent"></div>
                    {slide.link_url && (
                      <button
                        className={linkIconClass(false)}
                        onClick={(e) => {
                          e.stopPropagation();
                          window.open(slide.link_url, "_blank", "noopener,noreferrer");
                        }}
                        title="前往連結"
                      >
                        <Globe size={isMobile ? 18 : 22} />
                      </button>
                    )}
                  </div>
                  {(slide.title || slide.description) && (
                    <div
                      className={cn(
                        "absolute inset-x-0 z-[5] mx-auto max-w-[80%] rounded-control bg-fg/60 text-center text-fg-on-brand transition-all duration-calm [&>h3]:font-bold",
                        m
                          ? "bottom-[60px] p-[10px] [&>h3]:text-[18px] [&>p]:text-[14px]"
                          : "bottom-[50px] p-[15px] [&>h3]:text-[22px] [&>p]:text-[16px]",
                      )}
                    >
                      {slide.title && <h3>{slide.title}</h3>}
                      {slide.description && <p>{slide.description}</p>}
                    </div>
                  )}
                </div>
              </SwiperSlide>
            ))}
          </Swiper>

          {slideImage.length > 1 && (
            <button
              className={cn(
                "absolute z-10 flex cursor-pointer items-center justify-center rounded-chip border border-line bg-surface/70 text-fg shadow-soft backdrop-blur-md",
                "transition-all duration-calm hover:scale-[1.08] hover:bg-surface hover:shadow-lift",
                m ? "right-[15px] top-[15px] h-10 w-10" : "right-5 top-5 h-12 w-12",
              )}
              onClick={() => setShowAllPhotosModal(true)}
              title="查看所有照片"
            >
              <Grid size={isMobile ? 18 : 22} />
            </button>
          )}

          {/* 所有照片網格 Modal */}
          <AppModal
            show={showAllPhotosModal}
            onHide={() => setShowAllPhotosModal(false)}
            title="所有照片"
            icon={<Grid size={20} />}
            size="xl"
            variant="showcase"
          >
            <div
              className={cn(
                "grid w-full p-5",
                m
                  ? "grid-cols-[repeat(auto-fill,minmax(120px,1fr))] gap-[15px]"
                  : "grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-[25px]",
              )}
            >
              {slideImage.map((slide, index) => (
                <div
                  key={slide.id}
                  className={cn(
                    "group relative aspect-square h-auto w-full cursor-pointer overflow-hidden rounded-control border-4 shadow-lift transition-all duration-calm",
                    index === currentSlide
                      ? "scale-105 border-brand shadow-pop"
                      : "border-transparent hover:scale-[1.03] hover:border-brand/60",
                  )}
                  onClick={() => {
                    setCurrentSlide(index);
                    // 同步移動主輪播至所選張數
                    carouselRef.current?.slideToLoop?.(index);
                    setShowAllPhotosModal(false);
                  }}
                >
                  <img
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-calm group-hover:scale-110"
                    src={getImageSrc(resolveImageUrl(slide.image), "activity")}
                    alt={slide.title || `縮略圖 ${index + 1}`}
                    onError={(e) => handleImageError(e, "activity")}
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-fg/40 text-xl font-bold text-fg-on-brand opacity-0 transition-opacity duration-calm group-hover:opacity-100">
                    <span>{index + 1}</span>
                  </div>
                  {slide.link_url && (
                    <button
                      className={linkIconClass(true)}
                      onClick={(e) => {
                        e.stopPropagation();
                        window.open(slide.link_url, "_blank", "noopener,noreferrer");
                      }}
                      title="前往連結"
                    >
                      <Globe size={isMobile ? 14 : 18} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </AppModal>
        </>
      )}

      {/* 圖片檢視 Modal */}
      <AppModal
        show={showModal}
        onHide={handleCloseModal}
        size="xl"
        variant="showcase"
        title={
          <div className="flex items-center">
            <div className="mr-2 text-fg-on-brand">
              {slideImage.length > 1 && (
                <span>
                  {selectedIndex + 1} / {slideImage.length}
                </span>
              )}
            </div>
            <Button
              variant="ghost"
              size="sm"
              iconOnly
              className="mx-1 !rounded-chip !text-fg-on-brand hover:!bg-surface/20"
              onClick={toggleInfo}
              title="顯示/隱藏資訊"
            >
              <Info size={18} />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              iconOnly
              className="mx-1 !rounded-chip !text-fg-on-brand hover:!bg-surface/20"
              onClick={handleZoomIn}
              title="放大"
            >
              <ZoomIn size={18} />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              iconOnly
              className="mx-1 !rounded-chip !text-fg-on-brand hover:!bg-surface/20"
              onClick={handleZoomOut}
              title="縮小"
            >
              <ZoomOut size={18} />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              iconOnly
              className="mx-1 !rounded-chip !text-fg-on-brand hover:!bg-surface/20"
              onClick={handleDownload}
              title="下載圖片"
            >
              <Download size={18} />
            </Button>
          </div>
        }
        footer={
          <div className="w-full flex justify-center items-center">
            <Button
              variant="soft"
              size="sm"
              iconOnly
              className="mx-2 !rounded-chip"
              disabled={zoomLevel <= 0.5}
              onClick={handleZoomOut}
            >
              -
            </Button>
            <div className="mx-2">
              <input
                type="range"
                min="0.5"
                max="3"
                step="0.25"
                value={zoomLevel}
                onChange={(e) => {
                  setZoomLevel(parseFloat(e.target.value));
                  setPosition({ x: 0, y: 0 });
                }}
                className="w-[150px] cursor-pointer accent-brand"
              />
            </div>
            <Button
              variant="soft"
              size="sm"
              iconOnly
              className="mx-2 !rounded-chip"
              disabled={zoomLevel >= 3}
              onClick={handleZoomIn}
            >
              +
            </Button>
          </div>
        }
      >
        <div className="relative bg-fg text-fg-on-brand">
          <div onWheel={handleWheel}>
            {selectedImage && (
              <>
                {slideImage.length > 1 && (
                  <>
                    <Button
                      variant="ghost"
                      size="lg"
                      iconOnly
                      className="absolute top-1/2 z-10 -translate-y-1/2 left-[10px] !rounded-chip !bg-fg/60 !text-fg-on-brand opacity-70 hover:!bg-fg/80 hover:opacity-100"
                      onClick={handlePrevImage}
                    >
                      <ChevronLeft size={24} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="lg"
                      iconOnly
                      className="absolute top-1/2 z-10 -translate-y-1/2 right-[10px] !rounded-chip !bg-fg/60 !text-fg-on-brand opacity-70 hover:!bg-fg/80 hover:opacity-100"
                      onClick={handleNextImage}
                    >
                      <ChevronRight size={24} />
                    </Button>
                  </>
                )}
                <div className="flex h-[70vh] w-full items-center justify-center overflow-hidden">
                  <img
                    ref={imageRef}
                    src={getImageSrc(selectedImage, "activity")}
                    alt="Selected"
                                        style={{
                      transform: `scale(${zoomLevel}) translate(${position.x}px, ${position.y}px)`,
                      transition: isDragging ? "none" : "transform 0.2s ease",
                      cursor: zoomLevel > 1 ? "grab" : "default",
                      maxHeight: "100%",
                      maxWidth: "100%",
                      objectFit: "contain",
                    }}
                    onMouseDown={handleMouseDown}
                    onError={(e) => handleImageError(e, "activity")}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                    onTouchStart={handleTouchStart}
                    onTouchMove={handleTouchMove}
                    onTouchEnd={handleTouchEnd}
                    onDoubleClick={handleDoubleClick}
                    draggable="false"
                  />
                </div>
                {showInfo &&
                  slideImage[selectedIndex] &&
                  ((slide) => slide.title || slide.description)(
                    slideImage[selectedIndex],
                  ) && (
                    <div className="absolute inset-x-0 bottom-0 bg-fg/70 p-[15px] text-fg-on-brand">
                      {slideImage[selectedIndex].title && (
                        <h4>{slideImage[selectedIndex].title}</h4>
                      )}
                      {slideImage[selectedIndex].description && (
                        <p>{slideImage[selectedIndex].description}</p>
                      )}
                    </div>
                  )}
              </>
            )}
          </div>
          <div className="absolute bottom-5 left-5 rounded-control bg-fg/60 px-2.5 py-[5px] text-sm text-fg-on-brand">
            {zoomLevel !== 1 && `${Math.round(zoomLevel * 100)}%`}
          </div>
        </div>
      </AppModal>
    </div>
  );
}

export default Slide;
