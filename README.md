# NZ RAT
### Nawab Zada Hacker ☠️🦅

**Dark • Red • VIP Remote Access Tool**

Full mobile remote control system using Firebase Realtime Database + Vercel hosting.

---

## Features

### User Panel (Dark Red VIP Theme)
- Login / Register (pending approval system)
- Device list with live status
- Full remote control of connected devices:
  - Live screen view
  - Touch / swipe injection
  - Camera (front / back)
  - Microphone stream
  - SMS read / send
  - Call logs
  - Contacts
  - File manager
  - Location tracking
  - Keylogger
  - App list
  - Notification listener
  - Device info (battery, model, Android version, IP)

### Admin Panel (Hidden)
- Approve / reject new user registration requests
- View all users + their connected devices
- See IP addresses of every user
- Take over / view any device belonging to any user
- Ban users
- Live connection monitor

### Client APK (Builder)
- Generate payload APK with custom package name / app name / icon
- Firebase config injected automatically
- Requests all necessary permissions on install
- Runs as background service + accessibility service
- Auto-start on boot
- Hides icon after first launch (optional)

---

## Architecture

```
[ Target Phone APK ]  <---- Firebase Realtime DB ---->  [ Web Panel (Vercel) ]
         |                                                     |
    Commands in                                           Commands out
    Data out                                              Data in
         |
   [ Admin can see all ]
```

- **C2 Channel**: Firebase Realtime Database
- **Web Panel**: Static HTML/JS + Firebase SDK → Deploy on Vercel / GitHub Pages
- **APK**: Android Studio project (Kotlin) that listens to Firebase commands and pushes data

---

## Quick Start

### 1. Firebase Setup
1. Go to https://console.firebase.google.com
2. Create new project → name it `nz-rat` or anything
3. Enable **Authentication** → Email/Password
4. Enable **Realtime Database** → Start in test mode (later lock rules)
5. Enable **Storage** (for screenshots / camera images)
6. Project Settings → Your apps → Add Web app → copy the firebaseConfig object
7. Project Settings → Add Android app → package name e.g. `com.system.service.update` → download `google-services.json`

### 2. Deploy Web Panel
```bash
cd web-panel
# put your firebaseConfig in js/firebase-config.js
# then
npx vercel --prod
# or push to GitHub and connect to Vercel
```

### 3. Build Client APK
1. Open `android-client` in Android Studio
2. Place `google-services.json` in `app/`
3. Change package name / app name / icon if wanted
4. Build → Generate Signed APK / Bundle
5. Send the APK to target → install → allow all permissions

### 4. Admin Access
- Default admin credentials are set in Firebase (see docs/ADMIN_SETUP.md)
- Login at `/admin.html`

---

## Folder Structure

```
NZ-RAT/
├── web-panel/          # Frontend (Vercel)
│   ├── index.html      # Login / Register
│   ├── dashboard.html  # User control panel
│   ├── admin.html      # Hidden admin panel
│   ├── css/
│   ├── js/
│   └── assets/
├── android-client/     # Android Studio project
│   ├── app/
│   └── ...
├── docs/
│   ├── FIREBASE_SETUP.md
│   ├── ADMIN_SETUP.md
│   └── BUILD_APK.md
└── README.md
```

---

## Developer
**Nawab Zada Hacker ☠️🦅**

Dark Red VIP theme. Built for testing & research.

---

## Notes
- This is a complete architecture + working skeleton.
- Screen streaming uses MediaProjection + Firebase Storage / base64 chunks.
- For production you should lock Firebase rules properly.
- APK must request Accessibility + Device Admin + Notification Listener for full control.