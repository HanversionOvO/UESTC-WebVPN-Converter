interface NotifyData {
  originalUrl: string;
  proxyUrl: string;
  tabId: number;
  ts: number;
}

chrome.storage.local.get(['_notify'], (result) => {
  const data = result._notify as NotifyData | undefined;
  if (!data) return;

  // 仅在过去 30 秒内的通知有效
  if (Date.now() - data.ts > 30000) {
    chrome.storage.local.remove('_notify');
    return;
  }

  chrome.storage.local.remove('_notify');
  showNotification(data.originalUrl, data.proxyUrl);
});

function showNotification(originalUrl: string, _proxyUrl: string): void {
  const bar = document.createElement('div');
  bar.id = 'webvpn-notify-bar';
  bar.innerHTML = `
    <style>
      #webvpn-notify-bar {
        position: fixed;
        top: 16px;
        right: 16px;
        z-index: 2147483647;
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 10px 14px 10px 16px;
        background: #fff;
        border: 1px solid #e8e8e8;
        border-left: 3px solid #1890ff;
        border-radius: 8px;
        box-shadow: 0 4px 16px rgba(0,0,0,0.1);
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        font-size: 13px;
        color: #333;
        max-width: 420px;
        animation: webvpn-slide-in 0.3s ease;
      }
      @keyframes webvpn-slide-in {
        from { opacity: 0; transform: translateX(40px); }
        to   { opacity: 1; transform: translateX(0); }
      }
      @keyframes webvpn-slide-out {
        from { opacity: 1; transform: translateX(0); }
        to   { opacity: 0; transform: translateX(40px); }
      }
      #webvpn-notify-bar.dismissing {
        animation: webvpn-slide-out 0.25s ease forwards;
      }
      .webvpn-notify-icon {
        width: 18px; height: 18px;
        flex-shrink: 0;
        background: #e6f7ff;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 10px;
      }
      .webvpn-notify-text {
        flex: 1;
        min-width: 0;
      }
      .webvpn-notify-text .title {
        font-weight: 500;
        color: #1a1a2e;
      }
      .webvpn-notify-text .detail {
        font-size: 11px;
        color: #999;
        margin-top: 1px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .webvpn-notify-close {
        width: 20px; height: 20px;
        flex-shrink: 0;
        border: none;
        background: none;
        cursor: pointer;
        color: #bfbfbf;
        font-size: 14px;
        line-height: 20px;
        text-align: center;
        border-radius: 4px;
        padding: 0;
        transition: color 0.15s, background 0.15s;
      }
      .webvpn-notify-close:hover {
        color: #595959;
        background: #f5f5f5;
      }
    </style>
    <div class="webvpn-notify-icon">⤷</div>
    <div class="webvpn-notify-text">
      <div class="title">已转换至 WebVPN</div>
      <div class="detail">${escapeHtml(originalUrl)}</div>
    </div>
    <button class="webvpn-notify-close" title="关闭">×</button>
  `;

  document.body.appendChild(bar);

  const closeBtn = bar.querySelector('.webvpn-notify-close') as HTMLElement;
  let timer: ReturnType<typeof setTimeout>;

  const dismiss = () => {
    clearTimeout(timer);
    bar.classList.add('dismissing');
    setTimeout(() => bar.remove(), 250);
  };

  closeBtn.addEventListener('click', dismiss);
  timer = setTimeout(dismiss, 6000);
}

function escapeHtml(s: string): string {
  try {
    const url = new URL(s);
    return `${url.hostname}${url.pathname === '/' ? '' : url.pathname}`.slice(0, 60);
  } catch {
    return s.slice(0, 60);
  }
}
