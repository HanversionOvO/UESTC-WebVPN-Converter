export async function handleCaptcha(): Promise<void> {
  const captchaDiv = document.querySelector('#captchaDiv') as HTMLElement | null;
  if (!captchaDiv || captchaDiv.style.display === 'none') {
    const sliderDiv = document.querySelector('#sliderCaptchaDiv') as HTMLElement | null;
    if (sliderDiv && sliderDiv.innerHTML.trim()) {
      showSliderWarning();
    }
    return;
  }

  const captchaImg = document.querySelector('#captchaImg') as HTMLImageElement | null;
  if (!captchaImg || !captchaImg.src) return;

  try {
    const response = await fetch(captchaImg.src);
    const blob = await response.blob();
    const bitmap = await createImageBitmap(blob);
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(bitmap, 0, 0);
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < imageData.data.length; i += 4) {
      const gray =
        0.299 * imageData.data[i] +
        0.587 * imageData.data[i + 1] +
        0.114 * imageData.data[i + 2];
      const bw = gray > 128 ? 255 : 0;
      imageData.data[i] = imageData.data[i + 1] = imageData.data[i + 2] = bw;
    }
    ctx.putImageData(imageData, 0, 0);

    const captchaInput = document.querySelector('#captcha') as HTMLInputElement | null;
    if (captchaInput) {
      captchaInput.placeholder = '验证码已预处理，请手动输入后回车';
      captchaInput.focus();
    }
  } catch {
    const captchaInput = document.querySelector('#captcha') as HTMLInputElement | null;
    if (captchaInput) {
      captchaInput.placeholder = '请输入验证码';
      captchaInput.focus();
    }
  }
}

function showSliderWarning(): void {
  const existing = document.getElementById('webvpn-slider-warning');
  if (existing) return;

  const warning = document.createElement('div');
  warning.id = 'webvpn-slider-warning';
  warning.style.cssText =
    'color:#d4380d;font-size:15px;margin:12px 0;padding:10px;text-align:center;font-weight:bold;background:#fff2e8;border:1px solid #ffbb96;border-radius:4px';
  warning.textContent = '请完成滑块安全验证，完成后扩展将自动继续登录';

  const loginForm = document.querySelector('.login-main');
  if (loginForm) {
    loginForm.prepend(warning);
  }
}
