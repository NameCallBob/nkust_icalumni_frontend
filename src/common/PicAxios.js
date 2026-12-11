// 舊版圖片上傳用的 axios 工廠，現已與 Axios 統一（cookie 認證 + CSRF），保留匯出以免舊引用壞掉。
import Axios from "./Axios";

function PicAxios() {
  return Axios();
}

export default PicAxios;
