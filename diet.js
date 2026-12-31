// SanketGym Pure Veg Diet Hub — 1,244+ 100% Pure Veg Dishes (0% Egg · 0% Meat)
// 306 Breakfast · 320 Lunch · 312 Dinner · 306 Instant Mid-Meal Cravings + Photos & Step-by-Step Recipes
(() => {
  const DIET_STORAGE_PREFIX = 'sanketgym_diet_v1_';
  const PAGE_SIZE = 36;

  function getActiveUser() {
    try {
      const a = JSON.parse(localStorage.getItem('sanketgym_auth_v1') || 'null');
      if (a && a.username) return a.username;
    } catch {}
    return 'sanket';
  }

  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function getCatalog() {
    return Array.isArray(window.SANKETGYM_PURE_VEG_CATALOG) ? window.SANKETGYM_PURE_VEG_CATALOG : [];
  }

  function getPhotoUrl(key) {
    const map = window.DIET_PHOTOS || {};
    return map[key] || map.curry || '';
  }

  const MEAL_LABELS = {
    breakfast: '🌅 Breakfast',
    lunch: '☀️ Lunch',
    dinner: '🌙 Dinner',
    snack: '⚡ Craving'
  };

  // 8 Full-Day Pure Veg Meal Plans
  const FULL_DAY_PLANS = [
    {
      id: 'insta_tasty_day',
      title: '🔥 Zero-Boring-Food "Insta Specials" Day',
      tag: '🔥 Taste + Diet · ~160g Protein · ~1,970 kcal',
      desc: 'Tiramisu oats, Tandoori Paneer Wrap, Soya Seekh Kabab, Creamy Paneer Pasta & 2-Min Chocolate Mousse!',
      foodIds: ['insta_tiramisu_oats', 'insta_paneer_wrap', 'insta_soya_popcorn', 'insta_paneer_pasta', 'insta_choco_mousse']
    },
    {
      id: 'kabab_sandwich_day',
      title: '🥪 Chickpea Sandwich & Soya Kabab High-Protein Day',
      tag: '🔥 Street & Cafe · ~145g Protein · ~1,860 kcal',
      desc: 'Tandoori Chickpea-Paneer Sandwich, Soya Pulao, Galouti Kabab, Tawa Soya Seekh Kabab & Sattu Cooler.',
      foodIds: ['sig_tandoori_chickpea_paneer_sw', 'meal_soya_pulao', 'sig_soya_chana_galouti', 'sig_soya_seekh_kabab', 'sattu_drink']
    },
    {
      id: 'desi_everyday_guj',
      title: '🍛 Everyday Desi Home (Mag, Chana & Handvo)',
      tag: '🏠 Normal Home Food · ~110g Protein · ~1,950 kcal',
      desc: '100% normal Indian/Gujarati kitchen food—Dal Handvo, Khatta Mag, Fangaavela Mag Chaat, Kala Chana, Paneer Thepla & Kadhi-Khichdi.',
      foodIds: ['desi_handvo', 'desi_khatta_mag', 'desi_fangaavela_mag', 'desi_kala_chana_masala', 'desi_paneer_thepla', 'desi_kadhi_khichdi']
    },
    {
      id: 'home_muscle',
      title: '🏠 Home-Cooked Muscle Gain (No Supplements)',
      tag: '💪 100% Home · ~130g Protein · ~2,150 kcal',
      desc: 'Pure Indian home kitchen plan—zero protein powder, zero eggs. Powered by moong chilla, rajma, paneer, soya & sattu.',
      foodIds: ['meal_moong_chilla', 'meal_rajma_chawal', 'roasted_chana', 'sattu_drink', 'meal_paneer_bhurji']
    },
    {
      id: 'home_cut',
      title: '🔥 Pure Veg Fat Loss / Shred',
      tag: '⚡ High-Protein Cut · ~122g Protein · ~1,480 kcal',
      desc: 'High protein, controlled calories, high fiber to burn fat while protecting muscle mass.',
      foodIds: ['desi_moong_dhokla', 'sig_hara_bhara_soya_kabab', 'desi_fangaavela_mag', 'insta_soya_chilli', 'sig_paneer_skewers', 'whey_scoop']
    },
    {
      id: 'hard_bulk',
      title: '💪 Clean Pure Veg Mass Bulk',
      tag: '🏋️ Hard Gainer · ~155g Protein · ~2,650 kcal',
      desc: 'Calorie-dense whole foods and homemade mass shake for steady strength & muscle gain.',
      foodIds: ['mass_shake_home', 'meal_moong_chilla', 'meal_palak_paneer', 'sig_pb_stuffed_dates', 'insta_burrito_bowl']
    }
  ];

  function loadDietState() {
    const key = DIET_STORAGE_PREFIX + getActiveUser();
    try {
      const saved = JSON.parse(localStorage.getItem(key) || 'null');
      if (saved) return saved;
    } catch {}
    return { weightKg: 70, goal: 'recomp', customFoods: [], logsByDay: {}, waterByDay: {} };
  }

  let dietState = loadDietState();

  function saveDietState() {
    const key = DIET_STORAGE_PREFIX + getActiveUser();
    try { localStorage.setItem(key, JSON.stringify(dietState)); } catch {}
  }

  function calcTargets() {
    const w = Math.max(35, Math.min(180, parseFloat(dietState.weightKg) || 70));
    const g = dietState.goal || 'recomp';
    const mult = g === 'cut' ? 25 : g === 'recomp' ? 30 : g === 'bulk' ? 35 : 40;
    const pMult = g === 'cut' ? 1.8 : g === 'recomp' ? 1.7 : 1.6;
    const kcal = Math.round(w * mult);
    const p = Math.round(w * pMult);
    const f = Math.round((kcal * 0.25) / 9);
    const c = Math.max(60, Math.round((kcal - p * 4 - f * 9) / 4));
    return { kcal, p, c, f };
  }

  function getAllFoods() {
    return [...(dietState.customFoods || []), ...getCatalog()];
  }

  function getTodayLog() {
    const k = todayKey();
    if (!dietState.logsByDay) dietState.logsByDay = {};
    if (!Array.isArray(dietState.logsByDay[k])) dietState.logsByDay[k] = [];
    return dietState.logsByDay[k];
  }

  function getTodayWater() {
    const k = todayKey();
    if (!dietState.waterByDay) dietState.waterByDay = {};
    return dietState.waterByDay[k] || 0;
  }

  function addFoodToToday(food) {
    const list = getTodayLog();
    list.push({
      uid: Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      foodId: food.id,
      name: food.name,
      serving: food.serving,
      p: Number(food.p) || 0,
      c: Number(food.c) || 0,
      f: Number(food.f) || 0,
      kcal: Number(food.kcal) || 0
    });
    saveDietState();
    renderDietToday();
    if (typeof window.alert === 'function') {
      window.alert(`Added ${food.name} (+${food.p}g protein)`);
    }
  }

  function loadPlanToToday(plan) {
    const all = getAllFoods();
    const list = getTodayLog();
    plan.foodIds.forEach((fid) => {
      const f = all.find((x) => x.id === fid);
      if (f) {
        list.push({
          uid: Date.now() + '_' + Math.random().toString(36).slice(2, 6),
          foodId: f.id,
          name: f.name,
          serving: f.serving,
          p: f.p, c: f.c, f: f.f, kcal: f.kcal
        });
      }
    });
    saveDietState();
    renderDietToday();
    switchDietSubtab('diet-today');
    window.alert(`Loaded "${plan.title}" into Today's Diet!`);
  }

  // --- RECIPE MODAL VIEWER (WITH DISH PHOTO) ---
  function openRecipeModal(food) {
    let modal = document.getElementById('dietRecipeModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'dietRecipeModal';
      modal.className = 'diet-recipe-backdrop';
      modal.innerHTML = `
        <div class="diet-recipe-sheet" role="dialog" aria-modal="true">
          <div class="dr-photo-wrap">
            <img id="drPhoto" alt="Dish photo" />
            <button class="dr-photo-close" id="drCloseBtn" aria-label="Close">✕</button>
            <div id="drBadges" class="diet-tags dr-photo-badges"></div>
          </div>
          <div class="dr-inner">
            <h3 id="drTitle"></h3>
            <div id="drSub" class="muted-text" style="font-size:12.5px;margin-bottom:10px"></div>
            <div id="drMacros" class="diet-macro-strip" style="margin-bottom:12px"></div>
            <div id="drBody" class="diet-recipe-body"></div>
            <div class="diet-recipe-foot">
              <button class="btn-ghost" id="drCloseBtn2">Close</button>
              <button class="btn-primary" id="drLogBtn">+ Log to Today</button>
            </div>
          </div>
        </div>`;
      document.body.appendChild(modal);
      const closeFn = () => modal.classList.remove('open');
      modal.querySelector('#drCloseBtn').addEventListener('click', closeFn);
      modal.querySelector('#drCloseBtn2').addEventListener('click', closeFn);
      modal.addEventListener('click', (e) => { if (e.target === modal) closeFn(); });
    }

    const r = food.recipe || {
      time: 'Quick Prep',
      ingredients: [food.serving],
      steps: [food.tip || 'Prepare fresh with minimal oil and your favorite Indian spices.']
    };

    const imgEl = modal.querySelector('#drPhoto');
    const photoSrc = getPhotoUrl(food.photo);
    imgEl.src = photoSrc;
    imgEl.alt = food.name;

    modal.querySelector('#drBadges').innerHTML = `
      <span class="dtag veg">🟢 100% Pure Veg</span>
      ${food.meal ? `<span class="dtag meal">${MEAL_LABELS[food.meal] || food.meal}</span>` : ''}
      ${food.source === 'insta' ? `<span class="dtag insta">🔥 Insta</span>` : ''}
      ${food.vegan ? '<span class="dtag vegan">🌱 Vegan</span>' : ''}
      ${r.time ? `<span class="dtag">⏱️ ${r.time}</span>` : ''}
    `;
    modal.querySelector('#drTitle').textContent = window.sgTranslateDish ? window.sgTranslateDish(food.name) : food.name;
    modal.querySelector('#drSub').textContent = `Serving: ${food.serving}`;
    modal.querySelector('#drMacros').innerHTML = `
      <span><b>${food.p}g</b> Protein</span>
      <span><b>${food.c}g</b> Carbs</span>
      <span><b>${food.f}g</b> Fat</span>
      <span><b>${food.kcal}</b> kcal</span>
    `;

    const ingHtml = (r.ingredients || []).map((x) => `<li>${x}</li>`).join('');
    const stepHtml = (r.steps || []).map((x) => `<li>${x}</li>`).join('');
    modal.querySelector('#drBody').innerHTML = `
      <div class="dr-sec">
        <h5>🧂 Ingredients</h5>
        <ul class="dr-list">${ingHtml}</ul>
      </div>
      <div class="dr-sec">
        <h5>👨‍🍳 How to Make It (Step-by-Step)</h5>
        <ol class="dr-steps">${stepHtml}</ol>
      </div>
      ${food.tip ? `<div class="diet-tip">💡 <b>Pro Tip:</b> ${food.tip}</div>` : ''}
    `;

    const logBtn = modal.querySelector('#drLogBtn');
    const newLogBtn = logBtn.cloneNode(true);
    logBtn.parentNode.replaceChild(newLogBtn, logBtn);
    newLogBtn.addEventListener('click', () => {
      addFoodToToday(food);
      modal.classList.remove('open');
    });

    modal.classList.add('open');
  }

  let activeMealFilter = 'all';
  let activeSourceFilter = 'all';
  let activeDietSearch = '';
  let visibleFoodLimit = PAGE_SIZE;
  let activeInstaFilter = 'all';
  let visibleInstaLimit = PAGE_SIZE;

  function switchDietSubtab(id) {
    document.querySelectorAll('.diet-sub-btn').forEach((b) => b.classList.toggle('active', b.dataset.dietSub === id));
    document.querySelectorAll('.diet-sub-panel').forEach((p) => p.classList.toggle('active', p.id === id));
  }

  function renderFoodCardHTML(f) {
    const srcLabel = f.source === 'insta' ? '🔥 Insta' : f.source === 'home' ? '🏠 Home' : f.source === 'shake' ? '🥤 Shake' : '🛒 Store';
    const photoSrc = getPhotoUrl(f.photo);
    return `
      <div class="diet-food-card ${f.source === 'insta' ? 'insta-card' : ''}">
        <div class="diet-card-photo" data-recipe-food="${f.id}">
          <img src="${photoSrc}" alt="${f.name}" loading="lazy" />
          <span class="dphoto-pro">${f.p}g P · ${f.kcal} kcal</span>
          <span class="dphoto-meal">${MEAL_LABELS[f.meal] || '🥗 Pure Veg'}</span>
        </div>
        <div class="diet-card-body">
          <div class="diet-tags">
            <span class="dtag veg">🟢 Pure Veg</span>
            <span class="dtag ${f.source}">${srcLabel}</span>
            ${f.vibe ? `<span class="dtag vibe">${f.vibe}</span>` : ''}
            ${f.vegan ? '<span class="dtag vegan">🌱 Vegan</span>' : ''}
          </div>
          <h4>${window.sgTranslateDish ? window.sgTranslateDish(f.name) : f.name}</h4>
          <div class="muted-text" style="font-size:11.5px">${f.serving}${f.recipe && f.recipe.time ? ` · ⏱️ ${f.recipe.time}` : ''}</div>
          <div class="diet-macro-strip">
            <span><b>${f.p}g</b> Protein</span>
            <span><b>${f.c}g</b> Carbs</span>
            <span><b>${f.f}g</b> Fat</span>
            <span><b>${f.kcal}</b> kcal</span>
          </div>
          <div class="diet-card-btn-row">
            <button class="btn-ghost btn-sm" data-recipe-food="${f.id}">📖 Recipe</button>
            <button class="btn-primary btn-sm" data-add-food="${f.id}">+ Log Meal</button>
          </div>
        </div>
      </div>`;
  }

  function wireFoodCardButtons(container) {
    container.querySelectorAll('[data-add-food]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const food = getAllFoods().find((x) => x.id === btn.dataset.addFood);
        if (food) addFoodToToday(food);
      });
    });
    container.querySelectorAll('[data-recipe-food]').forEach((el) => {
      el.addEventListener('click', () => {
        const food = getAllFoods().find((x) => x.id === el.dataset.recipeFood);
        if (food) openRecipeModal(food);
      });
    });
  }

  function renderDietToday() {
    const targets = calcTargets();
    const log = getTodayLog();
    const totals = log.reduce((acc, item) => {
      acc.kcal += item.kcal; acc.p += item.p; acc.c += item.c; acc.f += item.f;
      return acc;
    }, { kcal: 0, p: 0, c: 0, f: 0 });

    const barsMount = document.getElementById('dietMacroBars');
    if (barsMount) {
      const mkBar = (label, cur, tgt, unit, cls) => {
        const pct = Math.min(100, Math.round((cur / Math.max(1, tgt)) * 100));
        return `
          <div class="diet-bar-row">
            <div class="diet-bar-top"><span>${label}</span><strong>${Math.round(cur)}${unit} / ${tgt}${unit} (${pct}%)</strong></div>
            <div class="diet-track"><div class="diet-fill ${cls}" style="width:${pct}%"></div></div>
          </div>`;
      };
      barsMount.innerHTML =
        mkBar('Calories', totals.kcal, targets.kcal, ' kcal', 'fill-cal') +
        mkBar('Protein (Pure Veg)', totals.p, targets.p, 'g', 'fill-pro') +
        mkBar('Carbs', totals.c, targets.c, 'g', 'fill-carb') +
        mkBar('Healthy Fats', totals.f, targets.f, 'g', 'fill-fat');
    }

    const waterVal = getTodayWater();
    const wEl = document.getElementById('dietWaterText');
    if (wEl) wEl.textContent = `${(waterVal / 1000).toFixed(2)} L / 3.50 L`;

    const logMount = document.getElementById('dietTodayLog');
    if (logMount) {
      if (!log.length) {
        logMount.innerHTML = `<p class="muted-text">No meals logged for today yet. Browse <b>🍽️ 1,244 Dishes</b> (Breakfast, Lunch, Dinner & Instant Cravings), <b>🔥 Insta Specials</b>, or load a <b>Full-Day Plan</b>.</p>`;
      } else {
        const all = getAllFoods();
        logMount.innerHTML = log.map((item) => {
          const match = all.find((x) => x.id === item.foodId || x.name === item.name);
          return `
            <div class="diet-log-row">
              <div>
                <strong>${item.name}</strong>
                <div class="muted-text">${item.serving} · <b>${item.p}g P</b> · ${item.c}g C · ${item.f}g F · ${item.kcal} kcal</div>
              </div>
              <div class="btn-group">
                ${match ? `<button class="mini-act" data-open-rec="${match.id}" title="View Recipe">📖</button>` : ''}
                <button class="mini-act" data-del-meal="${item.uid}" title="Remove">✕</button>
              </div>
            </div>`;
        }).join('');
        logMount.querySelectorAll('[data-open-rec]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const food = getAllFoods().find((x) => x.id === btn.dataset.openRec);
            if (food) openRecipeModal(food);
          });
        });
        logMount.querySelectorAll('[data-del-meal]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const k = todayKey();
            dietState.logsByDay[k] = getTodayLog().filter((x) => x.uid !== btn.dataset.delMeal);
            saveDietState();
            renderDietToday();
          });
        });
      }
    }
  }

  function renderInstaSpecials() {
    const mount = document.getElementById('dietInstaMount');
    const moreWrap = document.getElementById('dietInstaMoreWrap');
    if (!mount) return;
    const list = getAllFoods().filter((f) => {
      if (f.source !== 'insta') return false;
      if (activeInstaFilter !== 'all' && f.instaGroup !== activeInstaFilter) return false;
      return true;
    });
    const slice = list.slice(0, visibleInstaLimit);
    mount.innerHTML = slice.map(renderFoodCardHTML).join('');
    wireFoodCardButtons(mount);

    if (moreWrap) {
      if (slice.length < list.length) {
        moreWrap.innerHTML = `<button class="btn-ghost" id="btnLoadMoreInsta">Show More Insta Specials (${slice.length} / ${list.length})</button>`;
        moreWrap.querySelector('#btnLoadMoreInsta').addEventListener('click', () => {
          visibleInstaLimit += PAGE_SIZE;
          renderInstaSpecials();
        });
      } else {
        moreWrap.innerHTML = `<span class="muted-text" style="font-size:12px">Showing all ${list.length} Viral Insta Specials</span>`;
      }
    }
  }

  function renderDietPlans() {
    const mount = document.getElementById('dietPlansMount');
    if (!mount) return;
    const all = getAllFoods();
    mount.innerHTML = FULL_DAY_PLANS.map((plan) => {
      const items = plan.foodIds.map((id) => all.find((x) => x.id === id)).filter(Boolean);
      const tot = items.reduce((a, x) => ({ p: a.p + x.p, c: a.c + x.c, f: a.f + x.f, kcal: a.kcal + x.kcal }), { p: 0, c: 0, f: 0, kcal: 0 });
      return `
        <div class="card diet-plan-card">
          <div class="diet-plan-head">
            <div>
              <span class="badge-eq">${plan.tag}</span>
              <h4>${plan.title}</h4>
              <p class="muted-text">${plan.desc}</p>
            </div>
            <button class="btn-primary btn-sm" data-load-plan="${plan.id}">+ Load Day</button>
          </div>
          <div class="diet-plan-totals">Total: <b>${Math.round(tot.p)}g Protein</b> · ${Math.round(tot.c)}g Carbs · ${Math.round(tot.f)}g Fat · ${Math.round(tot.kcal)} kcal</div>
          <div class="diet-plan-items">
            ${items.map((f) => `
              <div class="diet-plan-line">
                <span>• ${f.name} <small class="muted-text">(${f.serving})</small></span>
                <span class="diet-plan-r"><b>${f.p}g P</b> <button class="mini-rec-link" data-recipe-food="${f.id}">📖</button></span>
              </div>`).join('')}
          </div>
        </div>`;
    }).join('');

    mount.querySelectorAll('[data-load-plan]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const plan = FULL_DAY_PLANS.find((p) => p.id === btn.dataset.loadPlan);
        if (plan) loadPlanToToday(plan);
      });
    });
    wireFoodCardButtons(mount);
  }

  function renderDietFoods() {
    const mount = document.getElementById('dietFoodsMount');
    const countEl = document.getElementById('dietFoodCount');
    const moreWrap = document.getElementById('dietFoodsMoreWrap');
    if (!mount) return;
    const q = activeDietSearch.trim().toLowerCase();
    const list = getAllFoods().filter((f) => {
      if (activeMealFilter !== 'all' && f.meal !== activeMealFilter) return false;
      if (activeSourceFilter === 'home' && f.source !== 'home' && f.source !== 'insta') return false;
      if (activeSourceFilter === 'insta' && f.source !== 'insta') return false;
      if (activeSourceFilter === 'desi' && f.cat !== 'Everyday Desi') return false;
      if (activeSourceFilter === 'store' && f.source !== 'store' && f.source !== 'shake') return false;
      if (activeSourceFilter === 'vegan' && !f.vegan) return false;
      if (q && !(f.name.toLowerCase().includes(q) || (f.cat || '').toLowerCase().includes(q) || (f.tip || '').toLowerCase().includes(q))) return false;
      return true;
    });

    if (countEl) countEl.textContent = `Showing ${Math.min(visibleFoodLimit, list.length)} of ${list.length} Pure Veg dishes (0% Egg · 0% Meat · Photos & Recipes)`;
    if (!list.length) {
      mount.innerHTML = `<div class="card"><p class="muted-text">No matching pure veg dishes. Try clearing filters or add your own custom dish in <b>+ Custom Dish</b>.</p></div>`;
      if (moreWrap) moreWrap.innerHTML = '';
      return;
    }

    const slice = list.slice(0, visibleFoodLimit);
    mount.innerHTML = slice.map(renderFoodCardHTML).join('');
    wireFoodCardButtons(mount);

    if (moreWrap) {
      if (slice.length < list.length) {
        moreWrap.innerHTML = `<button class="btn-primary" id="btnLoadMoreFoods">Load 36 More Dishes (${slice.length} / ${list.length})</button>`;
        moreWrap.querySelector('#btnLoadMoreFoods').addEventListener('click', () => {
          visibleFoodLimit += PAGE_SIZE;
          renderDietFoods();
        });
      } else {
        moreWrap.innerHTML = `<span class="muted-text" style="font-size:12px">All ${list.length} matching Pure Veg dishes loaded</span>`;
      }
    }
  }

  function injectDietSection() {
    const main = document.querySelector('.atlas-main');
    const sideNav = document.querySelector('.side-nav');
    const bottomNav = document.querySelector('.bottom-nav');
    if (!main || document.getElementById('tab-diet')) return;

    if (sideNav && !sideNav.querySelector('[data-tab="diet"]')) {
      const btn = document.createElement('button');
      btn.className = 'side-btn';
      btn.dataset.tab = 'diet';
      btn.innerHTML = '<span>🥗</span> Pure Veg Diet';
      const settingsBtn = document.getElementById('btnSideSettings');
      if (settingsBtn) sideNav.insertBefore(btn, settingsBtn);
      else sideNav.appendChild(btn);
    }

    if (bottomNav && !bottomNav.querySelector('[data-tab="diet"]')) {
      const mBtn = document.createElement('button');
      mBtn.className = 'nav-btn';
      mBtn.dataset.tab = 'diet';
      mBtn.innerHTML = '<span>🥗</span>Diet';
      const progBtn = bottomNav.querySelector('[data-tab="progress"]');
      if (progBtn) bottomNav.insertBefore(mBtn, progBtn);
      else bottomNav.appendChild(mBtn);
      bottomNav.classList.add('nav-5');
    }

    const catalog = getCatalog();
    const cB = catalog.filter((x) => x.meal === 'breakfast').length;
    const cL = catalog.filter((x) => x.meal === 'lunch').length;
    const cD = catalog.filter((x) => x.meal === 'dinner').length;
    const cS = catalog.filter((x) => x.meal === 'snack').length;
    const instaCount = catalog.filter((x) => x.source === 'insta').length;

    const sec = document.createElement('section');
    sec.id = 'tab-diet';
    sec.className = 'tab-panel';
    sec.innerHTML = `
      <div class="panel-header-row">
        <div>
          <h2>🥗 ${catalog.length}+ Pure Veg Diet & Photo Recipes</h2>
          <p class="muted-text">100% Egg-Free · Meat-Free — ${cB} Breakfast · ${cL} Lunch · ${cD} Dinner · ${cS} Instant Cravings</p>
        </div>
      </div>

      <div class="subtab-bar diet-subtab-bar">
        <button class="subtab-btn diet-sub-btn active" data-diet-sub="diet-foods">🍽️ All Dishes (${catalog.length})</button>
        <button class="subtab-btn diet-sub-btn insta-tab-btn" data-diet-sub="diet-insta">🔥 Insta Specials (${instaCount})</button>
        <button class="subtab-btn diet-sub-btn" data-diet-sub="diet-today">📊 Today & Macros</button>
        <button class="subtab-btn diet-sub-btn" data-diet-sub="diet-plans">📋 Day Plans (${FULL_DAY_PLANS.length})</button>
        <button class="subtab-btn diet-sub-btn" data-diet-sub="diet-custom">+ Custom Dish</button>
      </div>

      <!-- SUBTAB 1: 1,244+ PURE VEG DISHES BY MEAL SLOT -->
      <div id="diet-foods" class="diet-sub-panel active">
        <div class="card diet-filter-card">
          <div class="diet-meal-bar" id="dietMealChips">
            <button class="diet-meal-pill active" data-meal="all">All <span>${catalog.length}</span></button>
            <button class="diet-meal-pill" data-meal="breakfast">🌅 Breakfast <span>${cB}</span></button>
            <button class="diet-meal-pill" data-meal="lunch">☀️ Lunch <span>${cL}</span></button>
            <button class="diet-meal-pill" data-meal="dinner">🌙 Dinner <span>${cD}</span></button>
            <button class="diet-meal-pill" data-meal="snack">⚡ Instant Cravings <span>${cS}</span></button>
          </div>
          <input type="search" id="dietSearchInput" placeholder="Search soya kabab, chickpea sandwich, mag, chana, handvo, pasta, pizza, mousse..." />
          <div class="diet-chip-row" id="dietSourceChips">
            <button class="sg-layout-pill active" data-src="all">All Pure Veg</button>
            <button class="sg-layout-pill" data-src="home">🏠 Home-Made (95%)</button>
            <button class="sg-layout-pill" data-src="desi">🍛 Everyday Desi (Mag/Chana)</button>
            <button class="sg-layout-pill" data-src="insta">🔥 Insta Specials</button>
            <button class="sg-layout-pill" data-src="vegan">🌱 100% Vegan</button>
            <button class="sg-layout-pill" data-src="store">🛒 Store / Shakes</button>
          </div>
          <div id="dietFoodCount" class="muted-text" style="font-size:11.5px;margin-top:2px"></div>
        </div>
        <div id="dietFoodsMount" class="diet-foods-grid"></div>
        <div id="dietFoodsMoreWrap" class="diet-more-wrap"></div>
      </div>

      <!-- SUBTAB 2: VIRAL INSTAGRAM MOUTH-WATERING SPECIALS -->
      <div id="diet-insta" class="diet-sub-panel">
        <div class="card diet-insta-hero">
          <h4>🔥 Mouth-Watering Viral Insta Specials (Diet + Taste!)</h4>
          <p class="muted-text">Soya kababs, smashed chickpea sandwiches, tandoori wraps, creamy paneer pasta, moong pizza & chocolate mousse—100% Pure Veg with photos & recipes.</p>
          <div class="diet-chip-row" id="dietInstaChips" style="margin-top:8px">
            <button class="sg-layout-pill active" data-ig="all">🔥 All (${instaCount})</button>
            <button class="sg-layout-pill" data-ig="street">🥪 Sandwiches, Wraps & Burgers</button>
            <button class="sg-layout-pill" data-ig="crispy">🔥 Kababs, Soya & Bowls</button>
            <button class="sg-layout-pill" data-ig="pasta">🍝 Pasta & Pizza</button>
            <button class="sg-layout-pill" data-ig="dessert">🍫 Desserts & Oats</button>
          </div>
        </div>
        <div id="dietInstaMount" class="diet-foods-grid"></div>
        <div id="dietInstaMoreWrap" class="diet-more-wrap"></div>
      </div>

      <!-- SUBTAB 3: TODAY & MACRO TARGETS -->
      <div id="diet-today" class="diet-sub-panel">
        <div class="card">
          <div class="diet-calc-row">
            <label>Your Weight (kg)<input type="number" id="dietWeightInput" min="35" max="180" step="0.5" value="${dietState.weightKg}" /></label>
            <label>Goal
              <select id="dietGoalSelect">
                <option value="cut" ${dietState.goal === 'cut' ? 'selected' : ''}>Fat Loss / Cut</option>
                <option value="recomp" ${dietState.goal === 'recomp' ? 'selected' : ''}>Lean Recomp</option>
                <option value="bulk" ${dietState.goal === 'bulk' ? 'selected' : ''}>Lean Bulk</option>
                <option value="hardbulk" ${dietState.goal === 'hardbulk' ? 'selected' : ''}>Hard Mass Bulk</option>
              </select>
            </label>
          </div>
          <div id="dietMacroBars" class="diet-macro-bars"></div>
          <div class="diet-water-bar">
            <span>💧 Hydration: <strong id="dietWaterText">0.00 L / 3.50 L</strong></span>
            <div class="btn-group">
              <button class="btn-ghost btn-sm" id="btnWaterAdd">+250ml</button>
              <button class="btn-ghost btn-sm" id="btnWaterReset">Reset</button>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="section-subhead">
            <h4>Today's Pure Veg Meals</h4>
            <button class="btn-ghost btn-sm" id="btnClearTodayDiet">Clear Day</button>
          </div>
          <div id="dietTodayLog" class="diet-log-list"></div>
        </div>
      </div>

      <!-- SUBTAB 4: FULL-DAY MEAL PLANS -->
      <div id="diet-plans" class="diet-sub-panel">
        <div id="dietPlansMount" class="diet-plans-grid"></div>
      </div>

      <!-- SUBTAB 5: ADD CUSTOM PURE VEG DISH -->
      <div id="diet-custom" class="diet-sub-panel">
        <div class="card">
          <h4>Add Your Own Home, Desi or Insta Pure Veg Dish</h4>
          <p class="muted-text" style="margin-bottom:10px">Saved privately to your profile with its recipe so you can view & log it anytime.</p>
          <form id="dietCustomForm" class="body-form-grid">
            <label style="grid-column:1/-1">Dish / Food Name<input type="text" id="dcName" required placeholder="e.g. Mom's Khatta Mag or Soya Kabab Roll" /></label>
            <label>Meal Slot
              <select id="dcMeal">
                <option value="breakfast">🌅 Breakfast</option>
                <option value="lunch">☀️ Lunch</option>
                <option value="dinner">🌙 Dinner</option>
                <option value="snack">⚡ Instant Craving</option>
              </select>
            </label>
            <label>Serving Size<input type="text" id="dcServing" required placeholder="e.g. 1 big bowl" /></label>
            <label>Protein (g)<input type="number" id="dcP" required min="0" step="0.5" placeholder="22" /></label>
            <label>Carbs (g)<input type="number" id="dcC" required min="0" step="0.5" placeholder="40" /></label>
            <label>Fats (g)<input type="number" id="dcF" required min="0" step="0.5" placeholder="6" /></label>
            <label>Calories (kcal)<input type="number" id="dcKcal" required min="0" step="1" placeholder="302" /></label>
            <label style="grid-column:1/-1">Recipe / How to Make It (1 step per line)
              <textarea id="dcRecipe" rows="3" placeholder="1. Soak & boil...&#10;2. Pan-sear with spices..."></textarea>
            </label>
            <button type="submit" class="btn-primary">Save & Log Custom Veg Food</button>
          </form>
        </div>
      </div>
    `;
    main.appendChild(sec);

    document.querySelectorAll('[data-tab="diet"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
        document.querySelectorAll('.nav-btn, .side-btn').forEach((b) => b.classList.remove('active'));
        sec.classList.add('active');
        document.querySelectorAll('[data-tab="diet"]').forEach((b) => b.classList.add('active'));
        renderDietToday();
        renderInstaSpecials();
        renderDietPlans();
        renderDietFoods();
      });
    });

    sec.querySelectorAll('.diet-sub-btn').forEach((b) => {
      b.addEventListener('click', () => switchDietSubtab(b.dataset.dietSub));
    });

    document.getElementById('dietWeightInput').addEventListener('input', (e) => {
      dietState.weightKg = parseFloat(e.target.value) || 70;
      saveDietState();
      renderDietToday();
    });
    document.getElementById('dietGoalSelect').addEventListener('change', (e) => {
      dietState.goal = e.target.value;
      saveDietState();
      renderDietToday();
    });

    document.getElementById('btnWaterAdd').addEventListener('click', () => {
      const k = todayKey();
      dietState.waterByDay[k] = getTodayWater() + 250;
      saveDietState();
      renderDietToday();
    });
    document.getElementById('btnWaterReset').addEventListener('click', () => {
      dietState.waterByDay[todayKey()] = 0;
      saveDietState();
      renderDietToday();
    });
    document.getElementById('btnClearTodayDiet').addEventListener('click', () => {
      dietState.logsByDay[todayKey()] = [];
      saveDietState();
      renderDietToday();
    });

    document.querySelectorAll('#dietMealChips [data-meal]').forEach((b) => {
      b.addEventListener('click', () => {
        activeMealFilter = b.dataset.meal;
        visibleFoodLimit = PAGE_SIZE;
        document.querySelectorAll('#dietMealChips [data-meal]').forEach((x) => x.classList.toggle('active', x === b));
        renderDietFoods();
      });
    });

    document.getElementById('dietSearchInput').addEventListener('input', (e) => {
      activeDietSearch = e.target.value;
      visibleFoodLimit = PAGE_SIZE;
      renderDietFoods();
    });

    document.querySelectorAll('#dietSourceChips [data-src]').forEach((b) => {
      b.addEventListener('click', () => {
        activeSourceFilter = b.dataset.src;
        visibleFoodLimit = PAGE_SIZE;
        document.querySelectorAll('#dietSourceChips [data-src]').forEach((x) => x.classList.toggle('active', x === b));
        renderDietFoods();
      });
    });

    document.querySelectorAll('#dietInstaChips [data-ig]').forEach((b) => {
      b.addEventListener('click', () => {
        activeInstaFilter = b.dataset.ig;
        visibleInstaLimit = PAGE_SIZE;
        document.querySelectorAll('#dietInstaChips [data-ig]').forEach((x) => x.classList.toggle('active', x === b));
        renderInstaSpecials();
      });
    });

    document.getElementById('dietCustomForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const rawRec = (document.getElementById('dcRecipe').value || '').trim();
      const steps = rawRec ? rawRec.split(/\n+/).map((s) => s.replace(/^\d+[.)]\s*/, '').trim()).filter(Boolean) : ['Custom Pure Veg dish added by you.'];
      const meal = document.getElementById('dcMeal').value;
      const item = {
        id: 'custom_' + Date.now(),
        name: document.getElementById('dcName').value.trim(),
        meal,
        serving: document.getElementById('dcServing').value.trim(),
        source: 'home',
        cat: 'Home Meals',
        photo: meal === 'breakfast' ? 'chilla' : meal === 'snack' ? 'chaat' : 'curry',
        vegan: false,
        complete: false,
        p: parseFloat(document.getElementById('dcP').value) || 0,
        c: parseFloat(document.getElementById('dcC').value) || 0,
        f: parseFloat(document.getElementById('dcF').value) || 0,
        kcal: parseFloat(document.getElementById('dcKcal').value) || 0,
        tip: 'Custom Pure Veg dish saved to your profile.',
        recipe: { time: 'Custom Recipe', ingredients: [document.getElementById('dcServing').value.trim()], steps }
      };
      dietState.customFoods = [item, ...(dietState.customFoods || [])];
      saveDietState();
      addFoodToToday(item);
      e.target.reset();
      renderDietFoods();
      switchDietSubtab('diet-today');
    });

    renderDietToday();
    renderInstaSpecials();
    renderDietPlans();
    renderDietFoods();

    window.SanketDietAPI = {
      getState: () => dietState,
      saveState: saveDietState,
      calcTargets,
      getTodayLog,
      getAllFoods,
      getPhotoUrl,
      addFoodToToday,
      openRecipeModal,
      renderDietToday,
      renderDietFoods,
      renderInstaSpecials,
      renderDietPlans,
      switchDietSubtab,
      todayKey,
      getActiveUser
    };
    document.dispatchEvent(new CustomEvent('sanketdiet:ready'));
  }

  document.addEventListener('DOMContentLoaded', injectDietSection);
})();
