import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Users, Building2, Briefcase, UserPlus, ArrowRight } from 'lucide-react';
import CategoryDropdown from 'components/User/Home/dropdown';
import SearchBar from 'components/User/Home/SearchBar';
import photoA from 'assets/slide/403151410_742061697959924_82251486996955370_n.jpg';
import photoB from 'assets/slide/326431594_911615443529376_4304352214119373700_n.jpg';

const QUICK_LINKS = [
  { href: '/alumniList', label: '認識系友', icon: Users },
  { href: '/search', label: '公司查詢', icon: Building2 },
  { href: '/recruit', label: '徵才啟示', icon: Briefcase },
  { href: '/IC/joinUs', label: '加入系友會', icon: UserPlus },
];

const ease = [0.22, 1, 0.36, 1];

/** 首頁 Hero：白底、藍色重點、真實活動照片；載入時一次性依序進場。 */
export default function HomeHero() {
  const reduce = useReducedMotion();
  const enter = (i, extra = {}) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 24, ...extra },
          animate: { opacity: 1, y: 0, x: 0, scale: 1 },
          transition: { duration: 0.7, delay: 0.1 * i, ease },
        };

  return (
    <section className="hero-light relative overflow-hidden">
      <div className="hero-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="pointer-events-none absolute -top-32 right-[-6rem] h-96 w-96 rounded-full bg-primary/15 blur-3xl animate-floaty" aria-hidden="true" />
      <div className="pointer-events-none absolute bottom-[-8rem] left-[-5rem] h-80 w-80 rounded-full bg-sky-200/70 blur-3xl animate-floaty [animation-delay:-3.5s]" aria-hidden="true" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-8 lg:py-20">
        {/* 左：標題 + 搜尋 */}
        <div className="lg:col-span-7">
          <motion.h1
            {...enter(1)}
            className="text-4xl font-bold leading-[1.15] tracking-tight text-base-content sm:text-5xl lg:text-6xl"
          >
            智慧商務系
            <span className="text-gradient-blue">系友會</span>
          </motion.h1>

          <motion.p {...enter(2)} className="mt-5 max-w-xl text-base leading-relaxed text-base-content/65 sm:text-lg">
            連結每一位系友，媒合商機與人才。搜尋系友企業、瀏覽精選產品，找到下一個合作夥伴。
          </motion.p>

          <motion.div
            {...enter(3)}
            className="mt-8 max-w-2xl rounded-3xl border border-base-300/80 bg-white/90 p-3 shadow-[0_20px_50px_-20px_rgba(29,78,216,0.35)] backdrop-blur sm:p-4"
          >
            <div className="grid grid-cols-1 items-center gap-3 md:grid-cols-12">
              <div className="md:col-span-4">
                <CategoryDropdown />
              </div>
              <div className="md:col-span-8">
                <SearchBar />
              </div>
            </div>
          </motion.div>

          <motion.ul {...enter(4)} className="mt-6 flex flex-wrap gap-2.5">
            {QUICK_LINKS.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <a
                  href={href}
                  className="group inline-flex items-center gap-2 rounded-full border border-base-300 bg-white px-4 py-2 text-sm font-medium text-base-content/80 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary hover:bg-primary hover:text-white hover:shadow-md"
                >
                  <Icon className="h-4 w-4 text-primary transition-colors group-hover:text-white" aria-hidden="true" />
                  {label}
                  <ArrowRight className="h-3.5 w-3.5 -ml-1 w-0 opacity-0 transition-all duration-300 group-hover:ml-0 group-hover:w-3.5 group-hover:opacity-100" aria-hidden="true" />
                </a>
              </li>
            ))}
          </motion.ul>
        </div>

        {/* 右：活動照片拼貼 */}
        <div className="relative hidden lg:col-span-5 lg:block">
          <div className="relative mx-auto h-[26rem] w-full max-w-md">
            <motion.div
              {...enter(2, { x: 40, y: 0 })}
              className="absolute right-0 top-0 w-[82%] animate-floaty overflow-hidden rounded-3xl border-4 border-white shadow-[0_30px_60px_-25px_rgba(29,78,216,0.45)]"
            >
              <img src={photoB} alt="智商系友會會長交接大合照" className="aspect-[4/3] w-full object-cover" loading="eager" />
            </motion.div>
            <motion.div
              {...enter(4, { x: -40, y: 0 })}
              className="absolute bottom-0 left-0 w-[70%] animate-floaty overflow-hidden rounded-3xl border-4 border-white shadow-[0_30px_60px_-25px_rgba(29,78,216,0.45)] [animation-delay:-3s]"
            >
              <img src={photoA} alt="系友企業參訪合照" className="aspect-[4/3] w-full object-cover" loading="eager" />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
