(() => {
  const AUTH_KEY = 'sanketgym_auth_v1';
  const LS_KEY = 'ironpulse_vault_v1';
  const LAYOUT_KEY = 'sanketgym_home_layout_v1';

  function ensureDefaultUser() {
    let auth = null;
    try { auth = JSON.parse(localStorage.getItem(AUTH_KEY) || 'null'); } catch {}
    if (!auth || !auth.username) {
      auth = { username: 'sanket', password: '' };
      try { localStorage.setItem(AUTH_KEY, JSON.stringify(auth)); } catch {}
    }
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) {
        const st = JSON.parse(raw);
        let changed = false;
        if (!st.vaultKey || st.vaultKey === 'default_athlete') { st.vaultKey = auth.username; changed = true; }
        if (auth.password && st.cloudPassword !== auth.password) { st.cloudPassword = auth.password; changed = true; }
        if (changed) localStorage.setItem(LS_KEY, JSON.stringify(st));
      } else {
        localStorage.setItem(LS_KEY, JSON.stringify({ vaultKey: auth.username, cloudPassword: auth.password || '' }));
      }
    } catch {}
    return auth;
  }

  let currentAuth = ensureDefaultUser();
  function getAuth() {
    try { const a = JSON.parse(localStorage.getItem(AUTH_KEY) || 'null'); if (a && a.username) return a; } catch {}
    return currentAuth;
  }
  function updateUserBadges() {
    const u = getAuth().username || 'sanket';
    document.querySelectorAll('.sg-user-label').forEach((el) => { el.textContent = u; });
  }

  function openAccountModal() {
    const auth = getAuth();
    const backdrop = document.getElementById('modalBackdrop');
    const title = document.getElementById('modalTitle');
    const body = document.getElementById('modalBody');
    if (!backdrop || !title || !body) return;
    title.textContent = 'Account & User Sync';
    body.innerHTML = `<div class="sg-auth-card"><div class="sg-auth-badge">Active Profile: <strong>@${auth.username}</strong></div><p class="muted-text" style="margin:6px 0 12px;font-size:12.5px;line-height:1.45">Sign in with your username and password to store and sync your workouts privately in Neon Postgres. New usernames are created automatically.</p><label class="sg-field"><span>Username</span><input type="text" id="sgAuthUser" value="${auth.username}" placeholder="sanket" autocomplete="username" /></label><label class="sg-field"><span>Password (min 4 characters)</span><input type="password" id="sgAuthPass" value="${auth.password || ''}" placeholder="Enter or set password" autocomplete="current-password" /></label><div id="sgAuthMsg" class="sg-auth-msg"></div><div class="sg-auth-actions"><button class="btn-primary" id="sgAuthSubmit">Sign In / Save Account</button><button class="btn-ghost btn-sm" id="sgSwitchSanket">Default: sanket</button></div></div>`;
    backdrop.classList.remove('hidden');

    const msgEl = document.getElementById('sgAuthMsg');
    const userIn = document.getElementById('sgAuthUser');
    const passIn = document.getElementById('sgAuthPass');
    document.getElementById('sgSwitchSanket').addEventListener('click', () => { userIn.value = 'sanket'; passIn.focus(); });
    document.getElementById('sgAuthSubmit').addEventListener('click', async () => {
      const username = (userIn.value || 'sanket').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '_') || 'sanket';
      const password = passIn.value || '';
      if (password.length < 4) { msgEl.textContent = 'Please enter a password of at least 4 characters.'; msgEl.className = 'sg-auth-msg err'; return; }
      msgEl.textContent = 'Verifying with cloud database...'; msgEl.className = 'sg-auth-msg';
      try {
        const res = await fetch('/api/sync?action=login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password }) });
        const json = await res.json();
        if (!res.ok || !json.ok) { msgEl.textContent = json.error || 'Could not sign in. Check password.'; msgEl.className = 'sg-auth-msg err'; return; }
        const switchedUser = username !== getAuth().username;
        currentAuth = { username, password };
        localStorage.setItem(AUTH_KEY, JSON.stringify(currentAuth));
        if (switchedUser) {
          localStorage.setItem(LS_KEY, JSON.stringify({ vaultKey: username, cloudPassword: password }));
          try { indexedDB.deleteDatabase('ironpulse_vault_db'); } catch {}
        } else {
          try { const st = JSON.parse(localStorage.getItem(LS_KEY) || '{}'); st.vaultKey = username; st.cloudPassword = password; localStorage.setItem(LS_KEY, JSON.stringify(st)); } catch {}
        }
        msgEl.textContent = json.created ? `Account @${username} created! Syncing your data...` : `Signed in as @${username}! Loading your workouts...`;
        msgEl.className = 'sg-auth-msg ok';
        updateUserBadges();
        setTimeout(() => { location.reload(); }, 650);
      } catch (_) {
        currentAuth = { username, password };
        localStorage.setItem(AUTH_KEY, JSON.stringify(currentAuth));
        try { const st = JSON.parse(localStorage.getItem(LS_KEY) || '{}'); st.vaultKey = username; st.cloudPassword = password; localStorage.setItem(LS_KEY, JSON.stringify(st)); } catch {}
        msgEl.textContent = `Saved @${username} locally (offline mode).`; msgEl.className = 'sg-auth-msg ok';
        updateUserBadges();
      }
    });
  }

  const LAYOUTS = [
    { id: 'demo-split', label: '50/50 Demo', hint: 'Top 50% Form Photos · Bottom Left Muscle · Right Weight/Reps' },
    { id: 'classic', label: 'Classic', hint: 'Standard Muscle → Form Demo → Set Logger' },
    { id: 'visual-split', label: 'Visual Top', hint: 'Top Muscle + Demo Side-by-Side · Bottom Full Logger' },
    { id: 'fast-log', label: 'Fast Log', hint: 'Top Weight & Reps First · Bottom Visual Reference' }
  ];

  function setupCustomHomeLayouts() {
    const workoutTab = document.getElementById('tab-workout');
    const grid = workoutTab ? workoutTab.querySelector('.atlas-workout-grid') : null;
    const detailCol = grid ? grid.querySelector('.atlas-detail-col') : null;
    const stageCol = document.getElementById('inspectorPanel');
    const listCol = grid ? grid.querySelector('.atlas-list-col') : null;
    if (!grid || !detailCol || !stageCol || !listCol) return;

    if (!document.getElementById('demoFocusCard')) {
      const demoCard = document.createElement('div');
      demoCard.id = 'demoFocusCard'; demoCard.className = 'card sg-demo-card';
      const loggerCard = document.createElement('div');
      loggerCard.id = 'loggerFocusCard'; loggerCard.className = 'card sg-logger-card';
      [detailCol.querySelector('.inspector-top'), document.getElementById('inspDiagramMount'), detailCol.querySelector('.custom-img-row')].forEach((el) => { if (el) demoCard.appendChild(el); });
      [detailCol.querySelector('.kpi-row'), detailCol.querySelector('.set-logger-box'), detailCol.querySelector('.mini-chart-box')].forEach((el) => { if (el) loggerCard.appendChild(el); });
      detailCol.classList.add('sg-detail-contents');
      detailCol.appendChild(demoCard);
      detailCol.appendChild(loggerCard);
    }

    if (!document.getElementById('sgLayoutBar')) {
      const bar = document.createElement('div');
      bar.id = 'sgLayoutBar'; bar.className = 'sg-layout-bar';
      bar.innerHTML = `<span class="sg-layout-title">View:</span><div class="sg-layout-pills">${LAYOUTS.map((l) => `<button type="button" class="sg-layout-pill" data-layout="${l.id}" title="${l.hint}">${l.label}</button>`).join('')}</div>`;
      grid.parentNode.insertBefore(bar, grid);
      bar.querySelectorAll('.sg-layout-pill').forEach((btn) => { btn.addEventListener('click', () => applyLayout(btn.dataset.layout, true)); });
    }

    function applyLayout(layoutId, save) {
      const valid = LAYOUTS.some((l) => l.id === layoutId) ? layoutId : 'demo-split';
      grid.dataset.homeLayout = valid;
      document.querySelectorAll('.sg-layout-pill').forEach((b) => { b.classList.toggle('active', b.dataset.layout === valid); });
      if (save) { try { localStorage.setItem(LAYOUT_KEY, valid); } catch {} }
    }

    const isMobile = window.innerWidth < 1024;
    let savedLayout = '';
    try { savedLayout = localStorage.getItem(LAYOUT_KEY) || ''; } catch {}
    applyLayout(savedLayout || (isMobile ? 'demo-split' : 'classic'), false);
  }

  function injectUserButtons() {
    const topActions = document.querySelector('.topbar-actions');
    if (topActions && !document.getElementById('btnMobileUser')) {
      const btn = document.createElement('button');
      btn.id = 'btnMobileUser'; btn.className = 'icon-btn sg-user-pill'; btn.type = 'button'; btn.title = 'Switch User / Password';
      btn.innerHTML = `👤 <span class="sg-user-label">${getAuth().username}</span>`;
      btn.addEventListener('click', openAccountModal);
      topActions.insertBefore(btn, topActions.firstChild);
    }
    const sideNav = document.querySelector('.side-nav');
    if (sideNav && !document.getElementById('btnSideUser')) {
      const sBtn = document.createElement('button');
      sBtn.id = 'btnSideUser'; sBtn.className = 'side-btn'; sBtn.type = 'button';
      sBtn.innerHTML = `<span>👤</span> <span class="sg-user-label">${getAuth().username}</span>`;
      sBtn.addEventListener('click', openAccountModal);
      sideNav.appendChild(sBtn);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    injectUserButtons();
    setupCustomHomeLayouts();
    updateUserBadges();
  });
})();
