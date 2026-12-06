# Firebase Setup for NZ RAT

## 1. Create Project
1. Go to https://console.firebase.google.com
2. Click **Add project**
3. Name: `nz-rat` (or any name)
4. Disable Google Analytics if you want (optional)
5. Create project

## 2. Enable Authentication
1. Left menu → **Build** → **Authentication**
2. Get started → **Sign-in method**
3. Enable **Email/Password** → Save

## 3. Realtime Database
1. Left menu → **Build** → **Realtime Database**
2. Create Database → choose location (e.g. us-central1)
3. Start in **test mode** (we will lock rules later)
4. After created, go to **Rules** tab and set temporarily:

```json
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```

> Later lock it properly (see bottom).

## 4. Storage
1. Left menu → **Build** → **Storage**
2. Get started → Start in test mode
3. Done

## 5. Web App Config
1. Project Overview (gear icon) → **Project settings**
2. Scroll to **Your apps** → click **</>** (Web)
3. Register app name: `NZ RAT Panel`
4. Copy the `firebaseConfig` object
5. Paste into `web-panel/js/firebase-config.js`

## 6. Android App
1. Same Project settings → **Add app** → Android
2. Package name: `com.system.service.update` (or whatever you set in Android Studio)
3. Download `google-services.json`
4. Place it inside `android-client/app/google-services.json`

## 7. Create First Admin User
After deploying the panel:
1. Register a normal account from the login page
2. Go to Firebase Console → Realtime Database
3. Find `users/{your-uid}`
4. Change these fields:
   - `status` → `"approved"`
   - `role` → `"admin"`
5. Now login again → you will land on admin panel

## Recommended Production Rules (later)

```json
{
  "rules": {
    "users": {
      "$uid": {
        ".read": "auth != null && (auth.uid == $uid || root.child('users').child(auth.uid).child('role').val() == 'admin')",
        ".write": "auth != null && (auth.uid == $uid || root.child('users').child(auth.uid).child('role').val() == 'admin')",
        "devices": {
          "$deviceId": {
            "commands": {
              ".write": "auth != null"
            }
          }
        }
      }
    },
    "pendingRequests": {
      ".read": "auth != null && root.child('users').child(auth.uid).child('role').val() == 'admin'",
      ".write": "auth != null"
    }
  }
}
```

## Database Structure

```
nz-rat/
├── users/
│   └── {uid}/
│       ├── name
│       ├── email
│       ├── status          // pending | approved | banned
│       ├── role            // user | admin
│       ├── ip
│       ├── lastLogin
│       ├── createdAt
│       └── devices/
│           └── {deviceId}/
│               ├── model
│               ├── androidVersion
│               ├── battery
│               ├── ip
│               ├── lastSeen
│               ├── screen/ { frame: base64 }
│               ├── sms/ { ... }
│               ├── calls/ { ... }
│               ├── location/ { lat, lng, ... }
│               ├── keylog/
│               ├── camera/ { image: base64 }
│               ├── apps/
│               ├── files/
│               └── commands/ { cmd, timestamp, status }
└── pendingRequests/
    └── {pushId}/ { uid, email, name, requestedAt }
```