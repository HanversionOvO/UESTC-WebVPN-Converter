import { convertToWebVpnUrl } from '../url-converter';

describe('convertToWebVpnUrl', () => {
  const VPN_PREFIX = 'https://webvpn.uestc.edu.cn';

  it('converts basic UESTC domain', () => {
    const result = convertToWebVpnUrl('https://www.uestc.edu.cn/');
    expect(result).toMatch(/^https:\/\/webvpn\.uestc\.edu\.cn\/https\//);
    expect(result).not.toContain('www.uestc.edu.cn');
  });

  it('converts URL with path', () => {
    const result = convertToWebVpnUrl('https://www.uestc.edu.cn/some/page');
    expect(result).toMatch(/^https:\/\/webvpn\.uestc\.edu\.cn\/https\//);
    expect(result).toContain('/some/page');
  });

  it('converts http URL', () => {
    const result = convertToWebVpnUrl('http://www.uestc.edu.cn/');
    expect(result).toContain('webvpn.uestc.edu.cn/http/');
  });

  it('converts CAS auth server', () => {
    const result = convertToWebVpnUrl('https://idas.uestc.edu.cn/authserver/login');
    expect(result).toMatch(/^https:\/\/webvpn\.uestc\.edu\.cn\/https\//);
    expect(result).toContain('/authserver/login');
  });

  it('converts URL with query parameters', () => {
    const result = convertToWebVpnUrl(
      'https://idas.uestc.edu.cn/authserver/login?service=https%3A%2F%2Fwebvpn.uestc.edu.cn%2Flogin',
    );
    expect(result).toContain('?service=');
  });

  it('deterministic: same input produces same output', () => {
    const a = convertToWebVpnUrl('https://www.uestc.edu.cn/');
    const b = convertToWebVpnUrl('https://www.uestc.edu.cn/');
    expect(a).toBe(b);
  });

  it('converts different subdomains correctly', () => {
    const subs = [
      'www.uestc.edu.cn',
      'idas.uestc.edu.cn',
      'mail.uestc.edu.cn',
      'lib.uestc.edu.cn',
      'jwc.uestc.edu.cn',
    ];
    for (const sub of subs) {
      const result = convertToWebVpnUrl(`https://${sub}/`);
      expect(result).toContain('webvpn.uestc.edu.cn/https/');
      expect(result).not.toContain(sub);
    }
  });

  it('converts bare uestc.edu.cn domain', () => {
    const result = convertToWebVpnUrl('https://uestc.edu.cn/');
    // VPN host 本身包含 uestc.edu.cn，所以检查加密后路径部分不含明文 host
    const pathPart = new URL(result).pathname;
    expect(result).toContain('webvpn.uestc.edu.cn/https/');
    expect(pathPart).not.toBe('/https/uestc.edu.cn/');
  });
});
