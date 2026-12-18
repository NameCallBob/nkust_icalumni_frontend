import React, { useState } from 'react';
import { Button, Spinner, Card, Input, Alert } from 'ui';

const ForgotPassword = ({ onNext }) => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isTouched, setIsTouched] = useState(false);

  // 驗證電子郵件格式
  const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const isEmailValid = email ? validateEmail(email) : false;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email) {
      setError('請輸入您的電子郵件');
      return;
    }

    if (!validateEmail(email)) {
      setError('請輸入有效的電子郵件格式');
      return;
    }

    setError('');
    setIsLoading(true);

    try {
      // 這裡可以添加與後端 API 的通信邏輯
      // 模擬 API 調用
      await new Promise(resolve => setTimeout(resolve, 800));
      onNext(email); // 移動到下一步，並傳遞電子郵件
    } catch (err) {
      setError('發送重置密碼郵件時出錯，請稍後再試');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailChange = (e) => {
    setEmail(e.target.value);
    setIsTouched(true);
    // 清除之前的錯誤
    if (e.target.value && validateEmail(e.target.value)) {
      setError('');
    }
  };

  // 是否顯示無效狀態
  const showInvalid = isTouched && email && !isEmailValid;

  return (
    <div className="w-full flex justify-center">
      <div className="w-full max-w-xl">
        <Card padding="none" className="overflow-hidden">
          {/* Header 區塊 */}
          <div className="px-7 md:px-10 pt-9 pb-7 text-center border-b border-line">
            <h2 className="font-serif text-2xl md:text-3xl font-bold text-fg tracking-tight">
              忘記密碼
            </h2>
            <span className="mt-3 mb-4 block mx-auto h-px w-12 bg-brand/40" />
            <p className="text-sm md:text-base text-fg-muted leading-relaxed max-w-md mx-auto">
              請輸入您的電子郵件，我們將發送重置密碼的驗證碼，確認是您本人進行密碼修正
            </p>
          </div>

          {/* 表單區塊 */}
          <div className="px-7 md:px-10 py-8">
            {error && (
              <Alert variant="error" className="mb-6">
                <span className="break-words">{error}</span>
              </Alert>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="mb-7">
                <label
                  className="mb-2 block text-sm font-semibold text-fg"
                  htmlFor="formEmail"
                >
                  電子郵件地址
                </label>
                <div className="flex items-center gap-3">
                  <Input
                    id="formEmail"
                    type="email"
                    invalid={!!showInvalid}
                    placeholder="example@company.com"
                    value={email}
                    onChange={handleEmailChange}
                    onBlur={() => setIsTouched(true)}
                    aria-describedby="emailHelpBlock"
                  />
                </div>
                {showInvalid ? (
                  <p className="mt-2 text-xs text-danger">請輸入有效的電子郵件格式</p>
                ) : (
                  <p id="emailHelpBlock" className="mt-2 text-xs text-fg-subtle">
                    請輸入您註冊時使用的電子郵件地址
                  </p>
                )}
              </div>

              <Button
                variant="primary"
                type="submit"
                size="lg"
                className="w-full font-semibold"
                disabled={isLoading || !email || !isEmailValid}
              >
                {isLoading ? (
                  <>
                    <Spinner size="sm" className="mr-2 text-current" />
                    處理中...
                  </>
                ) : (
                  '下一步'
                )}
              </Button>

              <div className="mt-7 text-center">
                <a
                  href="/login"
                  className="text-sm font-medium text-brand hover:text-fg transition-colors"
                >
                  返回登入頁面
                </a>
              </div>
            </form>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default ForgotPassword;
