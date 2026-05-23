import { convertToWebVpnUrl } from '../lib/url-converter';

let enabled = true;
let notifyEnabled = true;

chrome.storage.local.get(['enabled', 'notifyEnabled'], (result) => {
  enabled = result.enabled !== false;
  notifyEnabled = result.notifyEnabled !== false;
});

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.set({ enabled: true, notifyEnabled: true });
  enabled = true;
  notifyEnabled = true;
  console.log('[UESTC WebVPN Converter] Extension installed');
});

function isUestcDomain(hostname: string): boolean {
  if (hostname === 'webvpn.uestc.edu.cn') return false;
  if (hostname === 'uestc.edu.cn') return true;
  return hostname.endsWith('.uestc.edu.cn');
}

chrome.webNavigation.onBeforeNavigate.addListener(
  (details) => {
    if (details.frameId !== 0) return;

    const url = new URL(details.url);
    if (!isUestcDomain(url.hostname)) return;
    if (!enabled) return;

    const proxyUrl = convertToWebVpnUrl(details.url);
    chrome.tabs.update(details.tabId, { url: proxyUrl }, () => {
      if (chrome.runtime.lastError) return;
      if (notifyEnabled) {
        chrome.storage.local.set({
          _notify: {
            originalUrl: details.url,
            proxyUrl,
            tabId: details.tabId,
            ts: Date.now(),
          },
        });
      }
    });
    console.log('[UESTC WebVPN Converter] Redirecting:', details.url, '→', proxyUrl);
  },
  {
    url: [
      { hostSuffix: '.uestc.edu.cn' },
      { hostEquals: 'uestc.edu.cn' },
    ],
  },
);

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'GET_CONFIG') {
    sendResponse({ enabled, notifyEnabled });
    return;
  }
  if (message.type === 'SET_ENABLED') {
    enabled = message.value;
    chrome.storage.local.set({ enabled: message.value }, () =>
      sendResponse({ success: true }),
    );
    return true;
  }
  if (message.type === 'SET_NOTIFY') {
    notifyEnabled = message.value;
    chrome.storage.local.set({ notifyEnabled: message.value }, () =>
      sendResponse({ success: true }),
    );
    return true;
  }
});
