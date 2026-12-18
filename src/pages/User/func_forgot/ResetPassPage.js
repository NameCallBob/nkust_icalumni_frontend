import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { Button, Spinner, Card, Input, Alert, Progress } from 'ui';
import Axios from 'common/Axios';
import { getErrorMessage } from 'utils/errorMessage';

const ResetPassword = ({ email, onBack, onResetSuccess }) => {
  // 基本狀態
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // 密碼相關狀態
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formTouched, setFormTouched] = useState({
    code: false,
    newPassword: false,
    confirmPassword: false
  });

  const navigate = useNavigate();

  // 檢查密碼強度
  useEffect(() => {
    if (!newPassword) {
      setPasswordStrength(0);
      return;
    }

    let strength = 0;

    // 長度檢查
    if (newPassword.length >= 8) strength += 25;

    // 複雜度檢查
    if (/[A-Z]/.test(newPassword)) strength += 25; // 大寫字母
    if (/[0-9]/.test(newPassword)) strength += 25; // 數字
    if (/[^A-Za-z0-9]/.test(newPassword)) strength += 25; // 特殊字符

    setPasswordStrength(strength);
  }, [newPassword]);

  // 獲取密碼強度顏色
  const getStrengthColor = () => {
    if (passwordStrength < 50) return 'danger';
    if (passwordStrength < 75) return 'warning';
    return 'success';
  };

  // 獲取密碼強度文字
  const getStrengthText = () => {
    if (passwordStrength < 50) return '弱';
    if (passwordStrength < 75) return '中';
    return '強';
  };

  // Bootstrap 顏色名 -> DaisyUI/Tailwind 對照（純樣式映射，不影響邏輯）
  const strengthTextClass = { danger: 'text-danger', warning: 'text-warn', success: 'text-ok' };
  const strengthBarClass = { danger: '[&>div]:bg-danger', warning: '[&>div]:bg-warn', success: '[&>div]:bg-ok' };

  // 表單驗證
  const validateForm = () => {
    // 檢查是否所有欄位都已填寫
    if (!code || !newPassword || !confirmPassword) {
      setError('所有欄位都需要填寫');
      return false;
    }

    // 驗證碼格式驗證（假設是6位數字）
    if (!/^\d{6}$/.test(code)) {
      setError('驗證碼應為6位數字');
      return false;
    }

    // 密碼強度檢查
    if (passwordStrength < 50) {
      setError('密碼強度太弱，請包含大寫字母、數字和特殊字符');
      return false;
    }

    // 檢查密碼一致性
    if (newPassword !== confirmPassword) {
      setError('新密碼與確認密碼不一致');
      return false;
    }

    return true;
  };

  // 處理欄位變更
  const handleFieldChange = (field, value) => {
    // 清除錯誤提示
    setError('');

    // 更新對應的欄位值
    switch (field) {
      case 'code':
        setCode(value);
        break;
      case 'newPassword':
        setNewPassword(value);
        break;
      case 'confirmPassword':
        setConfirmPassword(value);
        break;
      default:
        break;
    }

    // 標記欄位為已觸碰
    setFormTouched(prev => ({
      ...prev,
      [field]: true
    }));
  };

  // 處理表單提交
  const handleSubmit = async (e) => {
    e.preventDefault();

    // 驗證表單
    if (!validateForm()) {
      return;
    }

    // 設置載入狀態
    setIsLoading(true);

    try {
      // 發送重設密碼請求
      // 後端（資安修補 HIGH-1）要求驗證碼必須綁定 email，故一併送出
      const response = await Axios().post('/basic/forgot_verify', {
        "email": email,
        "code": code,
        "new_password": newPassword
      });

      // 處理成功響應
      setSuccessMessage('密碼重設成功！正在跳轉到登入頁面...');

      // 如果有成功回調函數，則調用它
      if (typeof onResetSuccess === 'function') {
        onResetSuccess();
      } else {
        // 否則使用默認行為
        setTimeout(() => {
          navigate("/login");
        }, 2000);
      }
    } catch (error) {
      const errorMessage = getErrorMessage(error, '驗證碼錯誤或已過期');
      setError(errorMessage);
    } finally {
      // 結束載入狀態
      setIsLoading(false);
    }
  };

  // 處理返回上一步
  const handleBack = () => {
    if (typeof onBack === 'function') {
      onBack();
    }
  };

  // 切換密碼可見性
  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  // 切換確認密碼可見性
  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  // 各欄位的即時驗證狀態（沿用原 isInvalid 條件）
  const codeInvalid = formTouched.code && (!/^\d{6}$/.test(code) && code !== '');
  const newPasswordInvalid = formTouched.newPassword && passwordStrength < 50 && newPassword !== '';
  const confirmPasswordInvalid = formTouched.confirmPassword && newPassword !== confirmPassword && confirmPassword !== '';

  return (
    <div className="mx-auto w-full max-w-xl">
      <Card padding="none" className="overflow-hidden">
        {/* 白底 header 區，藍色圖示 */}
        <div className="relative border-b border-line bg-surface px-6 py-7 sm:px-8">
          <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-brand/40 to-transparent" />
          <div className="flex items-center justify-between gap-3">
            {onBack ? (
              <button
                type="button"
                onClick={handleBack}
                disabled={isLoading}
                className="inline-flex items-center gap-1.5 rounded-control px-2 py-1 text-sm font-medium text-fg-muted transition hover:text-brand focus:outline-none focus-visible:shadow-focus disabled:opacity-50"
              >
                返回
              </button>
            ) : (
              <span className="w-14" />
            )}
            <span className="w-14" />
          </div>
          <div className="mt-3 text-center">
            <h2 className="font-serif text-2xl font-semibold tracking-tight text-fg">重設密碼</h2>
            {email && (
              <p className="mt-1.5 text-sm text-fg-muted">
                為 <span className="font-medium text-brand">{email}</span> 設定新密碼
              </p>
            )}
          </div>
        </div>

        {/* 表單主體 */}
        <div className="px-6 py-7 sm:px-8">
          {error && (
            <Alert variant="error" className="mb-5">
              <span className="break-words">{error}</span>
            </Alert>
          )}

          {successMessage && (
            <Alert variant="success" className="mb-5">
              <span className="break-words">{successMessage}</span>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* 驗證碼 */}
            <div>
              <label htmlFor="formCode" className="mb-1.5 block text-sm font-medium text-fg">
                驗證碼
              </label>
              <div className="relative">
                <Input
                  id="formCode"
                  type="text"
                  placeholder="輸入6位數驗證碼"
                  value={code}
                  onChange={(e) => handleFieldChange('code', e.target.value)}
                  onBlur={() => setFormTouched(prev => ({ ...prev, code: true }))}
                  disabled={isLoading || !!successMessage}
                  invalid={!!codeInvalid}
                  className="pr-4 tracking-[0.3em]"
                />
              </div>
              {codeInvalid ? (
                <p className="mt-1.5 text-xs text-danger">請輸入6位數驗證碼</p>
              ) : (
                <p className="mt-1.5 text-xs text-fg-subtle">驗證碼已發送到您的電子郵件</p>
              )}
            </div>

            {/* 新密碼 */}
            <div>
              <label htmlFor="formNewPassword" className="mb-1.5 block text-sm font-medium text-fg">
                新密碼
              </label>
              <div className="relative">
                <Input
                  id="formNewPassword"
                  type={showPassword ? "text" : "password"}
                  placeholder="輸入新密碼"
                  value={newPassword}
                  onChange={(e) => handleFieldChange('newPassword', e.target.value)}
                  onBlur={() => setFormTouched(prev => ({ ...prev, newPassword: true }))}
                  disabled={isLoading || !!successMessage}
                  invalid={!!newPasswordInvalid}
                  className="pr-12"
                />
                <button
                  type="button"
                  onClick={togglePasswordVisibility}
                  disabled={isLoading || !!successMessage}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-control p-1.5 text-fg-subtle transition hover:bg-surface-muted hover:text-brand disabled:opacity-50"
                  aria-label={showPassword ? '隱藏密碼' : '顯示密碼'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {newPasswordInvalid && (
                <p className="mt-1.5 text-xs text-danger">密碼需包含大寫字母、數字和特殊字符</p>
              )}

              {newPassword && (
                <div className="mt-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-fg-muted">密碼強度</span>
                    <span className={`font-semibold ${strengthTextClass[getStrengthColor()]}`}>
                      {getStrengthText()}
                    </span>
                  </div>
                  <Progress
                    className={`${strengthBarClass[getStrengthColor()]} mt-1.5 h-1.5 w-full`}
                    value={passwordStrength}
                    max="100"
                  />
                  <p className="mt-1.5 text-xs text-fg-subtle">
                    建議使用至少8個字符，包含大小寫字母、數字和符號
                  </p>
                </div>
              )}
            </div>

            {/* 確認新密碼 */}
            <div>
              <label htmlFor="formConfirmPassword" className="mb-1.5 block text-sm font-medium text-fg">
                確認新密碼
              </label>
              <div className="relative">
                <Input
                  id="formConfirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="再次輸入新密碼"
                  value={confirmPassword}
                  onChange={(e) => handleFieldChange('confirmPassword', e.target.value)}
                  onBlur={() => setFormTouched(prev => ({ ...prev, confirmPassword: true }))}
                  disabled={isLoading || !!successMessage}
                  invalid={!!confirmPasswordInvalid}
                  className="pr-12"
                />
                <button
                  type="button"
                  onClick={toggleConfirmPasswordVisibility}
                  disabled={isLoading || !!successMessage}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-control p-1.5 text-fg-subtle transition hover:bg-surface-muted hover:text-brand disabled:opacity-50"
                  aria-label={showConfirmPassword ? '隱藏密碼' : '顯示密碼'}
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {confirmPasswordInvalid && (
                <p className="mt-1.5 text-xs text-danger">與新密碼不一致</p>
              )}
            </div>

            <Button
              variant="primary"
              type="submit"
              disabled={isLoading || !code || !newPassword || !confirmPassword || !!successMessage}
              className="w-full"
            >
              {isLoading ? (
                <>
                  <Spinner size="sm" />
                  <span className="ml-2">處理中...</span>
                </>
              ) : (
                '確認重設密碼'
              )}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-fg-muted">
            沒有收到驗證碼？{' '}
            <a href="#resend" className="font-medium text-brand underline-offset-2 hover:underline">
              重新發送
            </a>
          </p>
        </div>
      </Card>
    </div>
  );
};

export default ResetPassword;
