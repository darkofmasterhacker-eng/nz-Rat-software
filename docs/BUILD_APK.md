# Building the NZ RAT APK

## Requirements
- Android Studio Hedgehog or newer
- JDK 17
- Firebase project already created (see FIREBASE_SETUP.md)

## Steps

### 1. Open Project
```
File → Open → select the android-client folder
```

### 2. Add google-services.json
- Download from Firebase Console → Project Settings → Your Android app
- Place file at: `android-client/app/google-services.json`

### 3. Set Owner UID
Open `app/src/main/java/com/nzrat/client/Constants.kt`

```kotlin
const val OWNER_UID = "your-firebase-user-uid-here"
```

This UID is the user who will see and control the device in the web panel.

### 4. Optional - Change Package / App Name
In `app/build.gradle`:
```
applicationId "com.system.service.update"
```
In `AndroidManifest.xml` and `strings.xml` change label if wanted.

### 5. Sync & Build
- Click **Sync Now** if Gradle asks
- Build → Build Bundle(s) / APK(s) → Build APK(s)
- Or use terminal: `./gradlew assembleDebug`

APK will be at:
```
app/build/outputs/apk/debug/app-debug.apk
```

### 6. Sign (Release)
For production:
```
Build → Generate Signed Bundle / APK → APK
```
Create a keystore and sign.

### 7. Install on Target
```
adb install app-debug.apk
```
or send the APK file and install manually (allow unknown sources).

### 8. First Run on Target
1. Open the app
2. Tap **GRANT PERMISSIONS** → allow everything
3. Tap **ENABLE ACCESSIBILITY** → turn on the service
4. Tap **START SERVICE**
5. App can be closed / icon hidden

Device should now appear in the owner's dashboard under **Devices**.

## Tips
- For multiple targets belonging to the same user, just install the same APK (different ANDROID_ID = different device entry)
- To give a device to another user, rebuild with that user's UID in Constants.kt
- Screen streaming & live camera need extra MediaProjection / CameraX code (stubs are ready)