// IronPulse Universal Global Exercise Catalog (540+ Pre-Seeded Real Exercises + Movement-Pattern Inference)
window.ExerciseCatalog = (() => {
  const EQUIPMENT_LABELS = {
    bw: 'Bodyweight & Calisthenics',
    bb: 'Barbell / Olympic / Powerlifting',
    db: 'Dumbbells & Kettlebells',
    cb: 'Cables & Functional Trainers',
    sm: 'Selectorized / Pin-Loaded Machine',
    pl: 'Plate-Loaded & Iso-Lateral Machine',
    st: 'Smith Machine & Guided Track',
    sg: 'Strongman / Odd Object / Bands',
    cd: 'Cardio & Conditioning',
    mb: 'Mobility & Rehabilitation'
  };

  // Compact Biomechanical Groups: [eq, primary[], secondary[], pattern, angles, [exercise names...]]
  const SEED_GROUPS = [
    // 1. BODYWEIGHT & CALISTHENICS
    ['bw',['mid_pec','lower_pec'],['front_delt','triceps','abs_upper'],'press_flat','Body: 0° Plank · Elbow: 45° · Chest to Floor',[
      'Standard Push-Up','Wide-Grip Push-Up','Diamond Push-Up','Archer Push-Up','Clap Push-Up','Plyometric Push-Up',
      'Deficit Push-Up (Parallettes)','Pseudo Planche Push-Up','Spiderman Push-Up','Typewriter Push-Up','One-Arm Push-Up',
      'Staggered-Hand Push-Up','Weighted Vest Push-Up','Knuckle Push-Up','Ring Push-Up','Tempo Eccentric Push-Up'
    ]],
    ['bw',['upper_pec','front_delt'],['triceps','serratus'],'press_inc','Feet Elevated: 30° · Upper Chest Target',[
      'Decline Feet-Elevated Push-Up','Pike Push-Up','Elevated Pike Push-Up','Wall Handstand Push-Up','Freestanding Handstand Push-Up','Hindu Push-Up','Dive Bomber Push-Up'
    ]],
    ['bw',['lower_pec','triceps'],['front_delt'],'press_dec','Torso Lean: 25° Forward · Elbow: 90°',[
      'Parallel Bar Chest Dip','Parallel Bar Tricep Dip','Weighted Dip','Ring Dip','Straight Bar Dip','Bench Dip','Korean Dip','Incline Hands-Elevated Push-Up'
    ]],
    ['bw',['lats','rhomboids'],['biceps','brachialis','forearms','rear_delt'],'pullup','Grip: 1.25× SW · Chest to Bar · Full Hang',[
      'Pull-Up','Wide-Grip Pull-Up','Close-Grip Pull-Up','Neutral-Grip Pull-Up','Chin-Up','Weighted Pull-Up','Weighted Chin-Up',
      'Commando Pull-Up','Archer Pull-Up','L-Sit Pull-Up','Explosive Chest-to-Bar Pull-Up','Sternum Chin-Up','Towel Pull-Up',
      'Bar Muscle-Up','Ring Muscle-Up','Strict Muscle-Up','Typewriter Pull-Up','One-Arm Pull-Up Progression'
    ]],
    ['bw',['rhomboids','lats','rear_delt'],['biceps','traps_mid'],'row','Body Angle: 30°–45° · Pull to Lower Chest',[
      'Inverted Bodyweight Row','Feet-Elevated Inverted Row','Ring Inverted Row','Underhand Inverted Row','Wide-Grip Inverted Row','Front Lever Row','Tuck Front Lever Hold'
    ]],
    ['bw',['quads','glutes'],['hamstrings','calves','abs_lower'],'squat','Depth: Full ATG · Knee Track Over Toes',[
      'Bodyweight Air Squat','Pistol Squat','Shrimp Squat','Sissy Squat','Jump Squat','Cossack Squat','Wall Sit Isometric',
      'Split Squat (Bodyweight)','Bulgarian Split Squat (Bodyweight)','Skater Squat','Step-Up (Bodyweight)','Box Jump','Broad Jump'
    ]],
    ['bw',['hamstrings','glutes'],['erectors','calves'],'hinge','Hip Hinge · Controlled Eccentric',[
      'Nordic Hamstring Curl','Glute Bridge','Single-Leg Glute Bridge','Elevated Hip Thrust (Bodyweight)','Reverse Hyperextension (Bodyweight)','Superman Back Extension','Sliding Leg Curl'
    ]],
    ['bw',['abs_upper','abs_mid','abs_lower'],['obliques','hip_flexors','serratus'],'core','Posterior Pelvic Tilt · Controlled Breath',[
      'Plank','Side Plank','RKC Plank','Hollow Body Hold','L-Sit Hold','V-Sit Hold','Dragon Flag','Hanging Leg Raise',
      'Hanging Knee Raise','Toes-to-Bar','Windshield Wipers','Ab Wheel Rollout','Dead Bug','Bird Dog','Bicycle Crunch',
      'Reverse Crunch','V-Up','Russian Twist (Bodyweight)','Flutter Kicks','Scissor Kicks','Sit-Up','Decline Sit-Up','Planche Lean','Tuck Planche Hold','Human Flag Progression'
    ]],
    ['bw',['calves'],['quads'],'calf','Full Stretch at Bottom · 2s Top Squeeze',[
      'Single-Leg Bodyweight Calf Raise','Standing Double Calf Raise','Tibialis Wall Raise'
    ]],

    // 2. BARBELL / OLYMPIC / POWERLIFTING
    ['bb',['quads','glutes'],['hamstrings','erectors','abs_mid'],'squat','Depth: Below Parallel · Torso: 65° · Stance: SW',[
      'Barbell Back Squat','High-Bar Back Squat','Low-Bar Back Squat','Front Squat (Barbell)','Zercher Squat','Box Squat (Barbell)',
      'Pause Back Squat','Tempo Barbell Squat','Safety Squat Bar (SSB) Squat','Overhead Squat','Anderson Pin Squat','Barbell Hack Squat',
      'Barbell Split Squat','Barbell Bulgarian Split Squat','Barbell Reverse Lunge','Barbell Walking Lunge','Barbell Good Morning','Seated Good Morning'
    ]],
    ['bb',['hamstrings','glutes','erectors'],['lats','traps_upper','forearms'],'hinge','Hip Hinge: 60° · Neutral Spine · Bar Over Midfoot',[
      'Conventional Deadlift','Sumo Deadlift','Romanian Deadlift (Barbell)','Stiff-Legged Deadlift','Trap Bar (Hex) Deadlift',
      'Deficit Deadlift','Rack Pull (Above Knee)','Block Pull','Snatch-Grip Deadlift','Pause Deadlift','Single-Leg Barbell RDL',
      'Barbell Hip Thrust','Barbell Glute Bridge','Barbell Pull-Through'
    ]],
    ['bb',['mid_pec','lower_pec'],['front_delt','triceps'],'press_flat','Bench: 0° · Arch & Retract · Elbow: 45°',[
      'Barbell Bench Press','Wide-Grip Barbell Bench Press','Close-Grip Barbell Bench Press','Pause Barbell Bench Press',
      'Spoto Press','Larsen Press','Floor Press (Barbell)','Board Press','Pin Bench Press','Reverse-Grip Barbell Bench Press','Guillotine Press'
    ]],
    ['bb',['upper_pec','front_delt'],['triceps'],'press_inc','Bench: 30° Incline · Touch Upper Chest',[
      'Incline Barbell Bench Press','Close-Grip Incline Barbell Press','Low-Incline Barbell Press (15°)','Landmine Single-Arm Press','Landmine Kneeling Press','Landmine Chest Press (Squeeze)'
    ]],
    ['bb',['lower_pec','mid_pec'],['triceps','front_delt'],'press_dec','Bench: -15° Decline · Controlled Touch',[
      'Decline Barbell Bench Press','Close-Grip Decline Barbell Press'
    ]],
    ['bb',['front_delt','side_delt'],['triceps','traps_upper','abs_mid'],'press_oh','Torso: 90° Braced · Bar Path Straight Up',[
      'Standing Barbell Overhead Press','Seated Barbell Overhead Press','Push Press','Split Jerk','Push Jerk','Behind-the-Neck Barbell Press',
      'Z-Press (Barbell)','Bradford Press','Barbell Upright Row','Wide-Grip Barbell Upright Row','Barbell Front Raise'
    ]],
    ['bb',['lats','rhomboids','traps_mid'],['erectors','biceps','rear_delt'],'row','Torso Hinge: 45° · Pull to Lower Ribcage',[
      'Barbell Bent-Over Row','Pendlay Row','Yates Underhand Barbell Row','T-Bar Row (Landmine)','Meadows Row (Landmine)',
      'Seal Row (Barbell)','Helms Row (Barbell)','Barbell Shrug','Behind-the-Back Barbell Shrug','Snatch-Grip High Pull'
    ]],
    ['bb',['quads','glutes','traps_upper','front_delt'],['hamstrings','erectors','calves'],'hinge','Triple Extension · Explosive Pull',[
      'Power Clean','Hang Power Clean','Squat Clean','Clean & Jerk','Power Snatch','Hang Snatch','Squat Snatch','Muscle Snatch','Clean Pull','Snatch Pull','Thruster (Barbell)'
    ]],
    ['bb',['biceps','brachialis'],['forearms'],'curl','Elbows Fixed · Supinated Wrist · Full ROM',[
      'Barbell Bicep Curl','EZ-Bar Bicep Curl','Wide-Grip Barbell Curl','Close-Grip EZ-Bar Curl','Reverse-Grip Barbell Curl',
      'EZ-Bar Preacher Curl','Barbell Drag Curl','Spider Curl (EZ-Bar)','Barbell Wrist Curl','Reverse Barbell Wrist Curl'
    ]],
    ['bb',['triceps'],['front_delt'],'tricep','Elbows Tucked · Full Lockout',[
      'Skull Crusher (EZ-Bar)','Barbell Lying Tricep Extension','JM Press','Overhead EZ-Bar Tricep Extension','French Press (Barbell)'
    ]],
    ['bb',['obliques','abs_mid'],['front_delt','serratus'],'core','Arms Straight · Rotate Through Torso',[
      'Landmine 180 Rotation','Barbell Rollout','Standing Barbell Calf Raise'
    ]],

    // 3. DUMBBELLS & KETTLEBELLS
    ['db',['mid_pec'],['front_delt','triceps'],'press_flat','Bench: 0° · Neutral/45° Wrist · Deep Stretch',[
      'Flat Dumbbell Bench Press','Neutral-Grip Dumbbell Press','Alternating Dumbbell Bench Press','Single-Arm Dumbbell Bench Press',
      'Dumbbell Floor Press','Crush-Grip (Hex) Dumbbell Press','Dumbbell Pullover','Kettlebell Floor Press'
    ]],
    ['db',['upper_pec'],['front_delt','triceps'],'press_inc','Bench: 30° Incline · Full Bottom Stretch',[
      'Incline Dumbbell Press','Low-Incline Dumbbell Press (15°)','Incline Neutral-Grip Dumbbell Press','Incline Squeeze Dumbbell Press'
    ]],
    ['db',['lower_pec'],['triceps','front_delt'],'press_dec','Bench: -15° Decline · Controlled Arc',[
      'Decline Dumbbell Bench Press','Decline Dumbbell Fly'
    ]],
    ['db',['mid_pec','upper_pec'],['front_delt'],'fly','Elbow Bend: 15° · Wide Hugging Arc',[
      'Flat Dumbbell Fly','Incline Dumbbell Fly','Floor Dumbbell Fly','Svend Plate/Dumbbell Press'
    ]],
    ['db',['front_delt','side_delt'],['triceps','traps_upper'],'press_oh','Bench: 80°–90° · Scapular Plane 30°',[
      'Seated Dumbbell Shoulder Press','Standing Dumbbell Overhead Press','Arnold Press','Single-Arm Dumbbell Overhead Press',
      'Neutral-Grip Dumbbell Shoulder Press','Kettlebell Strict Overhead Press','Kettlebell Push Press','Bottoms-Up Kettlebell Press'
    ]],
    ['db',['side_delt','rear_delt'],['traps_upper','front_delt'],'raise','Scapular Plane: 30° · Raise to Shoulder Height',[
      'Dumbbell Lateral Raise','Seated Dumbbell Lateral Raise','Leaning Dumbbell Lateral Raise','Dumbbell Front Raise',
      'Hammer-Grip Dumbbell Front Raise','Bent-Over Dumbbell Rear Delt Fly','Chest-Supported Rear Delt Fly','Dumbbell Y-Raise',
      'Dumbbell W-Raise','Dumbbell Cuban Rotation','Dumbbell Upright Row','Dumbbell Shrug','Incline Dumbbell Shrug'
    ]],
    ['db',['lats','rhomboids','traps_mid'],['biceps','rear_delt'],'row','Torso: 45° or Chest-Supported · Drive Elbow to Hip',[
      'Single-Arm Dumbbell Row','Chest-Supported Dumbbell Row','Bent-Over Double Dumbbell Row','Kroc Row','Meadows Dumbbell Row',
      'Renegade Row','Gorilla Row (Kettlebell)','Pendlay Dumbbell Row','Tripod Dumbbell Row','Incline Dumbbell Seal Row'
    ]],
    ['db',['biceps','brachialis'],['forearms'],'curl','Elbows Stationary · Full Supination',[
      'Standing Dumbbell Bicep Curl','Alternating Dumbbell Curl','Incline Dumbbell Curl','Dumbbell Hammer Curl',
      'Cross-Body Hammer Curl','Concentration Curl','Dumbbell Preacher Curl','Zottman Curl','Dumbbell Spider Curl',
      'Waiter Curl','Reverse Dumbbell Curl','Dumbbell Wrist Curl','Seated Dumbbell Hammer Curl'
    ]],
    ['db',['triceps'],['front_delt'],'tricep','Upper Arm Vertical · Full Lockout',[
      'Overhead Dumbbell Tricep Extension','Single-Arm Overhead Dumbbell Extension','Dumbbell Skull Crusher',
      'Tate Press','Dumbbell Tricep Kickback','Incline Dumbbell Tricep Extension'
    ]],
    ['db',['quads','glutes'],['hamstrings','adductors','abs_mid'],'lunge','Front Knee: 90° · Controlled Descent',[
      'Goblet Squat (Dumbbell)','Goblet Squat (Kettlebell)','Double Kettlebell Front Squat','Dumbbell Walking Lunge',
      'Dumbbell Reverse Lunge','Dumbbell Forward Lunge','Bulgarian Split Squat (Dumbbell)','Dumbbell Step-Up',
      'Dumbbell Lateral Lunge','Dumbbell Curtsy Lunge','Dumbbell Sumo Squat','Heels-Elevated Dumbbell Squat'
    ]],
    ['db',['hamstrings','glutes'],['erectors','forearms'],'hinge','Hip Hinge · Weights Close to Shins',[
      'Dumbbell Romanian Deadlift','Single-Leg Dumbbell RDL','Dumbbell Stiff-Legged Deadlift','Kettlebell Swing (Two-Hand)',
      'Single-Arm Kettlebell Swing','Kettlebell Snatch','Kettlebell Clean','Kettlebell Clean & Press','Kettlebell Goblet Good Morning',
      'Dumbbell Hip Thrust','Dumbbell Frog Pump','Dumbbell Standing Calf Raise','Single-Leg Dumbbell Calf Raise'
    ]],
    ['db',['abs_upper','obliques','front_delt'],['glutes','quads','forearms'],'carry','Braced Core · Packed Shoulders',[
      'Turkish Get-Up (Kettlebell)','Kettlebell Windmill','Kettlebell Halo','Dumbbell Side Bend','Weighted Russian Twist',
      'Dumbbell Suitcase Carry','Dumbbell Farmer\'s Carry','Kettlebell Rack Carry','Overhead Kettlebell Waiter Walk','Dumbbell Thruster','Dumbbell Man Maker','Devil Press'
    ]],

    // 4. CABLES & FUNCTIONAL TRAINERS / PULLEYS
    ['cb',['mid_pec','lower_pec'],['front_delt'],'fly','Pulley: High/Mid · Step Forward · Squeeze Center',[
      'Cable High-to-Low Fly','Cable Mid-Height Chest Fly','Cable Crossover','Seated Cable Chest Fly','Single-Arm Cable Fly',
      'Cable Chest Press (Standing)','Seated Cable Chest Press','Incline Cable Chest Press','Decline Cable Fly'
    ]],
    ['cb',['upper_pec'],['front_delt'],'fly','Pulley: Low · Sweep Upward to Collarbone',[
      'Cable Low-to-High Fly','Incline Bench Cable Fly','Anti-Gravity Cable Press'
    ]],
    ['cb',['lats'],['biceps','rhomboids','rear_delt'],'pulldown','Torso Lean: 15° · Drive Elbows to Hips',[
      'Wide-Grip Lat Pulldown','Close-Grip V-Bar Lat Pulldown','Reverse-Grip (Underhand) Lat Pulldown','Neutral-Grip Lat Pulldown',
      'Single-Arm Cable Lat Pulldown','Kneeling Single-Arm Cable Pulldown','Half-Kneeling High-to-Low Cable Row',
      'Straight-Arm Cable Pulldown','Rope Straight-Arm Pulldown','Behind-the-Neck Lat Pulldown','MAG-Grip Lat Pulldown'
    ]],
    ['cb',['rhomboids','lats','traps_mid'],['rear_delt','biceps'],'row','Chest Tall · Pull to Navel / Lower Sternum',[
      'Seated Cable Row','Wide-Grip Seated Cable Row','Single-Arm Seated Cable Row','Chest-Supported Cable Row',
      'Standing Cable Row','Low-to-High Cable Row','Meadows Cable Row','Cable Shrug','Cable Upright Row'
    ]],
    ['cb',['rear_delt','traps_mid'],['rhomboids','side_delt'],'raise','Pull to Forehead · External Rotation at End',[
      'Cable Face Pull','Seated Cable Face Pull','Cable Reverse Fly (Crossed)','Single-Arm Cable Rear Delt Fly',
      'Cable Single-Arm Lateral Raise','Behind-the-Back Cable Lateral Raise','Cable Y-Raise','Cable Front Raise','Cable External Rotation','Cable Internal Rotation'
    ]],
    ['cb',['triceps'],['forearms'],'tricep','Elbows Locked at Ribs · Full Extension',[
      'Cable Rope Tricep Pushdown','Straight-Bar Cable Pushdown','V-Bar Cable Pushdown','Reverse-Grip Cable Pushdown',
      'Single-Arm Cable Tricep Pushdown','Overhead Cable Tricep Extension','Rope Overhead Cable Extension',
      'Single-Arm Cross-Body Cable Tricep Extension','Cable Tricep Kickback','Katana Cable Tricep Extension'
    ]],
    ['cb',['biceps','brachialis'],['forearms'],'curl','Constant Cable Tension · Full Stretch',[
      'Standing Cable Bicep Curl','Bayesian Behind-the-Back Cable Curl','Cable Rope Hammer Curl','High-Pulley Double Bicep Curl',
      'Single-Arm Cable Curl','Cable Preacher Curl','Reverse-Grip Cable Curl','Lying Cable Curl','Cable Wrist Curl'
    ]],
    ['cb',['glutes','hamstrings','adductors'],['abs_lower'],'hinge','Ankle Strap / Rope · Neutral Spine',[
      'Cable Pull-Through','Cable Glute Kickback','Cable Hip Abduction','Cable Hip Adduction','Cable Romanian Deadlift','Cable Squat','Cable Split Squat'
    ]],
    ['cb',['abs_upper','abs_mid','obliques'],['serratus'],'core','Ribs-to-Pelvis Crunch · Anti-Rotation Brace',[
      'Cable Crunch (Kneeling)','Standing Cable Crunch','Cable Woodchopper (High-to-Low)','Cable Woodchopper (Low-to-High)',
      'Cable Horizontal Chop','Pallof Press (Cable)','Half-Kneeling Pallof Press','Cable Side Bend','Cable Reverse Crunch'
    ]],

    // 5. SELECTORIZED / PIN-LOADED MACHINES (GLOBAL BRANDS & VARIANTS)
    ['sm',['mid_pec','upper_pec'],['front_delt','triceps'],'press_flat','Seat: Handles at Mid-Chest · Controlled Negative',[
      'Selectorized Chest Press Machine','Converging Chest Press Machine','Incline Chest Press Machine (Pin-Loaded)',
      'Decline Chest Press Machine (Pin-Loaded)','Vertical Chest Press Machine','Technogym Selection Chest Press','Life Fitness Chest Press Machine'
    ]],
    ['sm',['mid_pec'],['front_delt'],'fly','Seat: Arms Parallel to Floor · 1s Squeeze',[
      'Pec Deck Fly Machine','Butterfly Chest Machine','Rear Delt / Pec Deck Combo Machine'
    ]],
    ['sm',['lats','rhomboids','traps_mid'],['biceps','rear_delt'],'pulldown','Thigh Pad Locked · Full Overhead Stretch',[
      'Selectorized Lat Pulldown Machine','Diverging Lat Pulldown Machine','Neutral-Grip Machine Pulldown','Nautilus Pullover Machine',
      'Assisted Pull-Up Machine','Assisted Dip Machine'
    ]],
    ['sm',['rhomboids','lats','traps_mid'],['rear_delt','biceps'],'row','Chest Pad Adjusted · Full Scapular Protraction',[
      'Selectorized Seated Row Machine','Chest-Supported Row Machine','Diverging Seated Row Machine','High Row Selectorized Machine',
      'Back Extension Machine (Pin-Loaded)','45-Degree Back Extension','Roman Chair Back Extension'
    ]],
    ['sm',['front_delt','side_delt'],['triceps','traps_upper'],'press_oh','Seat: Handles at Ear Level · Full Press',[
      'Selectorized Shoulder Press Machine','Converging Shoulder Press Machine','Lateral Raise Machine','Standing Lateral Raise Machine','Reverse Pec Deck Fly'
    ]],
    ['sm',['quads','glutes'],['hamstrings','calves'],'squat','Foot Placement Mid-Sled · Full Knee Flexion',[
      'Horizontal Leg Press Machine','Seated Leg Press Machine','45-Degree Leg Press','Vertical Leg Press','Hack Squat Machine',
      'Pendulum Squat Machine','Belt Squat Machine','Sissy Squat Machine'
    ]],
    ['sm',['quads'],['hip_flexors'],'leg_ext','Pivot Aligned with Knee · 1s Lockout',[
      'Leg Extension Machine','Single-Leg Extension Machine'
    ]],
    ['sm',['hamstrings'],['calves','glutes'],'leg_curl','Hips Pressed Down · Full Heel-to-Glute Curl',[
      'Seated Leg Curl Machine','Lying Leg Curl Machine','Standing Single-Leg Curl Machine','Kneeling Leg Curl Machine'
    ]],
    ['sm',['glutes','adductors'],['hamstrings'],'hinge','Controlled Tempo · Peak Glute Squeeze',[
      'Hip Abduction Machine','Hip Adduction Machine','Standing Glute Kickback Machine','Donkey Glute Kickback Machine','Multi-Hip Machine'
    ]],
    ['sm',['calves'],[],'calf','2s Bottom Stretch · Full Peak Toe Rise',[
      'Standing Calf Raise Machine','Seated Calf Raise Machine','Donkey Calf Raise Machine','Leg Press Calf Raise','Rotary Calf Machine'
    ]],
    ['sm',['biceps','triceps'],['forearms'],'curl','Elbows Aligned to Machine Cam Pivot',[
      'Preacher Curl Machine','Seated Arm Curl Machine','Bicep Curl Machine (Selectorized)','Seated Tricep Dip Machine','Tricep Extension Machine (Selectorized)'
    ]],
    ['sm',['abs_upper','abs_mid','obliques'],[],'core','Exhale & Curl Spine · Controlled Return',[
      'Ab Crunch Machine (Selectorized)','Seated Ab Coaster Machine','Rotary Torso Machine','Captain\'s Chair Leg Raise'
    ]],

    // 6. PLATE-LOADED & ISO-LATERAL MACHINES (HAMMER STRENGTH / CYBEX / NAUTILUS / PANATTA / ARSENAL / TECHNOGYM / ATLANTIS / ROGUE)
    ['pl',['mid_pec','upper_pec','lower_pec'],['front_delt','triceps'],'press_inc','Seat Height Matched · Converging Arc',[
      'Hammer Strength Iso-Lateral Chest Press','Hammer Strength Iso-Lateral Incline Press','Hammer Strength Iso-Lateral Decline Press',
      'Hammer Strength Iso-Lateral Wide Chest Press','Hammer Strength Super Incline Press','Panatta Super Incline Chest Press',
      'Panatta Convergent Chest Press','Arsenal Strength Reloaded Incline Press','Cybex Plate-Loaded Chest Press','Technogym Pure Strength Chest Press',
      'Nautilus Leverage Chest Press','Atlantis Plate-Loaded Incline Press','Jammer Arm Standing Chest Press','Jammer Arm Incline Press'
    ]],
    ['pl',['lats','rhomboids','traps_mid'],['biceps','rear_delt'],'row','Chest Supported · Unilateral or Bilateral Pull',[
      'Hammer Strength Iso-Lateral Front Lat Pulldown','Hammer Strength Iso-Lateral High Row','Hammer Strength Iso-Lateral Low Row',
      'Hammer Strength Iso-Lateral DY Row','Hammer Strength Iso-Lateral Rowing','Chest-Supported T-Bar Row Machine',
      'Panatta Super High Row','Panatta Vertical Traction Pulldown','Arsenal Strength T-Bar Row','Cybex Plate-Loaded Row',
      'Technogym Pure Strength Low Row','Atlantis Plate-Loaded Lat Pulldown','Nautilus Plate-Loaded Pullover','Pendulum Row Machine'
    ]],
    ['pl',['front_delt','side_delt','traps_upper'],['triceps'],'press_oh','Neutral or Pronated Handle · Controlled Arc',[
      'Hammer Strength Iso-Lateral Shoulder Press','Hammer Strength Ground Base Jammer','Viking Press Machine',
      'Panatta Deltoid Press','Arsenal Strength Reloaded Shoulder Press','Technogym Pure Strength Shoulder Press',
      'Atlantis Plate-Loaded Lateral Raise','Plate-Loaded Shrug / Deadlift Machine','Hammer Strength Ground Base Squat Lunge'
    ]],
    ['pl',['quads','glutes','hamstrings'],['calves','erectors'],'squat','Deep Controlled ROM · Braced Back Pad',[
      'Plate-Loaded 45-Degree Linear Leg Press','Hammer Strength Iso-Lateral Leg Press','Super Squat Machine',
      'V-Squat Machine','Power Squat Machine','Arsenal Strength Pendulum Squat','Panatta Super Pendulum Squat',
      'Rogue Rhino Belt Squat','Atlantis Hack Squat','Cybex Squat Press','Glute Drive Machine (Nautilus / Booty Builder)',
      'Plate-Loaded Hip Thrust Machine','Standing Plate-Loaded Calf Raise','Plate-Loaded Seated Calf Raise','Reverse Hyper Machine (Rogue)'
    ]],
    ['pl',['biceps','triceps'],['forearms'],'curl','Elbows Anchored on Pad · Smooth Lever Path',[
      'Hammer Strength Plate-Loaded Preacher Curl','Hammer Strength Seated Dip Machine','Panatta Plate-Loaded Bicep Curl',
      'Atlantis Plate-Loaded Tricep Extension','Plate-Loaded Standing Bicep Curl','Plate-Loaded Wrist Roller'
    ]],

    // 7. SMITH MACHINE & GUIDED TRACK
    ['st',['quads','glutes'],['hamstrings','calves'],'squat','Feet Slightly Forward · Vertical Bar Path',[
      'Smith Machine Back Squat','Smith Machine Front Squat','Smith Machine Hack Squat','Smith Machine Split Squat',
      'Smith Machine Bulgarian Split Squat','Smith Machine Reverse Lunge','Smith Machine Sumo Squat','Smith Machine Step-Up'
    ]],
    ['st',['mid_pec','upper_pec','lower_pec'],['front_delt','triceps'],'press_inc','Bench Aligned Under Bar Path',[
      'Smith Machine Flat Bench Press','Smith Machine Incline Bench Press','Smith Machine Decline Bench Press',
      'Smith Machine Close-Grip Bench Press','Smith Machine Guillotine Press'
    ]],
    ['st',['front_delt','traps_upper'],['triceps','side_delt'],'press_oh','Seated 80° · Bar Clears Chin',[
      'Smith Machine Seated Shoulder Press','Smith Machine Behind-the-Neck Press','Smith Machine Upright Row','Smith Machine Shrug'
    ]],
    ['st',['lats','hamstrings','glutes','calves'],['rhomboids','erectors'],'hinge','Controlled Track · Full Stretch',[
      'Smith Machine Bent-Over Row','Smith Machine Inverted Row','Smith Machine Romanian Deadlift','Smith Machine Good Morning',
      'Smith Machine Hip Thrust','Smith Machine Standing Calf Raise','Smith Machine Seated Calf Raise','Smith Machine Drag Curl','Smith Machine JM Press'
    ]],

    // 8. STRONGMAN / ODD OBJECT / BANDS
    ['sg',['traps_upper','forearms','quads','glutes'],['abs_mid','erectors','calves'],'carry','Braced Core · Fast Controlled Steps',[
      'Farmer\'s Walk (Handles)','Yoke Walk','Sandbag Bearhug Carry','Sandbag Over-Shoulder','Keg Carry','Husafell Stone Carry',
      'Atlas Stone Load','Tire Flip','Sledgehammer Tire Strike','Prowler Sled Push','Sled Backward Drag','Sled Rope Pull',
      'Log Clean & Press','Axle Bar Deadlift','Axle Bar Clean & Press','Circus Dumbbell Press','Conan\'s Wheel','Car Deadlift Frame'
    ]],
    ['sg',['mid_pec','lats','side_delt','glutes'],['triceps','biceps','rear_delt'],'raise','Progressive Band Tension · Control Return',[
      'Resistance Band Pull-Apart','Resistance Band Face Pull','Resistance Band Chest Press','Resistance Band Lat Pulldown',
      'Resistance Band Seated Row','Resistance Band Bicep Curl','Resistance Band Tricep Pushdown','Resistance Band Lateral Raise',
      'Banded Monster Walk','Banded Clamshell','Banded Glute Bridge','Banded Good Morning','Banded Pallof Press','Banded Push-Up','Banded Assisted Pull-Up'
    ]],

    // 9. CARDIO & CONDITIONING
    ['cd',['cardio_core','quads','calves'],['glutes','hamstrings'],'cardio','Zone 2 Steady or HIIT Intervals',[
      'Treadmill Incline Walk','Treadmill Steady-State Run','Treadmill HIIT Sprint Intervals','Curved Manual Treadmill Sprint',
      'StairMaster StepMill','Jacob\'s Ladder Climber','Rowing Machine (Concept2)','SkiErg (Concept2)','Assault Air Bike Intervals',
      'Echo Bike Sprint','Stationary Spin Bike','Recumbent Bike','Elliptical Cross-Trainer','Arc Trainer','VersaClimber',
      'Jump Rope (Single-Under)','Jump Rope (Double-Under)','Burpees','Burpee Box Jump-Over','Mountain Climbers',
      'Battle Ropes Alternating Waves','Battle Ropes Power Slams','Medicine Ball Slam','Wall Ball Shot','Box Step-Overs',
      'Shuttle Run Sprints','Hill Sprints','Swimming Freestyle Laps','Kettlebell EMOM Conditioning','Sled Push Conditioning'
    ]],

    // 10. MOBILITY & REHABILITATION
    ['mb',['hip_flexors','hamstrings','erectors'],['glutes','obliques','rear_delt'],'mobility','Slow Nasal Breathing · 30–60s Hold',[
      'World\'s Greatest Stretch','Cat-Cow Spine Mobility','90/90 Hip Mobility Switch','Pigeon Pose Hip Opener','Couch Stretch (Hip Flexor)',
      'Frog Stretch (Adductors)','Deep Squat Pry Hold','Thoracic Open-Book Rotation','Thread-the-Needle Thoracic Stretch',
      'Shoulder Dislocates (PVC / Band)','Wall Slides (Scapular Upward Rotation)','Dead Hang Decompression','Banded Shoulder Distraction',
      'Ankle Knee-to-Wall Dorsiflexion','Calf Wall Stretch','Sciatic Nerve Glide','Chin Tuck Cervical Rehab','Scapular Push-Up',
      'Prone Y-T-W Raises','Face Pull Rehab (Light Band)','Side-Lying External Rotation','Copenhagen Adductor Isometric',
      'Tibialis Anterior Raise Rehab','Foam Roll Thoracic Extension','Foam Roll IT Band & Quads','McGill Big 3 Curl-Up','Jefferson Curl (Light)'
    ]]
  ];

  // Hydrate compact seed groups into full normalized exercise objects
  const EXERCISES = [];
  const seen = new Set();
  SEED_GROUPS.forEach(([eq, primary, secondary, pattern, angles, names]) => {
    names.forEach((name) => {
      const key = name.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      EXERCISES.push({
        id: key.replace(/[^a-z0-9]+/g, '_'),
        name,
        equipment: eq,
        equipmentLabel: EQUIPMENT_LABELS[eq],
        primary,
        secondary,
        pattern,
        angles
      });
    });
  });

  // Universal Exercise Builder: Pattern Inference for ANY unlisted global exercise or gym machine
  function inferExercise(rawName) {
    const name = (rawName || 'Custom Exercise').trim();
    const s = name.toLowerCase();

    // 1. Equipment Inference
    let eq = 'sm';
    if (/barbell|bb\b|ez-bar|trap bar|hex bar|landmine|olympic|snatch|clean &|pendlay/.test(s)) eq = 'bb';
    else if (/dumbbell|db\b|kettlebell|kb\b|goblet/.test(s)) eq = 'db';
    else if (/cable|pulley|rope|v-bar|bayesian|pallof|woodchop|crossover/.test(s)) eq = 'cb';
    else if (/smith/.test(s)) eq = 'st';
    else if (/hammer strength|iso-lateral|plate-loaded|panatta|arsenal|cybex|nautilus|technogym|atlantis|rogue|viking|jammer|pendulum|v-squat/.test(s)) eq = 'pl';
    else if (/machine|pec deck|leg press|hack|extension|abduction|adduction|assisted/.test(s)) eq = 'sm';
    else if (/band|sled|yoke|tire|sandbag|farmer|stone|log |axle|prowler/.test(s)) eq = 'sg';
    else if (/treadmill|stair|row(ing)? machine|erg|bike|elliptical|sprint|run|rope|burpee|cardio/.test(s)) eq = 'cd';
    else if (/stretch|mobility|rehab|cat-cow|foam roll|dislocate|opener|yoga/.test(s)) eq = 'mb';
    else if (/push-up|pull-up|chin-up|dip|plank|muscle-up|handstand|pistol|nordic|bodyweight|calisthenic|l-sit/.test(s)) eq = 'bw';

    // 2. Muscle, Movement Pattern & Angle Inference
    let primary = ['mid_pec'], secondary = ['front_delt', 'triceps'], pattern = 'press_flat', angles = 'Controlled Tempo · Full ROM';

    if (/incline.*(press|bench|chest)/.test(s)) {
      primary = ['upper_pec']; secondary = ['front_delt', 'triceps']; pattern = 'press_inc'; angles = 'Bench: 30° Incline · Elbow: 45°';
    } else if (/decline.*(press|bench|chest)|chest dip/.test(s)) {
      primary = ['lower_pec']; secondary = ['mid_pec', 'triceps']; pattern = 'press_dec'; angles = 'Bench: -15° Decline · Controlled Touch';
    } else if (/fly|pec deck|butterfly|crossover/.test(s) && !/rear|reverse/.test(s)) {
      primary = ['mid_pec', 'upper_pec']; secondary = ['front_delt']; pattern = 'fly'; angles = 'Elbow Bend: 15° · Wide Sweep Arc';
    } else if (/bench|chest press|push-up/.test(s)) {
      primary = ['mid_pec', 'lower_pec']; secondary = ['front_delt', 'triceps']; pattern = 'press_flat'; angles = 'Bench: 0° Flat · Elbow: 45° · Grip: 1.5× SW';
    } else if (/pulldown|pull-up|chin-up|muscle-up|pullover/.test(s)) {
      primary = ['lats']; secondary = ['rhomboids', 'biceps', 'rear_delt']; pattern = /pull-up|chin-up/.test(s) ? 'pullup' : 'pulldown'; angles = 'Torso Lean: 15° · Drive Elbows Down';
    } else if (/row|t-bar/.test(s)) {
      primary = ['lats', 'rhomboids', 'traps_mid']; secondary = ['rear_delt', 'biceps']; pattern = 'row'; angles = 'Torso: 45°–90° · Full Scapular Retraction';
    } else if (/rear delt|reverse fly|reverse pec|face pull/.test(s)) {
      primary = ['rear_delt', 'traps_mid']; secondary = ['rhomboids']; pattern = 'raise'; angles = 'High Elbow Sweep · External Rotation';
    } else if (/lateral raise|side raise|y-raise/.test(s)) {
      primary = ['side_delt']; secondary = ['traps_upper']; pattern = 'raise'; angles = 'Scapular Plane: 30° · Shoulder Height';
    } else if (/shoulder press|overhead press|ohp|arnold|viking|military|z-press|pike/.test(s)) {
      primary = ['front_delt', 'side_delt']; secondary = ['triceps', 'traps_upper']; pattern = 'press_oh'; angles = 'Torso: 90° Vertical · Forearms Stacked';
    } else if (/shrug|upright/.test(s)) {
      primary = ['traps_upper']; secondary = ['forearms', 'side_delt']; pattern = 'raise'; angles = 'Vertical Elevation · 1s Peak Squeeze';
    } else if (/leg extension/.test(s)) {
      primary = ['quads']; secondary = ['hip_flexors']; pattern = 'leg_ext'; angles = 'Knee Aligned to Pivot · Full Lockout';
    } else if (/leg curl|hamstring|nordic/.test(s)) {
      primary = ['hamstrings']; secondary = ['calves', 'glutes']; pattern = 'leg_curl'; angles = 'Hips Anchored · Full 130° Flexion';
    } else if (/squat|leg press|hack|pendulum/.test(s)) {
      primary = ['quads', 'glutes']; secondary = ['hamstrings', 'erectors']; pattern = 'squat'; angles = 'Depth: Parallel+ · Torso: 65° · Knees Track Toes';
    } else if (/lunge|split squat|step-up|bulgarian/.test(s)) {
      primary = ['quads', 'glutes']; secondary = ['hamstrings', 'adductors']; pattern = 'lunge'; angles = 'Front Knee: 90° · Slight Torso Lean';
    } else if (/deadlift|rdl|hinge|good morning|hip thrust|glute|kickback|pull-through|back extension/.test(s)) {
      primary = ['glutes', 'hamstrings']; secondary = ['erectors']; pattern = 'hinge'; angles = 'Hip Hinge: 60° · Neutral Braced Spine';
    } else if (/abduct/.test(s)) {
      primary = ['glutes']; secondary = ['hip_flexors']; pattern = 'hinge'; angles = 'Seated Tall · 1s Outer Pause';
    } else if (/adduct/.test(s)) {
      primary = ['adductors']; secondary = ['hip_flexors']; pattern = 'hinge'; angles = 'Controlled Stretch · Smooth Squeeze';
    } else if (/calf|calves|tibialis/.test(s)) {
      primary = ['calves']; secondary = []; pattern = 'calf'; angles = 'Full Bottom Stretch · 2s Top Squeeze';
    } else if (/curl|bicep|preacher|hammer|zottman/.test(s)) {
      primary = ['biceps', 'brachialis']; secondary = ['forearms']; pattern = 'curl'; angles = 'Elbows Fixed · Full 140° Flexion';
    } else if (/tricep|pushdown|skull|dip|extension/.test(s)) {
      primary = ['triceps']; secondary = ['front_delt']; pattern = 'tricep'; angles = 'Upper Arm Locked · Full 180° Lockout';
    } else if (/wrist|forearm|grip/.test(s)) {
      primary = ['forearms']; secondary = ['biceps']; pattern = 'curl'; angles = 'Forearms Supported · Full Wrist ROM';
    } else if (/crunch|plank|sit-up|ab |core|leg raise|rollout|woodchop|pallof|oblique|twist|flag/.test(s)) {
      primary = ['abs_upper', 'abs_mid', 'abs_lower']; secondary = ['obliques', 'serratus']; pattern = 'core'; angles = 'Spinal Flexion / Brace · Exhale on Contraction';
    } else if (/carry|walk|yoke|sled|tire|sandbag|stone/.test(s)) {
      primary = ['traps_upper', 'quads', 'forearms']; secondary = ['abs_mid', 'glutes']; pattern = 'carry'; angles = 'Tall Braced Posture · Brisk Stride';
    } else if (/treadmill|stair|erg|bike|elliptical|sprint|run|burpee|rope|cardio/.test(s)) {
      primary = ['cardio_core', 'quads']; secondary = ['calves', 'glutes']; pattern = 'cardio'; angles = 'Target HR Zone · Rhythmic Cadence';
    } else if (/stretch|mobility|rehab|foam|cat-cow|dislocate/.test(s)) {
      primary = ['hip_flexors', 'erectors']; secondary = ['hamstrings', 'rear_delt']; pattern = 'mobility'; angles = '30–60s Slow Hold · Nasal Breathing';
    }

    return {
      id: 'custom_' + name.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
      name,
      equipment: eq,
      equipmentLabel: EQUIPMENT_LABELS[eq],
      primary,
      secondary,
      pattern,
      angles,
      isCustom: true
    };
  }

  return { EXERCISES, EQUIPMENT_LABELS, inferExercise };
})();
