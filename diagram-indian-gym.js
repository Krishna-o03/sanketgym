/**
 * GYM ATLAS v2.8.2 — 121 Unique Studio Form Demo Photo Router
 * Registers 88 lazy-loaded studio START/END photos (/demos/<key>.jpg)
 * alongside the 33 built-in embedded demos in diagram.js = 121 unique photos.
 * Includes automatic graceful fallback to the closest built-in demo if /demos/ is offline.
 */
(function () {
  if (typeof window === 'undefined' || !window.DiagramEngine) return;
  const DE = window.DiagramEngine;
  const DEMOS = DE.DEMOS || {};

  const NEW_DEMOS_FALLBACK = {
    db_bench: 'bench', db_incline_press: 'incline', db_decline_press: 'bench',
    decline_bb_bench: 'bench', db_fly: 'fly', db_incline_fly: 'fly',
    db_squeeze_press: 'bench', machine_chest: 'bench', iso_incline_machine: 'incline',
    smith_incline: 'incline', cable_cross: 'fly', low_cable_fly: 'fly',

    db_pullover: 'pulldown', pullover_machine: 'pulldown', chest_row: 'row',
    tbar_row: 'bb_row', db_row: 'row', close_lat_pulldown: 'pulldown',
    straight_arm_pulldown: 'pulldown', seated_cable_row: 'row', iso_high_row: 'pulldown',
    iso_low_row: 'row', pendlay_row: 'bb_row', meadows_row: 'row', chin_dip_assist: 'pullup',

    db_sh_press: 'ohp', arnold_press: 'ohp', machine_sh_press: 'ohp',
    landmine_press: 'ohp', machine_lat_raise: 'raise', cable_lat_raise: 'raise',
    db_front_raise: 'raise', upright_row: 'raise', face_pull: 'rear_delt',
    reverse_pec_deck: 'rear_delt', db_rear_fly: 'rear_delt', db_shrug: 'shrug',
    neck_machine: 'shrug',

    incline_db_curl: 'curl', concentration_curl: 'curl', spider_curl: 'preacher_curl',
    cable_bicep_curl: 'curl', bayesian_curl: 'curl', machine_bicep_curl: 'preacher_curl',
    ez_bar_curl: 'curl', reverse_curl: 'curl', wrist_curl: 'curl',
    reverse_wrist_curl: 'curl',

    db_kickback: 'tricep', rope_pushdown: 'tricep', vbar_pushdown: 'tricep',
    ez_skullcrusher: 'oh_tricep', db_oh_tricep: 'oh_tricep', cable_oh_tricep: 'oh_tricep',
    close_grip_bench: 'bench', bench_dip: 'dips', machine_tricep_dip: 'dips',
    tate_press: 'oh_tricep',

    hack_squat: 'squat', belt_squat: 'squat', goblet_squat: 'squat', front_squat: 'squat',
    smith_squat: 'squat', seated_leg_press: 'leg_press', bulgarian_split: 'lunge',
    walking_lunge: 'lunge', step_up: 'lunge', sumo_deadlift: 'hinge',
    trap_bar_deadlift: 'hinge', db_rdl: 'hinge', cable_pullthrough: 'hinge',
    kb_swing: 'hinge', seated_leg_curl: 'leg_curl', lying_leg_curl: 'leg_curl',
    hip_abduct: 'hip_thrust', glute_kickback: 'hip_thrust', seated_calf: 'calf',
    standing_calf: 'calf',

    hyperext: 'hinge', twister_torso: 'abs', cable_crunch: 'abs',
    decline_situp: 'abs', ab_wheel: 'plank', russian_twist: 'abs',
    woodchop: 'abs', pallof_press: 'plank', sled_push: 'carry',
    battle_ropes: 'cardio'
  };

  Object.keys(NEW_DEMOS_FALLBACK).forEach(function (k) {
    DEMOS[k] = 'demos/' + k + '.jpg';
  });

  function has(s, re) { return re.test(s); }
  const origResolve = DE.resolveDemoKey ? DE.resolveDemoKey.bind(DE) : function () { return 'bench'; };

  function smartResolveDemoKey(ex) {
    if (!ex) return origResolve(ex);
    const n = (ex.name || '').toLowerCase();
    const eq = (ex.equipment || ex.equip || '').toLowerCase();
    const s = n + ' ' + eq;

    if (has(n, /tate\s*press/)) return 'tate_press';
    if (has(n, /kickback/) && (has(s, /tricep|dumbbell|db/) || !has(s, /glute|hip|leg/))) return 'db_kickback';
    if (has(n, /skull\s*crush|french\s*press|lying.*tricep/)) return 'ez_skullcrusher';
    if (has(n, /close[- ]?grip.*bench|narrow.*bench/)) return 'close_grip_bench';
    if (has(n, /bench\s*dip/)) return 'bench_dip';
    if (has(n, /tricep.*dip.*machine|seated.*dip.*machine|dip\s*machine/)) return 'machine_tricep_dip';
    if (has(n, /assisted.*(dip|chin|pull)|chin[- ]?dip\s*assist/)) return 'chin_dip_assist';
    if (has(n, /rope.*(pushdown|pressdown|extension)/) && !has(n, /overhead|oh\b|behind/)) return 'rope_pushdown';
    if (has(n, /v[- ]?bar.*(pushdown|pressdown)|straight[- ]?bar.*pushdown|tricep.*pushdown/)) return 'vbar_pushdown';
    if (has(n, /(overhead|behind.*head).*(cable|rope).*tricep|cable.*overhead.*tricep/)) return 'cable_oh_tricep';
    if (has(n, /(overhead|behind.*head).*(dumbbell|db).*tricep|dumbbell.*overhead.*tricep/)) return 'db_oh_tricep';

    if (has(n, /reverse.*wrist|wrist.*extens/)) return 'reverse_wrist_curl';
    if (has(n, /wrist\s*curl|forearm\s*curl|wrist\s*roller/)) return 'wrist_curl';
    if (has(n, /reverse[- ]?(grip)?.*curl|pronated.*curl/)) return 'reverse_curl';
    if (has(n, /bayesian|behind[- ]the[- ]back.*curl/)) return 'bayesian_curl';
    if (has(n, /concentration\s*curl/)) return 'concentration_curl';
    if (has(n, /spider\s*curl/)) return 'spider_curl';
    if (has(n, /incline.*(dumbbell|db).*curl|incline\s*curl/)) return 'incline_db_curl';
    if (has(n, /ez[- ]?bar.*curl|cambered.*curl/)) return 'ez_bar_curl';
    if (has(n, /machine.*(bicep|arm|preacher).*curl|bicep.*machine|arm\s*curl\s*machine/)) return 'machine_bicep_curl';
    if (has(n, /cable.*(bicep|bar|rope|straight).*curl|cable\s*curl/) && !has(n, /hammer/)) return 'cable_bicep_curl';
    if (has(n, /preacher/)) return 'preacher_curl';
    if (has(n, /hammer|cross[- ]?body\s*curl|zottman/)) return 'hammer_curl';

    if (has(n, /squeeze\s*press|hex\s*press|crush\s*press/)) return 'db_squeeze_press';
    if (has(n, /low[- ]?to[- ]?high|low.*cable.*fly|upper.*cable.*fly/)) return 'low_cable_fly';
    if (has(n, /cable\s*cross|high[- ]?to[- ]?low.*(fly|cross)|cable\s*fly/)) return 'cable_cross';
    if (has(n, /pec\s*deck|pec\s*fly|butterfly|machine\s*fly/) && !has(n, /reverse|rear/)) return 'pec_deck';
    if (has(n, /smith.*incline|incline.*smith/)) return 'smith_incline';
    if (has(n, /(iso[- ]?lateral|plate[- ]?loaded|hammer|converging).*incline|incline.*chest\s*press\s*machine|incline\s*machine\s*press/)) return 'iso_incline_machine';
    if (has(n, /machine.*chest\s*press|seated\s*chest\s*press|chest\s*press\s*machine|converging\s*chest|vertical\s*chest\s*press/)) return 'machine_chest';
    if (has(n, /incline.*(dumbbell|db).*fly|incline\s*fly/)) return 'db_incline_fly';
    if (has(n, /(dumbbell|db).*fly|flat.*fly|chest\s*fly/) && !has(s, /cable|machine|pec/)) return 'db_fly';
    if (has(n, /decline.*(dumbbell|db).*press|decline\s*dumbbell/)) return 'db_decline_press';
    if (has(n, /decline.*(barbell|bench).*press|decline\s*bench/)) return 'decline_bb_bench';
    if (has(n, /incline.*(dumbbell|db).*press|incline\s*dumbbell/)) return 'db_incline_press';
    if (has(n, /(dumbbell|db).*bench|(dumbbell|db).*chest\s*press|flat\s*dumbbell\s*press/)) return 'db_bench';

    if (has(n, /pullover\s*machine|nautilus.*pullover|plate[- ]?loaded.*pullover/)) return 'pullover_machine';
    if (has(n, /pullover/)) return 'db_pullover';
    if (has(n, /meadows\s*row|landmine.*single.*row/)) return 'meadows_row';
    if (has(n, /pendlay/)) return 'pendlay_row';
    if (has(n, /t[- ]?bar/)) return 'tbar_row';
    if (has(n, /iso[- ]?lateral.*high\s*row|high\s*row\s*machine|plate.*high\s*row/)) return 'iso_high_row';
    if (has(n, /iso[- ]?lateral.*low\s*row|low\s*row\s*machine|plate.*low\s*row|dy\s*row/)) return 'iso_low_row';
    if (has(n, /chest[- ]?supported|seal\s*row|machine\s*row|seated.*row\s*machine|compound\s*row|converging\s*row/)) return 'chest_row';
    if (has(n, /seated\s*cable\s*row|cable\s*row|v[- ]?bar\s*row|low\s*pulley\s*row/)) return 'seated_cable_row';
    if (has(n, /straight[- ]?arm.*pulldown|rope\s*pulldown|lat\s*pushdown/)) return 'straight_arm_pulldown';
    if (has(n, /(close[- ]?grip|v[- ]?bar|neutral[- ]?grip|underhand|reverse[- ]?grip).*pulldown/)) return 'close_lat_pulldown';
    if (has(n, /(one[- ]?arm|single[- ]?arm|dumbbell|db|kroc).*row/)) return 'db_row';
    if (has(n, /face\s*pull/)) return 'face_pull';
    if (has(n, /reverse\s*pec|rear\s*delt\s*machine|rear\s*delt\s*fly\s*machine/)) return 'reverse_pec_deck';
    if (has(n, /(bent[- ]?over|dumbbell|db).*rear\s*delt|reverse\s*fly/) && !has(s, /machine|pec/)) return 'db_rear_fly';
    if (has(n, /hyperextension|back\s*extension|roman\s*chair|45[- ]?deg.*back|reverse\s*hyper|good\s*morning/)) return 'hyperext';

    if (has(n, /neck\s*machine|4[- ]?way\s*neck|neck\s*(flexion|extension)/)) return 'neck_machine';
    if (has(n, /upright\s*row/)) return 'upright_row';
    if (has(n, /landmine.*press|jammer.*press|viking\s*press/)) return 'landmine_press';
    if (has(n, /arnold/)) return 'arnold_press';
    if (has(n, /machine.*shoulder\s*press|shoulder\s*press\s*machine|overhead\s*press\s*machine|iso.*shoulder\s*press/)) return 'machine_sh_press';
    if (has(n, /(dumbbell|db).*(shoulder|overhead|seated).*press/)) return 'db_sh_press';
    if (has(n, /lateral\s*raise\s*machine|machine.*lateral\s*raise|deltoid\s*raise\s*machine/)) return 'machine_lat_raise';
    if (has(n, /cable.*lateral\s*raise|single[- ]?arm.*cable.*raise/)) return 'cable_lat_raise';
    if (has(n, /front\s*raise/)) return 'db_front_raise';
    if (has(n, /(dumbbell|db).*shrug/) || (has(n, /shrug/) && has(eq, /dumbbell/))) return 'db_shrug';

    if (has(n, /trap\s*bar|hex\s*bar/)) return 'trap_bar_deadlift';
    if (has(n, /kettlebell\s*swing|kb\s*swing/)) return 'kb_swing';
    if (has(n, /pull[- ]?through/)) return 'cable_pullthrough';
    if (has(n, /smith.*squat/)) return 'smith_squat';
    if (has(n, /(seated|horizontal).*leg\s*press/)) return 'seated_leg_press';
    if (has(n, /pendulum\s*squat|belt\s*squat|v[- ]?squat|power\s*squat\s*machine/)) return 'belt_squat';
    if (has(n, /hack\s*squat|sissy\s*squat/)) return 'hack_squat';
    if (has(n, /goblet\s*squat/)) return 'goblet_squat';
    if (has(n, /front\s*squat|zercher/)) return 'front_squat';
    if (has(n, /bulgarian|rear[- ]?foot[- ]?elevated|split\s*squat/)) return 'bulgarian_split';
    if (has(n, /walking\s*lunge|forward\s*lunge|reverse\s*lunge|dumbbell\s*lunge/)) return 'walking_lunge';
    if (has(n, /step[- ]?up/)) return 'step_up';
    if (has(n, /sumo.*deadlift/)) return 'sumo_deadlift';
    if (has(n, /(dumbbell|db).*(rdl|romanian|stiff[- ]?leg|deadlift)/)) return 'db_rdl';
    if (has(n, /seated.*leg\s*curl|seated.*hamstring/)) return 'seated_leg_curl';
    if (has(n, /(lying|prone).*leg\s*curl|lying.*hamstring/)) return 'lying_leg_curl';
    if (has(n, /abduct|adduct|inner\s*thigh|outer\s*thigh|clamshell/)) return 'hip_abduct';
    if (has(n, /glute\s*kickback|cable\s*kickback|donkey\s*kick|glute\s*machine|glute\s*drive/)) return 'glute_kickback';
    if (has(n, /seated.*calf/)) return 'seated_calf';
    if (has(n, /standing.*calf|donkey\s*calf|calf\s*machine|smith.*calf/)) return 'standing_calf';

    if (has(n, /battle\s*rope/)) return 'battle_ropes';
    if (has(n, /sled\s*push|sled\s*pull|prowler|sledge/)) return 'sled_push';
    if (has(n, /pallof/)) return 'pallof_press';
    if (has(n, /decline.*sit[- ]?up|sit[- ]?up.*decline|assist.*abdominal\s*bench/)) return 'decline_situp';
    if (has(n, /cable.*crunch|kneeling.*crunch|rope\s*crunch|machine.*crunch|ab\s*crunch\s*machine/)) return 'cable_crunch';
    if (has(n, /ab\s*wheel|rollout|ab\s*roller/)) return 'ab_wheel';
    if (has(n, /russian\s*twist/)) return 'russian_twist';
    if (has(n, /wood\s*chop|cable\s*chop/)) return 'woodchop';
    if (has(n, /torso\s*rotat|twister|oblique\s*twist|rotary\s*torso/)) return 'twister_torso';

    return origResolve(ex);
  }

  DE.resolveDemoKey = smartResolveDemoKey;

  DE.getImageSrc = function (ex, customImageUrl) {
    if (customImageUrl) return customImageUrl;
    const key = smartResolveDemoKey(ex);
    return DEMOS[key] || DEMOS[NEW_DEMOS_FALLBACK[key]] || DEMOS.bench;
  };

  if (typeof DE.render === 'function') {
    const origRender = DE.render.bind(DE);
    DE.render = function (container, ex, customImageUrl) {
      const res = origRender(container, ex, customImageUrl);
      if (container && !customImageUrl && ex) {
        const key = smartResolveDemoKey(ex);
        const newSrc = DEMOS[key];
        const img = container.querySelector && container.querySelector('.diagram-real-img');
        if (img && newSrc) {
          const fbKey = NEW_DEMOS_FALLBACK[key];
          if (fbKey && DEMOS[fbKey]) {
            img.onerror = function () {
              if (!this.dataset.f) {
                this.dataset.f = '1';
                this.src = DEMOS[fbKey] || DEMOS.bench;
              }
            };
          }
          if (img.getAttribute('src') !== newSrc) {
            img.setAttribute('src', newSrc);
          }
        }
      }
      return res;
    };
  }

  window.DiagramEngine.TOTAL_UNIQUE_DEMOS = Object.keys(DEMOS).length;
})();
