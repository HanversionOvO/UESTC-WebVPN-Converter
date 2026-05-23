<div align="center">

<img src="public/logo.png" alt="Logo" width="96" />

# UESTC WebVPN Converter

**Seamless WebVPN proxy for UESTC campus resources — auto redirect & login**

[![Chrome](https://img.shields.io/badge/Chrome-4285F4?style=flat&logo=googlechrome&logoColor=white)](https://www.google.com/chrome/)
[![Edge](https://img.shields.io/badge/Edge-0078D7?style=flat&logo=microsoftedge&logoColor=white)](https://www.microsoft.com/edge/)
[![Manifest V3](https://img.shields.io/badge/Manifest_V3-4285F4?style=flat&logo=googlechrome&logoColor=white)](https://developer.chrome.com/docs/extensions/mv3/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![MIT License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

*[中文](README.md) | English*

</div>

---

## What is this?

When accessing UESTC campus websites (like `www.uestc.edu.cn`, `idas.uestc.edu.cn`) from off campus, you normally need to **manually construct** a long and complex WebVPN URL:

```
https://webvpn.uestc.edu.cn/https/77726476706e69737468656265737421...
```

Even worse, the VPN login page keeps appearing, requiring you to re-enter your student ID and password every time.

**This extension handles everything for you** — once installed, just visit campus URLs as usual, and the rest is fully automated.

---

## Features

<table>
<tr>
<td width="50%">

### Smart Proxy

Automatically detects and converts any `*.uestc.edu.cn` URL to the WebVPN proxy address. **Zero manual steps required.**

Uses AES-256-CFB encryption fully compatible with the UESTC WebVPN system.

</td>
<td width="50%">

### Auto CAS Login

Detects the unified authentication page and **auto-fills your saved student ID and password**, using the same AES-256-CBC encryption as the official login.

Handles text CAPTCHA pre-processing and slider CAPTCHA user prompts.

</td>
</tr>
<tr>
<td width="50%">

### One-Click Toggle

The popup panel provides both a **proxy toggle** and a **notification toggle**. Enable or disable anytime — state persists across sessions.

Turning off the proxy leaves campus site browsing completely unaffected.

</td>
<td width="50%">

### Redirect Notifications

After each redirect, a **notification bar appears in the top-right corner** showing the original URL.

Auto-dismisses after 6 seconds, or click × to close manually. Notifications can be toggled off in the panel.

</td>
</tr>
</table>

---

## Quick Start

### Installation (two options)

| Method | Steps |
|--------|-------|
| **📦 Load Unpacked** | ① Rename `extension.crx` to `extension.zip` and extract<br>② Open `chrome://extensions`<br>③ Enable **Developer mode**<br>④ Click **Load unpacked** and select the extracted folder |
| **🔨 Build from Source** | ① `git clone` this repo<br>② `npm install && npm run build`<br>③ Load the `dist/` directory in your browser |

### Usage

1. Click the **extension icon** in your browser toolbar
2. Enter your **student ID** and **password**, then save
3. Make sure the **proxy toggle** is ON
4. Visit campus websites as usual — the extension handles the rest

---

## Architecture

```
┌─────────────────────────────────────────────┐
│                 Popup Panel                  │
│   ┌──────────┐  ┌──────────┐  ┌──────────┐ │
│   │  Proxy   │  │ Notify   │  │   Creds  │ │
│   │  Toggle  │  │  Toggle  │  │  Manager │ │
│   └────┬─────┘  └────┬─────┘  └────┬─────┘ │
│        │             │             │        │
│   chrome.runtime.sendMessage  chrome.storage │
└────────┼─────────────┼─────────────┼────────┘
         │             │             │
         ▼             ▼             ▼
┌─────────────────────────────────────────────┐
│              Service Worker                  │
│  ┌──────────────────┐  ┌──────────────────┐ │
│  │ onBeforeNavigate │  │  enabled cache    │ │
│  │ *.uestc.edu.cn   │  │  notify cache     │ │
│  └────────┬─────────┘  └──────────────────┘ │
│           │                                  │
│  convertToWebVpnUrl() → tabs.update()        │
└───────────┼──────────────────────────────────┘
            │ redirect
            ▼
┌─────────────────────────────────────────┐
│            Content Scripts               │
│  ┌─────────────┐  ┌───────────────────┐ │
│  │ CAS Login   │  │  Notify Bar (top- │ │
│  │ AES-CBC enc │  │  right, closable) │ │
│  └─────────────┘  └───────────────────┘ │
└─────────────────────────────────────────┘
```

| Component | Technology |
|-----------|------------|
| URL Conversion | AES-256-CFB, key/iv = `wrdvpnisthebest!` |
| Password Encryption | AES-256-CBC + PKCS7, session salt as key |
| Extension Framework | Manifest V3 + Service Worker + Content Script |
| Build Tooling | TypeScript + Vite + CRXJS |
| Crypto Libraries | aes-js + crypto-js |

---

## Project Structure

```
src/
├── manifest.json              # MV3 extension manifest
├── background/
│   └── sw.ts                  # Service Worker (URL interception + redirect)
├── content/
│   ├── index.ts               # CAS auto-login
│   ├── login-handler.ts       # AES-CBC password encryption
│   ├── captcha-handler.ts     # CAPTCHA processing
│   └── notify.ts              # Top-right notification bar
├── popup/
│   ├── index.html             # Popup control panel
│   ├── index.ts               # Interaction logic
│   └── popup.css              # Styles
└── lib/
    ├── url-converter.ts       # AES-CFB URL conversion engine
    └── __tests__/
```

---

## Author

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
