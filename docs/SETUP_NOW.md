# NZ RAT — Setup with Your Firebase (nz-rat)

## 1. Firebase Console Steps (IMPORTANT)

### A. Enable Authentication
1. https://console.firebase.google.com → project **nz-rat**
2. Build → Authentication → Get started
3. Sign-in method → **Email/Password** → Enable → Save

### B. Create Realtime Database
1. Build → Realtime Database → Create Database
2. Location: choose closest (e.g. us-central1 or europe-west1)
3. Start in **test mode** first
4. After created, note the URL. It will look like:
   `https://nz-rat-default-rtdb.firebaseio.com`
   or `https://nz-rat-default-rtdb.europe-west1.firebasedatabase.app`
5. If your URL is different region, edit `web-panel/js/firebase-config.js` → `databaseURL`

### C. Paste Rules
1. Realtime Database → **Rules** tab
2. Copy everything from `docs/FIREBASE_RULES.json`
3. Publish

> For first testing you can keep:
> ```
> { "rules": { ".read": true, ".write": true } }
> ```
> Then lock with the real rules later.

### D. Create YOUR Admin Account
1. Open your deployed panel (or localhost)
2. Register once with your Gmail + password
3. Go Firebase → Realtime Database → `users` → find your UID node
4. Edit:
   - `status` → `approved`
   - `role` → `admin`
5. Done. You are admin.

## 2. Hidden Admin Panel URL

```
https://YOUR-VERCEL-DOMAIN/nz-hidden-x7k9/panel.html
```

- No link exists in the public RAT UI
- File name is random-looking
- Only Firebase users with `role: admin` can enter
- Login uses same Gmail/password you set in Firebase Auth

## 3. Deploy Web Panel

```bash
cd web-panel
npx vercel --prod
```

Or push to GitHub → connect Vercel.

## 4. Android APK

1. Open `android-client` in Android Studio
2. Put `google-services.json` (download from Firebase → Project Settings → Android app)
3. In `Constants.kt` set:
   ```kotlin
   const val OWNER_UID = "YOUR_FIREBASE_UID"
   ```
4. Build APK → send to target

## 5. Flow Summary

User registers → status=pending → sees "Contact owner for Buy RAT access"
You open hidden admin → Access Requests → see Name, Gmail, Password, IP → ACCEPT
User gets notification → can login → full RAT
APK Builder inside dashboard → user types app name → payload linked to their UID
