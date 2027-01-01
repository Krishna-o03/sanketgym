const localDay = (d = new Date()) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
// IronPulse Main Application Controller (IndexedDB + localStorage + Optional Netlify DB Cloud Sync)
(() => {
  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const DB_NAME = 'ironpulse_vault_db';
  const STORE_NAME = 'state_store';
  const LS_KEY = 'ironpulse_vault_v1';

  const ROUTINE_TEMPLATES = {
    ppl: {
      name: 'Push / Pull / Legs (6-Day)',
      plan: {
        Monday: ['Barbell Bench Press', 'Incline Dumbbell Press', 'Cable High-to-Low Fly', 'Standing Barbell Overhead Press', 'Dumbbell Lateral Raise', 'Cable Rope Tricep Pushdown'],
        Tuesday: ['Pull-Up', 'Barbell Bent-Over Row', 'Wide-Grip Lat Pulldown', 'Seated Cable Row', 'Cable Face Pull', 'EZ-Bar Bicep Curl'],
        Wednesday: ['Barbell Back Squat', 'Romanian Deadlift (Barbell)', '45-Degree Leg Press', 'Seated Leg Curl Machine', 'Leg Extension Machine', 'Standing Calf Raise Machine'],
        Thursday: ['Incline Barbell Bench Press', 'Hammer Strength Iso-Lateral Chest Press', 'Pec Deck Fly Machine', 'Seated Dumbbell Shoulder Press', 'Cable Single-Arm Lateral Raise', 'Overhead Cable Tricep Extension'],
        Friday: ['Weighted Chin-Up', 'Chest-Supported T-Bar Row Machine', 'Single-Arm Dumbbell Row', 'Hammer Strength Iso-Lateral High Row', 'Reverse Pec Deck Fly', 'Incline Dumbbell Curl'],
        Saturday: ['Hack Squat Machine', 'Barbell Hip Thrust', 'Bulgarian Split Squat (Dumbbell)', 'Lying Leg Curl Machine', 'Seated Calf Raise Machine', 'Hanging Leg Raise'],
        Sunday: ['World\'s Greatest Stretch', 'Cat-Cow Spine Mobility', 'Treadmill Incline Walk']
      }
    },
    upper_lower: {
      name: 'Upper / Lower Split (4-Day)',
      plan: {
        Monday: ['Barbell Bench Press', 'Barbell Bent-Over Row', 'Seated Dumbbell Shoulder Press', 'Wide-Grip Lat Pulldown', 'EZ-Bar Bicep Curl', 'Cable Rope Tricep Pushdown'],
        Tuesday: ['Barbell Back Squat', 'Romanian Deadlift (Barbell)', 'Leg Extension Machine', 'Seated Leg Curl Machine', 'Standing Calf Raise Machine', 'Cable Crunch'],
        Wednesday: ['Treadmill Incline Walk', 'World\'s Greatest Stretch'],
        Thursday: ['Incline Dumbbell Press', 'Hammer Strength Iso-Lateral Low Row', 'Dumbbell Lateral Raise', 'Cable Face Pull', 'Dumbbell Hammer Curl', 'Parallel Bar Tricep Dip'],
        Friday: ['Conventional Deadlift', '45-Degree Leg Press', 'Bulgarian Split Squat (Dumbbell)', 'Lying Leg Curl Machine', 'Hanging Leg Raise'],
        Saturday: ['Assault Air Bike Intervals'],
        Sunday: ['Cat-Cow Spine Mobility', '90/90 Hip Mobility Switch']
      }
    },
    bro_split: {
      name: 'Classic 5-Day Bodypart Split',
      plan: {
        Monday: ['Barbell Bench Press', 'Incline Dumbbell Press', 'Hammer Strength Iso-Lateral Decline Press', 'Pec Deck Fly Machine', 'Cable Low-to-High Fly'],
        Tuesday: ['Pull-Up', 'Barbell Bent-Over Row', 'Wide-Grip Lat Pulldown', 'Seated Cable Row', 'Straight-Arm Cable Pulldown', '45-Degree Back Extension'],
        Wednesday: ['Standing Barbell Overhead Press', 'Dumbbell Lateral Raise', 'Reverse Pec Deck Fly', 'Barbell Shrug', 'Cable Face Pull'],
        Thursday: ['Barbell Back Squat', '45-Degree Leg Press', 'Romanian Deadlift (Barbell)', 'Leg Extension Machine', 'Lying Leg Curl Machine', 'Standing Calf Raise Machine'],
        Friday: ['Barbell Bicep Curl', 'Preacher Curl Machine', 'Dumbbell Hammer Curl', 'Close-Grip Barbell Bench Press', 'Skull Crusher (EZ-Bar)', 'Cable Rope Tricep Pushdown'],
        Saturday: ['Cable Crunch', 'Hanging Leg Raise', 'StairMaster StepMill'],
        Sunday: ['World\'s Greatest Stretch']
      }
    },
    full_body: {
      name: 'Full Body Strength (3-Day)',
      plan: {
        Monday: ['Barbell Back Squat', 'Barbell Bench Press', 'Barbell Bent-Over Row', 'Dumbbell Lateral Raise', 'Plank'],
        Tuesday: ['Treadmill Incline Walk'],
        Wednesday: ['Conventional Deadlift', 'Standing Barbell Overhead Press', 'Pull-Up', 'Dumbbell Walking Lunge', 'Cable Rope Tricep Pushdown'],
        Thursday: ['Rowing Machine (Concept2)'],
        Friday: ['Front Squat (Barbell)', 'Incline Dumbbell Press', 'Seated Cable Row', 'Barbell Hip Thrust', 'EZ-Bar Bicep Curl'],
        Saturday: ['World\'s Greatest Stretch'],
        Sunday: []
      }
    }
  };

  let state = {
    activeDay: DAYS[(new Date().getDay() + 6) % 7],
    weeklyPlan: structuredClone(ROUTINE_TEMPLATES.ppl.plan),
    customExercises: [],
    customImages: {},
    logs: [],
    bodyMetrics: [],
    cloudPassword: '',
    vaultKey: 'default_athlete'
  };

  let activeExercise = null;
  let currentTab = 'workout';
  let inspectorReturnTab = null;
  let inspectorReturnScroll = 0;
  let isHandlingPopstate = false;
  let activeAnatomyView = 'front';
  let showPhysics = false;
  let showOverlay = true;
  let showBones = false;
  let bodyStyle = 'gray';
  let showJoints = false;
  let autoRotate = false;
  let physPhasePct = 50;
  let explorerView = 'front';
  let explorerMuscle = null;
  let draftSets = [];
  let editingLogId = null;
  let restSeconds = 90;
  let restTimerId = null;

  // --- IndexedDB + localStorage Dual Persistence ---
  function openDB() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) return resolve(null);
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE_NAME);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function loadLocalState() {
    try {
      const db = await openDB();
      if (db) {
        const val = await new Promise((res) => {
          const tx = db.transaction(STORE_NAME, 'readonly');
          const req = tx.objectStore(STORE_NAME).get('vault');
          req.onsuccess = () => res(req.result);
          req.onerror = () => res(null);
        });
        if (val) return val;
      }
    } catch (_) {}
    try {
      const raw = localStorage.getItem(LS_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  let isSyncingFromCloud = false;
  let lastCloudProvider = 'vercel-db';
  let cloudPushTimer = null;

  function scheduleCloudPush(delayMs = 400) {
    if (isSyncingFromCloud) return;
    clearTimeout(cloudPushTimer);
    cloudPushTimer = setTimeout(() => {
      syncWithCloud('push');
    }, delayMs);
  }

  async function saveLocalState(skipPush = false) {
    if (!skipPush && !isSyncingFromCloud) {
      state.weeklyPlanUpdatedAt = Date.now();
    }
    try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (_) {}
    try {
      const db = await openDB();
      if (db) {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(state, 'vault');
      }
    } catch (_) {}
    if (!skipPush && !isSyncingFromCloud) {
      scheduleCloudPush(400);
    }
  }

  // --- Optional Netlify DB Cloud Sync ---
  let hasCompletedInitialPull = false;

  function mergeByKey(localArr, cloudArr, keyFn) {
    const map = new Map();
    (Array.isArray(cloudArr) ? cloudArr : []).forEach((item) => {
      if (item) map.set(keyFn(item), item);
    });
    (Array.isArray(localArr) ? localArr : []).forEach((item) => {
      if (item) map.set(keyFn(item), item);
    });
    return Array.from(map.values());
  }

  function getActiveUserKey() {
    return String(state.vaultKey || 'sanket').trim().toLowerCase() || 'sanket';
  }

  function mergeDietObjects(localDiet, cloudDiet) {
    if (!localDiet && !cloudDiet) return null;
    if (!localDiet) return cloudDiet;
    if (!cloudDiet) return localDiet;
    const mergedLogs = { ...(cloudDiet.logs || {}) };
    Object.entries(localDiet.logs || {}).forEach(([day, arr]) => {
      const existing = Array.isArray(mergedLogs[day]) ? mergedLogs[day] : [];
      const incoming = Array.isArray(arr) ? arr : [];
      mergedLogs[day] = mergeByKey(incoming, existing, (x) => x.uid || `${x.id}|${x.meal}|${x.name}`);
    });
    const mergedCustom = mergeByKey(localDiet.customFoods, cloudDiet.customFoods, (f) => f.id || f.name);
    return {
      ...cloudDiet,
      ...localDiet,
      logs: mergedLogs,
      customFoods: mergedCustom
    };
  }

  // Auto-sync whenever Diet, Weekly Meal Planner, Theme/Language, or Font Settings change
  (function hookExtraStorageSync() {
    if (window.__sgStorageHooked) return;
    window.__sgStorageHooked = true;
    const origSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) {
      origSetItem.apply(this, arguments);
      if (!isSyncingFromCloud && typeof k === 'string' && (
        k.startsWith('sanketgym_diet_v1_') ||
        k.startsWith('sanketgym_weekplan_v1_') ||
        k === 'sanketgym_power_prefs_v1' ||
        k === 'sg_extra_settings_v1'
      )) {
        scheduleCloudPush();
      }
    };
  })();

  // --- Full Two-Way Phone <-> PC Cloud Sync (Non-Destructive Merge for Everything) ---
  async function syncWithCloud(direction = 'pull') {
    const statusEl = document.getElementById('syncStatus');
    try {
      const userKey = getActiveUserKey();
      const dietKey = `sanketgym_diet_v1_${userKey}`;
      const weekKey = `sanketgym_weekplan_v1_${userKey}`;
      const prefsKey = 'sanketgym_power_prefs_v1';
      const extraKey = 'sg_extra_settings_v1';

      let localDiet = null, localWeek = null, localPrefs = null, localExtra = null;
      try { localDiet = JSON.parse(localStorage.getItem(dietKey) || 'null'); } catch (_) {}
      try { localWeek = JSON.parse(localStorage.getItem(weekKey) || 'null'); } catch (_) {}
      try { localPrefs = JSON.parse(localStorage.getItem(prefsKey) || 'null'); } catch (_) {}
      try { localExtra = JSON.parse(localStorage.getItem(extraKey) || 'null'); } catch (_) {}

      const localEmpty = (!state.logs || state.logs.length === 0)
        && (!state.bodyMetrics || state.bodyMetrics.length === 0)
        && (!state.customExercises || state.customExercises.length === 0)
        && !localDiet && !localWeek;
      if (direction === 'push' && !hasCompletedInitialPull && localEmpty) {
        return { ok: true, skippedEmptyPush: true };
      }

      const headers = { 'Content-Type': 'application/json' };
      if (state.cloudPassword) headers['X-App-Password'] = state.cloudPassword;
      const url = `/api/sync?key=${encodeURIComponent(userKey)}`;

      const pushPayload = direction === 'push'
        ? {
            ...state,
            syncedExtra: {
              diet: localDiet,
              weekPlan: localWeek,
              powerPrefs: localPrefs,
              extraSettings: localExtra
            }
          }
        : null;

      const res = await fetch(url, direction === 'push'
        ? { method: 'POST', headers, body: JSON.stringify({ data: pushPayload }) }
        : { method: 'GET', headers });
      if (!res.ok) {
        statusEl.textContent = res.status === 401 ? 'Cloud Locked · Check Password' : 'Offline Ready · Local Vault';
        return { ok: false, status: res.status };
      }
      const json = await res.json();
      if (!json.configured) {
        statusEl.textContent = 'Offline Ready · Local Vault';
        return { ok: true, configured: false };
      }
      lastCloudProvider = json.provider || 'netlify-blobs';

      if (direction === 'pull') {
        hasCompletedInitialPull = true;
        if (json.data && typeof json.data === 'object') {
          isSyncingFromCloud = true;
          if (state.logs && state.logs.length > 0) {
            try { localStorage.setItem('sanketgym_safety_backup_v1', JSON.stringify(state)); } catch (_) {}
          }
          const mergedLogs = mergeByKey(
            state.logs,
            json.data.logs,
            (l) => l.id || `${l.date}|${l.exercise}|${JSON.stringify(l.sets || [])}`
          );
          const mergedDeleted = Array.from(new Set([...(state.deletedLogKeys || []), ...(json.data.deletedLogKeys || [])]));
          const delSet = new Set(mergedDeleted);
          const finalLogs = mergedLogs.filter((l) => !delSet.has(l.id || `${l.date}|${l.exercise}|${JSON.stringify(l.sets || [])}`));
          const mergedBody = mergeByKey(
            state.bodyMetrics,
            json.data.bodyMetrics,
            (b) => b.id || b.date
          );
          const mergedCustomEx = mergeByKey(
            state.customExercises,
            json.data.customExercises,
            (ex) => ex.name
          );
          const mergedImages = { ...(json.data.customImages || {}), ...(state.customImages || {}) };
          const cloudExtra = json.data.syncedExtra || {};
          const mergedDiet = mergeDietObjects(localDiet, cloudExtra.diet || json.data.dietBackup);
          const mergedWeek = cloudExtra.weekPlan || localWeek || json.data.weekMealBackup;

          const localPlanTs = Number(state.weeklyPlanUpdatedAt) || 0;
          const cloudPlanTs = Number(json.data.weeklyPlanUpdatedAt) || 0;
          const keepLocalPlan = localPlanTs > cloudPlanTs && state.weeklyPlan;
          const resolvedWeeklyPlan = keepLocalPlan ? state.weeklyPlan : (json.data.weeklyPlan || state.weeklyPlan);
          const resolvedPlanTs = Math.max(localPlanTs, cloudPlanTs);

          const hadLocalOnlyData =
            keepLocalPlan ||
            mergedLogs.length > (Array.isArray(json.data.logs) ? json.data.logs.length : 0) ||
            mergedBody.length > (Array.isArray(json.data.bodyMetrics) ? json.data.bodyMetrics.length : 0) ||
            mergedCustomEx.length > (Array.isArray(json.data.customExercises) ? json.data.customExercises.length : 0) ||
            (mergedDiet && JSON.stringify(mergedDiet) !== JSON.stringify(cloudExtra.diet || null));

          state = {
            ...state,
            ...json.data,
            weeklyPlan: resolvedWeeklyPlan,
            weeklyPlanUpdatedAt: resolvedPlanTs,
            logs: finalLogs,
            deletedLogKeys: mergedDeleted,
            bodyMetrics: mergedBody,
            customExercises: mergedCustomEx,
            customImages: mergedImages,
            cloudPassword: state.cloudPassword,
            vaultKey: state.vaultKey
          };

          if (mergedDiet) {
            try { localStorage.setItem(dietKey, JSON.stringify(mergedDiet)); } catch (_) {}
          }
          if (mergedWeek) {
            try { localStorage.setItem(weekKey, JSON.stringify(mergedWeek)); } catch (_) {}
          }
          if (cloudExtra.powerPrefs && !localPrefs) {
            try { localStorage.setItem(prefsKey, JSON.stringify(cloudExtra.powerPrefs)); } catch (_) {}
          }
          if (cloudExtra.extraSettings && !localExtra) {
            try { localStorage.setItem(extraKey, JSON.stringify(cloudExtra.extraSettings)); } catch (_) {}
          }

          await saveLocalState(true);
          isSyncingFromCloud = false;
          renderAll();

          if (hadLocalOnlyData) {
            scheduleCloudPush();
          }
        }
      }

      const label = lastCloudProvider === 'vercel-kv' ? 'Vercel KV' : 'Vercel Cloud';
      statusEl.textContent = `${label} Synced · ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
      return { ok: true, configured: true, provider: lastCloudProvider };
    } catch (_) {
      statusEl.textContent = 'Offline Ready · Local Vault';
      return { ok: false };
    }
  }

  // --- Exercise Catalog Helpers ---
  function getAllExercises() {
    return [...window.ExerciseCatalog.EXERCISES, ...(state.customExercises || [])];
  }

  function findExercise(name) {
    const lower = (name || '').toLowerCase();
    return getAllExercises().find((e) => e.name.toLowerCase() === lower)
      || window.ExerciseCatalog.inferExercise(name);
  }

  function epley1RM(weight, reps) {
    const w = parseFloat(weight) || 0;
    const r = parseFloat(reps) || 0;
    if (w <= 0 || r <= 0) return 0;
    return r === 1 ? w : Math.round(w * (1 + r / 30) * 10) / 10;
  }

  // --- Rest Timer with Web Audio Beep + Vibration ---
  function beepAlert() {
    try {
      if (navigator.vibrate) navigator.vibrate([180, 90, 180]);
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.32);
    } catch (_) {}
  }

  function formatSec(s) {
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }

  function updateRestUI() {
    document.getElementById('restDisplay').textContent = formatSec(restSeconds);
    document.getElementById('restMini').textContent = formatSec(restSeconds);
    document.getElementById('restStartStop').textContent = restTimerId ? 'Pause' : 'Start';
  }

  function startRestTimer(sec) {
    if (typeof sec === 'number') restSeconds = sec;
    document.getElementById('restDrawer').classList.remove('hidden');
    if (restTimerId) clearInterval(restTimerId);
    restTimerId = setInterval(() => {
      restSeconds = Math.max(0, restSeconds - 1);
      updateRestUI();
      if (restSeconds === 0) {
        clearInterval(restTimerId);
        restTimerId = null;
        updateRestUI();
        beepAlert();
      }
    }, 1000);
    updateRestUI();
  }

  // --- Workout Day & Planner Rendering ---
  function renderDayStrip() {
    const strip = document.getElementById('dayStrip');
    strip.innerHTML = DAYS.map((d) => {
      const count = (state.weeklyPlan[d] || []).length;
      return `<button class="day-pill ${d === state.activeDay ? 'active' : ''}" data-day="${d}">
        ${d.slice(0, 3)}<span>${count} ex</span>
      </button>`;
    }).join('');
    strip.querySelectorAll('.day-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeDay = btn.dataset.day;
        saveLocalState();
        renderDayStrip();
        renderDayExercises();
      });
    });
  }

  function renderDayExercises() {
    document.getElementById('activeDayTitle').textContent = state.activeDay;
    const list = state.weeklyPlan[state.activeDay] || [];
    const mount = document.getElementById('dayExerciseList');
    if (!list.length) {
      mount.innerHTML = `<div class="card"><p class="muted-text">Rest day or empty schedule. Tap <b>+ Exercise</b>, <b>+ Freestyle</b>, or load a <b>Template</b>.</p></div>`;
      return;
    }

    mount.innerHTML = list.map((name, idx) => {
      const ex = findExercise(name);
      const isSel = activeExercise && activeExercise.name === ex.name;
      const pLabels = ex.primary.map((m) => window.AnatomyEngine.MUSCLE_META[m]?.label || m).join(', ');
      const thumbSrc = window.DiagramEngine.getImageSrc(ex, state.customImages?.[ex.name]);
      return `
        <div class="plan-item ${isSel ? 'selected' : ''}" data-idx="${idx}">
          <img class="ex-thumb" src="${thumbSrc}" alt="" loading="lazy"/>
          <div class="plan-item-main">
            <h4>${idx + 1}. ${ex.name}</h4>
            <div class="plan-item-meta">${ex.equipmentLabel} · ${pLabels}</div>
          </div>
          <div class="plan-item-actions">
            <button class="mini-act" data-act="up" data-idx="${idx}" title="Move Up">↑</button>
            <button class="mini-act" data-act="down" data-idx="${idx}" title="Move Down">↓</button>
            <button class="mini-act" data-act="dup" data-idx="${idx}" title="Duplicate">⧉</button>
            <button class="mini-act" data-act="swap" data-idx="${idx}" title="Swap">⇄</button>
            <button class="mini-act" data-act="del" data-idx="${idx}" title="Delete">✕</button>
          </div>
        </div>`;
    }).join('');

    mount.querySelectorAll('.plan-item').forEach((row) => {
      row.addEventListener('click', (e) => {
        const actBtn = e.target.closest('.mini-act');
        const idx = parseInt(row.dataset.idx, 10);
        if (actBtn) {
          e.stopPropagation();
          handlePlanAction(actBtn.dataset.act, idx);
          return;
        }
        openInspector(findExercise(list[idx]));
      });
    });
  }

  function handlePlanAction(act, idx) {
    const arr = state.weeklyPlan[state.activeDay] || [];
    if (act === 'up' && idx > 0) [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
    else if (act === 'down' && idx < arr.length - 1) [arr[idx + 1], arr[idx]] = [arr[idx], arr[idx + 1]];
    else if (act === 'dup') arr.splice(idx + 1, 0, arr[idx]);
    else if (act === 'del') arr.splice(idx, 1);
    else if (act === 'swap') {
      openExercisePicker((chosen) => {
        arr[idx] = chosen.name;
        saveLocalState();
        renderDayStrip();
        renderDayExercises();
        openInspector(chosen);
      }, `Swap "${arr[idx]}"`);
      return;
    }
    state.weeklyPlan[state.activeDay] = arr;
    saveLocalState();
    renderDayStrip();
    renderDayExercises();
  }

  // --- Exercise Inspector & Set Logger ---
  function getExerciseHistory(name) {
    return state.logs
      .filter((l) => l.exercise.toLowerCase() === name.toLowerCase())
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }

  function updateMuscleInfoCard(mid) {
    const meta = window.AnatomyEngine.MUSCLE_META[mid];
    if (!meta) return;
    const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    setTxt('miGroup', meta.group || 'Muscle Info');
    setTxt('miTitle', meta.label);
    setTxt('miFn', meta.fn || '—');
    setTxt('miOrigin', meta.origin || '—');
    setTxt('miInsert', meta.insertion || '—');
    setTxt('miNerve', meta.nerve || '—');
    setTxt('miBlood', meta.blood || '—');
  }

  function renderInspectorAnatomy() {
    if (!activeExercise) return;
    const w = parseFloat(draftSets[0]?.weight) || 60;
    const phys = window.AnatomyEngine.render(document.getElementById('inspAnatomyMount'), {
      view: activeAnatomyView,
      primary: activeExercise.primary,
      secondary: activeExercise.secondary,
      pattern: activeExercise.pattern,
      style: bodyStyle, showOverlay, showPhysics,
      weightKg: w,
      phasePct: physPhasePct,
      onSelectMuscle: (mid) => updateMuscleInfoCard(mid),
      uid: 'insp'
    });
    if (activeExercise.primary?.[0]) updateMuscleInfoCard(activeExercise.primary[0]);
    const hud = document.getElementById('physicsHud');
    if (hud && phys) {
      hud.classList.toggle('hidden', !showPhysics);
      document.getElementById('physLever').textContent = phys.lever;
      document.getElementById('physPhaseLbl').textContent = `${phys.thetaDeg}° · ${phys.phaseLabel}`;
      document.getElementById('physTorque').textContent = `${phys.torqueNm} N·m`;
      document.getElementById('physForce').textContent = `${phys.internalForceN} N`;
      document.getElementById('physWork').textContent = `${phys.workJ} J / ${phys.powerW} W`;
    }
    const sideName = document.getElementById('sideTodayName');
    const sideMeta = document.getElementById('sideTodayMeta');
    if (sideName) sideName.textContent = state.activeDay;
    if (sideMeta) sideMeta.textContent = `${(state.weeklyPlan[state.activeDay] || []).length} exercises planned`;
  }

  function openInspector(ex) {
    editingLogId = null;
    const saveBtn = document.getElementById('btnFinishSession');
    if (saveBtn) saveBtn.textContent = 'Save Workout to History';
    activeExercise = ex;
    activeAnatomyView = window.AnatomyEngine.bestViewFor(ex.primary);
    document.getElementById('inspectorPanel').classList.remove('hidden');
    document.getElementById('inspEquipment').textContent = ex.equipmentLabel;
    document.getElementById('inspName').textContent = ex.name;

    const mChips = [
      ...ex.primary.map((m) => `<span class="m-chip primary">${window.AnatomyEngine.MUSCLE_META[m]?.label || m}</span>`),
      ...ex.secondary.map((m) => `<span class="m-chip secondary">${window.AnatomyEngine.MUSCLE_META[m]?.label || m}</span>`)
    ].join('');
    document.getElementById('inspMuscles').innerHTML = mChips;

    const inspTop = document.querySelector('#tab-workout .inspector-top');
    if (inspTop) {
      let bar = document.getElementById('inspQuickActions');
      if (!bar) {
        bar = document.createElement('div');
        bar.id = 'inspQuickActions';
        bar.className = 'btn-group';
        bar.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;width:100%;';
        inspTop.appendChild(bar);
      }
      const backLabel = inspectorReturnTab === 'library'
        ? '← Back to Library'
        : inspectorReturnTab === 'anatomy'
          ? '← Back to Anatomy'
          : '← Back';
      bar.innerHTML = `
        <button type="button" class="btn-ghost btn-sm" id="btnInspBack">${backLabel}</button>
        <button type="button" class="btn-primary btn-sm" id="btnInspAddToDay">+ Add to Day</button>
      `;
      document.getElementById('btnInspBack').addEventListener('click', () => {
        returnFromInspector();
      });
      document.getElementById('btnInspAddToDay').addEventListener('click', () => {
        if (activeExercise) openAddToDayModal(activeExercise.name);
      });
    }

    document.querySelectorAll('#inspectorPanel .view-pill').forEach((p) => {
      p.classList.toggle('active', p.dataset.view === activeAnatomyView);
    });
    renderInspectorAnatomy();

    const customImg = state.customImages[ex.name] || '';
    document.getElementById('customImgInput').value = customImg;
    window.DiagramEngine.render(document.getElementById('inspDiagramMount'), ex, customImg);

    const hist = getExerciseHistory(ex.name);
    let bestWeight = 0, best1RM = 0;
    hist.forEach((h) => {
      h.sets.forEach((s) => {
        if (s.weight > bestWeight) bestWeight = s.weight;
        const rm = epley1RM(s.weight, s.reps);
        if (rm > best1RM) best1RM = rm;
      });
    });
    document.getElementById('inspPB').textContent = bestWeight ? `${bestWeight} kg` : '—';
    document.getElementById('insp1RM').textContent = best1RM ? `${best1RM} kg` : '—';
    document.getElementById('inspLast').textContent = hist[0] ? hist[0].date : 'No logs yet';

    const lastSets = hist[0]?.sets;
    draftSets = lastSets && lastSets.length
      ? lastSets.map((s) => ({ weight: s.weight, reps: s.reps, rpe: s.rpe || 8, note: s.note || '', done: false }))
      : [
          { weight: '', reps: 15, rpe: 8, note: ex.angles.split('·')[0]?.trim() || '', done: false },
          { weight: '', reps: 15, rpe: 8.5, note: '', done: false },
          { weight: '', reps: 15, rpe: 9, note: '', done: false }
        ];
    renderSetRows();
    renderInspectorProgression(hist);
    renderDayExercises();
    if (window.innerWidth < 1024) document.getElementById('inspectorPanel').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function renderSetRows() {
    const mount = document.getElementById('setRowsMount');
    mount.innerHTML = draftSets.map((s, i) => `
      <div class="set-row" data-idx="${i}">
        <span class="set-num">${i + 1}</span>
        <input type="number" step="0.5" class="set-w" value="${s.weight}" placeholder="kg" />
        <input type="number" class="set-r" value="${s.reps}" placeholder="reps" />
        <input type="number" step="0.5" max="10" min="5" class="set-rpe" value="${s.rpe}" placeholder="8" />
        <input type="text" class="set-note" value="${String(s.note).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')}" placeholder="Seat/Angle" />
        <button class="set-done-btn ${s.done ? 'checked' : ''}" type="button">${s.done ? '✓' : '○'}</button>
      </div>`).join('');

    mount.querySelectorAll('.set-row').forEach((row) => {
      const idx = parseInt(row.dataset.idx, 10);
      row.querySelector('.set-w').addEventListener('input', (e) => {
        const val = e.target.value;
        const prev = draftSets[idx].weight;
        draftSets[idx].weight = val;
        const allOthersEmpty = draftSets.every((s, i) => i === idx || s.weight === '' || s.weight === null || s.weight === undefined);
        if (idx === 0 || allOthersEmpty) {
          draftSets.forEach((s, i) => {
            if (i === idx) return;
            if (!s.customWeight || s.weight === '' || String(s.weight) === String(prev)) {
              s.weight = val;
              const inp = mount.querySelector(`.set-row[data-idx="${i}"] .set-w`);
              if (inp) inp.value = val;
            }
          });
        } else {
          draftSets[idx].customWeight = true;
        }
        if (idx === 0 || allOthersEmpty) renderInspectorAnatomy();
      });
      row.querySelector('.set-r').addEventListener('input', (e) => { draftSets[idx].reps = e.target.value; });
      row.querySelector('.set-rpe').addEventListener('input', (e) => { draftSets[idx].rpe = e.target.value; });
      row.querySelector('.set-note').addEventListener('input', (e) => { draftSets[idx].note = e.target.value; });
      row.querySelector('.set-done-btn').addEventListener('click', () => {
        draftSets[idx].done = !draftSets[idx].done;
        renderSetRows();
        if (draftSets[idx].done) startRestTimer(90);
      });
    });
  }

  function getLogKey(l) {
    return l.id || `${l.date}|${l.exercise}|${JSON.stringify(l.sets || [])}`;
  }

  function editLogEntry(logKey) {
    const target = state.logs.find((l) => getLogKey(l) === logKey);
    if (!target) return;
    const ex = findExercise(target.exercise);
    switchTab('workout');
    openInspector(ex);
    editingLogId = logKey;
    draftSets = (target.sets || []).map((s) => ({
      weight: s.weight ?? '',
      reps: s.reps ?? 15,
      rpe: s.rpe ?? 8,
      note: s.note || '',
      done: false
    }));
    renderSetRows();
    const saveBtn = document.getElementById('btnFinishSession');
    if (saveBtn) saveBtn.textContent = `Update Log (${target.date})`;
    const panel = document.getElementById('setRowsMount');
    if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  async function deleteLogEntry(logKey) {
    const target = state.logs.find((l) => getLogKey(l) === logKey);
    if (!target) return;
    if (!confirm(`Delete ${target.exercise} log from ${target.date}?`)) return;
    state.logs = state.logs.filter((l) => getLogKey(l) !== logKey);
    state.deletedLogKeys = Array.from(new Set([...(state.deletedLogKeys || []), logKey]));
    await saveLocalState();
    syncWithCloud('push');
    if (activeExercise) openInspector(activeExercise);
    renderProgress();
  }

  function renderInspectorProgression(hist) {
    const chartMount = document.getElementById('inspChartMount');
    const listMount = document.getElementById('inspHistoryList');
    if (!hist.length) {
      chartMount.innerHTML = `<p class="muted-text">Log sets to see your 1RM trend line.</p>`;
      listMount.innerHTML = '';
      return;
    }
    const points = [...hist].reverse().slice(-10).map((h) => ({
      date: h.date.slice(5),
      rm: Math.max(...h.sets.map((s) => epley1RM(s.weight, s.reps)), 0)
    }));
    const maxV = Math.max(...points.map((p) => p.rm), 10);
    const coords = points.map((p, i) => {
      const x = points.length === 1 ? 150 : 28 + (i / (points.length - 1)) * 244;
      const y = 122 - (p.rm / maxV) * 92;
      return { x, y, ...p };
    });
    const pathD = coords.map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
    chartMount.innerHTML = `
      <svg class="chart-svg" viewBox="0 0 300 140">
        <path d="${pathD}" fill="none" stroke="#ff3b30" stroke-width="2.6" stroke-linecap="round"/>
        ${coords.map((c) => `
          <circle cx="${c.x}" cy="${c.y}" r="4" fill="#ff3b30"/>
          <text x="${c.x}" y="${c.y - 8}" fill="#f2f4f8" font-size="9" text-anchor="middle">${c.rm}</text>
          <text x="${c.x}" y="135" fill="#8f98a8" font-size="8.5" text-anchor="middle">${c.date}</text>
        `).join('')}
      </svg>`;

    listMount.innerHTML = hist.slice(0, 8).map((h) => {
      const k = getLogKey(h);
      const summary = h.sets.map((s) => `${s.weight}kg×${s.reps}`).join(' · ');
      return `<div class="hist-chip" style="gap:6px;align-items:center;">
        <span>${h.date}</span>
        <span style="flex:1;text-align:right;">${summary}</span>
        <button type="button" class="btn-ghost btn-sm" data-edit-log="${k}" style="padding:2px 6px;min-height:24px;font-size:11px;" title="Edit">✏️</button>
        <button type="button" class="btn-ghost btn-sm" data-del-log="${k}" style="padding:2px 6px;min-height:24px;font-size:11px;color:#ff6b6b;" title="Delete">🗑️</button>
      </div>`;
    }).join('');
    listMount.querySelectorAll('[data-edit-log]').forEach((b) => b.addEventListener('click', () => editLogEntry(b.dataset.editLog)));
    listMount.querySelectorAll('[data-del-log]').forEach((b) => b.addEventListener('click', () => deleteLogEntry(b.dataset.delLog)));
  }

  // --- Anatomy Explorer ---
  function renderExplorer() {
    window.AnatomyEngine.render(document.getElementById('explorerAnatomyMount'), {
      view: explorerView,
      primary: explorerMuscle ? [explorerMuscle] : [],
      secondary: [],
      pattern: 'idle',
      uid: 'exp',
      onSelectMuscle: (mid) => {
        explorerMuscle = explorerMuscle === mid ? null : mid;
        renderExplorer();
      }
    });

    const quick = document.getElementById('explorerQuickMuscles');
    quick.innerHTML = Object.entries(UNIFIED_MUSCLE_GROUPS).map(([k, v]) =>
      `<button class="mf-pill ${explorerMuscle === k ? 'active' : ''}" data-m="${k}">${v.label}</button>`
    ).join('');
    quick.querySelectorAll('.mf-pill').forEach((b) => {
      b.addEventListener('click', () => {
        explorerMuscle = explorerMuscle === b.dataset.m ? null : b.dataset.m;
        const meta = UNIFIED_MUSCLE_GROUPS[explorerMuscle] || window.AnatomyEngine.MUSCLE_META[explorerMuscle];
        if (meta) explorerView = meta.view;
        document.querySelectorAll('#explorerViewBar .view-pill').forEach((p) => p.classList.toggle('active', p.dataset.view === explorerView));
        renderExplorer();
      });
    });

    const matches = explorerMuscle
      ? getAllExercises().filter((e) => exerciseMatchesCategory(e, explorerMuscle)).sort((a, b) => (exercisePrimaryMatches(b, explorerMuscle) ? 1 : 0) - (exercisePrimaryMatches(a, explorerMuscle) ? 1 : 0))
      : getAllExercises().slice(0, 25);

    document.getElementById('explorerMuscleTitle').textContent = explorerMuscle
      ? (UNIFIED_MUSCLE_GROUPS[explorerMuscle]?.label || window.AnatomyEngine.MUSCLE_META[explorerMuscle]?.label || 'Featured Global Exercises')
      : 'Featured Global Exercises';
    document.getElementById('explorerMuscleCount').textContent = `${matches.length} matching exercises`;

    const matchEl = document.getElementById('explorerMatchList');
    matchEl.innerHTML = matches.slice(0, 40).map((ex) => `
      <div class="lib-card">
        <div class="lib-card-left">
          <img class="ex-thumb" src="${window.DiagramEngine.getImageSrc(ex, state.customImages?.[ex.name])}" alt="" loading="lazy"/>
          <div><h4>${ex.name}</h4><p>${ex.equipmentLabel} · ${ex.angles}</p></div>
        </div>
        <button class="btn-ghost btn-sm" data-inspect="${ex.name}">Inspect</button>
      </div>`).join('');
    matchEl.querySelectorAll('[data-inspect]').forEach((b) => {
      b.addEventListener('click', () => {
        switchTab('workout');
        openInspector(findExercise(b.dataset.inspect));
      });
    });
  }
  const UNIFIED_MUSCLE_GROUPS = {
chest:     { label: 'Chest (Upper · Mid · Lower)', view: 'front', keys: ['upper_pec', 'mid_pec', 'lower_pec'] },
back:      { label: 'Back (Lats · Traps · Rhomboids · Lower)', view: 'back', keys: ['lats', 'traps_mid', 'rhomboids', 'erectors', 'traps_upper'] },
shoulders: { label: 'Shoulders (Front · Side · Rear · Traps)', view: 'front', keys: ['front_delt', 'side_delt', 'rear_delt', 'traps_upper'] },
biceps:    { label: 'Biceps & Brachialis', view: 'front', keys: ['biceps', 'brachialis'] },
triceps:   { label: 'Triceps', view: 'back', keys: ['triceps'] },
forearms:  { label: 'Forearms & Grip', view: 'front', keys: ['forearms'] },
legs:      { label: 'Legs (Quads · Hams · Glutes · Calves)', view: 'front', keys: ['quads', 'hamstrings', 'glutes', 'calves', 'adductors', 'hip_flexors'] },
glutes:    { label: 'Glutes', view: 'back', keys: ['glutes'] },
core:      { label: 'Core & Abs (Upper · Lower · Obliques)', view: 'front', keys: ['abs_upper', 'abs_mid', 'abs_lower', 'obliques', 'serratus'] },
cardio:    { label: 'Full Body / Cardio', view: 'front', keys: ['cardio_core'] }
};

function exerciseMatchesCategory(ex, catKey) {
if (!catKey) return true;
const grp = UNIFIED_MUSCLE_GROUPS[catKey];
const keys = grp ? grp.keys : [catKey];
return ex.primary.some((k) => keys.includes(k)) || ex.secondary.some((k) => keys.includes(k));
}

function exercisePrimaryMatches(ex, catKey) {
const grp = UNIFIED_MUSCLE_GROUPS[catKey];
const keys = grp ? grp.keys : [catKey];
return ex.primary.some((k) => keys.includes(k));
}
  
  // --- Universal 500+ Exercise Library ---
  function initLibraryFilters() {
    const eqSel = document.getElementById('libEquipFilter');
    eqSel.innerHTML = `<option value="">All Equipment (10 Categories)</option>` +
      Object.entries(window.ExerciseCatalog.EQUIPMENT_LABELS)
        .map(([k, v]) => `<option value="${k}">${v}</option>`).join('');

    const mSel = document.getElementById('libMuscleFilter');
    mSel.innerHTML = `<option value="">All Muscle Categories</option>` +
      Object.entries(UNIFIED_MUSCLE_GROUPS)
        .map(([k, v]) => `<option value="${k}">${v.label}</option>`).join('');
  }

  function renderLibrary() {
    const q = (document.getElementById('libSearch').value || '').trim().toLowerCase();
    const eq = document.getElementById('libEquipFilter').value;
    const m = document.getElementById('libMuscleFilter').value;
    const all = getAllExercises();
    const filtered = all.filter((e) => {
      if (eq && e.equipment !== eq) return false;
      if (m && !exerciseMatchesCategory(e, m)) return false;
      if (q && !e.name.toLowerCase().includes(q) && !e.equipmentLabel.toLowerCase().includes(q)) return false;
      return true;
    });
    if (m) filtered.sort((a, b) => (exercisePrimaryMatches(b, m) ? 1 : 0) - (exercisePrimaryMatches(a, m) ? 1 : 0));
    
    document.getElementById('libCountBadge').textContent = `${filtered.length} of ${all.length} exercises`;
    const mount = document.getElementById('libraryList');

    if (!filtered.length && q) {
      const inferred = window.ExerciseCatalog.inferExercise(document.getElementById('libSearch').value.trim());
      mount.innerHTML = `
        <div class="card" style="grid-column:1/-1">
          <h3>Universal Builder Match: "${inferred.name}"</h3>
          <p class="muted-text">Auto-inferred Equipment: <b>${inferred.equipmentLabel}</b> · Primary: <b>${inferred.primary.join(', ')}</b> · Angles: <b>${inferred.angles}</b></p>
          <div class="btn-group" style="margin-top:10px">
            <button class="btn-primary btn-sm" id="btnSaveInferred">Save to Library & Inspect</button>
          </div>
        </div>`;
      document.getElementById('btnSaveInferred').addEventListener('click', () => {
        state.customExercises.push(inferred);
        saveLocalState();
        renderLibrary();
        switchTab('workout');
        openInspector(inferred);
      });
      return;
    }

    mount.innerHTML = filtered.slice(0, 80).map((ex) => {
      const plannedDays = DAYS.filter((d) => (state.weeklyPlan[d] || []).includes(ex.name));
      const addLabel = plannedDays.length ? `+ Day (${plannedDays.length})` : '+ Add to Day';
      return `
      <div class="lib-card">
        <div class="lib-card-left">
          <img class="ex-thumb" src="${window.DiagramEngine.getImageSrc(ex, state.customImages?.[ex.name])}" alt="" loading="lazy"/>
          <div>
            <h4>${ex.name}</h4>
            <p>${ex.equipmentLabel} · ${ex.primary.map((id) => window.AnatomyEngine.MUSCLE_META[id]?.label || id).join(', ')}</p>
          </div>
        </div>
        <div class="btn-group">
          <button class="btn-ghost btn-sm" data-lib-inspect="${ex.name}">Inspect</button>
          <button class="btn-primary btn-sm" data-lib-add-day="${ex.name}">${addLabel}</button>
        </div>
      </div>`;
    }).join('');

    mount.querySelectorAll('[data-lib-inspect]').forEach((b) => {
      b.addEventListener('click', () => {
        openInspectorFromTab(findExercise(b.dataset.libInspect), 'library');
      });
    });
    mount.querySelectorAll('[data-lib-add-day]').forEach((b) => {
      b.addEventListener('click', () => {
        openAddToDayModal(b.dataset.libAddDay);
      });
    });
  }

  // --- Progress, PRs, Volume Chart & Body Metrics ---
  function renderProgress() {
    // 1. Weekly volume bar chart (last 7 days)
    const volByDay = {};
    for (let i = 6; i >= 0; i--) {
      const d = localDay(new Date(Date.now() - i * 86400000));
      volByDay[d] = 0;
    }
    state.logs.forEach((l) => {
      if (l.date in volByDay) {
        volByDay[l.date] += l.sets.reduce((acc, s) => acc + (parseFloat(s.weight) || 0) * (parseFloat(s.reps) || 0), 0);
      }
    });
    const entries = Object.entries(volByDay);
    const maxVol = Math.max(...entries.map(([, v]) => v), 100);
    document.getElementById('weeklyVolumeChart').innerHTML = `
      <svg class="chart-svg" viewBox="0 0 320 150">
        ${entries.map(([date, val], i) => {
          const h = (val / maxVol) * 95;
          const x = 18 + i * 42;
          const y = 122 - h;
          return `
            <rect x="${x}" y="${y}" width="26" height="${Math.max(h, 3)}" rx="5" fill="${val > 0 ? '#ff3b30' : '#262b36'}"/>
            <text x="${x + 13}" y="${y - 5}" fill="#f2f4f8" font-size="8.5" text-anchor="middle">${val > 0 ? Math.round(val) : ''}</text>
            <text x="${x + 13}" y="138" fill="#8f98a8" font-size="8.5" text-anchor="middle">${date.slice(5)}</text>`;
        }).join('')}
      </svg>`;

    // 2. PR List
    const prs = {};
    state.logs.forEach((l) => {
      l.sets.forEach((s) => {
        const rm = epley1RM(s.weight, s.reps);
        if (!prs[l.exercise] || rm > prs[l.exercise].rm) {
          prs[l.exercise] = { rm, weight: s.weight, reps: s.reps, date: l.date };
        }
      });
    });
    const prArr = Object.entries(prs).sort((a, b) => b[1].rm - a[1].rm);
    document.getElementById('prListMount').innerHTML = prArr.length
      ? prArr.map(([name, d]) => `
          <div class="pr-item" style="display:flex;justify-content:space-between;align-items:center">
            <div><strong>${name}</strong><div class="muted-text">${d.weight} kg × ${d.reps} reps · ${d.date}</div></div>
            <span class="badge-eq">1RM ${d.rm} kg</span>
          </div>`).join('')
      : `<p class="muted-text">Complete sets in the Workout tab to populate your Personal Records.</p>`;

    // 3. Day-by-Day History Log
    const byDate = {};
    state.logs.forEach((l) => {
      byDate[l.date] = byDate[l.date] || [];
      byDate[l.date].push(l);
    });
    const dates = Object.keys(byDate).sort((a, b) => b.localeCompare(a));
    const histCal = document.getElementById('historyCalendarMount');
    histCal.innerHTML = dates.length
      ? dates.map((dt) => `
          <div class="history-card">
            <strong>${dt}</strong>
            ${byDate[dt].map((l) => {
              const k = getLogKey(l);
              return `
              <div class="muted-text" style="margin-top:6px;display:flex;align-items:center;gap:6px;">
                <span style="flex:1;"><b style="color:#f2f4f8">${l.exercise}</b>: ${l.sets.map((s) => `${s.weight}kg×${s.reps}${s.rpe ? `@${s.rpe}` : ''}`).join(' · ')}</span>
                <button type="button" class="btn-ghost btn-sm" data-cal-edit="${k}" style="padding:2px 6px;min-height:24px;font-size:11px;" title="Edit">✏️</button>
                <button type="button" class="btn-ghost btn-sm" data-cal-del="${k}" style="padding:2px 6px;min-height:24px;font-size:11px;color:#ff6b6b;" title="Delete">🗑️</button>
              </div>`;
            }).join('')}
          </div>`).join('')
      : `<p class="muted-text">No logged workouts yet.</p>`;
    histCal.querySelectorAll('[data-cal-edit]').forEach((b) => b.addEventListener('click', () => editLogEntry(b.dataset.calEdit)));
    histCal.querySelectorAll('[data-cal-del]').forEach((b) => b.addEventListener('click', () => deleteLogEntry(b.dataset.calDel)));

    // 4. Body Metrics & Deltas
    const sortedBM = [...state.bodyMetrics].sort((a, b) => b.date.localeCompare(a.date));
    const latest = sortedBM[0];
    const prev = sortedBM[1];
    const fields = [
      ['weight', 'Weight', 'kg'], ['fat', 'Body Fat', '%'], ['chest', 'Chest', 'cm'],
      ['waist', 'Waist', 'cm'], ['arms', 'Arms', 'cm'], ['thighs', 'Thighs', 'cm']
    ];
    document.getElementById('bodyDeltaCards').innerHTML = latest
      ? fields.map(([k, lbl, u]) => {
          const val = latest[k];
          const diff = prev && val && prev[k] ? (val - prev[k]).toFixed(1) : null;
          const deltaHtml = diff !== null
            ? `<div class="${parseFloat(diff) > 0 ? 'delta-pos' : 'delta-neg'}">${parseFloat(diff) > 0 ? '+' : ''}${diff} ${u}</div>`
            : `<div class="muted-text">—</div>`;
          return `<div class="delta-box"><span class="kpi-label">${lbl}</span><strong>${val ? `${val} ${u}` : '—'}</strong>${deltaHtml}</div>`;
        }).join('')
      : `<p class="muted-text" style="grid-column:1/-1">Log your first measurement above to track deltas.</p>`;

    document.getElementById('bodyHistoryTable').innerHTML = sortedBM.slice(0, 10).map((b) => `
      <div class="hist-chip">
        <span><b>${b.date}</b></span>
        <span>${b.weight || '—'}kg · ${b.fat || '—'}% · W:${b.waist || '—'}cm</span>
      </div>`).join('');
  }

  // --- Modals, Add-to-Day Sheet, Filtered Picker & Back Navigation ---
  function pushNavHistory(payload, hash) {
    if (isHandlingPopstate) return;
    try {
      history.pushState(payload, '', hash || location.hash || '#workout');
    } catch (_) {}
  }

  function openInspectorFromTab(ex, fromTab) {
    if (!ex) return;
    inspectorReturnTab = fromTab || currentTab;
    inspectorReturnScroll = window.scrollY || document.documentElement.scrollTop || 0;
    switchTab('workout', { skipHistory: true });
    openInspector(ex);
    pushNavHistory({ gymAtlas: 'inspector', fromTab: inspectorReturnTab, scrollY: inspectorReturnScroll }, '#inspect');
  }

  function returnFromInspector(fromPopstate = false) {
    const targetTab = inspectorReturnTab;
    const targetScroll = inspectorReturnScroll;
    inspectorReturnTab = null;
    inspectorReturnScroll = 0;
    if (targetTab && targetTab !== 'workout') {
      switchTab(targetTab, { skipHistory: true, preserveScroll: true });
      requestAnimationFrame(() => window.scrollTo(0, targetScroll || 0));
      if (!fromPopstate && history.state && history.state.gymAtlas === 'inspector') {
        try { history.replaceState({ gymAtlas: 'tab', tab: targetTab }, '', '#' + targetTab); } catch (_) {}
      }
    } else {
      const panel = document.getElementById('inspectorPanel');
      if (panel) panel.classList.add('hidden');
      activeExercise = null;
      renderDayExercises();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function openModal(title, html) {
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalBody').innerHTML = html;
    document.getElementById('modalBackdrop').classList.remove('hidden');
    if (!history.state || history.state.gymAtlas !== 'modal') {
      pushNavHistory({ gymAtlas: 'modal', prevTab: currentTab }, location.hash || '#' + currentTab);
    }
  }
  function closeModal() {
    document.getElementById('modalBackdrop').classList.add('hidden');
  }

  function openAddToDayModal(exName) {
    const renderDayList = () => {
      const rows = DAYS.map((day) => {
        const list = state.weeklyPlan[day] || [];
        const hasEx = list.includes(exName);
        const isCurrent = day === state.activeDay;
        return `
          <div class="lib-card" style="padding:10px 12px;${isCurrent ? 'border-color:#ff3b30;' : ''}">
            <div>
              <h4 style="margin:0">${day}${isCurrent ? ' <span class="badge-eq" style="margin-left:4px">Active</span>' : ''}</h4>
              <p class="muted-text" style="margin:2px 0 0">${list.length} exercise${list.length === 1 ? '' : 's'} planned</p>
            </div>
            <button type="button" class="${hasEx ? 'btn-ghost' : 'btn-primary'} btn-sm" data-pick-day="${day}" style="${hasEx ? 'color:#4ade80;border-color:#4ade80;' : ''}">
              ${hasEx ? 'Added ✓' : '+ Add'}
            </button>
          </div>`;
      }).join('');
      const mount = document.getElementById('addToDayList');
      if (!mount) return;
      mount.innerHTML = rows;
      mount.querySelectorAll('[data-pick-day]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const day = btn.dataset.pickDay;
          state.weeklyPlan[day] = state.weeklyPlan[day] || [];
          const idx = state.weeklyPlan[day].indexOf(exName);
          if (idx === -1) {
            state.weeklyPlan[day].push(exName);
          } else {
            state.weeklyPlan[day].splice(idx, 1);
          }
          saveLocalState();
          renderDayStrip();
          renderDayExercises();
          if (currentTab === 'library') renderLibrary();
          renderDayList();
        });
      });
    };

    openModal('Add to Workout Day', `
      <p class="muted-text" style="margin:0 0 10px">Choose any day(s) for <b style="color:#f2f4f8">${exName}</b>. Tap a day again to remove.</p>
      <div id="addToDayList" class="compact-ex-list"></div>
      <div style="margin-top:12px;display:flex;justify-content:flex-end">
        <button type="button" class="btn-primary btn-sm" id="btnAddToDayDone">Done</button>
      </div>
    `);
    renderDayList();
    const doneBtn = document.getElementById('btnAddToDayDone');
    if (doneBtn) doneBtn.addEventListener('click', closeModal);
  }

  function openExercisePicker(onPick, title = 'Add Exercise') {
    const equipOpts = `<option value="">All Equipment</option>` +
      Object.entries(window.ExerciseCatalog.EQUIPMENT_LABELS)
        .map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
    const muscleOpts = `<option value="">All Muscle Categories</option>` +
      Object.entries(UNIFIED_MUSCLE_GROUPS)
        .map(([k, v]) => `<option value="${k}">${v.label}</option>`).join('');

    openModal(title, `
      <input type="search" id="pickerSearch" placeholder="Search 720+ exercises or type ANY machine..." />
      <div class="filter-row" style="margin-top:8px">
        <select id="pickerMuscleFilter">${muscleOpts}</select>
        <select id="pickerEquipFilter">${equipOpts}</select>
      </div>
      <div class="lib-meta-row" style="margin-top:6px">
        <span id="pickerCountBadge" class="muted-text"></span>
      </div>
      <div id="pickerResults" class="compact-ex-list" style="margin-top:8px"></div>
    `);
    const renderPick = () => {
      const q = (document.getElementById('pickerSearch').value || '').trim();
      const ql = q.toLowerCase();
      const eq = document.getElementById('pickerEquipFilter').value;
      const m = document.getElementById('pickerMuscleFilter').value;
      const all = getAllExercises();
      const filtered = all.filter((e) => {
        if (eq && e.equipment !== eq) return false;
        if (m && !exerciseMatchesCategory(e, m)) return false;
        if (ql && !e.name.toLowerCase().includes(ql) && !e.equipmentLabel.toLowerCase().includes(ql)) return false;
        return true;
      });
      if (m) filtered.sort((a, b) => (exercisePrimaryMatches(b, m) ? 1 : 0) - (exercisePrimaryMatches(a, m) ? 1 : 0));

      const badge = document.getElementById('pickerCountBadge');
      if (badge) badge.textContent = `${filtered.length} of ${all.length} exercises`;

      const matches = filtered.slice(0, 80);
      const box = document.getElementById('pickerResults');
      const dayList = state.weeklyPlan[state.activeDay] || [];
      let html = matches.map((e) => {
        const already = dayList.includes(e.name);
        return `
        <div class="lib-card">
          <div class="lib-card-left">
            <img class="ex-thumb" src="${window.DiagramEngine.getImageSrc(e, state.customImages?.[e.name])}" alt="" loading="lazy"/>
            <div>
              <h4>${e.name}</h4>
              <p>${e.equipmentLabel} · ${e.primary.map((id) => window.AnatomyEngine.MUSCLE_META[id]?.label || id).join(', ')}</p>
            </div>
          </div>
          <button class="${already ? 'btn-ghost' : 'btn-primary'} btn-sm" data-pick="${e.name}">${already ? 'Added ✓' : 'Select'}</button>
        </div>`;
      }).join('');
      if (q && !matches.some((mx) => mx.name.toLowerCase() === ql)) {
        html = `<div class="lib-card">
          <div><h4>Auto-Build "${q}"</h4><p>Universal pattern inference</p></div>
          <button class="btn-primary btn-sm" id="btnPickInfer">Build & Select</button>
        </div>` + html;
      }
      box.innerHTML = html || `<p class="muted-text" style="padding:12px 0">No matching exercises for these filters.</p>`;
      box.querySelectorAll('[data-pick]').forEach((b) => {
        b.addEventListener('click', () => {
          closeModal();
          onPick(findExercise(b.dataset.pick));
        });
      });
      const infBtn = document.getElementById('btnPickInfer');
      if (infBtn) {
        infBtn.addEventListener('click', () => {
          const ex = window.ExerciseCatalog.inferExercise(q);
          state.customExercises.push(ex);
          saveLocalState();
          closeModal();
          onPick(ex);
        });
      }
    };
    document.getElementById('pickerSearch').addEventListener('input', renderPick);
    document.getElementById('pickerMuscleFilter').addEventListener('change', renderPick);
    document.getElementById('pickerEquipFilter').addEventListener('change', renderPick);
    renderPick();
  }

  function openSettingsModal() {
    openModal('Sync, Backup & Data Vault', `
      <div class="card" style="margin:0">
        <h4>JSON Backup (Offline Export / Import)</h4>
        <div class="btn-group" style="margin-top:8px">
          <button class="btn-primary btn-sm" id="btnExportJSON">Export JSON</button>
          <label class="btn-ghost btn-sm" style="cursor:pointer">Import JSON<input type="file" id="importJSONFile" accept=".json" hidden /></label>
        </div>
      </div>
      <div class="card" style="margin:0">
        <h4>Optional Netlify DB Cloud Sync</h4>
        <p class="muted-text">Works automatically when <code>NETLIFY_DATABASE_URL</code> is set on Netlify.</p>
        <input type="text" id="cfgVaultKey" value="${state.vaultKey || 'default_athlete'}" placeholder="Vault Key (e.g. my_profile)" style="margin-top:8px"/>
        <input type="password" id="cfgPassword" value="${state.cloudPassword || ''}" placeholder="APP_PASSWORD (if configured)" style="margin-top:6px"/>
        <div class="btn-group" style="margin-top:8px">
          <button class="btn-primary btn-sm" id="btnCloudPush">Push to Cloud</button>
          <button class="btn-ghost btn-sm" id="btnCloudPull">Pull from Cloud</button>
        </div>
      </div>
    `);

    document.getElementById('btnExportJSON').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `ironpulse-backup-${localDay()}.json`;
      a.click();
    });
    document.getElementById('importJSONFile').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (parsed && parsed.weeklyPlan) {
            state = { ...state, ...parsed };
            await saveLocalState();
            renderAll();
            closeModal();
            alert('Backup imported successfully!');
          }
        } catch (_) { alert('Invalid JSON backup file.'); }
      };
      reader.readAsText(file);
    });
    document.getElementById('btnCloudPush').addEventListener('click', async () => {
      state.vaultKey = document.getElementById('cfgVaultKey').value.trim() || 'default_athlete';
      state.cloudPassword = document.getElementById('cfgPassword').value;
      await saveLocalState();
      const res = await syncWithCloud('push');
      alert(res.configured ? 'Synced to Netlify DB!' : 'No NETLIFY_DATABASE_URL configured — saved locally.');
    });
    document.getElementById('btnCloudPull').addEventListener('click', async () => {
      state.vaultKey = document.getElementById('cfgVaultKey').value.trim() || 'default_athlete';
      state.cloudPassword = document.getElementById('cfgPassword').value;
      await saveLocalState();
      const res = await syncWithCloud('pull');
      alert(res.configured ? 'Pulled latest vault from Netlify DB!' : 'No NETLIFY_DATABASE_URL configured.');
    });
  }

  function switchTab(tabId, opts = {}) {
    const prevTab = currentTab;
    currentTab = tabId;
    document.querySelectorAll('.tab-panel').forEach((p) => p.classList.toggle('active', p.id === `tab-${tabId}`));
    document.querySelectorAll('.nav-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === tabId));
    document.querySelectorAll('.side-btn[data-tab]').forEach((b) => b.classList.toggle('active', b.dataset.tab === tabId));
    if (tabId === 'anatomy') renderExplorer();
    if (tabId === 'library') renderLibrary();
    if (tabId === 'progress') renderProgress();
    if (!opts.skipHistory && prevTab !== tabId) {
      inspectorReturnTab = null;
      pushNavHistory({ gymAtlas: 'tab', tab: tabId }, '#' + tabId);
    }
  }

  function renderAll() {
    renderDayStrip();
    renderDayExercises();
    renderExplorer();
    renderLibrary();
    renderProgress();
  }

  // --- Wire Events & Boot ---
  async function init() {
    const saved = await loadLocalState();
    if (saved) state = { ...state, ...saved };

    initLibraryFilters();
    document.getElementById('bmDate').value = localDay();

    document.querySelectorAll('.nav-btn').forEach((b) => b.addEventListener('click', () => switchTab(b.dataset.tab)));
    document.querySelectorAll('.subtab-btn').forEach((b) => {
      b.addEventListener('click', () => {
        document.querySelectorAll('.subtab-btn').forEach((x) => x.classList.toggle('active', x === b));
        document.querySelectorAll('.subtab-panel').forEach((p) => p.classList.toggle('active', p.id === `sub-${b.dataset.sub}`));
      });
    });

    document.querySelectorAll('#inspectorPanel .view-pill').forEach((p) => {
      p.addEventListener('click', () => {
        activeAnatomyView = p.dataset.view;
        document.querySelectorAll('#inspectorPanel .view-pill').forEach((x) => x.classList.toggle('active', x === p));
        renderInspectorAnatomy();
      });
    });

    document.querySelectorAll('#explorerViewBar .view-pill').forEach((p) => {
      p.addEventListener('click', () => {
        explorerView = p.dataset.view;
        document.querySelectorAll('#explorerViewBar .view-pill').forEach((x) => x.classList.toggle('active', x === p));
        renderExplorer();
      });
    });

    document.querySelectorAll('.side-btn[data-tab]').forEach((b) => b.addEventListener('click', () => {
      document.querySelectorAll('.side-btn[data-tab]').forEach((x) => x.classList.toggle('active', x === b));
      switchTab(b.dataset.tab);
    }));
    const bindChk = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener('change', (e) => { fn(e.target.checked); renderInspectorAnatomy(); }); };
    bindChk('chkMuscles', (v) => { showOverlay = v; });
    bindChk('chkSkinStyle', (v) => { bodyStyle = v ? 'skin' : 'gray'; });
    bindChk('chkJoints', (v) => { showJoints = v; });
    bindChk('chkPhysics', (v) => { showPhysics = v; });
    bindChk('chkRotate', (v) => { autoRotate = v; });
    const ss = document.getElementById('btnSideSettings');
    if (ss) ss.addEventListener('click', openSettingsModal);
    document.getElementById('physPhaseSlider').addEventListener('input', (e) => {
      physPhasePct = parseInt(e.target.value, 10) || 50;
      renderInspectorAnatomy();
    });
    const ci = document.getElementById('btnCloseInspector'); if (ci) ci.addEventListener('click', () => {
      document.getElementById('inspectorPanel').classList.add('hidden');
      activeExercise = null;
      renderDayExercises();
    });

    document.getElementById('btnAddSet').addEventListener('click', () => {
      const prev = draftSets[draftSets.length - 1] || { weight: '', reps: 15, rpe: 8, note: '' };
      draftSets.push({ weight: prev.weight, reps: prev.reps, rpe: prev.rpe, note: '', done: false });
      renderSetRows();
    });

    document.getElementById('btnFinishSession').addEventListener('click', async () => {
      if (!activeExercise) return;
      const valid = draftSets
        .filter((s) => parseFloat(s.reps) > 0)
        .map((s) => ({
          weight: parseFloat(s.weight) || 0,
          reps: parseInt(s.reps, 10) || 0,
          rpe: parseFloat(s.rpe) || 0,
          note: s.note || ''
        }));
      if (!valid.length) return alert('Enter reps for at least one set.');
      const today = localDay();
      let existing = null;
      if (editingLogId) {
        existing = state.logs.find((l) => getLogKey(l) === editingLogId);
      } else {
        existing = state.logs.find((l) => l.date === today && l.exercise === activeExercise.name);
      }
      let msg = '';
      if (existing) {
        existing.sets = valid;
        existing.day = state.activeDay;
        msg = `Updated ${valid.length} set(s) for ${activeExercise.name} (${existing.date})!`;
      } else {
        state.logs.push({
          id: Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5),
          date: today,
          day: state.activeDay,
          exercise: activeExercise.name,
          sets: valid
        });
        msg = `Saved ${valid.length} set(s) for ${activeExercise.name}!`;
      }
      editingLogId = null;
      await saveLocalState();
      syncWithCloud('push');
      openInspector(activeExercise);
      renderProgress();
      alert(msg);
    });

    document.getElementById('btnSaveCustomImg').addEventListener('click', async () => {
      if (!activeExercise) return;
      const url = document.getElementById('customImgInput').value.trim();
      if (url) state.customImages[activeExercise.name] = url;
      else delete state.customImages[activeExercise.name];
      await saveLocalState();
      window.DiagramEngine.render(document.getElementById('inspDiagramMount'), activeExercise, url);
    });

    document.getElementById('btnAddToDay').addEventListener('click', () => {
      openExercisePicker((ex) => {
        state.weeklyPlan[state.activeDay] = state.weeklyPlan[state.activeDay] || [];
        if (state.weeklyPlan[state.activeDay].includes(ex.name)) { alert(`${ex.name} is already added for ${state.activeDay}.`); openInspector(ex); return; }
        state.weeklyPlan[state.activeDay].push(ex.name);
        saveLocalState();
        renderDayStrip();
        renderDayExercises();
        openInspector(ex);
      }, `Add Exercise to ${state.activeDay}`);
    });

    document.getElementById('btnFreestyle').addEventListener('click', () => {
      openExercisePicker((ex) => openInspector(ex), 'Freestyle Exercise Logger');
    });

    document.getElementById('btnTemplates').addEventListener('click', () => {
      openModal('Load Routine Template', Object.entries(ROUTINE_TEMPLATES).map(([k, t]) => `
        <div class="lib-card">
          <div><h4>${t.name}</h4><p>Pre-fills Monday–Sunday schedule</p></div>
          <button class="btn-primary btn-sm" data-tpl="${k}">Apply</button>
        </div>`).join(''));
      document.querySelectorAll('[data-tpl]').forEach((b) => {
        b.addEventListener('click', () => {
          state.weeklyPlan = structuredClone(ROUTINE_TEMPLATES[b.dataset.tpl].plan);
          saveLocalState();
          renderDayStrip();
          renderDayExercises();
          closeModal();
        });
      });
    });

    document.getElementById('libSearch').addEventListener('input', renderLibrary);
    document.getElementById('libEquipFilter').addEventListener('change', renderLibrary);
    document.getElementById('libMuscleFilter').addEventListener('change', renderLibrary);
    document.getElementById('btnAutoBuild').addEventListener('click', () => {
      const q = document.getElementById('libSearch').value.trim() || prompt('Enter any exercise or gym machine name:');
      if (!q) return;
      const ex = window.ExerciseCatalog.inferExercise(q);
      state.customExercises.push(ex);
      saveLocalState();
      renderLibrary();
      switchTab('workout');
      openInspector(ex);
    });

    document.getElementById('bodyMetricForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      state.bodyMetrics.push({
        date: document.getElementById('bmDate').value,
        weight: parseFloat(document.getElementById('bmWeight').value) || null,
        fat: parseFloat(document.getElementById('bmFat').value) || null,
        chest: parseFloat(document.getElementById('bmChest').value) || null,
        waist: parseFloat(document.getElementById('bmWaist').value) || null,
        arms: parseFloat(document.getElementById('bmArms').value) || null,
        thighs: parseFloat(document.getElementById('bmThighs').value) || null
      });
      await saveLocalState();
      syncWithCloud('push');
      renderProgress();
      e.target.reset();
      document.getElementById('bmDate').value = localDay();
    });

    // Rest Timer Controls
    document.getElementById('btnRestToggle').addEventListener('click', () => {
      document.getElementById('restDrawer').classList.toggle('hidden');
      updateRestUI();
    });
    document.getElementById('restMinus').addEventListener('click', () => { restSeconds = Math.max(0, restSeconds - 15); updateRestUI(); });
    document.getElementById('restPlus').addEventListener('click', () => { restSeconds += 15; updateRestUI(); });
    document.getElementById('restSkip').addEventListener('click', () => {
      clearInterval(restTimerId); restTimerId = null; restSeconds = 90; updateRestUI();
      document.getElementById('restDrawer').classList.add('hidden');
    });
    document.getElementById('restStartStop').addEventListener('click', () => {
      if (restTimerId) { clearInterval(restTimerId); restTimerId = null; updateRestUI(); }
      else startRestTimer(restSeconds || 90);
    });

    document.getElementById('btnSettings').addEventListener('click', openSettingsModal);
    document.getElementById('modalClose').addEventListener('click', closeModal);
    document.getElementById('modalBackdrop').addEventListener('click', (e) => {
      if (e.target.id === 'modalBackdrop') closeModal();
    });

    // History API Back / Mobile Swipe-Back Guard
    try {
      history.replaceState({ gymAtlas: 'root', tab: 'workout' }, '', '#workout');
    } catch (_) {}
    document.addEventListener('click', (e) => {
      const dietBtn = e.target && e.target.closest && e.target.closest('[data-tab="diet"]');
      if (dietBtn && currentTab !== 'diet') {
        currentTab = 'diet';
        inspectorReturnTab = null;
        pushNavHistory({ gymAtlas: 'tab', tab: 'diet' }, '#diet');
      }
    });
    window.addEventListener('popstate', (e) => {
      isHandlingPopstate = true;
      try {
        const backdrop = document.getElementById('modalBackdrop');
        if (backdrop && !backdrop.classList.contains('hidden')) {
          closeModal();
          return;
        }
        if (inspectorReturnTab) {
          returnFromInspector(true);
          return;
        }
        const st = e.state;
        if (st && st.tab && st.tab !== currentTab) {
          if (st.tab === 'diet') {
            const db = document.querySelector('[data-tab="diet"]');
            if (db) db.click();
          } else {
            switchTab(st.tab, { skipHistory: true });
          }
          return;
        }
        if (currentTab !== 'workout') {
          switchTab('workout', { skipHistory: true });
          try { history.pushState({ gymAtlas: 'root', tab: 'workout' }, '', '#workout'); } catch (_) {}
        }
      } finally {
        isHandlingPopstate = false;
      }
    });

    renderAll();
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
    syncWithCloud('pull');
    window.addEventListener('online', () => { syncWithCloud('pull'); });
    setInterval(() => {
      if (document.visibilityState === 'visible' && navigator.onLine) syncWithCloud('pull');
    }, 60000);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
