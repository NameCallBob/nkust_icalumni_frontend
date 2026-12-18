import React, { useMemo, useRef, useState, useEffect } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, EffectCoverflow, Keyboard, A11y } from 'swiper/modules';
import { ChevronLeft, ChevronRight, ArrowUpRight, Quote } from 'lucide-react';
import { handleImageError, getImageSrc } from '../../../utils/imageDefaults';
import { EmptyState, Button } from 'ui';

const AUTOPLAY_MS = 5000;
const pad = (n) => String(n).padStart(2, '0');

const FeaturedAlumni = ({ featuredAlumni, watermark = '傑出' }) => {
    const swiperRef = useRef(null);
    const [active, setActive] = useState(0);
    const [paused, setPaused] = useState(false);
    const [reduceMotion, setReduceMotion] = useState(false);

    // 依 sort_order 排序（由小到大）
    const alumni = useMemo(
        () => [...(featuredAlumni || [])].sort((a, b) => (a.sort_order ?? 999) - (b.sort_order ?? 999)),
        [featuredAlumni]
    );

    useEffect(() => {
        const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
        if (!mq) return undefined;
        setReduceMotion(mq.matches);
        const onChange = (e) => setReduceMotion(e.matches);
        mq.addEventListener?.('change', onChange);
        return () => mq.removeEventListener?.('change', onChange);
    }, []);

    if (alumni.length === 0) {
        return (
            <EmptyState
                title="目前沒有傑出系友資料"
                description="我們正在努力收集更多優秀系友的精彩故事，敬請期待！"
            />
        );
    }

    const total = alumni.length;
    const autoplay = total > 1 && !reduceMotion;
    const go = (alumnus) => {
        window.location.href = `/alumni/${alumnus.member}`;
    };

    return (
        <section
            className="relative isolate overflow-hidden rounded-card bg-surface-muted text-fg shadow-soft"
            aria-roledescription="carousel"
            aria-label="傑出人物輪播"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
        >
            <div className="absolute inset-0 -z-10 opacity-60 [background-image:radial-gradient(var(--grid-line)_1px,transparent_1px)] [background-size:28px_28px] [mask-image:linear-gradient(to_bottom,#000,transparent_75%)]" aria-hidden="true" />
            <div className="pointer-events-none absolute inset-x-0 bottom-[-0.18em] -z-10 [user-select:none] text-center font-serif font-black leading-none tracking-[0.08em] text-brand/5 text-[length:clamp(6rem,20vw,15rem)]" aria-hidden="true">{watermark}</div>

            <Swiper
                className="!overflow-visible !pt-10 !pb-14"
                modules={[Autoplay, EffectCoverflow, Keyboard, A11y]}
                effect="coverflow"
                coverflowEffect={{ rotate: 0, stretch: 0, depth: 160, modifier: 1.2, slideShadows: false }}
                centeredSlides
                slidesPerView="auto"
                spaceBetween={20}
                grabCursor
                keyboard={{ enabled: true }}
                speed={800}
                rewind
                autoplay={autoplay ? { delay: AUTOPLAY_MS, disableOnInteraction: false, pauseOnMouseEnter: true } : false}
                onSwiper={(s) => { swiperRef.current = s; }}
                onSlideChange={(s) => setActive(s.realIndex)}
                a11y={{ prevSlideMessage: '上一位', nextSlideMessage: '下一位' }}
            >
                {alumni.map((a, i) => (
                    <SwiperSlide key={a.id ?? i} className="group !h-auto !w-[min(78vw,300px)] saturate-50 brightness-95 transition-all duration-slow ease-soft [&.swiper-slide-active]:saturate-100 [&.swiper-slide-active]:brightness-100">
                        <article
                            className="relative block aspect-[3/4.2] w-full cursor-pointer overflow-hidden rounded-card bg-surface text-left shadow-soft outline-none transition-all duration-slow ease-soft focus-visible:shadow-focus group-[.swiper-slide-active]:shadow-pop"
                            role="link"
                            tabIndex={0}
                            aria-label={`${a.name}，查看詳細資訊`}
                            onClick={() => (i === active ? go(a) : swiperRef.current?.slideTo(i))}
                            onKeyDown={(e) => { if (e.key === 'Enter') go(a); }}
                        >
                            <img
                                src={getImageSrc(a.photo, 'avatar')}
                                alt={a.name}
                                className="absolute inset-0 h-full w-full scale-[1.02] object-cover object-top transition-transform duration-slow ease-soft group-[.swiper-slide-active]:scale-110"
                                loading={i < 3 ? 'eager' : 'lazy'}
                                draggable={false}
                                onError={(e) => handleImageError(e, 'avatar')}
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/75 via-[38%] to-transparent to-[70%]" />

                            <span className="absolute left-4 top-4 rounded-chip border border-line bg-surface/80 px-2.5 py-1 font-mono text-[11px] tracking-widest text-fg-muted backdrop-blur">
                                {pad(i + 1)}
                            </span>

                            <div className="absolute inset-x-0 bottom-0 px-5 pb-4 pt-5">
                                <div className="mb-3 h-0.5 w-9 rounded-chip bg-brand transition-all duration-slow ease-soft group-[.swiper-slide-active]:w-[3.75rem]" />
                                <h3 className="font-serif text-2xl font-bold tracking-wide text-fg">{a.name}</h3>
                                <p className="mt-1 truncate text-sm font-medium text-brand">
                                    {a?.position?.title || '職位未提供'}
                                </p>

                                <div className="grid grid-rows-[0fr] opacity-0 transition-all duration-slow ease-soft group-[.swiper-slide-active]:grid-rows-[1fr] group-[.swiper-slide-active]:opacity-100">
                                    <div className="overflow-hidden">
                                        {a.achievements && (
                                            <p className="mt-3 line-clamp-3 text-[13px] leading-relaxed text-fg-muted">{a.achievements}</p>
                                        )}
                                        {a.highlight && (
                                            <p className="mt-2 flex gap-1.5 text-xs italic leading-relaxed text-fg-subtle">
                                                <Quote size={12} className="mt-0.5 shrink-0 opacity-70" aria-hidden="true" />
                                                <span className="line-clamp-2">{a.highlight}</span>
                                            </p>
                                        )}
                                        <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold tracking-wider text-brand">
                                            了解更多 <ArrowUpRight size={14} aria-hidden="true" />
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </article>
                    </SwiperSlide>
                ))}
            </Swiper>

            {/* 控制列：頁碼 · 進度 · 左右 */}
            <div className="flex items-center gap-4 px-6 pb-6 sm:px-10 sm:pb-8">
                <div className="font-serif tabular-nums" aria-live="polite">
                    <span className="text-3xl font-bold text-fg">{pad(active + 1)}</span>
                    <span className="ml-1 text-sm text-fg-subtle">/ {pad(total)}</span>
                </div>

                <div className="relative h-0.5 flex-1 overflow-hidden rounded-chip bg-line" aria-hidden="true">
                    <div
                        key={`${active}-${autoplay}`}
                        className="absolute inset-0 origin-left bg-brand"
                        style={
                            autoplay
                                ? { animation: `fa-progress ${AUTOPLAY_MS}ms linear forwards`, animationPlayState: paused ? 'paused' : 'running' }
                                : { transform: `scaleX(${(active + 1) / total})`, transition: 'transform .6s ease' }
                        }
                    />
                </div>

                <div className="flex gap-2">
                    <Button type="button" variant="outline" iconOnly className="!rounded-chip" aria-label="上一位" onClick={() => swiperRef.current?.slidePrev()}>
                        <ChevronLeft size={20} />
                    </Button>
                    <Button type="button" variant="outline" iconOnly className="!rounded-chip" aria-label="下一位" onClick={() => swiperRef.current?.slideNext()}>
                        <ChevronRight size={20} />
                    </Button>
                </div>
            </div>

            <style>{`@keyframes fa-progress { from { transform: scaleX(0) } to { transform: scaleX(1) } }`}</style>
        </section>
    );
};

export default FeaturedAlumni;
