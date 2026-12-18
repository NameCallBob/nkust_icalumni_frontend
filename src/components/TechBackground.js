import React, { useEffect, useRef } from 'react';

/**
 * 科技感背景組件
 * 提供動態粒子、數據流、電路線條等科技視覺效果
 */
const TechBackground = () => {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const particlesRef = useRef([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animationId;

    // 設置畫布尺寸
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    // 粒子類別
    class Particle {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;
        this.size = Math.random() * 2 + 1;
        this.opacity = Math.random() * 0.5 + 0.2;
        this.color = this.getRandomColor();
      }

      getRandomColor() {
        const colors = [
          '#00bcd4', // Tech primary
          '#2196f3', // Tech secondary
          '#4caf50', // Tech accent
          '#00ffff', // Tech neon
          '#ff6ec7'  // Tech electric
        ];
        return colors[Math.floor(Math.random() * colors.length)];
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;

        // 邊界反彈
        if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
        if (this.y < 0 || this.y > canvas.height) this.vy *= -1;

        // 保持在畫布內
        this.x = Math.max(0, Math.min(canvas.width, this.x));
        this.y = Math.max(0, Math.min(canvas.height, this.y));
      }

      draw() {
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.fillStyle = this.color;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 10;

        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }
    }

    // 連線類別
    class Connection {
      constructor(p1, p2) {
        this.p1 = p1;
        this.p2 = p2;
        this.distance = this.getDistance();
        this.maxDistance = 120;
      }

      getDistance() {
        const dx = this.p1.x - this.p2.x;
        const dy = this.p1.y - this.p2.y;
        return Math.sqrt(dx * dx + dy * dy);
      }

      draw() {
        this.distance = this.getDistance();

        if (this.distance < this.maxDistance) {
          const opacity = (1 - this.distance / this.maxDistance) * 0.3;

          ctx.save();
          ctx.globalAlpha = opacity;
          ctx.strokeStyle = '#00bcd4';
          ctx.lineWidth = 1;
          ctx.shadowColor = '#00bcd4';
          ctx.shadowBlur = 5;

          ctx.beginPath();
          ctx.moveTo(this.p1.x, this.p1.y);
          ctx.lineTo(this.p2.x, this.p2.y);
          ctx.stroke();

          ctx.restore();
        }
      }
    }

    // 初始化粒子
    const initParticles = () => {
      particlesRef.current = [];
      const particleCount = Math.min(50, Math.floor(canvas.width * canvas.height / 15000));

      for (let i = 0; i < particleCount; i++) {
        particlesRef.current.push(new Particle());
      }
    };

    // 動畫循環
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 更新和繪製粒子
      particlesRef.current.forEach(particle => {
        particle.update();
        particle.draw();
      });

      // 繪製連線
      for (let i = 0; i < particlesRef.current.length; i++) {
        for (let j = i + 1; j < particlesRef.current.length; j++) {
          const connection = new Connection(
            particlesRef.current[i],
            particlesRef.current[j]
          );
          connection.draw();
        }
      }

      animationId = requestAnimationFrame(animate);
    };

    // 初始化
    resizeCanvas();
    initParticles();
    animate();

    // 視窗大小改變時重新初始化
    const handleResize = () => {
      resizeCanvas();
      initParticles();
    };

    window.addEventListener('resize', handleResize);

    // 清理函數
    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <>
      {/* 動態粒子畫布 */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed left-0 top-0 -z-10 h-full w-full bg-transparent"
      />

      {/* 靜態背景效果（柔和版：淡藍線條，無霓虹） */}
      <div className="pointer-events-none fixed left-0 top-0 -z-10 h-full w-full overflow-hidden">
        {/* 粒子效果 */}
        <div className="absolute h-full w-full opacity-10"></div>

        {/* 數據流 */}
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className={`absolute h-[50px] w-px bg-gradient-to-b from-transparent via-brand to-transparent opacity-60 min-[769px]:h-[100px] ${['left-[10%]', 'left-[25%]', 'left-[45%]', 'left-[65%]', 'left-[85%]'][i]}`}
          ></div>
        ))}

        {/* 電路線條 */}
        <div className="absolute h-full w-full opacity-10"></div>

        {/* 矩陣雨效果 */}
        {[...Array(10)].map((_, i) => (
          <div
            key={i}
            className="absolute font-mono text-[10px] leading-[1.2] text-brand opacity-70 min-[769px]:text-xs"
            style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 2}s`,
              animationDuration: `${2 + Math.random() * 2}s`
            }}
          >
            {Math.random().toString(36).substring(2, 8)}
          </div>
        ))}

        {/* 光束效果 */}
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className="absolute h-full w-0.5 bg-gradient-to-t from-transparent via-brand to-transparent opacity-30"
            style={{
              left: `${20 + i * 30}%`,
              animationDelay: `${i * 0.5}s`
            }}
          ></div>
        ))}
      </div>
    </>
  );
};

export default TechBackground;