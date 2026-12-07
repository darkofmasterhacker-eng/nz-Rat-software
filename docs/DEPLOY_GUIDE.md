# NZ RAT Software - Deploy Guide (GitHub + Vercel + Firebase)
## Developer: Nawab Zada Hacker ☠️🦅

## 1. Firebase Setup

1. Go to https://console.firebase.google.com
2. Open project: **nz-rat-software** (or create new)
3. Enable **Authentication** → Sign-in method → Email/Password → Enable
4. Enable **Realtime Database** → Create database → Start in **locked mode**
5. Go to Realtime Database → Rules → paste contents of `firebase/database.rules.json` → Publish
6. (Optional) Enable Storage if you want file uploads later

Config is already embedded in the code with the values you provided.

## 2. Deploy Web Panel to Vercel

### Option A: Vercel CLI
```bash
cd NZ-RAT-Software
npm i -g vercel
vercel
```

### Option B: GitHub + Vercel Dashboard
1. Create new GitHub repo
2. Upload the entire `NZ-RAT-Software` folder
3. Go to vercel.com → New Project → Import the repo
4. Root directory: leave as root (or set to `public` if needed)
5. Framework preset: Other
6. Deploy

**Important for Vercel:**
The `public/` folder is the main user panel.
The admin panel is at `/admin-hidden-nzx7k9p2q/`

If you set Root Directory to `public`, then also deploy admin separately or keep root as the whole project and configure:

Create `vercel.json`:
```json
{
  "rewrites": [
    { "source": "/admin/(.*)", "destination": "/admin-hidden-nzx7k9p2q/$1" },
    { "source": "/(.*)", "destination": "/public/$1" }
  ]
}
```

Or simply keep the structure and point Vercel root to the project root. Static files will be served from both `public/` and `admin-hidden-nzx7k9p2q/`.

## 3. Admin Panel Access

After deploy, admin panel URL:
```
https://your-project.vercel.app/admin-hidden-nzx7k9p2q/
```

**Rename the folder** `admin-hidden-nzx7k9p2q` to something only you know for extra security.

First login with any Gmail creates the master admin automatically (when no admins exist).

## 4. User Flow

1. User opens main link → Create Account
2. Fills username, email, password → Submit
3. Sees "Request Pending - Contact owner for Buy RAT access"
4. You open admin panel → Request Users → Accept
5. User can now login and use Connected Devices + App Builder + Remote Control

## 5. File Structure After Deploy

```
/
├── public/
│   ├── index.html          ← Login / Register
│   ├── dashboard.html      ← User panel
│   ├── css/style.css
│   └── js/
│       ├── firebase.js
│       ├── auth.js
│       ├── visitor.js
│       └── dashboard.js
├── admin-hidden-nzx7k9p2q/
│   ├── index.html          ← Hidden admin login
│   └── admin.js
├── firebase/
│   ├── database.rules.json
│   └── firebase-config.js
├── apk-template/
│   ├── AndroidManifest.xml
│   ├── src/
│   │   ├── MainService.kt
│   │   └── CommandHandler.kt
│   └── README.md
├── docs/
│   ├── APK_BUILD_GUIDE.md
│   └── DEPLOY_GUIDE.md
├── vercel.json
└── README.md
```

## 6. Quick Test Checklist

- [ ] Firebase Auth Email/Password enabled
- [ ] Database rules published
- [ ] Main page loads with dark/red theme
- [ ] Register creates pending user
- [ ] Admin panel login works
- [ ] Accept user from admin → user can login
- [ ] App Builder generates config
- [ ] Visitor IPs appear in admin
