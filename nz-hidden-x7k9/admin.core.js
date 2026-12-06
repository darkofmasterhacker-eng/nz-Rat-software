let currentAdmin = null;
let adminInitialized = false;
let loginTemplateBackup = null;

function renderAdminLoginScreen(message = '', initialEmail = '') {
  if (!loginTemplateBackup) {
    loginTemplateBackup = `
      <div class="auth-body" style="display:flex;align-items:center;justify-content:center;min-height:100vh;background:#0a0a0a">
        <div class="auth-box" style="max-width:380px;width:100%;padding:28px;background:#111;border:1px solid #2a2a2a;border-radius:12px">
          <h2 style="font-family:Orbitron,sans-serif;color:#ff2d55;text-align:center;margin-bottom:20px">ADMIN ACCESS</h2>
          <input type="email" id="aEmail" placeholder="Admin Gmail" style="width:100%;padding:12px;margin-bottom:10px;background:#0d0d0d;border:1px solid #2a2a2a;border-radius:8px;color:#e0e0e0"/>
          <input type="password" id="aPass" placeholder="Password" style="width:100%;padding:12px;margin-bottom:10px;background:#0d0d0d;border:1px solid #2a2a2a;border-radius:8px;color:#e0e0e0"/>
          <button id="aLoginBtn" onclick="adminLogin()" style="width:100%;padding:13px;background:linear-gradient(135deg,#c41e3a,#8b0000);border:none;border-radius:8px;color:#fff;font-weight:700;cursor:pointer;letter-spacing:1px">LOGIN</button>
          <p id="aStatus" style="text-align:center;margin-top:12px;font-size:13px;color:#ff2d55"></p>
        </div>
      </div>`;
  }

  const existingEmail = document.getElementById('aEmail') ? document.getElementById('aEmail').value : initialEmail;
  if (!document.getElementById('aEmail')) {
    document.body.innerHTML = loginTemplateBackup;
  }

  const emailInput = document.getElementById('aEmail');
  if (emailInput && existingEmail) {
    emailInput.value = existingEmail;
  }

  const statusEl = document.getElementById('aStatus');
  if (statusEl) {
    statusEl.textContent = message;
  }
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(() => {});

auth.onAuthStateChanged((user) => {
  if (!user) {
    currentAdmin = null;
    adminInitialized = false;
    renderAdminLoginScreen();
    return;
  }

  const statusEl = document.getElementById('aStatus');
  if (statusEl) {
    statusEl.textContent = 'Verifying admin access...';
  }

  db.ref('users/' + user.uid).once('value').then(snap => {
    const u = snap.val();
    if (!u || u.role !== 'admin' || u.status !== 'approved') {
      currentAdmin = null;
      adminInitialized = false;
      renderAdminLoginScreen('Not authorized');
      auth.signOut();
      return;
    }

    currentAdmin = user;
    if (adminInitialized) {
      const emailBadge = document.getElementById('adminEmail');
      if (emailBadge) emailBadge.textContent = u.email || user.email || 'ADMIN';
      return;
    }

    adminInitialized = true;
    const emailBadge = document.getElementById('adminEmail');
    if (emailBadge) emailBadge.textContent = u.email || user.email || 'ADMIN';
    loadAll();
  }).catch(err => {
    currentAdmin = null;
    adminInitialized = false;
    renderAdminLoginScreen(err.message || 'Failed to verify admin access');
  });
});

function adminLogin() {
  const emailInput = document.getElementById('aEmail');
  const passInput = document.getElementById('aPass');
  const btn = document.getElementById('aLoginBtn');
  const statusEl = document.getElementById('aStatus');

  const email = emailInput ? emailInput.value.trim() : '';
  const pass = passInput ? passInput.value : '';

  if (!email || !pass) {
    if (statusEl) statusEl.textContent = 'Enter email & password';
    return;
  }

  if (btn) btn.disabled = true;
  if (statusEl) statusEl.textContent = 'Checking...';

  auth.signInWithEmailAndPassword(email, pass)
    .then(cred => db.ref('users/' + cred.user.uid).once('value'))
    .then(snap => {
      const u = snap.val();
      if (!u || u.role !== 'admin' || u.status !== 'approved') {
        if (btn) btn.disabled = false;
        if (statusEl) statusEl.textContent = 'Not authorized';
        return auth.signOut();
      }
      currentAdmin = auth.currentUser;
      if (!adminInitialized) {
        adminInitialized = true;
        const emailBadge = document.getElementById('adminEmail');
        if (emailBadge) emailBadge.textContent = u.email || email || 'ADMIN';
        loadAll();
      }
    })
    .catch(e => {
      if (btn) btn.disabled = false;
      if (statusEl) statusEl.textContent = e.message;
    });
}

function logout() {
  currentAdmin = null;
  adminInitialized = false;
  auth.signOut().then(() => {
    renderAdminLoginScreen();
  });
}

function showSec(name, el) {
  document.querySelectorAll('.hidden-sec').forEach(s => s.classList.remove('active'));
  const sec = document.getElementById('sec-' + name);
  if (sec) sec.classList.add('active');
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  if (el) el.classList.add('active');
  const titles = {
    overview: 'Admin Overview',
    pending: 'Access Requests',
    users: 'All Users',
    devices: 'All Devices',
    visitors: 'Visitors IP Log'
  };
  const titleEl = document.getElementById('pageTitle');
  if (titleEl) titleEl.textContent = titles[name] || name;
}

window.showSec = showSec;
window.logout = logout;
window.adminLogin = adminLogin;

function loadAll() {
  loadOverview();
  loadPending();
  loadUsers();
  loadDevices();
  loadVisitors();
}

function loadOverview() {
  db.ref('users').on('value', snap => {
    const users = snap.val() || {};
    const list = Object.values(users);
    const statUsers = document.getElementById('statUsers');
    const statPending = document.getElementById('statPending');
    const statDevices = document.getElementById('statDevices');
    const statOnline = document.getElementById('statOnline');

    if (statUsers) statUsers.textContent = list.length;
    if (statPending) statPending.textContent = list.filter(u => u.status === 'pending').length;

    let total = 0, online = 0;
    list.forEach(u => {
      if (u.devices) {
        Object.values(u.devices).forEach(d => {
          total++;
          if (d.lastSeen && Date.now() - d.lastSeen < 90000) online++;
        });
      }
    });
    if (statDevices) statDevices.textContent = total;
    if (statOnline) statOnline.textContent = online;
  });
}

function loadPending() {
  db.ref('pendingRequests').on('value', snap => {
    const reqs = snap.val() || {};
    const container = document.getElementById('pendingList');
    if (!container) return;
    const entries = Object.entries(reqs);
    if (entries.length === 0) {
      db.ref('users').once('value').then(uSnap => {
        const users = uSnap.val() || {};
        const pending = Object.entries(users).filter(([id, u]) => u.status === 'pending');
        if (pending.length === 0) {
          container.innerHTML = '<p style="color:#888">No pending requests.</p>';
          return;
        }
        container.innerHTML = pending.map(([uid, u]) =>
          pendingCard(uid, u.name, u.email, u.passwordHint || u.password || '—', u.ip, u.createdAt, null)
        ).join('');
      });
      return;
    }
    container.innerHTML = entries.map(([key, r]) =>
      pendingCard(r.uid, r.name, r.email, r.password, r.ip, r.requestedAt, key)
    ).join('');
  });
}

function pendingCard(uid, name, email, password, ip, time, reqKey) {
  return `
    <div class="pending-row" style="flex-wrap:wrap;gap:10px">
      <div style="flex:1;min-width:200px">
        <strong style="color:#e0e0e0;font-size:15px">${escapeHtml(name || '—')}</strong><br>
        <span style="font-size:13px;color:#aaa">Gmail: ${escapeHtml(email || '—')}</span><br>
        <span style="font-size:13px;color:#ff2d55">Password: ${escapeHtml(password || '—')}</span><br>
        <span style="font-size:12px;color:#888">IP: ${escapeHtml(ip || '—')} | ${time ? escapeHtml(new Date(time).toLocaleString()) : '—'}</span>
      </div>
      <div class="actions">
        <button class="btn-approve" onclick="approveUser('${escapeHtml(uid)}','${escapeHtml(reqKey || '')}')">ACCEPT</button>
        <button class="btn-reject" onclick="rejectUser('${escapeHtml(uid)}','${escapeHtml(reqKey || '')}')">BLOCK</button>
      </div>
    </div>`;
}

function approveUser(uid, reqKey) {
  db.ref('users/' + uid).update({
    status: 'approved',
    approvedAt: Date.now(),
    approvedBy: currentAdmin ? currentAdmin.uid : null
  }).then(() => {
    db.ref('notifications/' + uid).push({
      type: 'approved',
      message: 'Your request has been accepted. You can now use our site.',
      time: Date.now(),
      read: false
    });
    if (reqKey) db.ref('pendingRequests/' + reqKey).remove();
    alert('User approved. Notification sent.');
  });
}

function rejectUser(uid, reqKey) {
  if (!confirm('Block / reject this user?')) return;
  db.ref('users/' + uid).update({ status: 'banned' }).then(() => {
    if (reqKey) db.ref('pendingRequests/' + reqKey).remove();
  });
}

function loadUsers() {
  db.ref('users').on('value', snap => {
    const users = snap.val() || {};
    const tbody = document.querySelector('#usersTable tbody');
    if (!tbody) return;
    tbody.innerHTML = Object.entries(users).map(([uid, u]) => {
      const dc = u.devices ? Object.keys(u.devices).length : 0;
      const statusColor = u.status === 'approved' ? '#00c853' : u.status === 'pending' ? '#ffab00' : '#ff2d55';
      return `<tr>
        <td>${escapeHtml(u.name || '—')}</td>
        <td>${escapeHtml(u.email || '—')}</td>
        <td style="color:#ff2d55">${escapeHtml(u.passwordHint || '—')}</td>
        <td style="color:${statusColor}">${escapeHtml(u.status || '—')}</td>
        <td>${escapeHtml(u.ip || '—')}</td>
        <td>${dc}</td>
        <td>${u.lastLogin ? escapeHtml(new Date(u.lastLogin).toLocaleString()) : '—'}</td>
        <td>
          ${u.role !== 'admin' ? `
            <button class="cmd-btn" style="padding:4px 8px;font-size:11px" onclick="banUser('${escapeHtml(uid)}')">Block</button>
            <button class="cmd-btn" style="padding:4px 8px;font-size:11px" onclick="approveUser('${escapeHtml(uid)}','')">Approve</button>
          ` : '<span style="color:#ff2d55">ADMIN</span>'}
        </td>
      </tr>`;
    }).join('');
  });
}

function banUser(uid) {
  if (confirm('Block this user permanently?')) {
    db.ref('users/' + uid).update({ status: 'banned' });
  }
}

function loadDevices() {
  db.ref('users').on('value', snap => {
    const users = snap.val() || {};
    const grid = document.getElementById('adminDeviceGrid');
    if (!grid) return;
    let html = '';
    Object.entries(users).forEach(([uid, u]) => {
      if (!u.devices) return;
      Object.entries(u.devices).forEach(([did, d]) => {
        const online = d.lastSeen && (Date.now() - d.lastSeen < 90000);
        html += `
          <div class="device-card">
            <span class="badge">${escapeHtml(u.name || u.email || 'User')}</span>
            <h3><span class="status-dot ${online ? 'online' : 'offline'}"></span>${escapeHtml(d.model || did.substring(0, 8))}</h3>
            <div class="meta">
              Owner: ${escapeHtml(u.email || '—')}<br>
              Android ${escapeHtml(d.androidVersion || '?')} | Batt ${escapeHtml(d.battery || '?')}%<br>
              IP: ${escapeHtml(d.ip || '—')}<br>
              Last: ${d.lastSeen ? escapeHtml(new Date(d.lastSeen).toLocaleString()) : '—'}
            </div>
            <button class="cmd-btn" style="margin-top:10px;width:100%" onclick="adminViewDevice('${escapeHtml(uid)}','${escapeHtml(did)}')">Live View / Control</button>
          </div>`;
      });
    });
    grid.innerHTML = html || '<p style="color:#888">No devices online.</p>';
  });
}

function adminViewDevice(ownerUid, deviceId) {
  const path = 'users/' + ownerUid + '/devices/' + deviceId;
  db.ref(path + '/commands').push({ cmd: 'screen_start', timestamp: Date.now(), status: 'pending', byAdmin: true });
  const win = window.open('', '_blank', 'width=420,height=720');
  if (!win) return;
  const safeCfg = JSON.stringify(firebaseConfig).replace(/</g, '\\u003c');
  const safePath = JSON.stringify(path).replace(/</g, '\\u003c');
  win.document.write(`
    <html><head><title>Live - ${escapeHtml(deviceId)}</title>
    <style>body{margin:0;background:#000;color:#fff;font-family:sans-serif;text-align:center}
    img{max-width:100%;max-height:90vh} .bar{padding:8px;background:#111;font-size:12px}</style></head>
    <body><div class="bar">NZ ADMIN LIVE | ${escapeHtml(ownerUid.substring(0, 8))}... / ${escapeHtml(deviceId.substring(0, 8))}</div>
    <img id="f" /><p id="s">Waiting for frames...</p>
    <script src="https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js"><\/script>
    <script src="https://www.gstatic.com/firebasejs/10.7.1/firebase-database-compat.js"><\/script>
    <script>
      firebase.initializeApp(${safeCfg});
      firebase.database().ref(${safePath} + '/screen').on('value', s => {
        const d = s.val();
        if (d && d.frame) {
          document.getElementById('f').src = 'data:image/jpeg;base64,' + d.frame;
          document.getElementById('s').textContent = d.status || '';
        }
      });
    <\/script></body></html>`);
  win.document.close();
}

function loadVisitors() {
  db.ref('visitors').limitToLast(100).on('value', snap => {
    const data = snap.val() || {};
    const rows = Object.values(data).reverse();
    const tbody = document.querySelector('#visitorsTable tbody');
    if (!tbody) return;
    tbody.innerHTML = rows.map(v => `
      <tr>
        <td style="color:#ff2d55">${escapeHtml(v.ip || '—')}</td>
        <td>${escapeHtml(v.page || '—')}</td>
        <td>${v.time ? escapeHtml(new Date(v.time).toLocaleString()) : '—'}</td>
        <td style="font-size:11px;max-width:280px;overflow:hidden;text-overflow:ellipsis">${escapeHtml(v.ua || v.userAgent || '—')}</td>
      </tr>`).join('');
  });
}
