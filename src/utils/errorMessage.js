// 統一錯誤訊息工具：回傳繁體中文字串
// 後端格式：{success:false, code, message, detail, errors:{欄位:[訊息]}}
// 相容舊格式：error / msg / 純字串 / DRF detail

const STATUS_MESSAGES = {
  400: "請求內容有誤，請檢查後再試",
  401: "登入已失效，請重新登入",
  403: "您沒有執行此操作的權限",
  404: "找不到指定的資料",
  405: "不支援此操作方式",
  406: "系統無法提供所請求的格式",
  408: "請求逾時，請稍後再試",
  409: "資料發生衝突，可能已存在相同資料",
  413: "上傳的檔案過大，請縮小後再試",
  415: "不支援的檔案格式",
  422: "提供的資料無法處理，請檢查後再試",
  429: "請求過於頻繁，請稍後再試",
  500: "伺服器發生錯誤，請稍後再試",
  502: "伺服器連線異常，請稍後再試",
  503: "系統維護中，請稍後再試",
  504: "伺服器回應逾時，請稍後再試",
};

const ENGLISH_MAP = [
  [/^network error/i, "網路連線失敗，請檢查網路後再試"],
  [/timeout of \d+ms exceeded/i, "連線逾時，請檢查網路後再試"],
  [/timeout/i, "連線逾時，請檢查網路後再試"],
  [/request failed with status code (\d+)/i, null],
  [/^canceled$|^cancelled$/i, "請求已取消"],
  [/not found/i, "找不到指定的資料"],
  [/unauthorized|not authenticated|authentication credentials/i, "登入已失效，請重新登入"],
  [/permission|forbidden/i, "您沒有執行此操作的權限"],
  [/token.*(invalid|expired)|invalid token|token is expired/i, "登入已失效，請重新登入"],
  [/this field is required|may not be blank|required/i, "此欄位為必填"],
  [/internal server error/i, "伺服器發生錯誤，請稍後再試"],
];

const hasCJK = (s) => /[一-鿿]/.test(s);

function translateString(str, status) {
  const s = String(str || "").trim();
  if (!s) return "";
  if (hasCJK(s)) return s;
  for (const [re, zh] of ENGLISH_MAP) {
    const m = s.match(re);
    if (m) {
      if (zh) return zh;
      const code = Number(m[1]);
      return STATUS_MESSAGES[code] || STATUS_MESSAGES[status] || "";
    }
  }
  return ""; // 其他英文訊息不直接顯示
}

function flattenErrors(errors) {
  if (!errors) return "";
  if (typeof errors === "string") return translateString(errors);
  const parts = [];
  const walk = (v) => {
    if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object") Object.values(v).forEach(walk);
    else if (typeof v === "string") {
      const t = translateString(v);
      if (t) parts.push(t);
    }
  };
  walk(errors);
  return [...new Set(parts)].join("；");
}

export function getErrorMessage(error, fallback = "操作失敗，請稍後再試") {
  if (!error) return fallback;
  if (typeof error === "string") return translateString(error) || fallback;

  const response = error.response;
  if (response) {
    const status = response.status;
    const data = response.data;
    if (typeof data === "string") {
      const t = translateString(data, status);
      if (t) return t;
    } else if (data && typeof data === "object") {
      for (const key of ["message", "detail", "error", "msg"]) {
        const v = data[key];
        if (typeof v === "string") {
          const t = translateString(v, status);
          if (t) return t;
        } else if (v && typeof v === "object") {
          const t = flattenErrors(v);
          if (t) return t;
        }
      }
      const t = flattenErrors(data.errors);
      if (t) return t;
    }
    return STATUS_MESSAGES[status] || fallback;
  }

  if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
    return "連線逾時，請檢查網路後再試";
  }
  if (error.code === "ERR_CANCELED") return "請求已取消";
  if (error.code === "ERR_NETWORK" || error.request) {
    return "網路連線失敗，請檢查網路後再試";
  }
  return translateString(error.message) || fallback;
}

export default getErrorMessage;
