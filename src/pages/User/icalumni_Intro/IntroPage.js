import { Swiper, SwiperSlide } from 'swiper/react';
import DOMPurify from 'dompurify';
import { Pagination, Autoplay } from 'swiper/modules';
import Axios from 'common/Axios';
import { getImageSrc } from 'utils/imageDefaults';
import React, { useState, useEffect } from 'react';
import { Section, Card, Prose, PageHero, SkeletonImage, SkeletonText } from 'ui';
import { AlertTriangle } from 'lucide-react';
import SEO from "SEO";
import Reveal from "components/common/Reveal";

const IntroPage = () => {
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


        // 使用 DOMPurify 淨化 HTML 內容以防止 XSS 攻擊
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
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="flex items-center gap-3 rounded-control border border-danger/30 bg-danger-soft px-6 py-4 text-danger">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <span className="font-medium">{error}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-surface min-h-screen">
      <SEO
        main={false}
        title="簡介"
        description="了解國立高雄科技大學智慧商務系友會的成立理念、核心價值與使命，促進系友交流與商務發展。"
        keywords={["智慧商務", "簡介", "介紹", "了解"]}
      />

      <PageHero
        eyebrow="關於我們"
        title="系友會簡介"
        subtitle="了解智慧商務系友會的成立理念、核心價值與使命。"
      />

      {/* Hero 幻燈片 */}
      {slides.largeImages.length > 0 && (
      <section className="px-4 sm:px-6 pt-8 sm:pt-12">
        <div className="mx-auto max-w-6xl">
            <Swiper
              modules={[Pagination, Autoplay]}
              pagination={{ clickable: true }}
              autoplay={{ delay: 4000, disableOnInteraction: false }}
              loop={slides.largeImages.length > 1}
              className="w-full rounded-card overflow-hidden shadow-lift ring-1 ring-line"
            >
              {slides.largeImages.map((image, index) => (
                <SwiperSlide key={`large-${index}`}>
                  <div className="relative aspect-[16/9] sm:aspect-[21/9] w-full bg-brand-soft">
                    <img
                      className="absolute inset-0 h-full w-full object-cover"
                      src={getImageSrc(image.file)}
                      alt={image.alt || `Slide ${index + 1}`}
                    />
                    {image.caption && (
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-fg/85 via-fg/40 to-transparent px-6 pb-8 pt-16 text-center">
                        <h3 className="font-serif text-lg sm:text-2xl font-bold text-fg-on-brand drop-shadow">
                          {image.caption}
                        </h3>
                      </div>
                    )}
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
        </div>
      </section>
      )}

      {/* 簡介內文 */}
      <Section width="default">
        <Reveal className="rounded-card bg-surface p-6 sm:p-10 shadow-soft ring-1 ring-line">
          <Prose
            className="max-w-none leading-[1.9]"
            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(bodyContent) }}
          />
        </Reveal>
      </Section>

      {/* 相關圖片 */}
      {slides.smallImages.length > 0 && (
      <Section title="相關圖片" eyebrow="活動剪影" center width="wide" className="pt-0">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {slides.smallImages.map((image, index) => (
              <Card
                key={`small-${index}`}
                padding="none"
                hover
                className="group overflow-hidden"
              >
                <div className="aspect-[4/3] w-full bg-brand-soft">
                  <img
                    className="h-full w-full object-contain transition duration-slow group-hover:scale-[1.02]"
                    src={getImageSrc(image.file)}
                    alt={image.alt || `Small Image ${index + 1}`}
                  />
                </div>
              </Card>
            ))}
          </div>
      </Section>
      )}
    </div>
  );
};

export default IntroPage;
