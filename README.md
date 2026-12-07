# NZ RAT - Android Client Template
## Developer: Nawab Zada Hacker ☠️🦅

This folder contains the structure and instructions to build the Android payload APK.

## Important Notes

A fully working native Android RAT APK requires:
1. Android Studio project (Kotlin/Java)
2. Firebase Android SDK
3. Accessibility Service / Device Admin for persistence
4. Multiple dangerous permissions
5. Background service that survives battery optimization

This template provides:
- Complete architecture
- Firebase communication code
- Permission list
- Command handler structure
- Build instructions

## Architecture

```
Target Device APK
    │
    ├── Firebase Realtime Database (listens for commands)
    ├── Background Service (always running)
    ├── Command Executor (screen, sms, contacts, camera, etc.)
    └── Data Uploader (sends results back to Firebase)
```

## Firebase Paths Used by APK

```
devices/{deviceId}/
  ├── ownerUid: string
  ├── model: string
  ├── androidVersion: string
  ├── lastSeen: timestamp
  ├── commands/
  │     └── {cmdId}/
  │           ├── command: "sms" | "screen" | "contacts" | ...
  │           ├── timestamp: number
  │           └── status: "pending" | "done"
  └── data/
        ├── type: string
        ├── payload: any
        └── image: base64 (for screen/camera)
```

## Build Steps (Summary)

1. Create new Android Studio project (Empty Activity, minSdk 24)
2. Add Firebase (google-services.json from your project)
3. Copy code from `src/` into your project
4. Update strings.xml with Firebase config values
5. Set package name to match App Builder output
6. Build signed APK
7. Distribute

See full guide: `../docs/APK_BUILD_GUIDE.md`
