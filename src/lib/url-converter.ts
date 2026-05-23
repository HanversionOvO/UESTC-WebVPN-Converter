import aesjs from 'aes-js';

const KEY = 'wrdvpnisthebest!';
const IV = 'wrdvpnisthebest!';
const WEBVPN_HOST = 'https://webvpn.uestc.edu.cn';
const PROTOCOLS = ['https', 'http', 'ssh', 'vnc', 'telnet', 'rdp'];

function textRightAppend(text: string, segmentByteSize: number): string {
  const appendLength = segmentByteSize - (text.length % segmentByteSize);
  return text.padEnd(text.length + appendLength, '0');
}

function encryptHost(host: string): string {
  const keyBytes = aesjs.utils.utf8.toBytes(KEY);
  const ivBytes = aesjs.utils.utf8.toBytes(IV);
  const hostBytes = aesjs.utils.utf8.toBytes(textRightAppend(host, 16));

  const cfb = new aesjs.ModeOfOperation.cfb(keyBytes, ivBytes, 16);
  const encrypted = cfb.encrypt(hostBytes);

  const ivHex = aesjs.utils.hex.fromBytes(ivBytes);
  const encHex = aesjs.utils.hex.fromBytes(encrypted).slice(0, host.length * 2);

  return ivHex + encHex;
}

function parseUrl(rawUrl: string): {
  protocol: string;
  host: string;
  port: string;
  path: string;
} {
  let remaining = rawUrl.trim();

  let protocol = 'https';
  for (const proto of PROTOCOLS) {
    const prefix = proto + '://';
    if (remaining.toLowerCase().startsWith(prefix)) {
      protocol = proto;
      remaining = remaining.slice(prefix.length);
      break;
    }
  }

  let port = '';
  const slashIndex = remaining.indexOf('/');
  const pathStart = slashIndex >= 0 ? slashIndex : remaining.length;
  let hostPart = remaining.slice(0, pathStart);
  const path = slashIndex >= 0 ? remaining.slice(slashIndex) : '/';

  // 提取端口
  const portColon = hostPart.lastIndexOf(':');
  if (portColon > 0) {
    // 检查是否 IPv6（简化处理: 不含 [ 则不是 IPv6）
    const possiblePort = hostPart.slice(portColon + 1);
    if (/^\d+$/.test(possiblePort)) {
      port = possiblePort;
      hostPart = hostPart.slice(0, portColon);
    }
  }

  return { protocol, host: hostPart, port, path };
}

export function convertToWebVpnUrl(rawUrl: string): string {
  const { protocol, host, port, path } = parseUrl(rawUrl);
  const encryptedHost = encryptHost(host);

  if (port) {
    return `${WEBVPN_HOST}/${protocol}-${port}/${encryptedHost}${path}`;
  }
  return `${WEBVPN_HOST}/${protocol}/${encryptedHost}${path}`;
}
