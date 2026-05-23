import './popup.css';

const toggle = document.querySelector('#toggle') as HTMLInputElement;
const notifyToggle = document.querySelector('#notifyToggle') as HTMLInputElement;
const username = document.querySelector('#username') as HTMLInputElement;
const password = document.querySelector('#password') as HTMLInputElement;
const saveBtn = document.querySelector('#saveBtn') as HTMLButtonElement;
const status = document.querySelector('#status') as HTMLDivElement;

function showStatus(msg: string, ok = true): void {
  status.textContent = msg;
  status.className = `visible ${ok ? 'ok' : 'err'}`;
  setTimeout(() => {
    status.className = '';
  }, 2500);
}

// 同步全部配置状态
chrome.runtime.sendMessage({ type: 'GET_CONFIG' }, (response) => {
  if (response) {
    toggle.checked = response.enabled !== false;
    notifyToggle.checked = response.notifyEnabled !== false;
  }
});

// 恢复已保存凭据
chrome.storage.local.get(['username', 'password'], (result) => {
  username.value = (result.username as string) || '';
  password.value = (result.password as string) || '';
});

// 代理开关
toggle.addEventListener('change', () => {
  chrome.runtime.sendMessage(
    { type: 'SET_ENABLED', value: toggle.checked },
    () => showStatus(toggle.checked ? '代理已启用' : '代理已禁用'),
  );
});

// 通知开关
notifyToggle.addEventListener('change', () => {
  chrome.runtime.sendMessage(
    { type: 'SET_NOTIFY', value: notifyToggle.checked },
    () => showStatus(notifyToggle.checked ? '通知已开启' : '通知已关闭'),
  );
});

// 保存凭据
saveBtn.addEventListener('click', () => {
  chrome.storage.local.set(
    { username: username.value, password: password.value },
    () => showStatus('凭据已保存'),
  );
});
