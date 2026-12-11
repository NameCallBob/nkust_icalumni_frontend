import React, { useEffect, useState } from 'react';
import Axios from 'common/Axios';
import { saveSession, clearSession, purgeLegacyToken } from 'common/auth';
import { getErrorMessage } from 'utils/errorMessage';
import { useNavigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Eye, EyeOff } from 'lucide-react';
import SEO from 'SEO';

const BLOCK_TIME_SECONDS = 300; // 封鎖持續時間：5分鐘

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [blockTimeLeft, setBlockTimeLeft] = useState(0);
  const [rememberMe, setRememberMe] = useState(false);
  const [loginStage, setLoginStage] = useState('email'); // 'email' 或 'password'
  const [welcomeMessage, setWelcomeMessage] = useState('');

  const navigator = useNavigate();

  useEffect(() => {
    // 檢查是否有儲存的帳號資訊
    const savedEmail = localStorage.getItem('rememberedEmail');
    if (savedEmail) {
      setEmail(savedEmail);
      setRememberMe(true);
    }

    // 初始化登入嘗試次數與封鎖狀態
    const lastAttemptTime = localStorage.getItem('lastAttemptTime');
    const attempts = parseInt(localStorage.getItem('loginAttempts') || '0', 10);

    if (lastAttemptTime) {
      const elapsedTime = Math.floor(Date.now() / 1000) - parseInt(lastAttemptTime, 10);
      if (elapsedTime < BLOCK_TIME_SECONDS && attempts >= 5) {
        setBlockTimeLeft(BLOCK_TIME_SECONDS - elapsedTime);
      } else {
        localStorage.removeItem('lastAttemptTime');
        localStorage.removeItem('loginAttempts');
      }
    }

    // 檢查是否已登入：憑證在 HttpOnly cookie，前端看不到，改問後端 whoami
    purgeLegacyToken();
    Axios().get("basic/whoami")
      .then((res) => {
        saveSession({ isSuper: res.data.is_super, csrf: res.data.csrf });
        toast.success('已登入，自動跳轉');
        setTimeout(() => {
          navigator('/alumni/manage/');
        }, 600);
      })
      .catch(() => {
        // 未登入或 cookie 已過期：留在登入頁
        clearSession();
      });
  }, []);

  useEffect(() => {
    // 倒計時更新
    if (blockTimeLeft > 0) {
      const timer = setInterval(() => {
        setBlockTimeLeft((prev) => (prev > 1 ? prev - 1 : 0));
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [blockTimeLeft]);

  const handleEmailContinue = () => {
    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      toast.error('請輸入有效的電子郵件地址');
      return;
    }

    // [資安對齊] 不再向後端查詢「此 Email 是否註冊」——該行為等同帳號列舉，
    // 後端刻意不提供此端點。直接進入密碼階段，顯示通用歡迎訊息。
    setWelcomeMessage('歡迎回來！');
    setLoginStage('password');
  };

  const handleBackToEmail = () => {
    setLoginStage('email');
    setPassword('');
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (isLoading || blockTimeLeft > 0) return;

    setError('');
    setIsLoading(true);

    Axios()
      .post('/basic/login', { email, password })
      .then((res) => {
        // 處理記住我功能
        if (rememberMe) {
          localStorage.setItem('rememberedEmail', email);
        } else {
          localStorage.removeItem('rememberedEmail');
        }
        
        localStorage.removeItem('loginAttempts');
        localStorage.removeItem('lastAttemptTime');
        // token 由後端以 HttpOnly cookie 交付，這裡只保存 UI 狀態與 CSRF token
        saveSession({ isSuper: res.data.is_super, csrf: res.data.csrf });

        // 使用優雅的成功訊息
        toast.success('歡迎回到系友平台，尊榮系友！', {
          position: "top-center",
          autoClose: 2000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
        });
        
        // 使用過渡動畫
        const card = document.querySelector('.login-container');
        if (card) card.classList.add('opacity-0', 'transition-opacity', 'duration-700');

        setTimeout(() => {
          navigator('/alumni/manage/');
        }, 1500);
      })
      .catch((err) => {
        setIsLoading(false);

        // [資安對齊] 後端對登入加了節流（10 次/分），超過會回 429。
        // 依 Retry-After 標頭設定冷卻倒數，與後端機制一致。
        if (err.response && err.response.status === 429) {
          const retryAfter = parseInt(err.response.headers?.['retry-after'], 10);
          const wait = Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : BLOCK_TIME_SECONDS;
          setBlockTimeLeft(wait);
          toast.error(`嘗試次數過多，請於 ${wait} 秒後再試。`);
          return;
        }

        if (err.response && err.response.status === 403) {
          toast.warn("此帳號未啟用或您未繳費");
        } else {
          toast.error(getErrorMessage(err, '帳號密碼不匹配，請再試一次。'));
        }

        // 更新登入嘗試次數與封鎖時間（前端額外的本地保護）
        const currentAttempts = parseInt(localStorage.getItem('loginAttempts') || '0', 10) + 1;
        localStorage.setItem('loginAttempts', currentAttempts);

        if (currentAttempts >= 5) {
          const currentTime = Math.floor(Date.now() / 1000);
          localStorage.setItem('lastAttemptTime', currentTime);
          setBlockTimeLeft(BLOCK_TIME_SECONDS);
        }
      });
  };

  return (
    <>
      <SEO
        main={false}
        title="系友登入"
        description="歡迎系友登入系統，上傳最新的消息讓大家了解！"
        keywords={["智慧商務", "登入", "忘記密碼", "系友會", "尊榮系友"]}
      />

      {/* 全頁分割版面：左側品牌、右側表單；手機自動堆疊 */}
      <div className="min-h-screen w-full flex flex-col lg:flex-row bg-base-100">
        {/* 左側品牌面板（白底 + 淡藍光暈 + 藍色重點） */}
        <div className="hero-light relative lg:w-5/12 overflow-hidden border-b lg:border-b-0 lg:border-r border-base-300/70 px-8 py-12 lg:px-12 lg:py-0 flex flex-col justify-center">
          <div className="hero-grid pointer-events-none absolute inset-0" aria-hidden="true" />
          <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-primary/15 blur-3xl animate-floaty" aria-hidden="true" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-sky-200/70 blur-3xl animate-floaty [animation-delay:-3s]" aria-hidden="true" />
          <div className="relative max-w-md mx-auto lg:mx-0">
            <p className="text-sm font-medium text-primary mb-3">NKUST 智慧商務系系友會</p>
            <h1 className="font-serif text-3xl lg:text-4xl font-bold leading-tight text-base-content">
              國立高雄科技大學<br />智慧商務系系友會
            </h1>
            <div className="mt-5 h-1 w-16 rounded-full bg-primary" />
            <p className="mt-5 text-base-content/70 leading-relaxed max-w-sm">
              連結系友、共享商務資源，登入以管理您的個人資料、發布消息與職缺。
            </p>
          </div>
        </div>

        {/* 右側表單區 */}
        <div className="flex-1 flex items-center justify-center px-5 py-10 sm:px-8">
          <div className="login-container w-full max-w-md">
            <div className="text-center mb-8">
              <h2 className="font-serif text-2xl font-bold text-base-content">
                {loginStage === 'email' ? '歡迎回來' : welcomeMessage || '歡迎回來'}
              </h2>
              <p className="mt-2 text-sm text-base-content/60">
                {loginStage === 'email' ? '請輸入您的電子郵件以繼續' : '請輸入您的密碼完成登入'}
              </p>
            </div>

            {error && <div className="alert alert-error mb-4 text-sm">{error}</div>}

            {blockTimeLeft > 0 && (
              <div className="alert alert-warning mb-4">
                <div className="text-sm">
                  <strong>基於安全考量，登入暫時受限。</strong>
                  <div className="mt-1">
                    請等待 <span className="font-bold">{Math.floor(blockTimeLeft / 60)}</span> 分
                    <span className="font-bold"> {blockTimeLeft % 60}</span> 秒後再試
                  </div>
                </div>
              </div>
            )}

            <form
              onSubmit={loginStage === 'password' ? handleLogin : (e) => { e.preventDefault(); handleEmailContinue(); }}
              className="space-y-5"
            >
              {loginStage === 'email' ? (
                <>
                  <div className="form-control">
                    <label htmlFor="formBasicEmail" className="label pb-1.5">
                      <span className="label-text font-medium">電子郵件 <span className="text-error">*</span></span>
                    </label>
                    <label className="input input-bordered flex items-center gap-2 focus-within:border-primary">
                      <input
                        id="formBasicEmail"
                        type="email"
                        placeholder="請輸入您的電子郵件"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="grow bg-transparent outline-none"
                        autoFocus
                      />
                    </label>
                    <span className="label-text-alt text-base-content/50 mt-1.5">
                      請輸入您註冊時使用的電子郵件地址
                    </span>
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary w-full"
                    disabled={!email || blockTimeLeft > 0}
                  >
                    繼續
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleBackToEmail}
                    className="w-full flex items-center gap-3 rounded-xl border border-base-300 bg-base-200/50 px-4 py-3 text-left hover:border-primary transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="truncate font-medium text-base-content">{email}</div>
                      <div className="flex items-center gap-1 text-xs text-primary">
                        更換帳號
                      </div>
                    </div>
                  </button>

                  <div className="form-control">
                    <label htmlFor="formBasicPassword" className="label pb-1.5">
                      <span className="label-text font-medium">密碼 <span className="text-error">*</span></span>
                    </label>
                    <label className="input input-bordered flex items-center gap-2 focus-within:border-primary">
                      <input
                        id="formBasicPassword"
                        type={passwordVisible ? 'text' : 'password'}
                        placeholder="請輸入您的密碼"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="grow bg-transparent outline-none"
                        autoFocus
                      />
                      <button
                        type="button"
                        onClick={() => setPasswordVisible(!passwordVisible)}
                        aria-label="切換密碼顯示"
                        className="text-base-content/50 hover:text-primary"
                      >
                        {passwordVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </label>
                  </div>

                  <div className="flex justify-between items-center">
                    <label className="label cursor-pointer gap-2 p-0">
                      <input
                        type="checkbox"
                        className="checkbox checkbox-sm checkbox-primary"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                      />
                      <span className="label-text">記住我</span>
                    </label>
                    <button
                      type="button"
                      className="text-sm text-primary hover:underline"
                      onClick={() => navigator('/forgot')}
                    >
                      忘記密碼？
                    </button>
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary w-full"
                    disabled={isLoading || blockTimeLeft > 0}
                  >
                    {isLoading ? (
                      <>
                        <span className="loading loading-spinner loading-sm" />
                        登入中...
                      </>
                    ) : (
                      '登入'
                    )}
                  </button>
                </>
              )}
            </form>

            <p className="mt-8 text-center text-xs text-base-content/40">
              © 2026 國立高雄科技大學 智慧商務系系友會
            </p>
          </div>
        </div>
      </div>

      <ToastContainer position="top-center" />
    </>
  );
};

export default Login;