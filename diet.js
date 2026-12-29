(() => {
  const DIET_STORAGE_PREFIX = 'sanketgym_diet_v1_';
  function getActiveUser() {
    try { const a = JSON.parse(localStorage.getItem('sanketgym_auth_v1') || 'null'); if (a && a.username) return a.username; } catch {}
    return 'sanket';
  }
  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  const PURE_VEG_FOODS = [
    { id: 'soya_50', name: 'Soya Chunks (Dry Weight)', serving: '50g dry (boiled & squeezed)', p: 26, c: 16.5, f: 0.3, kcal: 173, cat: 'Anchors', source: 'home', vegan: true, complete: true, tip: 'Highest protein per rupee in India. Soak in warm salted water + pinch of hing for 20 min, squeeze well, cook in light masala.' },
    { id: 'soya_100', name: 'Soya Chunks (100g Dry)', serving: '100g dry', p: 52, c: 33, f: 0.5, kcal: 345, cat: 'Anchors', source: 'home', vegan: true, complete: true, tip: 'Complete plant protein. Split across lunch & dinner if eating >50g/day.' },
    { id: 'soya_granules', name: 'Soya Granules (Veg Keema)', serving: '50g dry cooked', p: 26, c: 16, f: 0.5, kcal: 172, cat: 'Anchors', source: 'home', vegan: true, complete: true, tip: 'Mix into poha, upma, pulao, or onion-tomato masala for fast high-protein meals.' },
    { id: 'tofu_firm', name: 'Extra-Firm Tofu', serving: '150g block', p: 22, c: 3, f: 12, kcal: 210, cat: 'Anchors', source: 'store', vegan: true, complete: true, tip: 'Lower saturated fat than full-fat paneer. Pan-sear with turmeric, jeera & black pepper.' },
    { id: 'tempeh', name: 'Tempeh (Fermented Soy)', serving: '100g', p: 20, c: 8, f: 11, kcal: 192, cat: 'Anchors', source: 'store', vegan: true, complete: true, tip: 'Fermented & gut-friendly complete protein. Slice thin and air-fry or pan-grill.' },
    { id: 'seitan', name: 'Seitan (Vital Wheat Gluten)', serving: '100g cooked', p: 24, c: 6, f: 1.5, kcal: 135, cat: 'Anchors', source: 'store', vegan: true, complete: false, tip: 'Ultra-lean protein for cutting. Skip if gluten-intolerant.' },
    { id: 'edamame', name: 'Shelled Edamame (Boiled)', serving: '150g cooked', p: 18, c: 13, f: 8, kcal: 182, cat: 'Anchors', source: 'store', vegan: true, complete: true, tip: 'Steam with rock salt & chilli flakes for a complete-protein gym snack.' },
    { id: 'nutritional_yeast', name: 'Nutritional Yeast (Nooch)', serving: '2 tbsp (15g)', p: 8, c: 5, f: 0.5, kcal: 60, cat: 'Anchors', source: 'store', vegan: true, complete: true, tip: 'Cheesy flavor + Vitamin B12 boost. Sprinkle over tofu, dal, or salads.' },
    { id: 'paneer_lowfat', name: 'Low-Fat Paneer (Toned/Skim Milk)', serving: '150g', p: 32, c: 6, f: 9, kcal: 235, cat: 'Dairy', source: 'home', vegan: false, complete: true, tip: 'Best cutting & lean-bulk dairy anchor. Make at home from skimmed milk + lemon juice or buy high-protein paneer.' },
    { id: 'paneer_reg', name: 'Regular Homemade Paneer', serving: '100g', p: 18, c: 3.5, f: 20, kcal: 265, cat: 'Dairy', source: 'home', vegan: false, complete: true, tip: 'Great for bulking. Grill with spices & lemon or scramble as bhurji.' },
    { id: 'hung_curd', name: 'Homemade Hung Curd (Strained Dahi)', serving: '200g', p: 18, c: 8, f: 7, kcal: 170, cat: 'Dairy', source: 'home', vegan: false, complete: true, tip: 'Strain homemade curd in a muslin cloth for 3-4 hours—doubles protein concentration!' },
    { id: 'greek_yogurt', name: 'Plain Greek Yogurt (Non-Fat / High-Protein)', serving: '200g', p: 20, c: 8, f: 1, kcal: 120, cat: 'Dairy', source: 'store', vegan: false, complete: true, tip: 'Pick unsweetened plain packs. Add roasted seeds or fruit.' },
    { id: 'dahi_bowl', name: 'Homemade Curd (Dahi)', serving: '200g (1 big bowl)', p: 8, c: 10, f: 6, kcal: 125, cat: 'Dairy', source: 'home', vegan: false, complete: true, tip: 'Probiotic digestion support alongside dal-roti or rajma-chawal.' },
    { id: 'toned_milk', name: 'Toned / Skimmed Milk', serving: '300 ml (1 big glass)', p: 10, c: 15, f: 4.5, kcal: 140, cat: 'Dairy', source: 'home', vegan: false, complete: true, tip: 'Easy base for oats, haldi doodh at night, or mass-gainer shakes.' },
    { id: 'chaas', name: 'Spiced Buttermilk (Chaas)', serving: '300 ml glass', p: 4, c: 6, f: 2, kcal: 58, cat: 'Dairy', source: 'home', vegan: false, complete: true, tip: 'Hydrating post-lunch digestive drink with roasted jeera & black salt.' },
    { id: 'mozzarella_part', name: 'Part-Skim Mozzarella Cheese', serving: '50g', p: 12, c: 1.5, f: 8, kcal: 127, cat: 'Dairy', source: 'store', vegan: false, complete: true, tip: 'High protein density for sandwiches, chillas, or baked veg bowls.' },
    { id: 'sattu_drink', name: 'Sattu (Roasted Gram Flour)', serving: '50g (3-4 tbsp)', p: 11, c: 30, f: 2.5, kcal: 190, cat: 'Dals & Legumes', source: 'home', vegan: true, complete: false, tip: '30-second desi protein drink: mix in chilled water with lemon, black salt & roasted jeera.' },
    { id: 'moong_dal', name: 'Thick Yellow Moong Dal (Cooked)', serving: '1 big katori (60g dry)', p: 14.5, c: 36, f: 1, kcal: 210, cat: 'Dals & Legumes', source: 'home', vegan: true, complete: false, tip: 'Lightest, easiest-to-digest dal. Keep it thick (not watery) & pair with rice/roti.' },
    { id: 'sprouted_moong', name: 'Sprouted Green Moong Chaat', serving: '150g sprouts', p: 12, c: 24, f: 0.6, kcal: 150, cat: 'Dals & Legumes', source: 'home', vegan: true, complete: false, tip: 'Sprouting boosts vitamin C & mineral absorption. Steam 3 min if raw sprouts bloat you.' },
    { id: 'masoor_dal', name: 'Masoor Dal (Red Lentils)', serving: '60g dry cooked', p: 15, c: 36, f: 0.7, kcal: 212, cat: 'Dals & Legumes', source: 'home', vegan: true, complete: false, tip: 'Fast-cooking dal rich in iron and folate.' },
    { id: 'toor_dal', name: 'Toor / Arhar Dal', serving: '60g dry cooked', p: 13.5, c: 37, f: 1, kcal: 210, cat: 'Dals & Legumes', source: 'home', vegan: true, complete: false, tip: 'Classic daily home dal; pair with brown/white rice for a complete amino acid profile.' },
    { id: 'urad_dal', name: 'Black Urad Dal', serving: '60g dry cooked', p: 14.5, c: 35, f: 1, kcal: 208, cat: 'Dals & Legumes', source: 'home', vegan: true, complete: false, tip: 'Dense slow-digesting legume; skip heavy butter/cream for lean gains.' },
    { id: 'rajma', name: 'Rajma (Kidney Beans, Cooked)', serving: '150g cooked (~50g dry)', p: 12.5, c: 32, f: 0.8, kcal: 185, cat: 'Dals & Legumes', source: 'home', vegan: true, complete: false, tip: 'Soak overnight and pressure-cook well. Classic Rajma + Rice forms complete protein.' },
    { id: 'chole', name: 'Kabuli Chole (Chickpeas, Cooked)', serving: '150g cooked', p: 13, c: 40, f: 3.5, kcal: 245, cat: 'Dals & Legumes', source: 'home', vegan: true, complete: false, tip: 'Great complex carbs + protein for heavy leg-day lunch.' },
    { id: 'kala_chana_boiled', name: 'Boiled Kala Chana (Black Chickpeas)', serving: '150g cooked', p: 13.5, c: 38, f: 3, kcal: 235, cat: 'Dals & Legumes', source: 'home', vegan: true, complete: false, tip: 'Toss with chopped onion, tomato, coriander & lemon for a filling pre-workout bowl.' },
    { id: 'roasted_chana', name: 'Roasted Kala Chana (Bhuna Chana)', serving: '50g handful', p: 10, c: 29, f: 2.5, kcal: 180, cat: 'Dals & Legumes', source: 'store', vegan: true, complete: false, tip: 'Zero-prep portable gym snack. Keep a jar in your bag or desk.' },
    { id: 'besan', name: 'Besan (Gram Flour)', serving: '60g dry (2 chillas)', p: 13.5, c: 35, f: 3.5, kcal: 225, cat: 'Dals & Legumes', source: 'home', vegan: true, complete: false, tip: 'Use as a quick savory pancake base stuffed with grated paneer or veggies.' },
    { id: 'green_peas', name: 'Boiled Green Peas (Matar)', serving: '150g', p: 8, c: 21, f: 0.6, kcal: 118, cat: 'Dals & Legumes', source: 'home', vegan: true, complete: false, tip: 'Add to paneer, soya, poha, or pulao for an easy +8g protein boost.' },
    { id: 'meal_moong_chilla', name: 'Paneer-Stuffed Moong Dal Chilla (2 pcs)', serving: '2 chillas + 75g paneer', p: 31, c: 36, f: 11, kcal: 370, cat: 'Home Meals', source: 'home', vegan: false, complete: true, tip: 'Elite pure-veg breakfast! Blend soaked moong dal with ginger & green chilli, stuff with spiced low-fat paneer.' },
    { id: 'meal_besan_chilla', name: 'Veggie Besan Chilla + Curd (2 pcs)', serving: '2 chillas + 150g dahi', p: 20, c: 42, f: 9, kcal: 330, cat: 'Home Meals', source: 'home', vegan: false, complete: true, tip: '10-minute home breakfast with onion, spinach, ajwain & fresh curd.' },
    { id: 'meal_paneer_bhurji', name: 'Low-Oil Paneer Bhurji + 2 Rotis', serving: '150g low-fat paneer + 2 rotis', p: 36, c: 38, f: 11, kcal: 395, cat: 'Home Meals', source: 'home', vegan: false, complete: true, tip: 'Cook with 1 tsp oil/ghee, capsicum, onion & tomato for a clean post-workout dinner.' },
    { id: 'meal_tofu_bhurji', name: 'Spiced Tofu Scramble + 2 Rotis (Vegan)', serving: '150g tofu + 2 rotis', p: 28, c: 36, f: 13, kcal: 375, cat: 'Home Meals', source: 'home', vegan: true, complete: true, tip: '100% dairy-free & egg-free bhurji—crumble firm tofu with turmeric, black salt & veggies.' },
    { id: 'meal_soya_curry', name: 'Soya Chunk Masala + 1 Bowl Rice', serving: '50g dry soya + 150g cooked rice', p: 30, c: 58, f: 4, kcal: 390, cat: 'Home Meals', source: 'home', vegan: true, complete: true, tip: 'Budget muscle-building champion. High protein, low fat, fast glycogen refill.' },
    { id: 'meal_soya_pulao', name: 'High-Protein Soya & Matar Pulao + Raita', serving: '1 big bowl + 100g dahi', p: 32, c: 62, f: 7, kcal: 440, cat: 'Home Meals', source: 'home', vegan: false, complete: true, tip: 'One-pot pressure-cooker meal with 50g soya chunks, green peas, basmati rice & jeera raita.' },
    { id: 'meal_rajma_chawal', name: 'Rajma Chawal + 150g Dahi + Salad', serving: '1 full plate', p: 23, c: 76, f: 7, kcal: 465, cat: 'Home Meals', source: 'home', vegan: false, complete: true, tip: 'Classic North Indian complete-protein lunch; add 50g paneer on the side for 32g protein.' },
    { id: 'meal_khichdi', name: 'High-Protein Moong Dal Khichdi + Curd', serving: '1 big bowl (2:1 dal:rice) + curd', p: 22, c: 58, f: 6, kcal: 375, cat: 'Home Meals', source: 'home', vegan: false, complete: true, tip: 'Use double moong dal to rice ratio for higher protein & easy night digestion.' },
    { id: 'meal_pro_poha', name: 'High-Protein Soya-Peanut Poha', serving: '1 big bowl (30g soya granules)', p: 22, c: 52, f: 9, kcal: 380, cat: 'Home Meals', source: 'home', vegan: true, complete: true, tip: 'Upgrade regular poha by adding boiled soya granules, roasted peanuts & green peas.' },
    { id: 'meal_palak_paneer', name: 'Home-Style Palak Paneer + 2 Rotis', serving: '150g paneer + spinach + 2 rotis', p: 34, c: 40, f: 14, kcal: 425, cat: 'Home Meals', source: 'home', vegan: false, complete: true, tip: 'Skip heavy cream; iron + calcium + complete protein in one comforting meal.' },
    { id: 'meal_oats_upma', name: 'Savory Oats Upma with Peanuts & Peas', serving: '60g oats + veggies + 15g peanuts', p: 14, c: 48, f: 10, kcal: 340, cat: 'Home Meals', source: 'home', vegan: true, complete: false, tip: 'Fast Indian-style savory oats with mustard seeds, curry leaves & lemon.' },
    { id: 'meal_paneer_tikka', name: 'Air-Fried / Tawa Paneer Tikka', serving: '150g paneer + hung curd marinade', p: 34, c: 9, f: 13, kcal: 290, cat: 'Home Meals', source: 'home', vegan: false, complete: true, tip: 'Marinate paneer cubes in hung curd, besan (1 tsp), haldi & garam masala; grill on tawa.' },
    { id: 'oats_60', name: 'Rolled Oats (Dry)', serving: '60g dry', p: 8, c: 40, f: 4, kcal: 228, cat: 'Grains & Carbs', source: 'home', vegan: true, complete: false, tip: 'Sustained pre-workout energy; cook with milk/soy milk or blend into smoothies.' },
    { id: 'roti_2', name: 'Whole Wheat Rotis (Phulka)', serving: '2 medium rotis (60g atta)', p: 7, c: 42, f: 1, kcal: 205, cat: 'Grains & Carbs', source: 'home', vegan: true, complete: false, tip: 'Mix 20% besan or soya flour into atta for extra protein per roti.' },
    { id: 'rice_200', name: 'Steamed Rice (White/Brown)', serving: '200g cooked (1 bowl)', p: 5, c: 54, f: 0.6, kcal: 250, cat: 'Grains & Carbs', source: 'home', vegan: true, complete: false, tip: 'Fast-digesting post-workout carbs to refill muscle glycogen.' },
    { id: 'quinoa', name: 'Cooked Quinoa', serving: '185g cooked (1 cup)', p: 8, c: 39, f: 3.5, kcal: 222, cat: 'Grains & Carbs', source: 'store', vegan: true, complete: true, tip: 'Rare complete-protein grain; great rice swap for fat loss & high fiber.' },
    { id: 'daliya', name: 'Broken Wheat (Daliya)', serving: '60g dry cooked', p: 7.5, c: 44, f: 1, kcal: 215, cat: 'Grains & Carbs', source: 'home', vegan: true, complete: false, tip: 'High-fiber slow-release carb; cook sweet with milk or savory with moong dal.' },
    { id: 'sweet_potato', name: 'Boiled Sweet Potato (Shakarkandi)', serving: '150g', p: 2.5, c: 30, f: 0.2, kcal: 130, cat: 'Grains & Carbs', source: 'home', vegan: true, complete: false, tip: 'Clean pre-workout carb with potassium and chaat masala.' },
    { id: 'banana', name: 'Banana (Pre-Workout)', serving: '1 large banana (~120g)', p: 1.3, c: 27, f: 0.4, kcal: 108, cat: 'Grains & Carbs', source: 'home', vegan: true, complete: false, tip: 'Eat 30 min before training with black coffee for clean gym energy.' },
    { id: 'makhana', name: 'Roasted Makhana (Fox Nuts)', serving: '30g bowl', p: 3, c: 23, f: 0.3, kcal: 105, cat: 'Grains & Carbs', source: 'home', vegan: true, complete: false, tip: 'Dry-roast with haldi & rock salt for a guilt-free late-night crunch.' },
    { id: 'peanuts', name: 'Roasted Peanuts (Singdana)', serving: '30g handful', p: 8, c: 5, f: 15, kcal: 175, cat: 'Nuts & Seeds', source: 'home', vegan: true, complete: false, tip: 'Budget bulking calories & healthy fats.' },
    { id: 'peanut_butter', name: 'Unsweetened Natural Peanut Butter', serving: '2 tbsp (32g)', p: 8.5, c: 6, f: 16, kcal: 195, cat: 'Nuts & Seeds', source: 'store', vegan: true, complete: false, tip: 'Check label for 100% roasted peanuts only (no palm oil or added sugar).' },
    { id: 'almonds', name: 'Soaked Almonds (Badam)', serving: '20g (~15-18 almonds)', p: 4.2, c: 4, f: 10, kcal: 116, cat: 'Nuts & Seeds', source: 'home', vegan: true, complete: false, tip: 'Vitamin E & magnesium for recovery; soak overnight.' },
    { id: 'pumpkin_seeds', name: 'Roasted Pumpkin Seeds', serving: '30g (2 tbsp)', p: 9, c: 4, f: 14, kcal: 168, cat: 'Nuts & Seeds', source: 'store', vegan: true, complete: false, tip: 'Loaded with zinc & magnesium for testosterone & sleep quality.' },
    { id: 'hemp_seeds', name: 'Hulled Hemp Seeds (Hemp Hearts)', serving: '30g (3 tbsp)', p: 9.5, c: 2.5, f: 14.5, kcal: 166, cat: 'Nuts & Seeds', source: 'store', vegan: true, complete: true, tip: 'Complete plant protein + omega-3s; sprinkle over oats, curd, or salads.' },
    { id: 'chia_seeds', name: 'Soaked Chia Seeds', serving: '2 tbsp (25g)', p: 4.2, c: 10.5, f: 7.5, kcal: 122, cat: 'Nuts & Seeds', source: 'store', vegan: true, complete: true, tip: 'Soak 15 min in water/milk before eating; great fiber & omega-3 boost.' },
    { id: 'whey_scoop', name: 'Whey Protein (Concentrate / Isolate)', serving: '1 scoop (33g) in water', p: 24, c: 3, f: 1.5, kcal: 122, cat: 'Supplements', source: 'shake', vegan: false, complete: true, tip: '100% pure veg (milk-derived, green dot). Fastest post-workout protein filler.' },
    { id: 'plant_protein', name: 'Pea + Brown Rice Plant Protein', serving: '1 scoop (35g) in water', p: 24, c: 4, f: 2, kcal: 130, cat: 'Supplements', source: 'shake', vegan: true, complete: true, tip: '100% vegan, dairy-free complete amino profile. Great if lactose-sensitive.' },
    { id: 'soy_isolate', name: 'Soy Protein Isolate Powder', serving: '1 scoop (30g)', p: 26, c: 1, f: 0.5, kcal: 112, cat: 'Supplements', source: 'shake', vegan: true, complete: true, tip: 'Ultra-lean, budget-friendly complete plant protein isolate.' },
    { id: 'soy_milk', name: 'Unsweetened Soy Milk', serving: '250 ml glass', p: 8, c: 4, f: 4, kcal: 85, cat: 'Supplements', source: 'store', vegan: true, complete: true, tip: 'Highest-protein plant milk—use in coffee, oats, or smoothies.' },
    { id: 'mass_shake_home', name: 'Homemade Pure Veg Mass Gainer Shake', serving: '300ml milk + 60g oats + 1 banana + 2 tbsp PB', p: 27, c: 88, f: 24, kcal: 675, cat: 'Supplements', source: 'shake', vegan: false, complete: true, tip: 'Clean whole-food bulking shake (add 1 scoop whey to jump to 51g protein!).' },
    { id: 'veg_protein_bar', name: 'Pure Veg High-Protein Bar (Store)', serving: '1 bar (60g)', p: 20, c: 22, f: 7, kcal: 230, cat: 'Supplements', source: 'store', vegan: false, complete: true, tip: 'Check green veg dot & low added sugar for travel or office days.' }
  ];

  const FULL_DAY_PLANS = [
    { id: 'home_muscle', title: 'Home-Cooked Muscle Gain (No Supplements)', tag: '🏠 100% Home · ~118g Protein · ~2,180 kcal', desc: 'Pure Indian home kitchen plan—zero protein powder, zero eggs. Hits ~118g protein using paneer, soya, dal, sattu & curd.', foodIds: ['meal_moong_chilla', 'toned_milk', 'meal_rajma_chawal', 'roasted_chana', 'banana', 'hung_curd', 'sattu_drink', 'meal_soya_curry'] },
    { id: 'home_cut', title: 'Pure Veg Fat Loss / Shred', tag: '🔥 High-Protein Cut · ~115g Protein · ~1,610 kcal', desc: 'High protein, controlled calories, high fiber to burn fat while protecting muscle mass.', foodIds: ['meal_besan_chilla', 'sprouted_moong', 'paneer_lowfat', 'roti_2', 'makhana', 'greek_yogurt', 'soya_50', 'green_peas'] },
    { id: 'budget_hostel', title: 'Budget Student / Hostel Pure Veg', tag: '💰 Lowest Cost · ~105g Protein · ~2,060 kcal', desc: 'Maximum protein per rupee using soya chunks, sattu, roasted chana, peanuts, toned milk & home dal-rice.', foodIds: ['meal_pro_poha', 'toned_milk', 'moong_dal', 'rice_200', 'dahi_bowl', 'roasted_chana', 'peanuts', 'sattu_drink', 'soya_50'] },
    { id: 'hard_bulk', title: 'Clean Pure Veg Mass Bulk', tag: '💪 Hard Gainer · ~142g Protein · ~2,860 kcal', desc: 'Calorie-dense whole foods and homemade mass shake for steady strength & muscle gain.', foodIds: ['mass_shake_home', 'meal_moong_chilla', 'meal_rajma_chawal', 'paneer_reg', 'almonds', 'banana', 'meal_soya_pulao', 'toned_milk'] },
    { id: 'store_hybrid', title: 'Busy Schedule + Store / Whey Hybrid', tag: '🛒 Fast Prep · ~145g Protein · ~2,050 kcal', desc: 'Combines home meals with ready store-bought Greek yogurt, tofu/paneer & 1 scoop whey/plant protein.', foodIds: ['oats_60', 'whey_scoop', 'pumpkin_seeds', 'greek_yogurt', 'meal_paneer_tikka', 'roti_2', 'edamame', 'meal_tofu_bhurji'] },
    { id: 'pure_vegan', title: '100% Vegan / Dairy-Free Pure Veg', tag: '🌱 Zero Dairy · Zero Egg · ~122g Protein · ~2,090 kcal', desc: 'Completely plant-based muscle plan powered by soya, tofu, tempeh, dals, quinoa, seeds & plant protein.', foodIds: ['oats_60', 'soy_milk', 'hemp_seeds', 'masoor_dal', 'quinoa', 'edamame', 'roasted_chana', 'plant_protein', 'tempeh', 'rice_200'] }
  ];

  function loadDietState() {
    try { const s = JSON.parse(localStorage.getItem(DIET_STORAGE_PREFIX + getActiveUser()) || 'null'); if (s) return s; } catch {}
    return { weightKg: 70, goal: 'recomp', customFoods: [], logsByDay: {}, waterByDay: {} };
  }
  let dietState = loadDietState();
  function saveDietState() { try { localStorage.setItem(DIET_STORAGE_PREFIX + getActiveUser(), JSON.stringify(dietState)); } catch {} }
  function calcTargets() {
    const w = Math.max(35, Math.min(180, parseFloat(dietState.weightKg) || 70));
    const g = dietState.goal || 'recomp';
    const mult = g === 'cut' ? 25 : g === 'recomp' ? 30 : g === 'bulk' ? 35 : 40;
    const pMult = g === 'cut' ? 1.8 : g === 'recomp' ? 1.7 : 1.6;
    const kcal = Math.round(w * mult), p = Math.round(w * pMult), f = Math.round((kcal * 0.25) / 9), c = Math.max(60, Math.round((kcal - p * 4 - f * 9) / 4));
    return { kcal, p, c, f };
  }
  function getAllFoods() { return [...(dietState.customFoods || []), ...PURE_VEG_FOODS]; }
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
    getTodayLog().push({ uid: Date.now() + '_' + Math.random().toString(36).slice(2, 6), name: food.name, serving: food.serving, p: Number(food.p) || 0, c: Number(food.c) || 0, f: Number(food.f) || 0, kcal: Number(food.kcal) || 0 });
    saveDietState(); renderDietToday();
    window.alert(`Added ${food.name} (+${food.p}g protein)`);
  }
  function loadPlanToToday(plan) {
    const all = getAllFoods(), list = getTodayLog();
    plan.foodIds.forEach((fid) => { const f = all.find((x) => x.id === fid); if (f) list.push({ uid: Date.now() + '_' + Math.random().toString(36).slice(2, 6), name: f.name, serving: f.serving, p: f.p, c: f.c, f: f.f, kcal: f.kcal }); });
    saveDietState(); renderDietToday(); switchDietSubtab('diet-today');
    window.alert(`Loaded "${plan.title}" into Today's Diet!`);
  }

  let activeSourceFilter = 'all', activeCatFilter = 'All', activeDietSearch = '';
  function switchDietSubtab(id) {
    document.querySelectorAll('.diet-sub-btn').forEach((b) => b.classList.toggle('active', b.dataset.dietSub === id));
    document.querySelectorAll('.diet-sub-panel').forEach((p) => p.classList.toggle('active', p.id === id));
  }
  function renderDietToday() {
    const targets = calcTargets(), log = getTodayLog();
    const totals = log.reduce((a, i) => ({ kcal: a.kcal + i.kcal, p: a.p + i.p, c: a.c + i.c, f: a.f + i.f }), { kcal: 0, p: 0, c: 0, f: 0 });
    const barsMount = document.getElementById('dietMacroBars');
    if (barsMount) {
      const mkBar = (label, cur, tgt, unit, cls) => {
        const pct = Math.min(100, Math.round((cur / Math.max(1, tgt)) * 100));
        return `<div class="diet-bar-row"><div class="diet-bar-top"><span>${label}</span><strong>${Math.round(cur)}${unit} / ${tgt}${unit} (${pct}%)</strong></div><div class="diet-track"><div class="diet-fill ${cls}" style="width:${pct}%"></div></div></div>`;
      };
      barsMount.innerHTML = mkBar('Calories', totals.kcal, targets.kcal, ' kcal', 'fill-cal') + mkBar('Protein (Pure Veg)', totals.p, targets.p, 'g', 'fill-pro') + mkBar('Carbs', totals.c, targets.c, 'g', 'fill-carb') + mkBar('Healthy Fats', totals.f, targets.f, 'g', 'fill-fat');
    }
    const wEl = document.getElementById('dietWaterText');
    if (wEl) wEl.textContent = `${(getTodayWater() / 1000).toFixed(2)} L / 3.50 L`;
    const logMount = document.getElementById('dietTodayLog');
    if (logMount) {
      if (!log.length) logMount.innerHTML = `<p class="muted-text">No meals logged for today yet. Pick a <b>Full-Day Plan</b> or tap <b>+ Log</b> on any Pure Veg food.</p>`;
      else {
        logMount.innerHTML = log.map((i) => `<div class="diet-log-row"><div><strong>${i.name}</strong><div class="muted-text">${i.serving} · <b>${i.p}g P</b> · ${i.c}g C · ${i.f}g F · ${i.kcal} kcal</div></div><button class="mini-act" data-del-meal="${i.uid}" title="Remove">✕</button></div>`).join('');
        logMount.querySelectorAll('[data-del-meal]').forEach((btn) => btn.addEventListener('click', () => { dietState.logsByDay[todayKey()] = getTodayLog().filter((x) => x.uid !== btn.dataset.delMeal); saveDietState(); renderDietToday(); }));
      }
    }
  }
  function renderDietPlans() {
    const mount = document.getElementById('dietPlansMount'); if (!mount) return;
    const all = getAllFoods();
    mount.innerHTML = FULL_DAY_PLANS.map((plan) => {
      const items = plan.foodIds.map((id) => all.find((x) => x.id === id)).filter(Boolean);
      const tot = items.reduce((a, x) => ({ p: a.p + x.p, c: a.c + x.c, f: a.f + x.f, kcal: a.kcal + x.kcal }), { p: 0, c: 0, f: 0, kcal: 0 });
      return `<div class="card diet-plan-card"><div class="diet-plan-head"><div><span class="badge-eq">${plan.tag}</span><h4>${plan.title}</h4><p class="muted-text">${plan.desc}</p></div><button class="btn-primary btn-sm" data-load-plan="${plan.id}">+ Load Day</button></div><div class="diet-plan-totals">Total: <b>${Math.round(tot.p)}g Protein</b> · ${Math.round(tot.c)}g Carbs · ${Math.round(tot.f)}g Fat · ${Math.round(tot.kcal)} kcal</div><div class="diet-plan-items">${items.map((f) => `<div class="diet-plan-line"><span>• ${f.name} <small class="muted-text">(${f.serving})</small></span><b>${f.p}g P</b></div>`).join('')}</div></div>`;
    }).join('');
    mount.querySelectorAll('[data-load-plan]').forEach((btn) => btn.addEventListener('click', () => { const p = FULL_DAY_PLANS.find((x) => x.id === btn.dataset.loadPlan); if (p) loadPlanToToday(p); }));
  }
  function renderDietFoods() {
    const mount = document.getElementById('dietFoodsMount'), countEl = document.getElementById('dietFoodCount'); if (!mount) return;
    const q = activeDietSearch.trim().toLowerCase();
    const list = getAllFoods().filter((f) => {
      if (activeSourceFilter === 'home' && f.source !== 'home') return false;
      if (activeSourceFilter === 'store' && f.source !== 'store') return false;
      if (activeSourceFilter === 'shake' && f.source !== 'shake') return false;
      if (activeSourceFilter === 'vegan' && !f.vegan) return false;
      if (activeCatFilter !== 'All' && f.cat !== activeCatFilter) return false;
      if (q && !(f.name.toLowerCase().includes(q) || f.cat.toLowerCase().includes(q) || (f.tip || '').toLowerCase().includes(q))) return false;
      return true;
    });
    if (countEl) countEl.textContent = `${list.length} Pure Veg items (0% Egg · 0% Meat)`;
    if (!list.length) { mount.innerHTML = `<div class="card"><p class="muted-text">No matching pure veg foods. Try clearing filters or add your own custom dish.</p></div>`; return; }
    mount.innerHTML = list.map((f) => `<div class="diet-food-card"><div class="diet-food-top"><div><div class="diet-tags"><span class="dtag veg">🟢 Pure Veg</span><span class="dtag ${f.source}">${f.source === 'home' ? '🏠 Home' : f.source === 'shake' ? '🥤 Shake/Supp' : '🛒 Store'}</span>${f.vegan ? '<span class="dtag vegan">🌱 Vegan</span>' : ''}${f.complete ? '<span class="dtag comp">★ Complete</span>' : ''}</div><h4>${f.name}</h4><div class="muted-text">${f.serving}</div></div><button class="btn-primary btn-sm" data-add-food="${f.id}">+ Log</button></div><div class="diet-macro-strip"><span><b>${f.p}g</b> Protein</span><span><b>${f.c}g</b> Carbs</span><span><b>${f.f}g</b> Fat</span><span><b>${f.kcal}</b> kcal</span></div>${f.tip ? `<div class="diet-tip">💡 ${f.tip}</div>` : ''}</div>`).join('');
    mount.querySelectorAll('[data-add-food]').forEach((btn) => btn.addEventListener('click', () => { const f = getAllFoods().find((x) => x.id === btn.dataset.addFood); if (f) addFoodToToday(f); }));
  }

  function injectDietSection() {
    const main = document.querySelector('.atlas-main'), sideNav = document.querySelector('.side-nav'), bottomNav = document.querySelector('.bottom-nav');
    if (!main || document.getElementById('tab-diet')) return;
    if (sideNav && !sideNav.querySelector('[data-tab="diet"]')) {
      const btn = document.createElement('button'); btn.className = 'side-btn'; btn.dataset.tab = 'diet'; btn.innerHTML = '<span>🥗</span> Pure Veg Diet';
      const s = document.getElementById('btnSideSettings'); if (s) sideNav.insertBefore(btn, s); else sideNav.appendChild(btn);
    }
    if (bottomNav && !bottomNav.querySelector('[data-tab="diet"]')) {
      const mBtn = document.createElement('button'); mBtn.className = 'nav-btn'; mBtn.dataset.tab = 'diet'; mBtn.innerHTML = '<span>🥗</span>Diet';
      const p = bottomNav.querySelector('[data-tab="progress"]'); if (p) bottomNav.insertBefore(mBtn, p); else bottomNav.appendChild(mBtn);
      bottomNav.classList.add('nav-5');
    }
    const sec = document.createElement('section'); sec.id = 'tab-diet'; sec.className = 'tab-panel';
    sec.innerHTML = `<div class="panel-header-row"><div><h2>🥗 100% Pure Veg Gym Diet</h2><p class="muted-text">Strictly Vegetarian (Zero Eggs · Zero Meat) — Home-Cooked & Store-Bought</p></div></div><div class="subtab-bar diet-subtab-bar"><button class="subtab-btn diet-sub-btn active" data-diet-sub="diet-today">Today & Macros</button><button class="subtab-btn diet-sub-btn" data-diet-sub="diet-plans">Full-Day Plans (6)</button><button class="subtab-btn diet-sub-btn" data-diet-sub="diet-foods">All Veg Foods (${PURE_VEG_FOODS.length})</button><button class="subtab-btn diet-sub-btn" data-diet-sub="diet-custom">+ Custom Dish</button></div><div id="diet-today" class="diet-sub-panel active"><div class="card"><div class="diet-calc-row"><label>Your Weight (kg)<input type="number" id="dietWeightInput" min="35" max="180" step="0.5" value="${dietState.weightKg}" /></label><label>Goal<select id="dietGoalSelect"><option value="cut" ${dietState.goal === 'cut' ? 'selected' : ''}>Fat Loss / Cut</option><option value="recomp" ${dietState.goal === 'recomp' ? 'selected' : ''}>Lean Recomp</option><option value="bulk" ${dietState.goal === 'bulk' ? 'selected' : ''}>Lean Bulk</option><option value="hardbulk" ${dietState.goal === 'hardbulk' ? 'selected' : ''}>Hard Mass Bulk</option></select></label></div><div id="dietMacroBars" class="diet-macro-bars"></div><div class="diet-water-bar"><span>💧 Hydration: <strong id="dietWaterText">0.00 L / 3.50 L</strong></span><div class="btn-group"><button class="btn-ghost btn-sm" id="btnWaterAdd">+250ml</button><button class="btn-ghost btn-sm" id="btnWaterReset">Reset</button></div></div></div><div class="card"><div class="section-subhead"><h4>Today's Pure Veg Meals</h4><button class="btn-ghost btn-sm" id="btnClearTodayDiet">Clear Day</button></div><div id="dietTodayLog" class="diet-log-list"></div></div></div><div id="diet-plans" class="diet-sub-panel"><div id="dietPlansMount" class="diet-plans-grid"></div></div><div id="diet-foods" class="diet-sub-panel"><div class="card diet-filter-card"><input type="search" id="dietSearchInput" placeholder="Search paneer, soya, sattu, chilla, tofu, whey, dal..." /><div class="diet-chip-row" id="dietSourceChips"><button class="sg-layout-pill active" data-src="all">All</button><button class="sg-layout-pill" data-src="home">🏠 Home-Cooked</button><button class="sg-layout-pill" data-src="store">🛒 Store-Bought</button><button class="sg-layout-pill" data-src="shake">🥤 Shakes/Supp</button><button class="sg-layout-pill" data-src="vegan">🌱 100% Vegan</button></div><div class="diet-chip-row" id="dietCatChips"><button class="sg-layout-pill active" data-cat="All">All Categories</button><button class="sg-layout-pill" data-cat="Anchors">Protein Anchors</button><button class="sg-layout-pill" data-cat="Dairy">Dairy & Paneer</button><button class="sg-layout-pill" data-cat="Dals & Legumes">Dals & Legumes</button><button class="sg-layout-pill" data-cat="Home Meals">Home Meals</button><button class="sg-layout-pill" data-cat="Grains & Carbs">Grains & Carbs</button><button class="sg-layout-pill" data-cat="Nuts & Seeds">Nuts & Seeds</button><button class="sg-layout-pill" data-cat="Supplements">Supplements</button></div><div id="dietFoodCount" class="muted-text" style="font-size:11.5px;margin-top:4px"></div></div><div id="dietFoodsMount" class="diet-foods-grid"></div></div><div id="diet-custom" class="diet-sub-panel"><div class="card"><h4>Add Your Own Home or Store Pure Veg Food</h4><p class="muted-text" style="margin-bottom:10px">Saved privately to your profile so you can log it anytime in 1 tap.</p><form id="dietCustomForm" class="body-form-grid"><label style="grid-column:1/-1">Dish / Food Name<input type="text" id="dcName" required placeholder="e.g. Mom's Moong Dal Paratha" /></label><label>Serving Size<input type="text" id="dcServing" required placeholder="e.g. 2 parathas" /></label><label>Source<select id="dcSource"><option value="home">🏠 Home-Cooked</option><option value="store">🛒 Store-Bought</option><option value="shake">🥤 Shake / Supplement</option></select></label><label>Protein (g)<input type="number" id="dcP" required min="0" step="0.5" placeholder="18" /></label><label>Carbs (g)<input type="number" id="dcC" required min="0" step="0.5" placeholder="45" /></label><label>Fats (g)<input type="number" id="dcF" required min="0" step="0.5" placeholder="8" /></label><label>Calories (kcal)<input type="number" id="dcKcal" required min="0" step="1" placeholder="324" /></label><button type="submit" class="btn-primary">Save & Log Custom Veg Food</button></form></div></div>`;
    main.appendChild(sec);

    document.querySelectorAll('[data-tab="diet"]').forEach((btn) => btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
      document.querySelectorAll('.nav-btn, .side-btn').forEach((b) => b.classList.remove('active'));
      sec.classList.add('active');
      document.querySelectorAll('[data-tab="diet"]').forEach((b) => b.classList.add('active'));
      renderDietToday(); renderDietPlans(); renderDietFoods();
    }));
    sec.querySelectorAll('.diet-sub-btn').forEach((b) => b.addEventListener('click', () => switchDietSubtab(b.dataset.dietSub)));
    document.getElementById('dietWeightInput').addEventListener('input', (e) => { dietState.weightKg = parseFloat(e.target.value) || 70; saveDietState(); renderDietToday(); });
    document.getElementById('dietGoalSelect').addEventListener('change', (e) => { dietState.goal = e.target.value; saveDietState(); renderDietToday(); });
    document.getElementById('btnWaterAdd').addEventListener('click', () => { dietState.waterByDay[todayKey()] = getTodayWater() + 250; saveDietState(); renderDietToday(); });
    document.getElementById('btnWaterReset').addEventListener('click', () => { dietState.waterByDay[todayKey()] = 0; saveDietState(); renderDietToday(); });
    document.getElementById('btnClearTodayDiet').addEventListener('click', () => { dietState.logsByDay[todayKey()] = []; saveDietState(); renderDietToday(); });
    document.getElementById('dietSearchInput').addEventListener('input', (e) => { activeDietSearch = e.target.value; renderDietFoods(); });
    document.querySelectorAll('#dietSourceChips [data-src]').forEach((b) => b.addEventListener('click', () => { activeSourceFilter = b.dataset.src; document.querySelectorAll('#dietSourceChips [data-src]').forEach((x) => x.classList.toggle('active', x === b)); renderDietFoods(); }));
    document.querySelectorAll('#dietCatChips [data-cat]').forEach((b) => b.addEventListener('click', () => { activeCatFilter = b.dataset.cat; document.querySelectorAll('#dietCatChips [data-cat]').forEach((x) => x.classList.toggle('active', x === b)); renderDietFoods(); }));
    document.getElementById('dietCustomForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const item = { id: 'custom_' + Date.now(), name: document.getElementById('dcName').value.trim(), serving: document.getElementById('dcServing').value.trim(), source: document.getElementById('dcSource').value, cat: 'Home Meals', vegan: false, complete: false, p: parseFloat(document.getElementById('dcP').value) || 0, c: parseFloat(document.getElementById('dcC').value) || 0, f: parseFloat(document.getElementById('dcF').value) || 0, kcal: parseFloat(document.getElementById('dcKcal').value) || 0, tip: 'Custom Pure Veg dish added by you.' };
      dietState.customFoods = [item, ...(dietState.customFoods || [])]; saveDietState(); addFoodToToday(item); e.target.reset(); renderDietFoods(); switchDietSubtab('diet-today');
    });
    renderDietToday(); renderDietPlans(); renderDietFoods();
  }
  document.addEventListener('DOMContentLoaded', injectDietSection);
})();
