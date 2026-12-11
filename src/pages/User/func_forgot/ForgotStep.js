import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ForgotPassword from 'pages/User/func_forgot/ForgotPassPage';
import ResetPassword from 'pages/User/func_forgot/ResetPassPage';
import Axios from 'common/Axios';
import { getErrorMessage } from 'utils/errorMessage';
import { Card } from 'components/common/ui';

const ForgotPasswordFlow = () => {
  // 基本狀態管理
  const [step, setStep] = useState(1); // 管理步驟
  const [email, setEmail] = useState(''); // 儲存輸入的電子郵件
  const navigate = useNavigate();
  
  // 提示訊息狀態管理
  const [notification, setNotification] = useState({
    show: false,
    message: '',
    variant: 'success'
  });
  
  // 載入狀態
  const [isLoading, setIsLoading] = useState(false);
  
  // 處理階段1的提交：發送驗證碼
  const handleNext = async (email) => {
    setEmail(email); // 設定用戶的電子郵件
    setIsLoading(true); // 開始載入
    
    try {
      const response = await Axios().post('/basic/forgot_password', { 'email': email });
      
      if (response.status === 200) {
        showNotification('已寄驗證碼到您信箱，請查收！', 'success');
        // 延遲切換到下一步，讓用戶有時間看到成功訊息
        setTimeout(() => {
          setStep(2); // 切換到下一步
        }, 2000);
      }
    } catch (error) {
      const errorMessage = getErrorMessage(error, '查無此電子郵件或系統發生錯誤');
      showNotification(errorMessage, 'danger');
    } finally {
      setIsLoading(false); // 結束載入狀態
    }
  };
  
  // 回到上一步
  const handleBack = () => {
    setStep(1);
  };
  
  // 重設密碼成功的回調：顯示訊息後跳轉登入頁
  const handleResetSuccess = () => {
    showNotification('密碼重設成功！即將返回登入頁面...', 'success');
    setTimeout(() => {
      navigate('/login');
    }, 1500);
  };
  
  // 統一的提示訊息顯示函數
  const showNotification = (message, variant) => {
    setNotification({ show: true, message, variant });
    
    // 自動隱藏提示訊息
    setTimeout(() => {
      setNotification(prev => ({ ...prev, show: false }));
    }, 5000);
  };
  
  // 清除提示訊息
  const clearNotification = () => {
    setNotification(prev => ({ ...prev, show: false }));
  };
  
  // 獲取當前步驟的進度百分比
  const getProgressPercentage = () => {
    return step === 1 ? 33 : 66;
  };
  
  // 獲取當前步驟的標題
  const getStepTitle = () => {
    return step === 1 ? '步驟一：發送重設密碼信件' : '步驟二：輸入驗證碼並重設密碼';
  };
  
  return (
    <div className="min-h-[70vh] bg-base-200 px-4 py-12 sm:py-16">
      <div className="mx-auto w-full max-w-2xl">
        {/* 標題區 */}
        <div className="mb-8 text-center">
          <h1 className="font-serif text-3xl font-bold tracking-tight text-[#0f172a] sm:text-4xl">
            重設密碼
          </h1>
                  </div>

        <Card padding="lg" className="overflow-hidden">
          {/* 步驟標頭 */}
          <div className="mb-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="flex items-center gap-2 font-serif text-lg font-semibold text-[#1d4ed8] sm:text-xl">
                {getStepTitle()}
              </h2>
            </div>

            {/* 進度條 */}
            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-primary to-secondary transition-all duration-500 ease-out"
                style={{ width: `${getProgressPercentage()}%` }}
              />
            </div>
          </div>

          {/* 提示訊息 */}
          {notification.show && (
            <div
              className={`mb-6 flex items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-sm ${
                notification.variant === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-red-200 bg-red-50 text-red-800'
              }`}
              role="alert"
            >
              <span className="flex-1 break-words leading-relaxed">{notification.message}</span>
              <button
                type="button"
                className="shrink-0 rounded-lg px-2 py-0.5 text-xs transition hover:bg-black/5"
                onClick={clearNotification}
              >
                關閉
              </button>
            </div>
          )}

          {/* 步驟內容 */}
          <div>
            {step === 1 ? (
              <ForgotPassword onNext={handleNext} isLoading={isLoading} />
            ) : (
              <ResetPassword
                email={email}
                onBack={handleBack}
                onResetSuccess={handleResetSuccess}
              />
            )}
          </div>

          {/* 底部說明 */}
          <div className="mt-6 border-t border-slate-100 pt-5 text-center">
            <p className="text-xs leading-relaxed text-slate-500">
              {step === 1
                ? '輸入您的電子郵件後，我們將發送一封含有驗證碼的郵件給您'
                : '請檢查您的信箱並輸入收到的驗證碼，然後設定新密碼'}
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default ForgotPasswordFlow;