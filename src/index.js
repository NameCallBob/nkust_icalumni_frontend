import React from 'react';
import ReactDOM from 'react-dom/client';
import { hydrate } from 'react-dom';
import App from './App';
import reportWebVitals, { reportAdvancedWebVitals } from './reportWebVitals';
import { fontOptimization } from './utils/FontOptimization';
import './styles/tailwind.css';
import './styles/vendor';

// 初始化效能優化
fontOptimization.init();

const rootElement = document.getElementById('root');
const app = <App />;

// 支援預渲染（scripts/prerender.mjs 會在 #root 標記 data-prerender-route）。
// 只有「預渲染的路由 == 目前網址」才 hydrate；
// 其餘情況（例如 nginx 對未預渲染路由 fallback 回首頁 HTML）一律清空後重新 render，
// 否則 React 不會修正內容不符的節點，首頁內容會卡在畫面上且無法操作。
const normalizePath = (p) => (p.length > 1 ? p.replace(/\/+$/, '') : p);
const prerenderedRoute = rootElement.getAttribute('data-prerender-route');
const canHydrate =
  rootElement.hasChildNodes() &&
  prerenderedRoute !== null &&
  normalizePath(prerenderedRoute) === normalizePath(window.location.pathname);

if (canHydrate) {
  hydrate(app, rootElement);
} else {
  rootElement.innerHTML = '';
  const root = ReactDOM.createRoot(rootElement);
  root.render(app);
}

// 優化版本的 Web Vitals 報告

// 基礎 Web Vitals 監控
reportWebVitals((metric) => {
  // 在開發環境下輸出詳細信息
  if (process.env.NODE_ENV === 'development') {
    console.log('Web Vitals:', metric);
  }

  // 可以在這裡發送到分析服務
  // sendToAnalytics(metric);
});

// 進階效能監控（生產環境）
if (process.env.NODE_ENV === 'production') {
  reportAdvancedWebVitals((metric) => {
    // 發送到分析服務
    console.log('Advanced Web Vitals:', metric);

    // 示例：發送到 Google Analytics
    // if (window.gtag) {
    //   window.gtag('event', metric.name, {
    //     value: Math.round(metric.value),
    //     metric_id: metric.id,
    //     custom_parameter_1: metric.connectionType,
    //     custom_parameter_2: metric.deviceMemory
    //   });
    // }
  }, {
    enableCustomMetrics: true,
    enableResourceTiming: true,
    enableNavigationTiming: true
  });
}
