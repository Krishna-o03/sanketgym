(function () {
  const KEY = 'sg_extra_settings_v1';
  const DEFAULTS = { fontScale: 1, compact: false, highContrast: false };

  function loadSettings() {
    try {
      return Object.assign({}, DEFAULTS, JSON.parse(localStorage.getItem(KEY) || '{}'));
    } catch (e) {
      return Object.assign({}, DEFAULTS);
    }
  }

  function saveSettings(s) {
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
  }

  function applySettings(s) {
    const scale = Math.min(1.3, Math.max(0.8, Number(s.fontScale) || 1));
    document.documentElement.style.setProperty('--sg-font-scale', String(scale));
    document.body.classList.toggle('sg-font-scaled', Math.abs(scale - 1) > 0.005);
    document.body.classList.toggle('sg-compact-cards', !!s.compact);
    document.body.classList.toggle('sg-high-contrast', !!s.highContrast);
  }

  function openExtraSettingsModal() {
    let backdrop = document.getElementById('sgExtraSettingsBackdrop');
    if (backdrop) backdrop.remove();

    const state = loadSettings();
    const pct = Math.round((state.fontScale || 1) * 100);

    backdrop = document.createElement('div');
    backdrop.id = 'sgExtraSettingsBackdrop';
    backdrop.className = 'modal-backdrop';
    backdrop.style.cssText = 'display:flex;align-items:flex-end;justify-content:center;z-index:10000;padding:0;';
    backdrop.innerHTML = `
      <div class="modal-card" style="width:100%;max-width:480px;border-radius:18px 18px 0 0;padding:16px 16px calc(18px + env(safe-area-inset-bottom));background:#12151c;border:1px solid var(--border);max-height:88dvh;overflow-y:auto;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
          <h3 style="margin:0;font-size:16px;">🎛️ Extra Display Settings</h3>
          <button type="button" id="sgExClose" class="icon-btn" style="width:32px;height:32px;">✕</button>
        </div>

        <div style="margin-bottom:14px;padding:12px;border-radius:12px;background:#0c0f15;border:1px solid var(--border);">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <strong style="font-size:13px;">🔤 App Font Size</strong>
            <span id="sgFontPctLabel" style="font-size:12px;color:var(--red);font-weight:700;">${pct}%</span>
          </div>
          <input id="sgFontSlider" type="range" min="80" max="130" step="2" value="${pct}" style="width:100%;accent-color:var(--red);margin-bottom:10px;" />
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;">
            <button type="button" class="sg-fs-btn" data-scale="0.86" style="padding:7px 4px;border-radius:8px;border:1px solid var(--border);background:#171b24;color:#fff;font-size:11px;">Small</button>
            <button type="button" class="sg-fs-btn" data-scale="1" style="padding:7px 4px;border-radius:8px;border:1px solid var(--border);background:#171b24;color:#fff;font-size:11px;">Normal</button>
            <button type="button" class="sg-fs-btn" data-scale="1.12" style="padding:7px 4px;border-radius:8px;border:1px solid var(--border);background:#171b24;color:#fff;font-size:11px;">Large</button>
            <button type="button" class="sg-fs-btn" data-scale="1.24" style="padding:7px 4px;border-radius:8px;border:1px solid var(--border);background:#171b24;color:#fff;font-size:11px;">XL</button>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:14px;">
          <label style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-radius:10px;background:#0c0f15;border:1px solid var(--border);font-size:13px;">
            <span>📱 Compact Cards (fit more on screen)</span>
            <input type="checkbox" id="sgExCompact" ${state.compact ? 'checked' : ''} style="width:18px;height:18px;accent-color:var(--red);" />
          </label>
          <label style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-radius:10px;background:#0c0f15;border:1px solid var(--border);font-size:13px;">
            <span>☀️ High-Contrast Labels</span>
            <input type="checkbox" id="sgExContrast" ${state.highContrast ? 'checked' : ''} style="width:18px;height:18px;accent-color:var(--red);" />
          </label>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <button type="button" id="sgExReset" style="padding:10px;border-radius:10px;border:1px solid var(--border);background:#171b24;color:#fff;font-size:12px;">↺ Reset Defaults</button>
          <button type="button" id="sgExRefreshCache" style="padding:10px;border-radius:10px;border:1px solid var(--red);background:rgba(255,59,48,0.16);color:#fff;font-size:12px;">⚡ Refresh Latest App</button>
        </div>
      </div>
    `;

    document.body.appendChild(backdrop);

    const slider = backdrop.querySelector('#sgFontSlider');
    const lbl = backdrop.querySelector('#sgFontPctLabel');
    const updateScale = (val) => {
      state.fontScale = val;
      lbl.textContent = Math.round(val * 100) + '%';
      slider.value = Math.round(val * 100);
      saveSettings(state);
      applySettings(state);
    };

    slider.addEventListener('input', () => updateScale(Number(slider.value) / 100));
    backdrop.querySelectorAll('.sg-fs-btn').forEach((btn) => {
      btn.addEventListener('click', () => updateScale(Number(btn.dataset.scale)));
    });
    backdrop.querySelector('#sgExCompact').addEventListener('change', (e) => {
      state.compact = e.target.checked; saveSettings(state); applySettings(state);
    });
    backdrop.querySelector('#sgExContrast').addEventListener('change', (e) => {
      state.highContrast = e.target.checked; saveSettings(state); applySettings(state);
    });
    backdrop.querySelector('#sgExReset').addEventListener('click', () => {
      Object.assign(state, DEFAULTS);
      saveSettings(state);
      applySettings(state);
      openExtraSettingsModal();
    });
    backdrop.querySelector('#sgExRefreshCache').addEventListener('click', async () => {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      location.reload();
    });
    backdrop.querySelector('#sgExClose').addEventListener('click', () => backdrop.remove());
    backdrop.addEventListener('click', (e) => { if (e.target === backdrop) backdrop.remove(); });
  }

  function injectButtons() {
    const actions = document.querySelector('.topbar-actions');
    if (actions && !document.getElementById('sgExtraSettingsBtn')) {
      const btn = document.createElement('button');
      btn.id = 'sgExtraSettingsBtn';
      btn.className = 'sg-top-pill';
      btn.type = 'button';
      btn.title = 'Extra Settings (Font Size & Display)';
      btn.textContent = '🎛️';
      btn.addEventListener('click', openExtraSettingsModal);
      actions.appendChild(btn);
    }
    const sideNav = document.querySelector('.side-nav');
    if (sideNav && !document.getElementById('sgSideExtraBtn')) {
      const sb = document.createElement('button');
      sb.id = 'sgSideExtraBtn';
      sb.className = 'side-btn';
      sb.type = 'button';
      sb.innerHTML = '<span>🎛️</span> Font & Display';
      sb.addEventListener('click', openExtraSettingsModal);
      sideNav.appendChild(sb);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    applySettings(loadSettings());
    injectButtons();
    setTimeout(injectButtons, 250);
  });
})();
