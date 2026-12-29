// SanketGym Power Features Bundle:
// 1. Macro Gap Auto-Filler
// 2. Weekly Meal Planner (Mon-Sun) + Weekly Average Macros
// 3. 365-Day Consistency Heatmap (Gym + Protein Goal Streaks)
// 4. Gujarati / Hindi / Hinglish / English Language Toggle (UI + 1,244 Dishes)
// 5. 1-Tap Full Backup (Export/Import JSON + Workouts/Diet CSV)
// 6. AMOLED Pure-Black Mode & Accent Themes (Red, Neon Green, Cyber Blue, Gold)
(() => {
  const PREFS_KEY = 'sanketgym_power_prefs_v1';
  const WEEK_KEY_PREFIX = 'sanketgym_weekplan_v1_';
  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const DAY_FULL = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday' };
  const SLOTS = [
    { key: 'breakfast', icon: '🌅', label: 'Breakfast' },
    { key: 'lunch', icon: '☀️', label: 'Lunch' },
    { key: 'dinner', icon: '🌙', label: 'Dinner' },
    { key: 'snack', icon: '⚡', label: 'Instant Craving' }
  ];

  // =========================================================================
  // 1. THEME (AMOLED PURE BLACK + 4 ACCENT COLORS) & LANGUAGE PREFERENCES
  // =========================================================================
  const ACCENTS = {
    red: { name: 'Crimson Red', hex: '#ff3b30', deep: '#d92b1c', soft: 'rgba(255, 59, 48, 0.16)' },
    green: { name: 'Neon Green', hex: '#30d158', deep: '#20a844', soft: 'rgba(48, 209, 88, 0.16)' },
    blue: { name: 'Cyber Blue', hex: '#0a84ff', deep: '#0066cc', soft: 'rgba(10, 132, 255, 0.16)' },
    gold: { name: 'Champ Gold', hex: '#ffd60a', deep: '#d4a800', soft: 'rgba(255, 214, 10, 0.18)' }
  };

  function loadPrefs() {
    try {
      const p = JSON.parse(localStorage.getItem(PREFS_KEY) || 'null');
      if (p) return { amoled: !!p.amoled, accent: p.accent || 'red', lang: p.lang || 'en' };
    } catch {}
    return { amoled: false, accent: 'red', lang: 'en' };
  }

  let prefs = loadPrefs();

  function savePrefs() {
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch {}
  }

  function applyTheme() {
    const root = document.documentElement;
    const ac = ACCENTS[prefs.accent] || ACCENTS.red;
    root.style.setProperty('--red', ac.hex);
    root.style.setProperty('--red-deep', ac.deep);
    root.style.setProperty('--red-soft', ac.soft);
    root.style.setProperty('--accent', ac.hex);
    document.body.classList.toggle('amoled-mode', !!prefs.amoled);
    document.body.dataset.accent = prefs.accent;
  }

  // =========================================================================
  // 2. MULTI-LANGUAGE ENGINE (EN / HINGLISH / HINDI / GUJARATI)
  // =========================================================================
  const UI_I18N = {
    en: {
      code: 'EN',
      nav: { workout: 'Workout', anatomy: 'Anatomy', library: 'Library', diet: 'Diet', progress: 'Progress' },
      side: { workout: 'Workout', anatomy: 'Anatomy', library: 'Exercise Library', diet: 'Pure Veg Diet', progress: 'Progress' },
      meals: { all: 'All', breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner', snack: 'Instant Cravings' },
      sub: { foods: 'All Dishes', insta: 'Insta Specials', today: 'Today & Macros', week: 'Week Plan', plans: 'Day Plans', custom: '+ Custom Dish' }
    },
    hinglish: {
      code: 'HING',
      nav: { workout: 'Workout', anatomy: 'Muscle', library: 'Library', diet: 'Veg Diet', progress: 'Progress' },
      side: { workout: 'Workout', anatomy: 'Body Muscle', library: 'Exercise List', diet: 'Pure Veg Diet', progress: 'Progress' },
      meals: { all: 'Sabhi', breakfast: 'Nashta', lunch: 'Dopahar', dinner: 'Raat Khana', snack: 'Choti Bhookh' },
      sub: { foods: 'Sabhi Dishes', insta: 'Insta Specials', today: 'Aaj ke Macros', week: 'Hafte ka Plan', plans: 'Full Day Plans', custom: '+ Apni Dish' }
    },
    hi: {
      code: 'हिंदी',
      nav: { workout: 'वर्कआउट', anatomy: 'मसल मैप', library: 'लाइब्रेरी', diet: 'वेज डाइट', progress: 'प्रोग्रेस' },
      side: { workout: 'वर्कआउट', anatomy: 'मसल एनाटॉमी', library: 'एक्सरसाइज लिस्ट', diet: 'शुद्ध शाकाहारी डाइट', progress: 'प्रोग्रेस' },
      meals: { all: 'सभी', breakfast: 'नाश्ता', lunch: 'दोपहर खाना', dinner: 'रात का खाना', snack: 'झटपट स्नैक' },
      sub: { foods: 'सभी डिश', insta: 'इंस्टा स्पेशल', today: 'आज के मैक्रोज़', week: 'हफ्ते का प्लान', plans: 'डे प्लान', custom: '+ नई डिश' }
    },
    gu: {
      code: 'ગુજરાતી',
      nav: { workout: 'વર્કઆઉટ', anatomy: 'મસલ મેપ', library: 'લાઇબ્રેરી', diet: 'વેજ ડાયટ', progress: 'પ્રોગ્રેસ' },
      side: { workout: 'વર્કઆઉટ', anatomy: 'મસલ એનાટોમી', library: 'એક્સરસાઇઝ લિસ્ટ', diet: 'શુદ્ધ શાકાહારી ડાયટ', progress: 'પ્રોગ્રેસ' },
      meals: { all: 'બધું', breakfast: 'સવારનો નાસ્તો', lunch: 'બપોરનું ભોજન', dinner: 'રાતનું ભોજન', snack: 'નાની ભૂખ' },
      sub: { foods: 'બધી વાનગી', insta: 'ઇન્સ્ટા સ્પેશિયલ', today: 'આજના મેક્રો', week: 'અઠવાડિયાનો પ્લાન', plans: 'ડે પ્લાન', custom: '+ નવી વાનગી' }
    }
  };

  // Word-level culinary translator for all 1,244 dish titles
  const DISH_DICT = {
    hi: [
      ['Whole Green Moong', 'साबुत हरा मूंग'], ['Green Moong', 'हरा मूंग'], ['Moong Dal', 'मूंग दाल'], ['Yellow Moong', 'पीली मूंग'],
      ['Kala Chana', 'काला चना'], ['Kabuli Chole', 'काबुली छोले'], ['Chickpea', 'छोले'], ['Chole', 'छोले'],
      ['Paneer', 'पनीर'], ['Soya Chunks', 'सोया चंक्स'], ['Soya Granules', 'सोया कीमा'], ['Soya', 'सोया'],
      ['Tofu', 'टोफू'], ['Tempeh', 'टेम्पे'], ['Rajma', 'राजमा'], ['Chola', 'लोबिया'], ['Lobia', 'लोबिया'],
      ['Matki', 'मटकी'], ['Vaal', 'वाल'], ['Mag', 'मूंग'], ['Sattu', 'सत्तू'], ['Besan', 'बेसन'],
      ['Handvo', 'हांडवो'], ['Dhokla', 'ढोकला'], ['Khaman', 'खमण'], ['Thepla', 'थेपला'], ['Muthiya', 'मुठिया'],
      ['Khichdi', 'खिचड़ी'], ['Kadhi', 'कढ़ी'], ['Pulao', 'पुलाव'], ['Biryani', 'बिरयानी'], ['Poha', 'पोहा'],
      ['Upma', 'उपमा'], ['Daliya', 'दलिया'], ['Oats', 'ओट्स'], ['Quinoa', 'क्विनोआ'], ['Chilla', 'चीला'],
      ['Paratha', 'पराठा'], ['Rotis', 'रोटी'], ['Roti', 'रोटी'], ['Rice', 'चावल'], ['Curd', 'दही'], ['Dahi', 'दही'],
      ['Hung-Curd', 'हंग कर्ड'], ['Hung Curd', 'हंग कर्ड'], ['Greek Yogurt', 'ग्रीक योगर्ट'], ['Chaas', 'छाछ'], ['Lassi', 'लस्सी'],
      ['Sandwich', 'सैंडविच'], ['Toast', 'टोस्ट'], ['Wrap', 'रैप'], ['Kathi Roll', 'काठी रोल'], ['Roll', 'रोल'],
      ['Shawarma', 'शवर्मा'], ['Burger', 'बर्गर'], ['Pasta', 'पास्ता'], ['Pizza', 'पिज़्ज़ा'], ['Noodles', 'नूडल्स'],
      ['Kabab', 'कबाब'], ['Tikka', 'टिक्का'], ['Tikki', 'टिक्की'], ['Bhurji', 'भुर्जी'], ['Chaat', 'चाट'],
      ['Makhana', 'मखाना'], ['Peanuts', 'मूंगफली'], ['Mousse', 'मूस'], ['Shake', 'शेक'], ['Smoothie', 'स्मूदी'],
      ['Salad', 'सलाद'], ['Soup', 'सूप'], ['Bowl', 'बाउल'], ['Palak', 'पालक'], ['Methi', 'मेथी'],
      ['Tandoori', 'तंदूरी'], ['Crispy', 'क्रिस्पी'], ['Viral', 'वायरल'], ['Protein', 'प्रोटीन'], ['High-Protein', 'हाई-प्रोटीन'],
      ['Gujarati', 'गुजराती'], ['Desi', 'देसी'], ['Sprouted', 'अंकुरित'], ['Roasted', 'भुना'], ['Boiled', 'उबला'],
      ['Steamed', 'स्टीम्ड'], ['Grilled', 'ग्रिल्ड'], ['Stuffed', 'भरवां'], ['Masoor Dal', 'मसूर दाल'], ['Toor', 'तूर दाल']
    ],
    gu: [
      ['Whole Green Moong', 'આખા લીલા મગ'], ['Green Moong', 'લીલા મગ'], ['Moong Dal', 'મગની દાળ'], ['Yellow Moong', 'પીળી મગ દાળ'],
      ['Kala Chana', 'કાળા ચણા'], ['Kabuli Chole', 'કાબુલી ચણા'], ['Chickpea', 'ચણા'], ['Chole', 'છોલે'],
      ['Paneer', 'પનીર'], ['Soya Chunks', 'સોયા ચંક્સ'], ['Soya Granules', 'સોયા કીમા'], ['Soya', 'સોયા'],
      ['Tofu', 'ટોફુ'], ['Tempeh', 'ટેમ્પે'], ['Rajma', 'રાજમા'], ['Chola', 'ચોળા'], ['Lobia', 'ચોળા'],
      ['Matki', 'મઠ'], ['Vaal', 'વાલ'], ['Mag', 'મગ'], ['Sattu', 'સત્તુ'], ['Besan', 'ચણાનો લોટ'],
      ['Handvo', 'હાંડવો'], ['Dhokla', 'ઢોકળા'], ['Khaman', 'ખમણ'], ['Thepla', 'થેપલા'], ['Muthiya', 'મુઠિયા'],
      ['Khichdi', 'ખીચડી'], ['Kadhi', 'કઢી'], ['Pulao', 'પુલાવ'], ['Biryani', 'બિરયાની'], ['Poha', 'પૌઆ'],
      ['Upma', 'ઉપમા'], ['Daliya', 'ફાડા'], ['Oats', 'ઓટ્સ'], ['Quinoa', 'ક્વિનોઆ'], ['Chilla', 'પુડલા'],
      ['Paratha', 'પરોઠા'], ['Rotis', 'રોટલી'], ['Roti', 'રોટલી'], ['Rice', 'ભાત'], ['Curd', 'દહીં'], ['Dahi', 'દહીં'],
      ['Hung-Curd', 'મસ્કો દહીં'], ['Hung Curd', 'મસ્કો દહીં'], ['Greek Yogurt', 'ગ્રીક યોગર્ટ'], ['Chaas', 'છાશ'], ['Lassi', 'લસ્સી'],
      ['Sandwich', 'સેન્ડવિચ'], ['Toast', 'ટોસ્ટ'], ['Wrap', 'રેપ'], ['Kathi Roll', 'કાઠી રોલ'], ['Roll', 'રોલ'],
      ['Shawarma', 'શવર્મા'], ['Burger', 'બર્ગર'], ['Pasta', 'પાસ્તા'], ['Pizza', 'પિઝા'], ['Noodles', 'નૂડલ્સ'],
      ['Kabab', 'કબાબ'], ['Tikka', 'ટિક્કા'], ['Tikki', 'ટિક્કી'], ['Bhurji', 'ભુરજી'], ['Chaat', 'ચાટ'],
      ['Makhana', 'મખાના'], ['Peanuts', 'સીંગદાણા'], ['Mousse', 'મૂસ'], ['Shake', 'શેક'], ['Smoothie', 'સ્મૂધી'],
      ['Salad', 'સલાડ'], ['Soup', 'સૂપ'], ['Bowl', 'બાઉલ'], ['Palak', 'પાલક'], ['Methi', 'મેથી'],
      ['Tandoori', 'તંદૂરી'], ['Crispy', 'ક્રિસ્પી'], ['Viral', 'વાયરલ'], ['Protein', 'પ્રોટીન'], ['High-Protein', 'હાઈ-પ્રોટીન'],
      ['Gujarati', 'ગુજરાતી'], ['Desi', 'દેશી'], ['Sprouted', 'ફણગાવેલા'], ['Roasted', 'શેકેલા'], ['Boiled', 'બાફેલા'],
      ['Steamed', 'વરાળથી બાફેલા'], ['Grilled', 'ગ્રિલ્ડ'], ['Stuffed', 'ભરેલા'], ['Masoor Dal', 'મસૂર દાળ'], ['Toor', 'તુવેર દાળ']
    ],
    hinglish: [
      ['Whole Green Moong', 'Sabut Hara Mag'], ['Chickpea', 'Kabuli Chana'], ['Curd', 'Dahi'],
      ['Hung-Curd', 'Hung Dahi'], ['Peanuts', 'Singdana'], ['Chilla', 'Pudla / Chilla'], ['Spinach', 'Palak']
    ]
  };

  window.sgTranslateDish = function (name) {
    if (!name || prefs.lang === 'en') return name;
    const pairs = DISH_DICT[prefs.lang];
    if (!pairs) return name;
    let out = name;
    for (const [en, loc] of pairs) {
      out = out.replace(new RegExp(`\\b${en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi'), loc);
    }
    return out;
  };

  function applyLanguage() {
    const t = UI_I18N[prefs.lang] || UI_I18N.en;
    // Topbar language badge
    const langBtn = document.getElementById('sgLangBtn');
    if (langBtn) langBtn.textContent = `🌐 ${t.code}`;

    // Bottom nav
    const navIcons = { workout: '🏋️', anatomy: '🧬', library: '📚', diet: '🥗', progress: '📈' };
    document.querySelectorAll('.bottom-nav .nav-btn[data-tab]').forEach((b) => {
      const k = b.dataset.tab;
      if (t.nav[k]) b.innerHTML = `<span>${navIcons[k] || ''}</span>${t.nav[k]}`;
    });
    // Side nav
    document.querySelectorAll('.side-nav .side-btn[data-tab]').forEach((b) => {
      const k = b.dataset.tab;
      if (t.side[k]) b.innerHTML = `<span>${navIcons[k] || ''}</span> ${t.side[k]}`;
    });

    // Meal pills inside Diet
    const mealIcons = { all: '', breakfast: '🌅 ', lunch: '☀️ ', dinner: '🌙 ', snack: '⚡ ' };
    document.querySelectorAll('#dietMealChips [data-meal]').forEach((b) => {
      const k = b.dataset.meal;
      const cnt = b.querySelector('span')?.textContent || '';
      if (t.meals[k]) b.innerHTML = `${mealIcons[k]}${t.meals[k]} <span>${cnt}</span>`;
    });

    // Re-render diet cards & weekly planner with translated dish names
    if (window.SanketDietAPI) {
      window.SanketDietAPI.renderDietFoods();
      window.SanketDietAPI.renderInstaSpecials();
      window.SanketDietAPI.renderDietToday();
    }
    renderWeeklyPlanner();
    renderMacroGapFiller();
  }

  // =========================================================================
  // 3. MACRO GAP AUTO-FILLER (INJECTED INTO DIET -> TODAY & MACROS)
  // =========================================================================
  let gapFilter = 'all';

  function renderMacroGapFiller() {
    const mount = document.getElementById('sgMacroGapCard');
    const api = window.SanketDietAPI;
    if (!mount || !api) return;

    const tgt = api.calcTargets();
    const log = api.getTodayLog();
    const cur = log.reduce((a, x) => ({ kcal: a.kcal + x.kcal, p: a.p + x.p, c: a.c + x.c, f: a.f + x.f }), { kcal: 0, p: 0, c: 0, f: 0 });
    const remP = Math.max(0, Math.round(tgt.p - cur.p));
    const remKcal = Math.max(0, Math.round(tgt.kcal - cur.kcal));

    const statusEl = mount.querySelector('#sgGapStatus');
    const resEl = mount.querySelector('#sgGapResults');
    if (remP <= 2 && remKcal <= 80) {
      statusEl.innerHTML = `<span style="color:var(--green)">🎉 You've hit your daily Protein (${Math.round(cur.p)}g/${tgt.p}g) & Calorie target!</span>`;
    } else {
      statusEl.innerHTML = `Remaining today: <b style="color:var(--green)">+${remP}g Protein</b> · <b>${remKcal} kcal</b> left`;
    }

    const showMatches = () => {
      const all = api.getAllFoods();
      const maxKcal = remKcal > 120 ? remKcal + 60 : 320;
      const targetP = remP > 5 ? remP : 20;

      const scored = all
        .filter((f) => {
          if (f.kcal > maxKcal || f.p < 8) return false;
          if (gapFilter === 'snack' && f.meal !== 'snack') return false;
          if (gapFilter === 'home' && f.source !== 'home' && f.source !== 'insta') return false;
          if (gapFilter === 'insta' && f.source !== 'insta') return false;
          return true;
        })
        .map((f) => {
          const density = f.p / Math.max(80, f.kcal);
          const pFit = 1 - Math.min(1, Math.abs(Math.min(f.p, targetP) - targetP) / Math.max(15, targetP));
          return { f, score: density * 120 + pFit * 40 + (f.p <= targetP + 8 ? 15 : 0) };
        })
        .sort((a, b) => b.score - a.score)
        .slice(0, 8);

      if (!scored.length) {
        resEl.innerHTML = `<p class="muted-text">No dishes fit under ${maxKcal} kcal with this filter—try switching filter to <b>Any Meal</b>.</p>`;
        return;
      }

      resEl.innerHTML = scored.map(({ f }) => `
        <div class="sg-gap-item">
          <img src="${api.getPhotoUrl(f.photo)}" alt="${f.name}" />
          <div class="sg-gap-info">
            <strong>${window.sgTranslateDish(f.name)}</strong>
            <div class="muted-text">${f.p}g P · ${f.c}g C · ${f.f}g F · <b>${f.kcal} kcal</b></div>
          </div>
          <div class="btn-group">
            <button class="mini-act" data-gap-rec="${f.id}" title="Recipe">📖</button>
            <button class="btn-primary btn-sm" data-gap-add="${f.id}">+ Log</button>
          </div>
        </div>
      `).join('');

      resEl.querySelectorAll('[data-gap-add]').forEach((b) => {
        b.addEventListener('click', () => {
          const food = all.find((x) => x.id === b.dataset.gapAdd);
          if (food) {
            api.addFoodToToday(food);
            renderMacroGapFiller();
            renderHeatmap();
          }
        });
      });
      resEl.querySelectorAll('[data-gap-rec]').forEach((b) => {
        b.addEventListener('click', () => {
          const food = all.find((x) => x.id === b.dataset.gapRec);
          if (food) api.openRecipeModal(food);
        });
      });
    };

    const btn = mount.querySelector('#btnFillRemaining');
    if (btn && !btn.dataset.wired) {
      btn.dataset.wired = '1';
      btn.addEventListener('click', showMatches);
    }
    if (resEl && resEl.children.length) showMatches();
  }

  function injectMacroGapUI() {
    const todayPanel = document.getElementById('diet-today');
    if (!todayPanel || document.getElementById('sgMacroGapCard')) return;
    const card = document.createElement('div');
    card.id = 'sgMacroGapCard';
    card.className = 'card sg-gap-card';
    card.innerHTML = `
      <div class="section-subhead">
        <div>
          <h4>🎯 Macro Gap Auto-Filler</h4>
          <div id="sgGapStatus" class="muted-text" style="font-size:12px"></div>
        </div>
        <button class="btn-primary btn-sm" id="btnFillRemaining">🎯 Fill Remaining</button>
      </div>
      <div class="diet-chip-row" id="sgGapChips" style="margin:8px 0">
        <button class="sg-layout-pill active" data-gf="all">Any Meal</button>
        <button class="sg-layout-pill" data-gf="snack">⚡ Instant Craving</button>
        <button class="sg-layout-pill" data-gf="home">🏠 Home-Made</button>
        <button class="sg-layout-pill" data-gf="insta">🔥 Insta Special</button>
      </div>
      <div id="sgGapResults" class="sg-gap-list"></div>
    `;
    const firstCard = todayPanel.querySelector('.card');
    if (firstCard && firstCard.nextSibling) todayPanel.insertBefore(card, firstCard.nextSibling);
    else todayPanel.appendChild(card);

    card.querySelectorAll('#sgGapChips [data-gf]').forEach((b) => {
      b.addEventListener('click', () => {
        gapFilter = b.dataset.gf;
        card.querySelectorAll('#sgGapChips [data-gf]').forEach((x) => x.classList.toggle('active', x === b));
        card.querySelector('#btnFillRemaining').click();
      });
    });
    renderMacroGapFiller();
  }

  // =========================================================================
  // 4. WEEKLY MEAL PLANNER (MON–SUN) + WEEKLY AVERAGE MACROS
  // =========================================================================
  let selectedDay = DAYS[(new Date().getDay() + 6) % 7] || 'Mon';

  function getWeekStorageKey() {
    const u = window.SanketDietAPI ? window.SanketDietAPI.getActiveUser() : 'sanket';
    return WEEK_KEY_PREFIX + u;
  }

  function loadWeekPlan() {
    try {
      const w = JSON.parse(localStorage.getItem(getWeekStorageKey()) || 'null');
      if (w && typeof w === 'object') return w;
    } catch {}
    const empty = {};
    DAYS.forEach((d) => { empty[d] = { breakfast: null, lunch: null, dinner: null, snack: null }; });
    return empty;
  }

  let weekPlan = loadWeekPlan();

  function saveWeekPlan() {
    try { localStorage.setItem(getWeekStorageKey(), JSON.stringify(weekPlan)); } catch {}
  }

  function autoFillFullWeek() {
    const api = window.SanketDietAPI;
    if (!api) return;
    const all = api.getAllFoods();
    const byMeal = {
      breakfast: all.filter((f) => f.meal === 'breakfast' && f.p >= 18),
      lunch: all.filter((f) => f.meal === 'lunch' && f.p >= 22),
      dinner: all.filter((f) => f.meal === 'dinner' && f.p >= 22),
      snack: all.filter((f) => f.meal === 'snack' && f.p >= 14)
    };
    const used = new Set();
    const pick = (arr, idx) => {
      if (!arr.length) return null;
      for (let i = 0; i < arr.length; i++) {
        const cand = arr[(idx * 17 + i * 7) % arr.length];
        if (!used.has(cand.id)) { used.add(cand.id); return cand.id; }
      }
      return arr[idx % arr.length].id;
    };
    DAYS.forEach((d, i) => {
      weekPlan[d] = {
        breakfast: pick(byMeal.breakfast, i),
        lunch: pick(byMeal.lunch, i),
        dinner: pick(byMeal.dinner, i),
        snack: pick(byMeal.snack, i)
      };
    });
    saveWeekPlan();
    renderWeeklyPlanner();
    window.alert('Auto-filled Mon–Sun with 28 varied high-protein Pure Veg dishes!');
  }

  function openWeekDishPicker(day, slotKey) {
    const api = window.SanketDietAPI;
    if (!api) return;
    let modal = document.getElementById('sgWeekPickerModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'sgWeekPickerModal';
      modal.className = 'diet-recipe-backdrop';
      modal.innerHTML = `
        <div class="diet-recipe-sheet" style="max-height:82vh">
          <div class="dr-inner">
            <div class="section-subhead" style="margin-bottom:8px">
              <h4 id="sgWpTitle" style="margin:0">Pick a Dish</h4>
              <button class="mini-act" id="sgWpClose">✕</button>
            </div>
            <input type="search" id="sgWpSearch" placeholder="Search paneer, soya, mag, chana, sandwich, kabab..." style="margin-bottom:10px" />
            <div id="sgWpList" class="sg-gap-list" style="max-height:56vh;overflow-y:auto"></div>
          </div>
        </div>`;
      document.body.appendChild(modal);
      modal.querySelector('#sgWpClose').addEventListener('click', () => modal.classList.remove('open'));
      modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('open'); });
    }

    const slotMeta = SLOTS.find((s) => s.key === slotKey);
    modal.querySelector('#sgWpTitle').textContent = `${DAY_FULL[day]} · ${slotMeta.icon} ${slotMeta.label}`;
    const searchEl = modal.querySelector('#sgWpSearch');
    const listEl = modal.querySelector('#sgWpList');
    searchEl.value = '';

    const allSlotFoods = api.getAllFoods().filter((f) => f.meal === slotKey);
    const draw = () => {
      const q = searchEl.value.trim().toLowerCase();
      const matches = allSlotFoods.filter((f) => !q || f.name.toLowerCase().includes(q) || (f.cat || '').toLowerCase().includes(q)).slice(0, 30);
      listEl.innerHTML = matches.map((f) => `
        <div class="sg-gap-item">
          <img src="${api.getPhotoUrl(f.photo)}" alt="${f.name}" />
          <div class="sg-gap-info">
            <strong>${window.sgTranslateDish(f.name)}</strong>
            <div class="muted-text">${f.p}g P · ${f.c}g C · ${f.f}g F · ${f.kcal} kcal</div>
          </div>
          <button class="btn-primary btn-sm" data-pick-id="${f.id}">Select</button>
        </div>
      `).join('');
      listEl.querySelectorAll('[data-pick-id]').forEach((b) => {
        b.addEventListener('click', () => {
          if (!weekPlan[day]) weekPlan[day] = {};
          weekPlan[day][slotKey] = b.dataset.pickId;
          saveWeekPlan();
          renderWeeklyPlanner();
          modal.classList.remove('open');
        });
      });
    };
    searchEl.oninput = draw;
    draw();
    modal.classList.add('open');
  }

  function renderWeeklyPlanner() {
    const mount = document.getElementById('diet-week');
    const api = window.SanketDietAPI;
    if (!mount || !api) return;
    const all = api.getAllFoods();
    const byId = new Map(all.map((f) => [f.id, f]));

    // Calculate weekly average macros across days that have at least 1 planned meal
    let activeDays = 0, sumP = 0, sumC = 0, sumF = 0, sumK = 0;
    DAYS.forEach((d) => {
      const dp = weekPlan[d] || {};
      let dP = 0, dC = 0, dF = 0, dK = 0, hasAny = false;
      SLOTS.forEach((s) => {
        const f = byId.get(dp[s.key]);
        if (f) { hasAny = true; dP += f.p; dC += f.c; dF += f.f; dK += f.kcal; }
      });
      if (hasAny) { activeDays++; sumP += dP; sumC += dC; sumF += dF; sumK += dK; }
    });
    const div = Math.max(1, activeDays);

    const avgEl = mount.querySelector('#sgWeekAvg');
    if (avgEl) {
      avgEl.innerHTML = `
        <span><b>${Math.round(sumK / div)}</b> Avg kcal/day</span>
        <span><b style="color:var(--green)">${Math.round(sumP / div)}g</b> Avg Protein</span>
        <span><b>${Math.round(sumC / div)}g</b> Avg Carbs</span>
        <span><b>${Math.round(sumF / div)}g</b> Avg Fat</span>
      `;
    }

    const dayPills = mount.querySelector('#sgWeekDays');
    if (dayPills) {
      dayPills.innerHTML = DAYS.map((d) => {
        const dp = weekPlan[d] || {};
        const count = SLOTS.filter((s) => dp[s.key]).length;
        return `<button class="diet-meal-pill ${d === selectedDay ? 'active' : ''}" data-wday="${d}">${d} <span>${count}/4</span></button>`;
      }).join('');
      dayPills.querySelectorAll('[data-wday]').forEach((b) => {
        b.addEventListener('click', () => {
          selectedDay = b.dataset.wday;
          renderWeeklyPlanner();
        });
      });
    }

    const dayBox = mount.querySelector('#sgWeekDayContent');
    if (dayBox) {
      const dp = weekPlan[selectedDay] || {};
      let dayP = 0, dayC = 0, dayF = 0, dayK = 0;
      const rows = SLOTS.map((s) => {
        const f = byId.get(dp[s.key]);
        if (f) { dayP += f.p; dayC += f.c; dayF += f.f; dayK += f.kcal; }
        return `
          <div class="sg-week-slot">
            <div class="sg-week-slot-head">
              <strong>${s.icon} ${s.label}</strong>
              <button class="btn-ghost btn-sm" data-wpick="${s.key}">${f ? 'Swap' : '+ Pick Dish'}</button>
            </div>
            ${f ? `
              <div class="sg-gap-item" style="margin-top:6px">
                <img src="${api.getPhotoUrl(f.photo)}" alt="${f.name}" />
                <div class="sg-gap-info">
                  <strong>${window.sgTranslateDish(f.name)}</strong>
                  <div class="muted-text">${f.p}g P · ${f.c}g C · ${f.f}g F · ${f.kcal} kcal</div>
                </div>
                <button class="mini-act" data-wrec="${f.id}" title="Recipe">📖</button>
              </div>` : `<div class="muted-text" style="font-size:12px;margin-top:4px">Not planned yet — tap <b>+ Pick Dish</b> or <b>Auto-Fill Week</b>.</div>`}
          </div>`;
      }).join('');

      dayBox.innerHTML = `
        <div class="section-subhead" style="margin-bottom:8px">
          <div>
            <h4 style="margin:0">${DAY_FULL[selectedDay]} Plan</h4>
            <div class="muted-text" style="font-size:12px">Day Total: <b style="color:var(--green)">${Math.round(dayP)}g P</b> · ${Math.round(dayC)}g C · ${Math.round(dayF)}g F · ${Math.round(dayK)} kcal</div>
          </div>
          <button class="btn-primary btn-sm" id="btnLoadWeekDay">+ Load ${selectedDay} to Today</button>
        </div>
        <div class="sg-week-slots">${rows}</div>
      `;

      dayBox.querySelectorAll('[data-wpick]').forEach((b) => {
        b.addEventListener('click', () => openWeekDishPicker(selectedDay, b.dataset.wpick));
      });
      dayBox.querySelectorAll('[data-wrec]').forEach((b) => {
        b.addEventListener('click', () => {
          const f = byId.get(b.dataset.wrec);
          if (f) api.openRecipeModal(f);
        });
      });
      const loadBtn = dayBox.querySelector('#btnLoadWeekDay');
      if (loadBtn) {
        loadBtn.addEventListener('click', () => {
          let added = 0;
          SLOTS.forEach((s) => {
            const f = byId.get(dp[s.key]);
            if (f) { api.addFoodToToday(f); added++; }
          });
          if (added) {
            api.switchDietSubtab('diet-today');
            renderMacroGapFiller();
            renderHeatmap();
          } else {
            window.alert(`No dishes planned for ${DAY_FULL[selectedDay]} yet—tap Auto-Fill Week first!`);
          }
        });
      }
    }
  }

  function injectWeeklyPlannerUI() {
    const tabDiet = document.getElementById('tab-diet');
    const subBar = tabDiet?.querySelector('.diet-subtab-bar');
    if (!tabDiet || !subBar || document.getElementById('diet-week')) return;

    const btn = document.createElement('button');
    btn.className = 'subtab-btn diet-sub-btn';
    btn.dataset.dietSub = 'diet-week';
    btn.textContent = '📅 Week Plan';
    const plansBtn = subBar.querySelector('[data-diet-sub="diet-plans"]');
    if (plansBtn) subBar.insertBefore(btn, plansBtn);
    else subBar.appendChild(btn);

    btn.addEventListener('click', () => {
      if (window.SanketDietAPI) window.SanketDietAPI.switchDietSubtab('diet-week');
      renderWeeklyPlanner();
    });

    const panel = document.createElement('div');
    panel.id = 'diet-week';
    panel.className = 'diet-sub-panel';
    panel.innerHTML = `
      <div class="card">
        <div class="section-subhead" style="margin-bottom:8px">
          <div>
            <h4 style="margin:0">📅 Weekly Pure Veg Meal Planner (Mon–Sun)</h4>
            <div class="muted-text" style="font-size:12px">Plan all 7 days in advance & track your weekly average macros</div>
          </div>
          <div class="btn-group">
            <button class="btn-primary btn-sm" id="btnAutoFillWeek">⚡ Auto-Fill Week</button>
            <button class="btn-ghost btn-sm" id="btnClearWeek">Clear</button>
          </div>
        </div>
        <div id="sgWeekAvg" class="diet-macro-strip" style="margin-bottom:10px"></div>
        <div id="sgWeekDays" class="diet-meal-bar"></div>
      </div>
      <div class="card" id="sgWeekDayContent" style="margin-top:10px"></div>
    `;
    tabDiet.appendChild(panel);

    panel.querySelector('#btnAutoFillWeek').addEventListener('click', autoFillFullWeek);
    panel.querySelector('#btnClearWeek').addEventListener('click', () => {
      DAYS.forEach((d) => { weekPlan[d] = { breakfast: null, lunch: null, dinner: null, snack: null }; });
      saveWeekPlan();
      renderWeeklyPlanner();
    });
    renderWeeklyPlanner();
  }

  // =========================================================================
  // 5. 365-DAY CONSISTENCY HEATMAP (GYM + DAILY PROTEIN STREAKS)
  // =========================================================================
  function getWorkoutDatesMap() {
    const map = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k || (!k.includes('gym_atlas') && !k.includes('sanketgym'))) continue;
        if (k.includes('diet') || k.includes('weekplan') || k.includes('power_prefs')) continue;
        const val = JSON.parse(localStorage.getItem(k) || 'null');
        if (!val) continue;
        const sessions = Array.isArray(val.sessions) ? val.sessions : Array.isArray(val.logs) ? val.logs : [];
        sessions.forEach((s) => {
          const rawDate = s.date || s.startedAt || s.ts || s.createdAt;
          if (!rawDate) return;
          const d = new Date(rawDate);
          if (isNaN(d.getTime())) return;
          const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
          map[iso] = (map[iso] || 0) + 1;
        });
      }
    } catch {}
    return map;
  }

  function renderHeatmap() {
    const mount = document.getElementById('sgHeatmapCard');
    if (!mount) return;

    const workoutMap = getWorkoutDatesMap();
    const api = window.SanketDietAPI;
    const dietState = api ? api.getState() : { logsByDay: {} };
    const targets = api ? api.calcTargets() : { p: 115, kcal: 2100 };
    const logsByDay = dietState.logsByDay || {};

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let gymStreak = 0, proStreak = 0, doubleDays = 0, activeDays = 0;
    let gymBroken = false, proBroken = false;
    const cells = [];

    for (let offset = 363; offset >= 0; offset--) {
      const d = new Date(today);
      d.setDate(today.getDate() - offset);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const hasGym = (workoutMap[iso] || 0) > 0;
      const dayMeals = logsByDay[iso] || [];
      const dayP = Math.round(dayMeals.reduce((s, x) => s + (Number(x.p) || 0), 0));
      const dayK = Math.round(dayMeals.reduce((s, x) => s + (Number(x.kcal) || 0), 0));
      const hitPro = dayP >= Math.round(targets.p * 0.8);

      let lvl = 0;
      if (hasGym && hitPro) { lvl = 3; doubleDays++; activeDays++; }
      else if (hitPro) { lvl = 2; activeDays++; }
      else if (hasGym) { lvl = 1; activeDays++; }

      cells.push({ iso, hasGym, workouts: workoutMap[iso] || 0, dayP, dayK, hitPro, lvl });
    }

    // Compute current streaks walking backwards from today
    for (let i = cells.length - 1; i >= 0; i--) {
      const c = cells[i];
      if (!gymBroken) {
        if (c.hasGym) gymStreak++;
        else if (i < cells.length - 1) gymBroken = true;
      }
      if (!proBroken) {
        if (c.hitPro) proStreak++;
        else if (i < cells.length - 1) proBroken = true;
      }
    }

    mount.querySelector('#sgHmStats').innerHTML = `
      <div class="sg-hm-kpi"><strong>${gymStreak}d</strong><span>🔥 Gym Streak</span></div>
      <div class="sg-hm-kpi"><strong>${proStreak}d</strong><span>🥗 Protein Streak</span></div>
      <div class="sg-hm-kpi"><strong>${doubleDays}</strong><span>🏆 Double-Hit</span></div>
      <div class="sg-hm-kpi"><strong>${activeDays}</strong><span>Active / 365d</span></div>
    `;

    const grid = mount.querySelector('#sgHmGrid');
    grid.innerHTML = cells.map((c) =>
      `<button class="sg-hm-cell lvl-${c.lvl}" data-iso="${c.iso}" data-info="${c.iso} · Gym: ${c.workouts} workout(s) · Diet: ${c.dayP}g P / ${c.dayK} kcal" title="${c.iso}: ${c.workouts} gym, ${c.dayP}g protein"></button>`
    ).join('');

    const tip = mount.querySelector('#sgHmTip');
    grid.querySelectorAll('.sg-hm-cell').forEach((cell) => {
      cell.addEventListener('click', () => {
        tip.textContent = cell.dataset.info;
      });
    });
  }

  function injectHeatmapUI() {
    const prog = document.getElementById('tab-progress');
    if (!prog || document.getElementById('sgHeatmapCard')) return;
    const card = document.createElement('div');
    card.id = 'sgHeatmapCard';
    card.className = 'card sg-hm-card';
    card.innerHTML = `
      <div class="section-subhead" style="margin-bottom:8px">
        <div>
          <h3 style="margin:0">🟩 365-Day Consistency Heatmap</h3>
          <div class="muted-text" style="font-size:12px">Tracks Gym Attendance & Pure-Veg Protein Goal Streaks</div>
        </div>
      </div>
      <div id="sgHmStats" class="sg-hm-stats"></div>
      <div class="sg-hm-scroll"><div id="sgHmGrid" class="sg-hm-grid"></div></div>
      <div class="sg-hm-foot">
        <span id="sgHmTip" class="muted-text" style="font-size:11.5px">Tap any square to inspect date details.</span>
        <div class="sg-hm-legend">
          <span><i class="sg-hm-dot lvl-0"></i>Rest</span>
          <span><i class="sg-hm-dot lvl-1"></i>Gym</span>
          <span><i class="sg-hm-dot lvl-2"></i>Protein</span>
          <span><i class="sg-hm-dot lvl-3"></i>Both!</span>
        </div>
      </div>
    `;
    const header = prog.querySelector('.panel-header-row');
    if (header && header.nextSibling) prog.insertBefore(card, header.nextSibling);
    else prog.prepend(card);
    renderHeatmap();
  }

  // =========================================================================
  // 6. 1-TAP FULL BACKUP (JSON / CSV) + THEME & LANGUAGE MODAL
  // =========================================================================
  function downloadBlob(filename, text, mime) {
    const blob = new Blob([text], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 400);
  }

  function exportFullJSON() {
    const dump = { app: 'SanketGym', exportedAt: new Date().toISOString(), storage: {} };
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && (k.includes('gym_atlas') || k.includes('sanketgym'))) {
        dump.storage[k] = localStorage.getItem(k);
      }
    }
    const stamp = new Date().toISOString().slice(0, 10);
    downloadBlob(`sanketgym-full-backup-${stamp}.json`, JSON.stringify(dump, null, 2), 'application/json');
  }

  function exportDietCSV() {
    const api = window.SanketDietAPI;
    const logs = api ? (api.getState().logsByDay || {}) : {};
    const rows = [['Date', 'Dish Name', 'Serving', 'Protein (g)', 'Carbs (g)', 'Fat (g)', 'Calories (kcal)']];
    Object.keys(logs).sort().forEach((day) => {
      (logs[day] || []).forEach((m) => {
        rows.push([day, `"${String(m.name || '').replace(/"/g, '""')}"`, `"${String(m.serving || '').replace(/"/g, '""')}"`, m.p, m.c, m.f, m.kcal]);
      });
    });
    const stamp = new Date().toISOString().slice(0, 10);
    downloadBlob(`sanketgym-diet-logs-${stamp}.csv`, rows.map((r) => r.join(',')).join('\n'), 'text/csv');
  }

  function exportWorkoutsCSV() {
    const rows = [['Date', 'Workout / Exercise', 'Weight (kg)', 'Reps', 'Notes']];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k || (!k.includes('gym_atlas') && !k.includes('sanketgym')) || k.includes('diet')) continue;
      try {
        const val = JSON.parse(localStorage.getItem(k) || 'null');
        const sessions = Array.isArray(val?.sessions) ? val.sessions : [];
        sessions.forEach((s) => {
          const dt = (s.date || s.startedAt || '').toString().slice(0, 10);
          (s.sets || [{ weight: s.weight, reps: s.reps }]).forEach((st) => {
            rows.push([dt, `"${String(s.exercise || s.name || 'Workout').replace(/"/g, '""')}"`, st.weight || '', st.reps || '', `"${String(st.note || '').replace(/"/g, '""')}"`]);
          });
        });
      } catch {}
    }
    const stamp = new Date().toISOString().slice(0, 10);
    downloadBlob(`sanketgym-workouts-${stamp}.csv`, rows.map((r) => r.join(',')).join('\n'), 'text/csv');
  }

  function importFullJSON(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        const store = parsed?.storage;
        if (!store || typeof store !== 'object') throw new Error('Invalid backup file');
        Object.keys(store).forEach((k) => {
          if (typeof store[k] === 'string') localStorage.setItem(k, store[k]);
        });
        window.alert('Backup restored cleanly! Reloading app...');
        setTimeout(() => location.reload(), 600);
      } catch (err) {
        window.alert('Could not read backup JSON: ' + err.message);
      }
    };
    reader.readAsText(file);
  }

  function openPowerPanelModal() {
    let modal = document.getElementById('sgPowerModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'sgPowerModal';
      modal.className = 'diet-recipe-backdrop';
      modal.innerHTML = `
        <div class="diet-recipe-sheet" style="max-width:520px">
          <div class="dr-inner">
            <div class="section-subhead" style="margin-bottom:12px">
              <h3 style="margin:0">🎨 Theme, Language & Backup</h3>
              <button class="mini-act" id="sgPmClose">✕</button>
            </div>

            <div class="sg-pm-sec">
              <h5>🖤 Display Mode</h5>
              <div class="btn-group" style="width:100%">
                <button class="btn-ghost btn-sm" id="sgModeDark" style="flex:1">🌑 Standard Dark</button>
                <button class="btn-ghost btn-sm" id="sgModeAmoled" style="flex:1">🖤 AMOLED Pure Black</button>
              </div>
            </div>

            <div class="sg-pm-sec">
              <h5>🎨 Accent Theme Color</h5>
              <div class="sg-accent-row" id="sgAccentRow">
                <button class="sg-acc-btn" data-acc="red"><i style="background:#ff3b30"></i>Crimson Red</button>
                <button class="sg-acc-btn" data-acc="green"><i style="background:#30d158"></i>Neon Green</button>
                <button class="sg-acc-btn" data-acc="blue"><i style="background:#0a84ff"></i>Cyber Blue</button>
                <button class="sg-acc-btn" data-acc="gold"><i style="background:#ffd60a"></i>Champ Gold</button>
              </div>
            </div>

            <div class="sg-pm-sec">
              <h5>🌐 Language (UI + All 1,244 Dishes)</h5>
              <div class="sg-accent-row" id="sgLangRow">
                <button class="sg-acc-btn" data-lang="en">English</button>
                <button class="sg-acc-btn" data-lang="hinglish">Hinglish</button>
                <button class="sg-acc-btn" data-lang="hi">हिंदी (Hindi)</button>
                <button class="sg-acc-btn" data-lang="gu">ગુજરાતી</button>
              </div>
            </div>

            <div class="sg-pm-sec">
              <h5>💾 1-Tap Full Backup (JSON & CSV)</h5>
              <p class="muted-text" style="font-size:12px;margin:0 0 8px">Save or restore all workouts, PRs, custom exercises, diet logs & weekly meal plans.</p>
              <div class="sg-backup-grid">
                <button class="btn-primary btn-sm" id="sgExpJson">⬇️ Export Full JSON</button>
                <label class="btn-ghost btn-sm sg-import-lbl">⬆️ Import JSON<input type="file" id="sgImpJson" accept=".json" hidden /></label>
                <button class="btn-ghost btn-sm" id="sgExpWorkCsv">📊 Workouts CSV</button>
                <button class="btn-ghost btn-sm" id="sgExpDietCsv">🥗 Diet Logs CSV</button>
              </div>
            </div>
          </div>
        </div>`;
      document.body.appendChild(modal);
      modal.querySelector('#sgPmClose').addEventListener('click', () => modal.classList.remove('open'));
      modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('open'); });

      modal.querySelector('#sgModeDark').addEventListener('click', () => { prefs.amoled = false; savePrefs(); applyTheme(); syncModalState(); });
      modal.querySelector('#sgModeAmoled').addEventListener('click', () => { prefs.amoled = true; savePrefs(); applyTheme(); syncModalState(); });

      modal.querySelectorAll('[data-acc]').forEach((b) => {
        b.addEventListener('click', () => { prefs.accent = b.dataset.acc; savePrefs(); applyTheme(); syncModalState(); });
      });
      modal.querySelectorAll('[data-lang]').forEach((b) => {
        b.addEventListener('click', () => { prefs.lang = b.dataset.lang; savePrefs(); applyLanguage(); syncModalState(); });
      });

      modal.querySelector('#sgExpJson').addEventListener('click', exportFullJSON);
      modal.querySelector('#sgExpWorkCsv').addEventListener('click', exportWorkoutsCSV);
      modal.querySelector('#sgExpDietCsv').addEventListener('click', exportDietCSV);
      modal.querySelector('#sgImpJson').addEventListener('change', (e) => {
        if (e.target.files && e.target.files[0]) importFullJSON(e.target.files[0]);
      });
    }

    function syncModalState() {
      modal.querySelector('#sgModeDark').classList.toggle('active-opt', !prefs.amoled);
      modal.querySelector('#sgModeAmoled').classList.toggle('active-opt', !!prefs.amoled);
      modal.querySelectorAll('[data-acc]').forEach((b) => b.classList.toggle('active-opt', b.dataset.acc === prefs.accent));
      modal.querySelectorAll('[data-lang]').forEach((b) => b.classList.toggle('active-opt', b.dataset.lang === prefs.lang));
    }
    syncModalState();
    modal.classList.add('open');
  }

  function injectTopbarControls() {
    const actions = document.querySelector('.topbar-actions');
    if (!actions || document.getElementById('sgLangBtn')) return;

    const langBtn = document.createElement('button');
    langBtn.id = 'sgLangBtn';
    langBtn.className = 'sg-top-pill';
    langBtn.title = 'Switch Language (EN / Hinglish / Hindi / Gujarati)';
    langBtn.textContent = `🌐 ${(UI_I18N[prefs.lang] || UI_I18N.en).code}`;
    langBtn.addEventListener('click', () => {
      const order = ['en', 'hinglish', 'hi', 'gu'];
      prefs.lang = order[(order.indexOf(prefs.lang) + 1) % order.length];
      savePrefs();
      applyLanguage();
    });

    const themeBtn = document.createElement('button');
    themeBtn.id = 'sgThemeBtn';
    themeBtn.className = 'sg-top-pill';
    themeBtn.title = 'AMOLED Theme, Language & Full Backup';
    themeBtn.textContent = '🎨';
    themeBtn.addEventListener('click', openPowerPanelModal);

    actions.prepend(themeBtn);
    actions.prepend(langBtn);
  }

  function initAllPowerFeatures() {
    applyTheme();
    injectTopbarControls();
    injectMacroGapUI();
    injectWeeklyPlannerUI();
    injectHeatmapUI();
    applyLanguage();

    // Refresh heatmap & macro gap whenever user clicks Progress or Diet tabs
    document.querySelectorAll('[data-tab="progress"]').forEach((b) => b.addEventListener('click', renderHeatmap));
    document.querySelectorAll('[data-tab="diet"]').forEach((b) => b.addEventListener('click', () => {
      renderMacroGapFiller();
      renderWeeklyPlanner();
    }));
  }

  document.addEventListener('sanketdiet:ready', initAllPowerFeatures);
  document.addEventListener('DOMContentLoaded', () => {
    applyTheme();
    setTimeout(initAllPowerFeatures, 120);
  });
})();
