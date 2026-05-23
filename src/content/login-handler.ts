import CryptoJS from 'crypto-js';

const AES_CHARS = 'ABCDEFGHJKMNPQRSTWXYZabcdefhijkmnprstwxyz2345678';
const AES_CHARS_LEN = AES_CHARS.length;

function randomString(len: number): string {
  let result = '';
  for (let i = 0; i < len; i++) {
    result += AES_CHARS.charAt(Math.floor(Math.random() * AES_CHARS_LEN));
  }
  return result;
}

export function encryptCasPassword(plainPwd: string, salt: string): string {
  const padded = randomString(64) + plainPwd;
  const iv = randomString(16);
  const keyUtf8 = CryptoJS.enc.Utf8.parse(salt);
  const ivUtf8 = CryptoJS.enc.Utf8.parse(iv);
  return CryptoJS.AES.encrypt(padded, keyUtf8, {
    iv: ivUtf8,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  }).toString();
}

export const DEFAULT_PWD_ENCRYPT_SALT = 'rjBFAaHsNkKAhpoi';
