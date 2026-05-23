<div align="center">

<img src="public/logo.png" alt="Logo" width="96" />

# UESTC WebVPN Converter

**自动将电子科技大学校内资源无缝接入 WebVPN 代理**

[![Chrome](https://img.shields.io/badge/Chrome-4285F4?style=flat&logo=googlechrome&logoColor=white)](https://www.google.com/chrome/)
[![Edge](https://img.shields.io/badge/Edge-0078D7?style=flat&logo=microsoftedge&logoColor=white)](https://www.microsoft.com/edge/)
[![Manifest V3](https://img.shields.io/badge/Manifest_V3-4285F4?style=flat&logo=googlechrome&logoColor=white)](https://developer.chrome.com/docs/extensions/mv3/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![MIT License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

*中文 | [English](README_EN.md)*

</div>

---

## 这是什么？

在校外访问 `www.uestc.edu.cn`、`idas.uestc.edu.cn` 等电子科技大学校内网站时，通常需要**手动拼接**一串又长又复杂的 WebVPN 链接：

```
https://webvpn.uestc.edu.cn/https/77726476706e69737468656265737421...
```

更麻烦的是，VPN 登录页还会反复出现，每次都要重新输入学号和密码。

**这个扩展帮你搞定这一切** — 安装后，你只需要像往常一样访问校内网址，剩下的全部自动完成。

---

## 功能

<table>
<tr>
<td width="50%">

### 🔄 智能代理转换

访问任意 `*.uestc.edu.cn` 网址时，**自动检测并转换为 WebVPN 代理地址**，无需任何手动操作。

基于 AES-256-CFB 加密算法，与 UESTC WebVPN 系统完全兼容。

</td>
<td width="50%">

### 🔐 自动 CAS 登录

检测到统一身份认证页面后，**自动填入已保存的学号和密码**，使用与官方一致的 AES-256-CBC 加密提交。

支持文本验证码预处理和滑块验证码友好提示。

</td>
</tr>
<tr>
<td width="50%">

### 🎛️ 一键开关

Popup 面板提供**代理开关**和**通知开关**，随时启用或禁用，状态实时持久化。

关闭代理后访问校内网站完全不受影响。

</td>
<td width="50%">

### 🔔 转换通知

转换完成后在页面**右上角弹出通知栏**，显示被转换的源网址。

6 秒自动消失，也可点击 × 手动关闭。通知功能可在面板中自由开关。

</td>
</tr>
</table>

---

## 快速开始

### 安装（两种方式任选）

| 方式 | 步骤 |
|------|------|
| **📦 加载已解压扩展** | ① 下载 `extension.crx` 并改名为 `extension.zip` 解压<br>② 打开 `chrome://extensions`<br>③ 开启 **开发者模式**<br>④ 点击 **加载已解压的扩展程序**，选择解压目录 |
| **🔨 源码构建** | ① `git clone` 本仓库<br>② `npm install && npm run build`<br>③ 加载 `dist/` 目录到浏览器 |

### 使用

1. 点击浏览器工具栏的 **扩展图标**
2. 填入 **学号/工号** 和 **密码**，点击保存
3. 确保 **启用代理** 开关为开启状态
4. 正常访问校内网站，扩展会自动处理一切

---

## 技术架构

```
┌─────────────────────────────────────────────┐
│                 Popup Panel                  │
│   ┌─────────┐  ┌──────────┐  ┌──────────┐  │
│   │ 代理开关 │  │ 通知开关  │  │ 凭据管理  │  │
│   └────┬────┘  └────┬─────┘  └────┬─────┘  │
│        │            │             │         │
│   chrome.runtime.sendMessage  chrome.storage │
└────────┼────────────┼─────────────┼─────────┘
         │            │             │
         ▼            ▼             ▼
┌─────────────────────────────────────────────┐
│              Service Worker                  │
│  ┌──────────────────┐  ┌──────────────────┐ │
│  │ onBeforeNavigate │  │   enabled 缓存    │ │
│  │ *.uestc.edu.cn   │  │   通知 缓存       │ │
│  └────────┬─────────┘  └──────────────────┘ │
│           │                                  │
│  convertToWebVpnUrl() → tabs.update()        │
└───────────┼──────────────────────────────────┘
            │ redirect
            ▼
┌─────────────────────────────────────────┐
│            Content Scripts               │
│  ┌─────────────┐  ┌───────────────────┐ │
│  │ CAS 自动登录 │  │  通知 Bar (右上角) │ │
│  │ AES-CBC 加密 │  │  可关闭 + 自动消失 │ │
│  └─────────────┘  └───────────────────┘ │
└─────────────────────────────────────────┘
```

| 组件 | 技术 |
|------|------|
| URL 转换 | AES-256-CFB, key/iv = `wrdvpnisthebest!` |
| 密码加密 | AES-256-CBC + PKCS7, session salt 作为密钥 |
| 扩展框架 | Manifest V3 + Service Worker + Content Script |
| 构建工具 | TypeScript + Vite + CRXJS |
| 加密库 | aes-js + crypto-js |

---

## 项目结构

```
src/
├── manifest.json              # MV3 扩展清单
├── background/
│   └── sw.ts                  # Service Worker (URL拦截+重定向)
├── content/
│   ├── index.ts               # CAS 自动登录
│   ├── login-handler.ts       # AES-CBC 密码加密
│   ├── captcha-handler.ts     # 验证码处理
│   └── notify.ts              # 右上角通知 Bar
├── popup/
│   ├── index.html             # Popup 控制面板
│   ├── index.ts               # 交互逻辑
│   └── popup.css              # 样式
└── lib/
    ├── url-converter.ts       # AES-CFB URL 转换引擎
    └── __tests__/
```

---

## 作者

<div align="center">
  <b>MikannQAQ</b>
  <br>
  <a href="https://github.com/HanversionOvO/UESTC-WebVPN-Converter">
    <img src="https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub" />
  </a>
</div>

---

<div align="center">
  <sub>Made with TypeScript & Chrome Extension MV3</sub>
</div>
