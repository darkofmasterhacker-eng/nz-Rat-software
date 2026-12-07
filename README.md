# NZ RAT Software ☠️🦅
### Developer: Nawab Zada Hacker

Premium Android Remote Access Tool with web control panel.

**Theme:** Dark + Red VIP  
**Backend:** Firebase Realtime Database + Auth  
**Deploy:** Vercel / GitHub Pages / any static host

---

## Features

### User Panel
- Login / Register with pending approval system
- Connected Devices list (online/offline status)
- Full Remote Control commands:
  - Live Screen / Front & Back Camera
  - SMS, Contacts, Call Logs
  - Live Location, Installed Apps, Files
  - Clipboard, Keylogger, WhatsApp data
  - Notifications, Microphone, Passwords
  - Vibrate, Toast, Lock Screen
- App Builder (generate payload config with custom name/package/icon style)

### Hidden Admin Panel
- Path obfuscated (`admin-hidden-nzx7k9p2q`)
- Login with Gmail + Password (Firebase Auth)
- **All Connected Devices** — view & access any device from any user
- **Visit Users** — IP, location, date/time of every visitor
- **Request Users** — Accept / Reject / Block registration requests
- **All APK Generate Users** — who built what and when

### Security Flow
1. User registers → status = `pending`
2. Message: "Contact with owner for Buy RAT access"
3. Admin accepts → status = `approved` → user can login
4. Admin can block/reject anytime

---

## Quick Start

1. **Firebase**
   - Enable Email/Password Auth
   - Paste `firebase/database.rules.json` into Realtime Database Rules

2. **Deploy**
   ```bash
   # Upload to GitHub then import on Vercel
   # OR
   vercel
   ```

3. **Admin First Login**
   - Open: `https://your-domain/admin-hidden-nzx7k9p2q/`
   - Login with your Gmail → becomes master admin automatically

4. **Users**
   - Open main URL → Create Account → wait for your approval

5. **APK**
   - See `docs/APK_BUILD_GUIDE.md`
   - Use `apk-template/` + config from App Builder

---

## Project Structure

```
NZ-RAT-Software/
├── public/                    # Main user panel
│   ├── index.html
│   ├── dashboard.html
│   ├── css/style.css
│   └── js/
├── admin-hidden-nzx7k9p2q/    # Hidden admin (rename after deploy)
├── firebase/
│   ├── database.rules.json
│   └── firebase-config.js
├── apk-template/              # Android client source
├── docs/
├── vercel.json
└── README.md
```

---

## Tech Stack

- Vanilla HTML/CSS/JS (no framework bloat)
- Firebase Auth + Realtime Database
- Dark/Red VIP UI (Orbitron + Rajdhani fonts)
- Vercel-ready static deploy

---

**NZ RAT Software**  
Nawab Zada Hacker ☠️🦅
