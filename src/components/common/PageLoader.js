import React, { useState, useEffect } from 'react';
import { motion, MotionConfig } from 'framer-motion';
import { Splash } from 'ui';

// 進場節奏（取代原 PageLoader.css 的 keyframes）
const EASE = [0.22, 1, 0.36, 1];
const reveal = (delay, y = 24, duration = 0.7) => ({
  initial: { opacity: 0, y },
  animate: { opacity: 1, y: 0 },
  transition: { duration, delay, ease: EASE },
});
const pulse = (delay) => ({
  initial: { opacity: 0.2 },
  animate: { opacity: [0.2, 0.9, 0.4] },
  transition: { duration: 0.6, delay },
});

/**
 * PageLoader - 頁面進入動畫
 * 品牌載入畫面：白底 → 標題逐字揭露 → 藍線延伸 → 整體向上淡出
 *
 * 時間軸：
 * 0.25s  - 學校名稱淡入
 * 0.45s  - 「智慧商務系」從下方揭露
 * 0.65s  - 「系友會」從下方揭露
 * 1.05s  - 藍線從左延伸至右
 * 1.8s   - 開始退場（向上滑出）
 * 2.45s  - 完全隱藏，移除 DOM
 */
const PageLoader = () => {
  const [visible, setVisible] = useState(true);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    // 已瀏覽過則跳過 loader（重新整理才顯示）
    const hasLoaded = sessionStorage.getItem('__site_loaded');
    if (hasLoaded) {
      setVisible(false);
      return;
    }

    const exitTimer = setTimeout(() => {
      setExiting(true);
    }, 1800);

    const hideTimer = setTimeout(() => {
      setVisible(false);
      sessionStorage.setItem('__site_loaded', '1');
    }, 2450);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <MotionConfig reducedMotion="user">
      <Splash exiting={exiting}>
        <div className="relative text-center">
          <motion.div className="mb-3 text-[0.85rem] font-light tracking-[0.4em] text-fg-subtle" {...reveal(0.25, 16)}>國立高雄科技大學</motion.div>
          <div className="mb-8 flex items-baseline justify-center gap-[0.25em] overflow-hidden">
            <motion.span className="inline-block text-[clamp(2rem,5vw,2.75rem)] font-bold tracking-[0.05em] text-brand" {...reveal(0.45, 32)}>智慧商務系</motion.span>
            <motion.span className="inline-block text-[clamp(2rem,5vw,2.75rem)] font-bold tracking-[0.05em] text-brand" {...reveal(0.65, 32)}>系友會</motion.span>
          </div>
          <motion.div
            className="mx-auto h-0.5 rounded-chip bg-brand"
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 80, opacity: 1 }}
            transition={{ duration: 0.7, delay: 1.05, ease: EASE }}
          />
        </div>

        <motion.div
          className="absolute bottom-[10vh] left-1/2 flex -translate-x-1/2 gap-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 1.1 }}
        >
          <motion.div className="h-[5px] w-[5px] rounded-chip bg-brand" {...pulse(1.2)} />
          <motion.div className="h-[5px] w-[5px] rounded-chip bg-brand" {...pulse(1.35)} />
          <motion.div className="h-[5px] w-[5px] rounded-chip bg-brand" {...pulse(1.5)} />
        </motion.div>
      </Splash>
    </MotionConfig>
  );
};

export default PageLoader;
