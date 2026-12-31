// GYM ATLAS / SanketGym — Indian Commercial Gym (Into Wellness Catalog 4.0) & Complete Dumbbell Pack (v2.7.0)
(function () {
  if (!window.ExerciseCatalog || !Array.isArray(window.ExerciseCatalog.EXERCISES)) return;
  const LABELS = window.ExerciseCatalog.EQUIPMENT_LABELS;
  const existingNames = new Set(window.ExerciseCatalog.EXERCISES.map((e) => e.name.toLowerCase()));

  const EXTRA_GROUPS = [
    ['db', ['lats', 'mid_pec'], ['triceps', 'serratus', 'abs_upper'], 'pulldown', 'Bench Across Upper Back · Full Overhead Lat Stretch', [
      'Dumbbell Pullover', 'Straight-Arm Dumbbell Pullover', 'Decline Dumbbell Pullover'
    ]],
    ['pl', ['lats', 'traps_mid', 'rhomboids'], ['biceps', 'rear_delt', 'forearms'], 'row', 'Chest Pad Firm · Drive Elbows Back & Squeeze', [
      'Chest-Supported Machine Row', 'Iso-Lateral Level Row (Plate-Loaded)', 'Iso-Lateral High Row (Plate-Loaded)',
      'Iso-Lateral Low Row (Plate-Loaded)', 'Iso-Lateral Rowing Machine', 'Lying T-Bar Row (Chest-Supported)',
      'Lying T-Bar Row (D-Handle)', 'Plate-Loaded Pullover Machine', 'Front Lat Pulldown (Plate-Loaded)',
      'Iso-Lateral Wide Pulldown (Plate-Loaded)'
    ]],
    ['sm', ['lats', 'traps_mid', 'rhomboids'], ['biceps', 'rear_delt'], 'row', 'Chest Pad Adjusted · Full Scapular Retraction', [
      'Seated Row / Rear Delt Machine (Pin-Loaded)', 'Seated Low Row Machine (Pin-Loaded)',
      'Assisted Chin-Up Machine (Chin/Dip Assist)', 'Pin-Loaded Lat Pulldown Machine',
      'Dual-Station Lat Pulldown / Seated Row'
    ]],
    ['db', ['lats', 'rhomboids', 'traps_mid'], ['biceps', 'forearms', 'rear_delt'], 'row', 'Flat Back · Pull Dumbbell Toward Hip', [
      'One-Arm Dumbbell Row', 'Chest-Supported Dumbbell Row', 'Incline Bench Dumbbell Row',
      'Dumbbell Seal Row', 'Two-Arm Bent-Over Dumbbell Row', 'Renegade Dumbbell Row'
    ]],
    ['bw', ['erectors', 'glutes', 'hamstrings'], ['abs_mid'], 'hinge', '45° Pad Below Hips · Neutral Spine Lockout', [
      '45-Degree Back Extension (Hyperextension)', 'Weighted Back Hyperextension', 'Reverse Hyperextension Machine'
    ]],
    ['pl', ['mid_pec', 'lower_pec'], ['front_delt', 'triceps'], 'press_flat', 'Convergent Path · Scapulae Retracted', [
      'Iso-Lateral Bench Press (Plate-Loaded)', 'Iso-Lateral Wide Chest Press', 'Iso-Lateral Decline Chest Press'
    ]],
    ['pl', ['upper_pec', 'mid_pec'], ['front_delt', 'triceps'], 'press_inc', '30°–45° Convergent Upper Chest Drive', [
      'Iso-Lateral Incline Chest Press (Plate-Loaded)', 'Iso-Lateral Super Incline Press'
    ]],
    ['sm', ['mid_pec', 'upper_pec'], ['front_delt', 'triceps'], 'press_flat', 'Seat Height at Mid-Chest · Controlled Negative', [
      'Seated Chest Press Machine (Pin-Loaded)', 'Dual-Station Chest / Shoulder Press', 'Pectoral Fly Machine (Pin-Loaded)'
    ]],
    ['cb', ['mid_pec', 'lower_pec', 'upper_pec'], ['front_delt', 'abs_mid'], 'fly', 'Dual Adjustable Pulley · Smooth Arc Squeeze', [
      'Dual Adjustable Pulley Chest Fly', 'High-to-Low Cable Crossover', 'Low-to-High Cable Crossover', 'Mid-Pulley Cable Crossover'
    ]],
    ['db', ['mid_pec', 'upper_pec'], ['triceps', 'front_delt'], 'press_flat', 'Controlled Stretch · Press Without Clanking', [
      'Dumbbell Squeeze Press (Hex Press)', 'Decline Dumbbell Bench Press', 'Decline Dumbbell Fly',
      'Floor Dumbbell Chest Press', 'Neutral-Grip Dumbbell Bench Press', 'Alternating Dumbbell Bench Press'
    ]],
    ['sm', ['side_delt'], ['traps_upper', 'front_delt'], 'raise', 'Elbows Lead to 90° · Zero Momentum', [
      'Standing Lateral Raise Machine', 'Seated Lateral Raise Machine (Pin-Loaded)', 'Seated Shoulder Press Machine (Pin-Loaded)',
      'Pec Fly / Rear Delt Reverse Fly Machine'
    ]],
    ['pl', ['front_delt', 'side_delt'], ['triceps', 'traps_upper'], 'ohp', 'Convergent Overhead Press · Full Control', [
      'Iso-Lateral Shoulder Press (Plate-Loaded)', 'Seated / Standing Shrug Machine (Plate-Loaded)'
    ]],
    ['sm', ['traps_upper'], ['erectors'], 'shrug', '4-Way Head Pad · Slow Controlled Isometric Hold', [
      '4-Way Neck Machine (Flexion / Extension / Lateral)'
    ]],
    ['db', ['side_delt', 'front_delt', 'rear_delt'], ['traps_upper', 'triceps'], 'raise', 'Soft Elbows · Strict Scapular Plane', [
      'Seated Dumbbell Lateral Raise', 'Leaning Single-Arm Dumbbell Lateral Raise', 'Dumbbell Scaption Raise',
      'Dumbbell Lu Raise (Full Overhead)', 'Chest-Supported Dumbbell Rear Delt Fly', 'Seated Bent-Over Dumbbell Rear Delt Fly',
      'Dumbbell Upright Row', 'Dumbbell Front Raise (Alternating)', 'Dumbbell Seated Arnold Press', 'Dumbbell Shrugs'
    ]],
    ['sm', ['biceps', 'brachialis'], ['forearms'], 'curl', 'Upper Arms Locked on Pad · Peak Contraction', [
      'Seated Biceps Curl Machine (Pin-Loaded)', 'Iso-Lateral Biceps Curl Machine', 'Standing Preacher Curl Machine',
      'Dual-Station Bicep / Tricep Machine'
    ]],
    ['sm', ['triceps'], ['front_delt'], 'tricep', 'Elbows Pinned · Full 180° Tricep Lockout', [
      'Seated Triceps Pushdown Machine (Pin-Loaded)', 'Seated Triceps Extension Machine (Pin-Loaded)',
      'Assisted Tricep Dip Machine (Chin/Dip Assist)'
    ]],
    ['sm', ['forearms'], ['biceps'], 'curl', 'Forearms Braced · Full Wrist Flexion & Extension', [
      'Pin-Loaded Wrist Curl Machine', 'Plate-Loaded Wrist Curl Machine'
    ]],
    ['db', ['triceps'], ['front_delt'], 'tricep', 'Upper Arm Parallel to Floor · Squeeze at Lockout', [
      'Dumbbell Tricep Kickback', 'Two-Arm Dumbbell Overhead Tricep Extension', 'Single-Arm Dumbbell Overhead Tricep Extension',
      'Flat Bench Dumbbell Skull Crusher', 'Tate Press (Dumbbell)'
    ]],
    ['db', ['biceps', 'brachialis'], ['forearms'], 'curl', 'Strict Elbows · Full Supination & Stretch', [
      'Dumbbell Concentration Curl', 'Incline Bench Dumbbell Curl', 'Cross-Body Dumbbell Hammer Curl',
      'Zottman Dumbbell Curl', 'Dumbbell Preacher Curl', 'Dumbbell Spider Curl', 'Dumbbell Wrist Curl', 'Dumbbell Reverse Wrist Curl'
    ]],
    ['pl', ['quads', 'glutes'], ['hamstrings', 'calves'], 'leg_press', '45° Sled · Full Controlled Depth Without Butt Wink', [
      '45-Degree Leg Press Machine', 'Iso-Lateral Leg Press (Plate-Loaded)', 'Vertical Leg Press Machine',
      'Hack Squat Machine (45°)', 'V-Squat Machine', 'Pendulum Squat Machine', 'Belt Squat Machine',
      'Both-Way Squat & Lunge Machine', 'Super Horizontal Calf Press Machine'
    ]],
    ['sm', ['quads', 'hamstrings', 'glutes'], ['adductors', 'calves'], 'leg_ext', 'Pad Aligned at Joint Axis · Pause at Peak', [
      'Seated Leg Press Machine (Pin-Loaded)', 'Dual-Station Leg Press / Calf Raise', 'Iso-Lateral Leg Extension',
      'Prone (Lying) Leg Curl Machine', 'Seated Leg Curl Machine', 'Iso-Lateral Kneeling Leg Curl',
      'Dual-Station Seated Leg Curl / Extension', 'Hip Abductor Machine (Pin-Loaded)', 'Hip Adductor Machine (Pin-Loaded)',
      'Dual-Station Hip Abductor / Adductor', 'Multi-Hip Machine (4-Way Glute/Hip)', 'Buttocks Bridge / Glute Thrust Machine',
      'Glute Ham Raise (GHR) Bench', 'Standing Calf Raise Machine', 'Seated Calf Raise Machine', 'Tibia / Dorsal Flexion Machine'
    ]],
    ['db', ['quads', 'glutes', 'hamstrings'], ['calves', 'abs_mid', 'forearms'], 'lunge', 'Tall Torso · Knee Tracks Over Toes', [
      'Dumbbell Bulgarian Split Squat', 'Dumbbell Goblet Squat', 'Dumbbell Sumo Squat', 'Dumbbell Walking Lunge',
      'Dumbbell Reverse Lunge', 'Dumbbell Curtsy Lunge', 'Dumbbell Step-Up (Bench)', 'Dumbbell Romanian Deadlift (RDL)',
      'Dumbbell Single-Leg RDL', 'Dumbbell Standing Calf Raise', 'Dumbbell Seated Calf Raise'
    ]],
    ['sm', ['obliques', 'abs_mid'], ['abs_lower'], 'core', 'Hips/Torso Locked · Controlled Oblique Twist', [
      'Rotary Torso Rotation Machine (Pin-Loaded)', 'Single Standing Waist Twister (Indian Gym Classic)',
      'Double Twister Machine', 'Abdominal Crunch Machine (Pin-Loaded)', 'Dual-Station Back Extension / Ab Crunch'
    ]],
    ['bw', ['abs_upper', 'abs_mid', 'abs_lower'], ['obliques', 'hip_flexors'], 'core', 'Posterior Pelvic Tilt · Exhale at Peak Crunch', [
      'Assist Abdominal Bench Crunch', 'Decline Bench Sit-Up', 'Captain\'s Chair Leg Raise', 'Abdominal Roller Wheel'
    ]],
    ['st', ['quads', 'glutes'], ['hamstrings', 'erectors'], 'squat', '3D Guided Track · Full Depth & Controlled Drive', [
      '3D Smith Machine Squat', '3D Smith Machine Bench Press', '3D Smith Machine Incline Press', '3D Smith Machine Overhead Press'
    ]],
    ['cb', ['obliques', 'abs_mid'], ['front_delt', 'lats'], 'core', 'Dual Adjustable Pulley · Explosive Core Rotation', [
      'Dual Adjustable Pulley Woodchop (High-to-Low)', 'Dual Adjustable Pulley Pallof Press', 'Landmine Rainbow Core Twist'
    ]],
    ['sg', ['quads', 'glutes', 'cardio_core'], ['calves', 'abs_mid', 'forearms'], 'carry', 'Low Athletic Drive · Powerful Strides', [
      'Sled Push & Pull (Sledge)', 'TRX Suspension Row', 'TRX Chest Press', 'Medicine Ball Slam', 'Sandbag Clean & Carry'
    ]]
  ];

  EXTRA_GROUPS.forEach(([eq, primary, secondary, pattern, angles, names]) => {
    names.forEach((name) => {
      if (existingNames.has(name.toLowerCase())) return;
      existingNames.add(name.toLowerCase());
      window.ExerciseCatalog.EXERCISES.push({
        id: 'iw_' + name.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
        name,
        equipment: eq,
        equipmentLabel: LABELS[eq] || 'Commercial Gym Machine',
        primary,
        secondary,
        pattern,
        angles
      });
    });
  });
})();
