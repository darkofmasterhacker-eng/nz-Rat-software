let currentAdmin = null;
let adminPageInitialized = false;
let activeDeviceFilterUid = null;
let devicesListenerAttached = false;

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

auth.onAuthStateChanged((user) => {
  if (!user) {
    currentAdmin = null;
    adminPageInitialized = false;
    window.location.href = 'index.html';
    return;
  }
  db.ref('users/' + user.uid).once('value').then(snap => {
    const u = snap.val();
    if (!u || u.role !== 'admin' || u.status !== 'approved') {
      currentAdmin = null;
      adminPageInitialized = false;
      auth.signOut().then(() => {
        window.location.href = 'index.html';
      });
      return;
    }
    currentAdmin = user;
    if (!adminPageInitialized) {
      adminPageInitialized = true;
      loadOverview();
      loadPending();
      loadAllUsers();
      loadAllDevices();
    }
  }).catch(() => {
    window.location.href = 'index.html';
  });
});

function logout() {
  currentAdmin = null;
  adminPageInitialized = false;
  auth.signOut().then(() => {
    window.location.href = 'index.html';
  });
}

function showAdminSec(name, el) {
  document.querySelectorAll('[id^="asec-"]').forEach(elSec => elSec.classList.add('hidden'));
  const targetSec = document.getElementById('asec-' + name);
  if (targetSec) targetSec.classList.remove('hidden');
  document.querySelectorAll('.nav-item').forEach(navEl => navEl.classList.remove('active'));
  const targetNav = el || (typeof event !== 'undefined' && event && event.currentTarget) || null;
  if (targetNav) targetNav.classList.add('active');
  const titles = {
    overview: 'Admin Overview',
    pending: 'Pending Approvals',
    users: 'All Users',
    devices: 'All Devices'
  };
  const titleEl = document.getElementById('adminTitle');
  if (titleEl) titleEl.textContent = titles[name] || name;
}

// ---------- OVERVIEW ----------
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

    let totalDevices = 0;
    let online = 0;
    list.forEach(u => {
      if (u.devices) {
        Object.values(u.devices).forEach(d => {
          totalDevices++;
          if (d.lastSeen && Date.now() - d.lastSeen < 60000) online++;
        });
      }
    });
    if (statDevices) statDevices.textContent = totalDevices;
    if (statOnline) statOnline.textContent = online;
  });
}

// ---------- PENDING ----------
function loadPending() {
  db.ref('users').on('value', snap => {
    const users = snap.val() || {};
    const pending = Object.entries(users).filter(([id, u]) => u.status === 'pending');
    const container = document.getElementById('pendingList');
    if (!container) return;
    if (pending.length === 0) {
      container.innerHTML = '<p style="color:#888">No pending requests.</p>';
      return;
    }
    container.innerHTML = pending.map(([uid, u]) => `
      <div class="pending-row">
        <div>
          <strong style="color:#e0e0e0">${escapeHtml(u.name || '—')}</strong><br>
          <span style="font-size:13px;color:#888">${escapeHtml(u.email || '—')}</span><br>
          <span style="font-size:12px;color:#555">Requested: ${u.createdAt ? escapeHtml(new Date(u.createdAt).toLocaleString()) : '—'}</span>
        </div>
        <div class="actions">
          <button class="btn-approve" onclick="approveUser('${escapeHtml(uid)}')">APPROVE</button>
          <button class="btn-reject" onclick="rejectUser('${escapeHtml(uid)}')">REJECT</button>
        </div>
      </div>
    `).join('');
  });
}

function approveUser(uid) {
  db.ref('users/' + uid).update({ status: 'approved' })
    .then(() => {
      db.ref('pendingRequests').orderByChild('uid').equalTo(uid).once('value', snap => {
        snap.forEach(child => child.ref.remove());
      });
    });
}

function rejectUser(uid) {
  db.ref('users/' + uid).update({ status: 'banned' });
  db.ref('pendingRequests').orderByChild('uid').equalTo(uid).once('value', snap => {
    snap.forEach(child => child.ref.remove());
  });
}

function loadAllUsers() {
  db.ref('users').on('value', snap => {
    const users = snap.val() || {};
    const tbody = document.querySelector('#usersTable tbody');
    if (!tbody) return;
    tbody.innerHTML = Object.entries(users).map(([uid, u]) => {
      const deviceCount = u.devices ? Object.keys(u.devices).length : 0;
      const statusColor = u.status === 'approved' ? '#00c853' : u.status === 'pending' ? '#ffab00' : '#ff2d55';
      return `
        <tr>
          <td>${escapeHtml(u.name || '—')}</td>
          <td>${escapeHtml(u.email || '—')}</td>
          <td><span style="color:${statusColor}">${escapeHtml(u.status || '—')}</span></td>
          <td>${escapeHtml(u.ip || '—')}</td>
          <td>${deviceCount}</td>
          <td>${u.lastLogin ? escapeHtml(new Date(u.lastLogin).toLocaleString()) : '—'}</td>
          <td>
            ${u.role !== 'admin' ? `
              <button class="cmd-btn" style="padding:4px 8px;font-size:11px" onclick="banUser('${escapeHtml(uid)}')">Ban</button>
              <button class="cmd-btn" style="padding:4px 8px;font-size:11px" onclick="viewUserDevices('${escapeHtml(uid)}')">Devices</button>
            ` : '<span style="color:#ff2d55">ADMIN</span>'}
          </td>
        </tr>`;
    }).join('');
  });
}

function banUser(uid) {
  if (confirm('Ban this user?')) {
    db.ref('users/' + uid).update({ status: 'banned' });
  }
}

function viewUserDevices(uid) {
  activeDeviceFilterUid = uid || null;
  const navEl = document.querySelector('.nav-item[data-sec="devices"]');
  showAdminSec('devices', navEl);
  loadAllDevices(uid);
}

function renderDevicesGrid(users, filterUid) {
  const grid = document.getElementById('adminDeviceGrid');
  if (!grid) return;
  let html = '';
  Object.entries(users).forEach(([uid, u]) => {
    if (filterUid && uid !== filterUid) return;
    if (!u.devices) return;
    Object.entries(u.devices).forEach(([did, d]) => {
      const online = d.lastSeen && (Date.now() - d.lastSeen < 60000);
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
          <button class="cmd-btn" style="margin-top:10px;width:100%" onclick="adminTakeDevice('${escapeHtml(uid)}','${escapeHtml(did)}')">Take Control</button>
        </div>`;
    });
  });
  grid.innerHTML = html || '<p style="color:#888">No devices found.</p>';
}

function loadAllDevices(filterUid) {
  if (typeof filterUid !== 'undefined') {
    activeDeviceFilterUid = filterUid;
  }
  if (!devicesListenerAttached) {
    devicesListenerAttached = true;
    db.ref('users').on('value', snap => {
      renderDevicesGrid(snap.val() || {}, activeDeviceFilterUid);
    });
  } else {
    db.ref('users').once('value').then(snap => {
      renderDevicesGrid(snap.val() || {}, activeDeviceFilterUid);
    });
  }
}

function adminTakeDevice(ownerUid, deviceId) {
  alert('Admin takeover: device ' + deviceId + ' of user ' + ownerUid + '\nOpen dashboard as that user or use console to send commands.');
  db.ref('users/' + ownerUid + '/devices/' + deviceId + '/commands').push({
    cmd: 'get_info',
    timestamp: Date.now(),
    status: 'pending',
    byAdmin: true
  });
}
