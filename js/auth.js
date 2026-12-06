function showRegister() {
  document.getElementById('loginBox').classList.add('hidden');
  document.getElementById('registerBox').classList.remove('hidden');
  document.getElementById('pendingNote').style.display = 'none';
}

function showLogin() {
  document.getElementById('registerBox').classList.add('hidden');
  document.getElementById('loginBox').classList.remove('hidden');
}

function setStatus(id, msg, type) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = msg;
  el.className = 'status ' + (type || '');
}

// ---------- REGISTER (goes to PENDING) ----------
function doRegister() {
  const name = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const pass = document.getElementById('regPass').value;

  if (!name || !email || !pass) {
    setStatus('regStatus', 'Fill all fields', 'error');
    return;
  }
  if (pass.length < 6) {
    setStatus('regStatus', 'Password min 6 characters', 'error');
    return;
  }

  setStatus('regStatus', 'Submitting request...', '');

  fetch('https://api.ipify.org?format=json')
    .then(r => r.json())
    .then(ipData => {
      const userIp = ipData.ip || 'unknown';

      return auth.createUserWithEmailAndPassword(email, pass)
        .then((cred) => {
          const uid = cred.user.uid;
          return db.ref('users/' + uid).set({
            uid: uid,
            name: name,
            email: email,
            passwordHint: pass,
            status: 'pending',
            role: 'user',
            createdAt: Date.now(),
            lastLogin: null,
            ip: userIp,
            approvedAt: null,
            approvedBy: null
          }).then(() => {
            return db.ref('pendingRequests').push({
              uid: uid,
              name: name,
              email: email,
              password: pass,
              ip: userIp,
              requestedAt: Date.now()
            });
          });
        });
    })
    .then(() => {
      setStatus('regStatus', '', '');
      document.getElementById('pendingNote').style.display = 'block';
      auth.signOut();
    })
    .catch((err) => {
      setStatus('regStatus', err.message, 'error');
    });
}

// ---------- LOGIN ----------
function doLogin() {
  const email = document.getElementById('loginEmail').value.trim();
  const pass = document.getElementById('loginPass').value;

  if (!email || !pass) {
    setStatus('loginStatus', 'Enter email & password', 'error');
    return;
  }

  setStatus('loginStatus', 'Checking...', '');

  let loggedInUid = null;

  auth.signInWithEmailAndPassword(email, pass)
    .then((cred) => {
      loggedInUid = cred.user.uid;
      return db.ref('users/' + loggedInUid).once('value');
    })
    .then((snap) => {
      const user = snap.val();
      if (!user) {
        auth.signOut();
        setStatus('loginStatus', 'User record not found', 'error');
        return;
      }

      if (user.status === 'pending') {
        auth.signOut();
        setStatus('loginStatus', 'Account PENDING. Contact owner for Buy RAT access.', 'error');
        return;
      }
      if (user.status === 'banned' || user.status === 'rejected') {
        auth.signOut();
        setStatus('loginStatus', 'Account blocked / rejected.', 'error');
        return;
      }

      fetch('https://api.ipify.org?format=json')
        .then(r => r.json())
        .then(d => {
          db.ref('users/' + loggedInUid).update({
            lastLogin: Date.now(),
            ip: d.ip
          });
        })
        .catch(() => {
          db.ref('users/' + loggedInUid).update({ lastLogin: Date.now() });
        });

      if (user.role === 'admin') {
        window.location.href = 'dashboard.html';
      } else {
        window.location.href = 'dashboard.html';
      }
    })
    .catch((err) => {
      setStatus('loginStatus', err.message, 'error');
    });
}

auth.onAuthStateChanged((user) => {
  if (user && (window.location.pathname.endsWith('index.html') || window.location.pathname.endsWith('/') || window.location.pathname === '')) {
    db.ref('users/' + user.uid).once('value').then(snap => {
      const u = snap.val();
      if (u && u.status === 'approved') {
        window.location.href = 'dashboard.html';
      }
    });
  }
});
