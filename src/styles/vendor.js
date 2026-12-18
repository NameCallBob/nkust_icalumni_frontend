// 第三方 CSS 的「唯一」匯入點（vendor CSS policy）。其他檔案不得再 import 任何 .css。
// 視覺覆寫（圓角、字型、z-index）寫在 tailwind.config.js 的 vendor plugin，數值取自 tokens.css。
import 'react-toastify/dist/ReactToastify.css';
import 'react-quill/dist/quill.snow.css';
import 'tippy.js/dist/tippy.css';
import 'yet-another-react-lightbox/styles.css';
import 'yet-another-react-lightbox/plugins/thumbnails.css';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import 'swiper/css';
import 'swiper/css/effect-coverflow';
import 'swiper/css/effect-fade';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/zoom';
