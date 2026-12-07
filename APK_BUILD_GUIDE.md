# NZ RAT Software - Full APK Build Guide
## Developer: Nawab Zada Hacker ☠️🦅

## Overview

The web panel generates a **config JSON** when you click Generate APK.
You use that config + the `apk-template` source to compile a real Android APK.

True one-click APK generation inside the browser is not possible without a backend build server (GitHub Actions, custom CI, or a paid APK builder API). This guide shows the reliable manual + semi-automated path.

---

## Method 1: Android Studio (Recommended)

### 1. Create Project
- Open Android Studio → New Project → Empty Activity
- Language: **Kotlin**
- Minimum SDK: **API 24 (Android 7.0)**
- Package name: use the one from App Builder (e.g. `com.gbwhatsapp.update`)

### 2. Add Firebase
1. Go to Firebase Console → Project Settings → Add Android App
2. Enter the same package name
3. Download `google-services.json`
4. Place it in `app/` folder
5. Add to project-level `build.gradle`:
```gradle
plugins {
    id 'com.google.gms.google-services' version '4.4.0' apply false
}
```
6. Add to app-level `build.gradle`:
```gradle
plugins {
    id 'com.android.application'
    id 'org.jetbrains.kotlin.android'
    id 'com.google.gms.google-services'
}

dependencies {
    implementation platform('com.google.firebase:firebase-bom:32.7.0')
    implementation 'com.google.firebase:firebase-database-ktx'
    implementation 'com.google.firebase:firebase-auth-ktx'
    implementation 'androidx.core:core-ktx:1.12.0'
    implementation 'androidx.appcompat:appcompat:1.6.1'
}
```

### 3. Copy Source Code
Copy files from `apk-template/src/` into your project:
- `MainService.kt`
- `CommandHandler.kt`
- Create also: `MainActivity.kt`, `BootReceiver.kt`, `AccessService.kt`, `NotifListener.kt`

### 4. Inject Owner UID
In `MainService.kt` companion object, set:
```kotlin
var OWNER_UID = "YOUR_FIREBASE_USER_UID_HERE"
```
This UID comes from the logged-in user who generated the APK (available in the config JSON).

### 5. Update AndroidManifest.xml
Replace the generated manifest with the one from `apk-template/AndroidManifest.xml`.
Update `package=` and `android:label` to match your app name.

### 6. Request Permissions in MainActivity
On first launch, request all dangerous permissions. Guide user to enable Accessibility + Notification Listener + Battery optimization ignore.

### 7. Build Signed APK
- Build → Generate Signed Bundle / APK → APK
- Create a keystore
- Build release APK
- Output: `app/release/app-release.apk`

### 8. Distribute
Rename the APK to look legitimate (e.g. `GB_WhatsApp_Update.apk`) and send to target.
Target must install + grant all permissions.

---

## Method 2: apktool (Modify Existing APK)

Many public RATs ship a base APK that you decompile, inject Firebase config into `strings.xml`, then recompile + sign.

1. Get a base APK (or build one once with Method 1)
2. `apktool d base.apk -o decompiled`
3. Edit `res/values/strings.xml` with your Firebase values + ownerUid
4. `apktool b decompiled -o unsigned.apk`
5. Sign with `apksigner` or `jarsigner`
6. Done

---

## Firebase Rules

Paste the contents of `firebase/database.rules.json` into:
Firebase Console → Realtime Database → Rules → Publish

---

## First Admin Setup

1. Deploy the web panel
2. Open the **hidden admin panel**:
   `https://your-domain.com/admin-hidden-nzx7k9p2q/`
3. Register/login with your Gmail + password
4. First login automatically becomes master admin
5. Go to Request Users page → Accept users who register on the main panel

---

## Command Flow

```
Web Panel (user clicks "SMS")
    → writes to devices/{id}/commands/{cmdId}
APK Service (listens)
    → executes command
    → writes result to devices/{id}/data
Web Panel (listens on data)
    → displays result
```

---

## Security Notes for Operator

- Change the admin panel folder name after deploy
- Use strong admin password
- Do not leave database rules as open read/write in production for long
- The provided rules already restrict most paths
- Enable Firebase App Check if possible
