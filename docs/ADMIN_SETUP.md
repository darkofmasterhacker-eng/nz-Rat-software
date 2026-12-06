# Admin Setup - NZ RAT

## Making Yourself Admin

1. Register an account on the panel (it will be pending)
2. Open Firebase Console → Realtime Database
3. Navigate to `users` → find your UID node
4. Edit the node:
   - Set `status` = `approved`
   - Set `role` = `admin`
5. Logout and login again
6. You will be redirected to `admin.html`

## Admin Powers

- See every user registration request (pending)
- Approve or reject users
- View all users + their IP addresses
- See every connected device across all users
- Take control / send commands to any device
- Ban users

## Hidden Panel URL

```
https://your-vercel-domain.vercel.app/admin.html
```

Only users with `role: "admin"` can access it. Others are kicked back to login.

## First Time Checklist

- [ ] Firebase project created
- [ ] Email/Password auth enabled
- [ ] Realtime Database created (test mode)
- [ ] Storage enabled
- [ ] firebaseConfig pasted into `js/firebase-config.js`
- [ ] First account registered + promoted to admin in Firebase console
- [ ] Web panel deployed to Vercel
- [ ] Test login as admin works
