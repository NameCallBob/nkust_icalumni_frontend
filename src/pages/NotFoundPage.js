import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from 'ui';
import SEO from 'SEO';
import Reveal from 'components/common/Reveal';

const NotFoundPage = () => {
  const navigate = useNavigate();
  const [randomJoke, setRandomJoke] = useState('');

  // 幽默的404錯誤訊息集合
  const jokes = [
    '哎呀！這個頁面好像搭錯了時空列車...',
    '糟糕！這個頁面被網路狗狗叼走了！',
    '喔不！你要找的頁面可能去度假了！',
    '這個頁面正在量子疊加態，同時存在又不存在...',
    '頁面迷路了！就像我們有時在人生中迷路一樣～',
    '404：頁面已經被外星人帶走做研究了！'
  ];

  // 隨機選擇一則幽默訊息
  useEffect(() => {
    const joke = jokes[Math.floor(Math.random() * jokes.length)];
    setRandomJoke(joke);
  }, []);

  const goHome = () => {
    navigate('/');
  };

  // 計算已經過去的時間
  const [seconds, setSeconds] = useState(5);
  useEffect(() => {
    if (seconds > 0) {
      const timer = setTimeout(() => setSeconds(seconds - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [seconds]);

  return (
    <div className="bg-hero relative overflow-hidden">
    <div className="pointer-events-none absolute inset-0" aria-hidden="true" />
    <div className="relative container mx-auto px-4 text-center py-12" style={{ paddingTop: '50px', minHeight: '80vh' }}>
      <SEO
        main={false}
        title="404 - 頁面未找到"
        description="抱歉，您所尋找的頁面不存在"
        keywords={["404", "頁面未找到", "錯誤頁面"]}
      />

      <Reveal className="relative flex flex-col rounded-card border border-line bg-surface shadow-lift p-4">
        <div className="flex flex-1 flex-col gap-2 p-8">
          <div className="mb-4">
            {/* 可以替換成實際的SVG或圖片 */}
            <div className="text-[120px] text-brand">
              4😵4
            </div>
          </div>

          <h1 className="text-4xl md:text-5xl font-bold mb-3 text-fg">哎呀！頁面走失了</h1>

          <p className="text-xl mb-4">{randomJoke}</p>

          <div className="mb-4">
            <p>您可能是通過過期的連結或輸入了錯誤的地址來到這裡的。</p>
            <p className="text-fg-muted">別擔心，我們會在{seconds > 0 ? `${seconds}秒後` : '立刻'}帶您回家！</p>
          </div>

          <div className="flex justify-center">
            <div className="w-full md:w-1/2 lg:w-1/3">
              <Button
                variant="primary"
                size="lg"
                block
                shine
                onClick={goHome}
                className="mb-3"
              >
                <i className="fas fa-home mr-2"></i> 讓我們回家吧！
              </Button>
            </div>
          </div>

          <div className="mt-4">
            <p className="text-fg-muted text-sm">
              如果您認為這是一個錯誤，請
              <a href="/contact" className="text-brand hover:underline"> 聯繫我們</a>
            </p>
          </div>
        </div>
      </Reveal>

      {/* 當倒數結束時自動導向首頁 */}
      {seconds === 0 && (
        <script>{setTimeout(() => navigate('/'), 500)}</script>
      )}
    </div>
    </div>
  );
};

export default NotFoundPage;
