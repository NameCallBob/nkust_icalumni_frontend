import React from 'react';
import { Search, Users, Briefcase, UserPlus } from 'lucide-react';

/**
 * Hero Section 組件 - 展示系友會核心價值主張
 * 包含主要功能入口和視覺引導
 */
function HeroSection() {
    return (
        <section className="relative overflow-hidden bg-hero text-fg">
            {/* 裝飾性背景 */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                <div className="absolute -top-24 -right-24 h-96 w-96 rounded-chip bg-brand-soft blur-3xl" />
                <div className="absolute bottom-0 left-1/4 h-72 w-72 rounded-chip bg-brand/10 blur-3xl" />
                <div
                    className="absolute inset-0 [background-image:radial-gradient(circle,var(--grid-line)_1px,transparent_1px)] [background-size:28px_28px]"
                />
            </div>

            <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-32">
                <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
                    {/* 左側：文字內容 */}
                    <div className="text-center lg:text-left">
                        <div className="flex flex-wrap justify-center gap-2 lg:justify-start">
                            <span className="inline-flex items-center rounded-chip border border-line bg-surface/80 px-4 py-1.5 text-xs font-medium tracking-wide text-fg-muted backdrop-blur-sm">
                                國立高雄科技大學
                            </span>
                            <span className="inline-flex items-center rounded-chip bg-brand px-4 py-1.5 text-xs font-semibold tracking-widest text-fg-on-brand">
                                NKUST
                            </span>
                        </div>

                        <h1 className="mt-6 font-serif text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                            智慧商務系
                            <span className="mt-1 block bg-brand-text bg-clip-text text-transparent">
                                系友會
                            </span>
                        </h1>

                        <p className="mt-5 text-lg font-medium text-fg sm:text-xl">
                            連結校友力量，創造無限商機
                        </p>
                        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-fg-muted lg:mx-0">
                            專業的校友網絡平台，提供企業合作、人才媒合、職涯發展等多元服務，
                            讓每一位系友都能在商業世界中發光發熱。
                        </p>

                        {/* 核心功能快速入口 */}
                        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <a
                                href="/search"
                                className="group inline-flex w-full items-center justify-center gap-2 rounded-control bg-brand px-5 py-3.5 text-sm font-semibold text-fg-on-brand shadow-lift transition hover:bg-brand-strong focus:outline-none focus-visible:shadow-focus"
                            >
                                <Search size={20} className="transition-transform group-hover:scale-110" />
                                公司查詢
                            </a>
                            <a
                                href="/recruit"
                                className="group inline-flex w-full items-center justify-center gap-2 rounded-control border border-line bg-surface px-5 py-3.5 text-sm font-semibold text-brand transition hover:border-brand/40 hover:bg-brand-soft focus:outline-none focus-visible:shadow-focus"
                            >
                                <Briefcase size={20} className="transition-transform group-hover:scale-110" />
                                徵才啟示
                            </a>
                            <a
                                href="/alumnilist"
                                className="group inline-flex w-full items-center justify-center gap-2 rounded-control border border-line bg-surface px-5 py-3.5 text-sm font-semibold text-brand transition hover:border-brand/40 hover:bg-brand-soft focus:outline-none focus-visible:shadow-focus"
                            >
                                <Users size={20} className="transition-transform group-hover:scale-110" />
                                系友名錄
                            </a>
                            <a
                                href="/IC/joinUs"
                                className="group inline-flex w-full items-center justify-center gap-2 rounded-control bg-brand-soft px-5 py-3.5 text-sm font-semibold text-brand-soft-fg shadow-soft transition hover:bg-surface hover:shadow-lift focus:outline-none focus-visible:shadow-focus"
                            >
                                <UserPlus size={20} className="transition-transform group-hover:scale-110" />
                                加入我們
                            </a>
                        </div>

                        {/* 統計數據 */}
                        <div className="mt-10 grid grid-cols-3 gap-4 border-t border-line pt-8">
                            <div className="text-center lg:text-left">
                                <div className="font-serif text-3xl font-bold text-fg sm:text-4xl">500+</div>
                                <div className="mt-1 text-xs text-fg-muted sm:text-sm">系友企業</div>
                            </div>
                            <div className="text-center lg:text-left">
                                <div className="font-serif text-3xl font-bold text-fg sm:text-4xl">1000+</div>
                                <div className="mt-1 text-xs text-fg-muted sm:text-sm">系友會員</div>
                            </div>
                            <div className="text-center lg:text-left">
                                <div className="font-serif text-3xl font-bold text-fg sm:text-4xl">50+</div>
                                <div className="mt-1 text-xs text-fg-muted sm:text-sm">合作機會</div>
                            </div>
                        </div>
                    </div>

                    {/* 右側：視覺浮卡 */}
                    <div className="relative hidden min-h-[420px] lg:block">
                        {/* 中央光暈底盤 */}
                        <div className="absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-modal bg-gradient-to-br from-brand-soft to-surface-muted shadow-lift ring-1 ring-line" />
                        <div className="absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-chip border border-brand/30" />

                        {/* 浮動卡片 1 */}
                        <div className="absolute left-0 top-6 flex max-w-[16rem] items-center gap-3 rounded-card bg-surface/95 p-4 shadow-lift ring-1 ring-line backdrop-blur">
                            <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-control bg-brand text-fg-on-brand">
                                <Search size={22} />
                            </div>
                            <div className="min-w-0">
                                <h6 className="font-serif text-sm font-bold text-fg">智慧搜尋</h6>
                                <p className="truncate text-xs text-fg-muted">快速找到合作夥伴</p>
                            </div>
                        </div>

                        {/* 浮動卡片 2 */}
                        <div className="absolute right-0 top-1/2 flex max-w-[16rem] -translate-y-1/2 items-center gap-3 rounded-card bg-surface/95 p-4 shadow-lift ring-1 ring-line backdrop-blur">
                            <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-control bg-brand-strong text-fg-on-brand">
                                <Users size={22} />
                            </div>
                            <div className="min-w-0">
                                <h6 className="font-serif text-sm font-bold text-fg">人脈網絡</h6>
                                <p className="truncate text-xs text-fg-muted">連結系友力量</p>
                            </div>
                        </div>

                        {/* 浮動卡片 3 */}
                        <div className="absolute bottom-6 left-10 flex max-w-[16rem] items-center gap-3 rounded-card bg-surface/95 p-4 shadow-lift ring-1 ring-line backdrop-blur">
                            <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-control bg-fg text-fg-on-brand">
                                <Briefcase size={22} />
                            </div>
                            <div className="min-w-0">
                                <h6 className="font-serif text-sm font-bold text-fg">職涯媒合</h6>
                                <p className="truncate text-xs text-fg-muted">創造就業機會</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default HeroSection;
