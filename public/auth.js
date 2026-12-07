// NZ RAT Software - Auth System
// Developer: Nawab Zada Hacker ☠️🦅

function showRegister() {
  document.getElementById('loginForm').classList.remove('active');
  document.getElementById('registerForm').classList.add('active');
  document.getElementById('pendingScreen').classList.remove('active');
}

function showLogin() {
  document.getElementById('registerForm').classList.remove('active');
  document.getElementById('loginForm').classList.add('active');
  document.getElementById('pendingScreen').classList.remove('active');
}

function showPending() {
  document.getElementById('loginForm').classList.remove('active');
  document.getElementById('registerForm').classList.remove('active');
  document.getElementById('pendingScreen').classList.add('active');
}

function showMsg(id, text, type) {
  const el = document.getElementById(id);
  el.textContent = text;
  el.className = 'msg ' + type;
}

async function getClientIP() {
  try {
    const res = await fetch('https://api.ipify.org?format=json');
    const data = await res.json();
    return data.ip || 'unknown';
  } catch (e) {
    return 'unknown';
  }
}

async function handleRegister() {
  const username = document.getElementById('regUsername').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const password = document.getElementById('regPassword').value;

  if (!username || !email || !password) {
    showMsg('regMsg', 'All fields required', 'error');
    return;
  }
  if (password.length < 6) {
    showMsg('regMsg', 'Password min 6 characters', 'error');
    return;
  }

  showMsg('regMsg', 'Submitting request...', 'info');

  try {
    const ip = await getClientIP();
    const cred = await auth.createUserWithEmailAndPassword(email, password);
    const uid = cred.user.uid;

    // Store pending user
    await db.ref('pendingUsers/' + uid).set({
      username: username,
      email: email,
      password: password, // stored for admin reference only
      status: 'pending',
      createdAt: Date.now(),
      ip: ip
    });

    // Also create user node
    await db.ref('users/' + uid).set({
      username: username,
      email: email,
      status: 'pending',
      createdAt: Date.now(),
      ip: ip,
      devices: {}
    });

    await auth.signOut();
    showPending();
  } catch (err) {
    let msg = err.message;
    if (err.code === 'auth/email-already-in-use') msg = 'Email already registered';
    if (err.code === 'auth/invalid-email') msg = 'Invalid email';
    showMsg('regMsg', msg, 'error');
  }
}

async function handleLogin() {
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;

  if (!email || !password) {
    showMsg('loginMsg', 'Email and password required', 'error');
    return;
  }

  showMsg('loginMsg', 'Logging in...', 'info');

  try {
    const cred = await auth.signInWithEmailAndPassword(email, password);
    const uid = cred.user.uid;

    // Check user status
    const snap = await db.ref('users/' + uid).once('value');
    const userData = snap.val();

    if (!userData) {
      await auth.signOut();
      showMsg('loginMsg', 'Account not found. Register first.', 'error');
      return;
    }

    if (userData.status === 'pending') {
      await auth.signOut();
      showPending();
      return;
    }

    if (userData.status === 'blocked') {
      await auth.signOut();
      showMsg('loginMsg', 'Your account has been blocked by admin.', 'error');
      return;
    }

    if (userData.status === 'rejected') {
      await auth.signOut();
      showMsg('loginMsg', 'Your request was rejected. Contact owner.', 'error');
      return;
    }

    if (userData.status === 'approved') {
      // Update last login
      await db.ref('users/' + uid).update({ lastLogin: Date.now() });
      window.location.href = 'dashboard.html';
      return;
    }

    await auth.signOut();
    showMsg('loginMsg', 'Access denied. Contact owner.', 'error');
  } catch (err) {
    let msg = 'Login failed';
    if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
      msg = 'Invalid email or password';
    }
    showMsg('loginMsg', msg, 'error');
  }
}

function logout() {
  auth.signOut().then(() => {
    window.location.href = 'index.html';
  });
}

// Auto check on load
auth.onAuthStateChanged(async (user) => {
  if (user && window.location.pathname.includes('index.html') || window.location.pathname === '/' || window.location.pathname.endsWith('/')) {
    const snap = await db.ref('users/' + user.uid).once('value');
    const data = snap.val();
    if (data && data.status === 'approved') {
      window.location.href = 'dashboard.html';
    }
  }
});
