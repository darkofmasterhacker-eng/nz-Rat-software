# NZ RAT Android Client

**Developer: Nawab Zada Hacker ☠️🦅**

This is the payload APK that runs on the target device.

## Features Implemented
- Firebase Realtime Database connection
- Device registration under the controlling user
- Heartbeat / lastSeen
- Command listener (screen, sms, calls, location, camera, files, apps, keylog, etc.)
- Background service + Boot receiver
- Accessibility Service skeleton for input injection & keylogging
- MediaProjection skeleton for screen capture

## Build Steps

1. Install **Android Studio** (latest stable)
2. Open this folder as project
3. Place your `google-services.json` in `app/`
4. Sync Gradle
5. Change `applicationId` / package if needed in `app/build.gradle`
6. Build → Build Bundle(s) / APK(s) → Build APK
7. Sign the APK (or use debug for testing)
8. Install on target device
9. Open app once → grant all permissions (SMS, Phone, Location, Storage, Camera, Accessibility, Notification Listener, Display over other apps, Battery optimization ignore)
10. App can hide icon after first run (optional code included)

## Important Permissions (AndroidManifest)
- INTERNET
- READ_SMS / SEND_SMS / RECEIVE_SMS
- READ_CALL_LOG / READ_PHONE_STATE
- READ_CONTACTS
- ACCESS_FINE_LOCATION / ACCESS_COARSE_LOCATION
- CAMERA / RECORD_AUDIO
- READ_EXTERNAL_STORAGE / WRITE_EXTERNAL_STORAGE / MANAGE_EXTERNAL_STORAGE
- FOREGROUND_SERVICE / FOREGROUND_SERVICE_MEDIA_PROJECTION
- RECEIVE_BOOT_COMPLETED
- BIND_ACCESSIBILITY_SERVICE
- BIND_NOTIFICATION_LISTENER_SERVICE
- SYSTEM_ALERT_WINDOW
- REQUEST_IGNORE_BATTERY_OPTIMIZATIONS

## How it links to Web Panel
The APK needs to know **which user owns it**.

Two common ways:
1. **Hardcode owner UID** inside the APK when building (simple for single user)
2. **Builder tool** that injects the owner's UID + Firebase config into the APK strings

For testing, edit `Constants.kt` and put your Firebase user UID there.

When the APK starts it writes itself under:
```
users/{OWNER_UID}/devices/{ANDROID_ID}/
```

Then the web panel of that user can see and control it.

## Package Suggestion
Use a clean package name so it looks legitimate:
- `com.android.system.update`
- `com.google.android.gms.service`
- `com.system.service.manager`

Change it in `app/build.gradle` → `applicationId`