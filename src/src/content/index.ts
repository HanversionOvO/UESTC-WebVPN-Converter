import { handleCaptcha } from './captcha-handler';
import { encryptCasPassword } from './login-handler';

(function autoLogin() {
  const pwdForm = document.querySelector('#pwdFromId');
  if (!pwdForm) return;

  const loginBtn = document.querySelector('#login_submit') as HTMLElement | null;
  if (!loginBtn) return;

  console.log('[UESTC WebVPN Converter] CAS login page detected');

  chrome.storage.local.get(['username', 'password'], (creds) => {
    const username = (creds.username as string) || '';
    const password = (creds.password as string) || '';
    if (!username || !password) {
      console.log('[UESTC WebVPN Converter] No credentials saved, skipping auto-login');
      return;
    }

    const usernameEl = document.querySelector('#username') as HTMLInputElement | null;
    if (usernameEl) {
      usernameEl.value = username;
      usernameEl.dispatchEvent(new Event('input', { bubbles: true }));
    }

    const pwdEl = document.querySelector('#password') as HTMLInputElement | null;
    if (pwdEl) {
      pwdEl.value = password;
      pwdEl.dispatchEvent(new Event('input', { bubbles: true }));
    }

    const saltEl = document.querySelector('#pwdEncryptSalt') as HTMLInputElement | null;
    const salt = saltEl?.value || 'rjBFAaHsNkKAhpoi';
    const encrypted = encryptCasPassword(password, salt);

    const saltPwdEl = document.querySelector('#saltPassword') as HTMLInputElement | null;
    if (saltPwdEl) {
      saltPwdEl.value = encrypted;
    }

    handleCaptcha().then(() => {
      const btn = document.querySelector('#login_submit') as HTMLElement | null;
      if (btn) {
        setTimeout(() => btn.click(), 500);
      }
    });
  });
})();
