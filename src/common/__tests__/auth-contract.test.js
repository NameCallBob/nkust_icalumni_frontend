/**
 * 前端 <-> 後端 認證契約（SEC-015 cookie 版，前端已遷移完成）。
 *
 *   - 憑證在 HttpOnly cookie，前端不讀寫 token、不送 Authorization
 *   - 跨網域需 withCredentials: true
 *   - 寫入請求帶 X-CSRFToken（值取自登入/whoami 回應的 csrf）
 */
import Axios from '../Axios';
import PicAxios from '../PicAxios';
import { saveSession, getCsrf, clearSession, isSessionExpired } from '../auth';

vi.mock('react-toastify', () => ({
  toast: { success: vi.fn(), error: vi.fn(), warning: vi.fn(), warn: vi.fn(), info: vi.fn() },
}));

describe('cookie 認證契約', () => {
  it('Axios 設定 withCredentials 讓 cookie 能跨網域送出', () => {
    expect(Axios().defaults.withCredentials).toBe(true);
    expect(PicAxios().defaults.withCredentials).toBe(true);
  });

  it('不送 Authorization 標頭，也不讀 localStorage 的 jwt', () => {
    window.localStorage.setItem('jwt', 'stale-token');
    expect(Axios().defaults.headers.Authorization).toBeUndefined();
  });

  it('寫入請求帶上 X-CSRFToken，讀取請求不帶', async () => {
    saveSession({ isSuper: false, csrf: 'csrf-abc' });
    const instance = Axios();
    const run = async (method) => {
      const handler = instance.interceptors.request.handlers[0].fulfilled;
      return handler({ method, headers: {} });
    };
    expect((await run('post')).headers['X-CSRFToken']).toBe('csrf-abc');
    expect((await run('get')).headers['X-CSRFToken']).toBeUndefined();
  });

  it('saveSession 會清掉舊版遺留的 jwt，且不把任何 token 存進 localStorage', () => {
    window.localStorage.setItem('jwt', 'undefined');
    saveSession({ isSuper: true, csrf: 'c' });
    expect(window.localStorage.getItem('jwt')).toBeNull();
    expect(window.localStorage.getItem('super')).toBe('true');
    expect(isSessionExpired()).toBe(false);
  });

  it('clearSession 清除全部登入狀態', () => {
    saveSession({ isSuper: true, csrf: 'c' });
    clearSession();
    expect(getCsrf()).toBeNull();
    expect(isSessionExpired()).toBe(true);
  });
});
