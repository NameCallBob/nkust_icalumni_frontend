import { Swiper, SwiperSlide } from 'swiper/react';
import DOMPurify from 'dompurify';
import { Navigation, Pagination, Autoplay } from 'swiper/modules';
import { Section, Card, EmptyState, Prose, PageHero, SkeletonImage, SkeletonText } from 'ui';
import { ImageOff, AlertTriangle, Images } from 'lucide-react';
import Axios from 'common/Axios';
import { getImageSrc } from 'utils/imageDefaults';
import React, { useState, useEffect } from 'react';
import Reveal from 'components/common/Reveal';

const LeaderPage = () => {
  const [slides, setSlides] = useState({ largeImages: [], smallImages: [] });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [bodyContent,setBodyContent] = useState()
  useEffect(() => {
    const fetchHTMLContent = async () => {
      try {
        setIsLoading(true);
        // 替換成你的後端 API 端點
        let response,pic_response
        await Axios().get('info/associations/latest/')
        .then((res) => {
          response = res.data
        })
        await Axios().get('info/association-images/query_active_images/')
        .then((res) => {
          pic_response = res.data
        })
        // 根據 image_type 分類
        const largeImages = pic_response.filter((img) => img.image_type === 'large');
        const smallImages = pic_response.filter((img) => img.image_type === 'small');

        setBodyContent(response.description)
        setSlides({ largeImages, smallImages });
        setIsLoading(false);
      } catch (err) {
        setError('載入內容時發生錯誤');
        setIsLoading(false);
        // console.error('Error fetching HTML content:', err);
      }
    };

    fetchHTMLContent();
  }, []);

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-10">
          <SkeletonImage />
          <SkeletonText lines={8} />
        </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-surface px-4">
        <EmptyState
          icon={<AlertTriangle className="h-8 w-8 text-danger" />}
          title="載入失敗"
          description={error}
        />
      </div>
    );
  }

  return (
    <div className="bg-surface">
      <PageHero
        eyebrow="NKUST 智慧商務系友會"
        title="理事長的話"
      />

      {/* 大圖幻燈片 */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6 mt-8 relative z-10">
        {slides.largeImages.length > 0 ? (
          <Swiper
            modules={[Navigation, Pagination, Autoplay]}
            navigation={slides.largeImages.length > 1}
            pagination={slides.largeImages.length > 1 ? { clickable: true } : false}
            autoplay={{
              delay: 4000,
              disableOnInteraction: false,
              pauseOnMouseEnter: true,
            }}
            loop={slides.largeImages.length > 1}
            className="rounded-card overflow-hidden shadow-pop ring-1 ring-line"
          >
            {slides.largeImages.map((image, index) => (
              <SwiperSlide key={`large-${index}`}>
                <div className="relative aspect-[16/7] w-full bg-surface-muted">
                  <img
                    className="absolute inset-0 h-full w-full object-cover"
                    src={getImageSrc(image.file)}
                    alt={image.alt || `Slide ${index + 1}`}
                    onError={(e) => { e.currentTarget.style.display = 'none'; }}
                  />
                  {image.caption && (
                    <div className="absolute inset-x-0 bottom-0 z-[5] bg-gradient-to-t from-fg/85 via-fg/40 to-transparent px-6 pb-6 pt-12">
                      <h3 className="font-serif text-lg sm:text-2xl font-bold text-fg-on-brand drop-shadow">
                        {image.caption}
                      </h3>
                    </div>
                  )}
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        ) : (
          <Card padding="none">
            <EmptyState
              icon={<ImageOff className="h-8 w-8" />}
              title="無展示圖片"
              description="目前尚未上傳形象主視覺。"
            />
          </Card>
        )}
      </div>

      {/* 內文 */}
      <Section width="narrow" className="pt-10 sm:pt-14 pb-4">
        <Reveal className="rounded-card bg-surface p-6 sm:p-10 shadow-soft ring-1 ring-line">
          <Prose
            className="max-w-none leading-[1.8]"
            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(bodyContent) }}
          />
        </Reveal>
      </Section>

      {/* 相關圖片 */}
      <Section title="相關圖片" eyebrow="Gallery" center width="wide" className="pt-6">
        {slides.smallImages.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {slides.smallImages.map((image, index) => (
              <Card
                as="figure"
                key={`small-${index}`}
                padding="none"
                hover
                className="group overflow-hidden"
              >
                <div className="flex items-center justify-center bg-surface-muted p-3">
                  <img
                    className="max-h-[420px] w-full object-contain transition duration-300 group-hover:scale-[1.02]"
                    src={getImageSrc(image.file)}
                    alt={image.alt || `Small Image ${index + 1}`}
                    onError={(e) => { e.currentTarget.style.display = 'none'; }}
                  />
                </div>
                {image.caption && (
                  <figcaption className="px-4 py-3 text-center text-sm font-medium text-fg-muted break-words">
                    {image.caption}
                  </figcaption>
                )}
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Images className="h-8 w-8" />}
            title="無相關圖片"
            description="目前尚未上傳相關圖片。"
          />
        )}
      </Section>
    </div>
  );
};

export default LeaderPage;
