/* Shared JA/EN/ES/PT-BR/zh-TW/ko-KR localization engine & curated comedy-strategy translations for 立ち退きません！ ～地下のわけあり荘～ */
window.WakeariI18n = (() => {
  'use strict';

  const STORAGE_KEY = 'wakeari-lang-v1';
  const SUPPORTED_LANGS = ['ja', 'en', 'es', 'pt-BR', 'zh-TW', 'ko-KR'];
  const listeners = new Set();

  function normalizeLang(v) {
    if (v === 'en' || v === 'es') return v;
    if (typeof v === 'string') {
      const low = v.toLowerCase();
      if (low.startsWith('pt')) return 'pt-BR';
      if (low === 'zh-tw' || low === 'zh_tw' || low === 'zh-hant' || low.startsWith('zh')) return 'zh-TW';
      if (low === 'ko-kr' || low === 'ko_kr' || low.startsWith('ko')) return 'ko-KR';
    }
    return 'ja';
  }

  function detectInitialLang() {
    try {
      const qs = new URLSearchParams(window.location.search || '');
      const qLang = qs.get('lang');
      if (qLang) {
        const norm = normalizeLang(qLang);
        if (norm !== 'ja' || qLang === 'ja') return norm;
      }
    } catch {}
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const norm = normalizeLang(saved);
        if (norm !== 'ja' || saved === 'ja') return norm;
      }
    } catch {}
    return 'ja';
  }

  let currentLang = detectInitialLang();

  function applyHtmlLang(lang) {
    if (typeof document === 'undefined' || !document.documentElement) return;
    document.documentElement.lang = lang;
    document.documentElement.dataset.lang = lang;
  }

  function broadcastLang(lang) {
    const origin =
      typeof window !== 'undefined' && window.location && window.location.origin && window.location.origin !== 'null'
        ? window.location.origin
        : '*';
    try {
      const frame = document.getElementById('game-frame');
      if (frame && frame.contentWindow) {
        frame.contentWindow.postMessage({ type: 'wakeari-lang-change', lang }, origin);
      }
    } catch {}
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'wakeari-lang-change', lang }, origin);
      }
    } catch {}
  }

  function notify() {
    for (const fn of listeners) {
      try {
        fn(currentLang);
      } catch {}
    }
  }

  function setLang(next, { persist = true, broadcast = true } = {}) {
    const normalized = normalizeLang(next);
    const changed = normalized !== currentLang;
    currentLang = normalized;
    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, normalized);
      } catch {}
    }
    applyHtmlLang(normalized);
    if (broadcast) broadcastLang(normalized);
    if (changed) notify();
    return currentLang;
  }

  function toggleLang() {
    const idx = SUPPORTED_LANGS.indexOf(currentLang);
    return setLang(SUPPORTED_LANGS[(idx + 1) % SUPPORTED_LANGS.length]);
  }

  function onChange(fn) {
    if (typeof fn === 'function') listeners.add(fn);
    return () => listeners.delete(fn);
  }

  const isEn = () => currentLang === 'en';
  const isEs = () => currentLang === 'es';
  const isPt = () => currentLang === 'pt-BR';
  const isZh = () => currentLang === 'zh-TW';
  const isKo = () => currentLang === 'ko-KR';
  const pick = (ja, en, es, pt, zh, ko) => {
    if (currentLang === 'ko-KR') return ko !== undefined ? ko : en;
    if (currentLang === 'zh-TW') return zh !== undefined ? zh : en;
    if (currentLang === 'pt-BR') return pt !== undefined ? pt : en;
    if (currentLang === 'es') return es !== undefined ? es : en;
    if (currentLang === 'en') return en;
    return ja;
  };

  // Sync across iframe <-> shell and across tabs
  if (typeof window !== 'undefined') {
    window.addEventListener('message', (event) => {
      if (event.origin && window.location.origin && event.origin !== 'null' && event.origin !== window.location.origin) {
        return;
      }
      const data = event.data;
      if (data && data.type === 'wakeari-lang-change' && typeof data.lang === 'string') {
        const norm = normalizeLang(data.lang);
        if (SUPPORTED_LANGS.includes(norm)) {
          setLang(norm, { persist: false, broadcast: false });
        }
      }
    });
    window.addEventListener('storage', (event) => {
      if (event.key === STORAGE_KEY && typeof event.newValue === 'string') {
        const norm = normalizeLang(event.newValue);
        if (SUPPORTED_LANGS.includes(norm)) {
          setLang(norm, { persist: false, broadcast: false });
        }
      }
    });
  }

  // --- Curated Game Dictionaries (English) ---
  const RESIDENTS_EN = {
    pak: {
      name: 'Chompo',
      shortDesc: '3×3 / Chases & bites enemies; naps for 3s when full.',
      desc: 'Chases nearby enemies to bite. Takes a 3s nap after 3 bites.',
      legend: 'Blue = Roam / Yellow = Detect / Red = Melee',
      weakness: 'Naps when full'
    },
    bibi: {
      name: 'Jitterina',
      shortDesc: '3×3 / Flees & sounds an alarm when spotting enemies.',
      desc: 'Spots enemies, flees, and sounds an alarm. Her shriek deals 5 DMG to nearby foes.',
      legend: 'Yellow = 5-tile Alarm / Green = 6-tile Buff / Purple = Route overlap',
      weakness: 'Low direct attack'
    },
    dos: {
      name: 'Thumpga',
      shortDesc: '5×4 (20 tiles) / Awakens from noise or combat for AoE smash.',
      desc: 'Wakes up from noise or fighting, stomps toward the sound with AoE attacks, then goes back to sleep.',
      legend: 'Blue = 7-tile Approach / Red = 2-tile Smash',
      weakness: 'Needs wake-up time'
    },
    pika: {
      name: 'Sparklefix',
      shortDesc: '3×4 / Repairs broken devices in 6s (up to 2 per raid).',
      desc: 'Repairs & buffs traps/devices. Buffed traps deal extra bonus damage.',
      legend: 'Yellow = 6-tile Repair / Green = 4-tile Buff',
      weakness: 'Needs wake-up time'
    },
    mie: {
      name: 'Showoffa',
      shortDesc: '4×4 / Shows off near awake allies (ATK 9).',
      desc: 'Shows off near allies (ATK 9, combo +8). Lures foes toward her fancy room for 5s, dealing 10 DMG at the door (12s CD).',
      legend: 'Green = 3-tile Ally / Red = 1-tile Attack',
      weakness: 'Needs allies nearby'
    },
    mayo: {
      name: 'Lostshroom',
      shortDesc: '4×2 / Patrols corridors & slows adjacent foes by 30%.',
      desc: 'Patrols leaving toxic spores that slow enemies by 30% and poison them for 3s.',
      legend: 'Blue = 8-tile Patrol / Red = 1-tile Spore',
      weakness: 'Low direct attack'
    }
  };

  const ENEMIES_EN = {
    y: {
      name: 'Rookie Yoshida',
      shortName: 'Yoshida',
      ability: 'No special ability',
      route: 'Explores prioritizing Right → Straight → Left → Back'
    },
    g: {
      name: 'Veteran Gen',
      shortName: 'Gen',
      ability: 'Spots Spike Traps & Pitfalls and evades them safely',
      route: 'Prefers unexplored paths, remembers dead ends, and takes safe detours'
    },
    h: {
      name: 'Surveyor Hakari',
      shortName: 'Hakari',
      ability: 'Allies within 3 tiles gain +15% Move Speed & shortest-path guidance',
      route: 'Knows the shortest route and guides nearby coworkers'
    },
    d: {
      name: 'Crusher Gonda',
      shortName: 'Gonda',
      ability: 'Smashes adjacent traps & devices',
      route: 'Explores prioritizing Straight → Right → Left → Back'
    },
    k: {
      name: 'Chief Stamp',
      shortName: 'Chief Stamp',
      ability: 'Allies within 3 tiles gain +20% Attack & Office Work speed',
      route: 'Follows nearby subordinates; otherwise goes straight'
    },
    t: {
      name: 'Dir. Tachibana',
      fullName: 'Director Tachibana',
      shortName: 'Tachibana',
      ability: '50% Spike Resist, 1.5× Office Work, rallies nearby allies (+10% ATK)',
      route: 'Knows the shortest path straight to the Office'
    }
  };

  const EQUIPMENT_EN = {
    spike: {
      name: 'Spike Trap',
      desc: 'Deals 20 DMG to enemies who step on it (+5 bonus DMG vs. Crusher Gonda).'
    },
    noise: {
      name: 'Noise Maker',
      desc: 'Wakes up Thumpga and deals 5 DMG to enemies in range.'
    },
    sticky: {
      name: 'Sticky Floor',
      desc: 'Deals 5 DMG and slows enemies by 40% for 3s (5s cooldown).'
    },
    fake_sign: {
      name: 'Fake Sign',
      desc: 'Misdirects foes at a junction; deals 8 DMG when they reach the next junction.'
    },
    pitfall: {
      name: 'Pitfall',
      desc: 'Deals 15 DMG and halts the enemy for 2s. Single-use.'
    },
    haunted_tv: {
      name: 'Haunted TV',
      desc: 'Pushes back enemies within 2 tiles and deals 10 DMG (12s cooldown).'
    },
    lunchbox: {
      name: 'Care Package',
      desc: 'Can also be placed on empty tiles in resident rooms. Heals a resident within 3 tiles at ≤50% HP by 20 HP (2 uses/raid, 10s CD; 30 HP when buffed by Sparklefix).'
    }
  };

  const STAGES_EN = [
    { name: 'First Eviction Notice', warning: 'Chompo naps after 3 bites—watch the hallway while he snoozes!' },
    { name: 'Rookie Orientation Chaos', warning: 'Yoshida arrives in staggered groups of 3. Smart resident placement is key!' },
    { name: 'The Veteran Clocks In', warning: 'Veteran Gen enters behind Yoshida! He spots dangerous traps and dodges them.' },
    { name: 'Underground Survey, Please', warning: 'Surveyor Hakari arrives! He speeds up and guides nearby crew members.' },
    { name: 'Which Way Is the Shortcut?', warning: 'Watch out for both speed buffs and trap-dodging.' },
    { name: 'Use Your Field Judgment', warning: 'A mixed crew with multiple specialties is moving in.' },
    { name: 'Demolition Duty: Gonda', warning: 'Crusher Gonda arrives! A tough foe who smashes traps & devices.' },
    { name: 'How’s Construction Going?', warning: 'Trap-dodgers and device-smashers strike together!' },
    { name: 'Walls Are Just Decoration', warning: 'High-HP Gonda advances with Hakari’s speed support!' },
    { name: 'Chief Stamp’s Inspection', warning: 'Chief Stamp arrives! He boosts nearby allies’ attack & office work speed.' },
    { name: 'By End of Business Today', warning: 'A stacked squad with overlapping support buffs!' },
    { name: 'Mandatory Overtime!', warning: 'Multiple waves are marching in back-to-back!' },
    { name: 'Final Eviction Notice', warning: 'Watch out for combined support buffs and trap evasion.' },
    { name: 'Tachibana’s Surprise Audit', warning: 'Boss alert: Director Tachibana! Spike-resistant and rallies his whole team.' },
    { name: 'We Won’t Move Out!', warning: 'Final showdown! All 6 crew types charge in across 3–4 squads!' }
  ];

  const STORY_CHAPTERS_EN = [
    {
      title: 'We Won’t Move Out!',
      lines: [
        'Yoshida: "Hellooo! I’m here to kindly ask you to vacate the premises!"',
        'Landlord: "Oh dear. I’m afraid we have no plans to move."',
        'Yoshida: "Wh-what?! My boss said I can’t come back without your stamp!"',
        'Chompo: "...Too loud. Stop ruining my nap."'
      ],
      note: 'The first eviction crew is here! Protect Wakeari Manor!'
    },
    {
      title: 'Sleepyhead Thumpga',
      lines: [
        'Yoshida: "This time, you’re definitely moving out!"',
        'Landlord: "Oh my, back so soon?"',
        'Thumpga: "...Thump... thump..."',
        'Chompo: "Hey, don’t wake that guy up. It’s way too much trouble."'
      ],
      note: 'New resident Thumpga joined! Just be careful when he wakes up...'
    },
    {
      title: 'A Veteran’s Instinct',
      lines: [
        'Gen: "Rookies can’t get anything done. I’ll go myself."',
        'Yoshida: "Whoa, Mr. Gen! You know all about traps too, right?!"',
        'Gen: "Cheap old tricks like that won’t work on me."',
        'Landlord: "Oh my. Maybe we should set out some newer traps, then."'
      ]
    },
    {
      title: 'So Much for a Shortcut',
      lines: [
        'Yoshida: "This time I’ll take the absolute shortest path!"',
        'Landlord: "Oh, I think that hallway over there might be quicker?"',
        'Yoshida: "Really?! Thank you so much!"',
        'Gen: "Hey! Stop taking directions from the enemy!"'
      ]
    },
    {
      title: 'Word Underground',
      lines: [
        'Yoshida: "Something is seriously weird about this apartment!"',
        'Gen: "The tenants are odd, and the floor plan makes zero sense."',
        'Landlord: "Why, thank you—I’m flattered."',
        'Gen: "That wasn’t a compliment!"'
      ]
    },
    {
      title: 'Sparklefix the Repair Whiz',
      lines: [
        'Sparklefix: "Aaaah! Who broke our fixtures?!"',
        'Landlord: "Apparently it was the eviction crew."',
        'Sparklefix: "Unforgivable! I’ll polish and fix everything brand new!"',
        'Gen: "...She repairs them? Now this is getting annoying."'
      ]
    },
    {
      title: 'Enter the Crusher',
      lines: [
        'Gonda: "Outta my way! Walls, traps—I’ll smash ’em all!"',
        'Sparklefix: "And I’ll fix every single one right behind you!"',
        'Gonda: "Then I’ll smash ’em again!"',
        'Landlord: "Now, now—please don’t become best friends."'
      ]
    },
    {
      title: 'Eviction by Force?',
      lines: [
        'Gonda: "Way too many annoying gimmicks in this place!"',
        'Chompo: "Tell me about it—you’re the annoying one..."',
        'Jitterina: "E-Eeeek! They’re back agaaaain!!"',
        'Thumpga: "...Who just woke me up?"'
      ]
    },
    {
      title: 'Showoffa’s Fabulous Room',
      lines: [
        'Showoffa: "Well? Isn’t my room simply gorgeous?!"',
        'Yoshida: "Whoa... I kinda want to take a peek inside!"',
        'Landlord: "My, what about your eviction job?"',
        'Showoffa: "Forget work—admire my interior design!"'
      ]
    },
    {
      title: 'Enter Chief Stamp',
      lines: [
        'Chief Stamp: "How many times do you intend to fail?!"',
        'Yoshida: "I-I’m so sorry, sir!"',
        'Chief Stamp: "Today, I WILL get that eviction stamp!"',
        'Landlord: "Honestly, I’d much prefer a nice lunchbox over a stamp."'
      ]
    },
    {
      title: 'Corporate Pride',
      lines: [
        'Chief Stamp: "If Director Tachibana finds out, we’re finished..."',
        'Gen: "Word is, he already knows."',
        'Yoshida: "Wh-what?! The Director?!"',
        'Landlord: "Oh my, sounds like quite a VIP is coming to visit."'
      ]
    },
    {
      title: 'Lost Little Lostshroom',
      lines: [
        'Lostshroom: "Huh...? Where am I again...?"',
        'Landlord: "Lostshroom dear, your room is right over there."',
        'Yoshida: "Help! Now I don’t know where I am either!"',
        'Lostshroom: "Ooh, then let’s get lost together~"'
      ]
    },
    {
      title: 'Final Eviction Warning',
      lines: [
        'Chief Stamp: "This is your final notice!"',
        'Landlord: "Goodness, how many ‘final’ notices does that make?"',
        'Chief Stamp: "Next time, Director Tachibana comes in person!"',
        'Chompo: "...If he’s a big shot, will he at least walk quietly?"'
      ]
    },
    {
      title: 'Director Tachibana Arrives!',
      lines: [
        'Director Tachibana: "You’ve certainly caused us quite a bit of trouble."',
        'Landlord: "Oh, Director! Care for a cup of tea?"',
        'Director Tachibana: "No thank you. You will surrender this building today."',
        'Landlord: "In that case, why not have a chat with our tenants first?"'
      ]
    },
    {
      title: 'Wakeari Manor’s Last Stand',
      lines: [
        'Director Tachibana: "This is truly the end. All hands, move in!"',
        'Yoshida: "Director! I’m honestly terrified of this apartment now!"',
        'Thumpga: "...What a noisy bunch."',
        'Landlord: "Everyone, let’s give it just a little extra effort today."'
      ],
      note: 'Down here underground, there is a home worth fighting for.'
    }
  ];

  const STORY_ENDING_EN = {
    title: 'We Didn’t Move Out!',
    lines: [
      'Yoshida: "Director... please, can we just go home now...?"',
      'Director Tachibana: "...Very well. The eviction plan is hereby canceled."',
      'Landlord: "Oh my. What lovely news."',
      'Chompo: "...Finally, some peace and quiet for a nap."',
      'Jitterina: "We did iiiiiit!!"',
      'Thumpga: "QUIET DOWN!!!"',
      'And so, peace returned to Wakeari Manor.',
      'A slightly quirky landlord and slightly quirky tenants.',
      'Life underground is just as lively as ever.',
      '“We Won’t Move Out!” — THE END',
      '© 2026 Tovrinea Studio'
    ]
  };

  const UNIT_ACT_EN = {
    '待機': 'Idle',
    '待機中': 'Idle',
    '睡眠': 'Sleeping',
    '睡眠 Zzz': 'Sleeping Zzz',
    '満腹で睡眠 Zzz': 'Full Nap Zzz',
    '起床準備': 'Waking up',
    '起床準備…': 'Waking up...',
    'かみつき！': 'Biting!',
    '追跡': 'Chasing',
    '追跡中': 'Chasing',
    '帰宅・巡回': 'Returning / Patrol',
    '帰宅中': 'Heading home',
    '警報発動': 'Alarm!',
    '再発動待ち': 'On cooldown',
    '逃走中': 'Fleeing',
    '警報待機中': 'On watch',
    '巡回中': 'Patrolling',
    '巡回待機': 'Patrol wait',
    '設備強化中': 'Buffing trap',
    '設備強化へ移動中': 'Moving to buff',
    '設備を強化中': 'Buffing trap...',
    '修理対象へ移動中': 'Moving to repair',
    '修理中': 'Repairing...',
    '修理完了': 'Repaired!',
    'ドスン！範囲攻撃': 'THUMP! AoE Smash',
    '敵を威嚇中': 'Intimidating',
    '敵に接近中': 'Approaching foe',
    '音の方向へ移動中': 'Heading to noise',
    '周囲を警戒': 'Scanning area',
    '見栄状態': 'Showing off!',
    '見栄状態・追跡中': 'Showing off / Chasing',
    '通常攻撃': 'Attacking',
    '通常': 'Idle',
    '敵を誘導中': 'Luring foe',
    '誘導成功': 'Lure success!',
    '胞子発動': 'Spore burst!'
  };

  const WAKE_REASON_EN = {
    '戦闘': 'Combat',
    '騒音装置': 'Noise Maker',
    '警報': 'Alarm',
    '近くの業者': 'Nearby foe',
    '物音': 'Noise'
  };

  // --- Curated Game Dictionaries (Spanish — Comedy-Strategy Tone, Compact for Zero Overflow) ---
  const RESIDENTS_ES = {
    pak: {
      name: 'Zampón',
      shortDesc: '3×3 / Persigue y muerde; duerme 3s si se llena.',
      desc: 'Persigue y muerde enemigos cercanos. Toma una siesta de 3s cada 3 mordiscos.',
      legend: 'Azul = Ronda / Amarillo = Detecta / Rojo = Ataque',
      weakness: 'Siesta al llenarse'
    },
    bibi: {
      name: 'Tiemblina',
      shortDesc: '3×3 / Huye y da la alarma al ver intrusos.',
      desc: 'Al ver enemigos huye y da la alarma. Su grito hace 5 de daño alrededor.',
      legend: 'Amarillo = Alarma 5c / Verde = Apoyo 6c / Morado = Ruta',
      weakness: 'Poco daño directo'
    },
    dos: {
      name: 'Pisotón',
      shortDesc: '5×4 (20 cas.) / Despierta con ruido para golpe en área.',
      desc: 'Despierta con ruido o pelea, marcha hacia el sonido con golpes en área y vuelve a dormir.',
      legend: 'Azul = Avance 7c / Rojo = Golpe área 2c',
      weakness: 'Tarda en despertar'
    },
    pika: {
      name: 'Brillita',
      shortDesc: '3×4 / Repara equipos rotos en 6s (hasta 2/oleada).',
      desc: 'Repara y potencia trampas. Las trampas potenciadas infligen daño extra.',
      legend: 'Amarillo = Repara 6c / Verde = Potencia 4c',
      weakness: 'Tarda en despertar'
    },
    mie: {
      name: 'Presumina',
      shortDesc: '4×4 / Presume junto a aliados despiertos (ATQ 9).',
      desc: 'Presume con aliados (ATQ 9, combo +8). Atrae intrusos a su cuarto 5s (10 daño en puerta, 12s CD).',
      legend: 'Verde = Aliado 3c / Rojo = Ataque 1c',
      weakness: 'Requiere aliados cerca'
    },
    mayo: {
      name: 'Despiseta',
      shortDesc: '4×2 / Patrulla pasillos y ralentiza 30% alrededor.',
      desc: 'Patrulla dejando esporas tóxicas que ralentizan 30% y envenenan por 3s.',
      legend: 'Azul = Patrulla 8c / Rojo = Espora 1c',
      weakness: 'Poco daño directo'
    }
  };

  const ENEMIES_ES = {
    y: {
      name: 'Novato Yoshida',
      shortName: 'Yoshida',
      ability: 'Sin habilidad especial',
      route: 'Explora priorizando Derecha → Recto → Izquierda → Atrás'
    },
    g: {
      name: 'Veterano Gen',
      shortName: 'Gen',
      ability: 'Detecta Púas y Fosos y los esquiva sin daño',
      route: 'Prefiere caminos nuevos, recuerda callejones y toma desvíos seguros'
    },
    h: {
      name: 'Medidor Hakari',
      shortName: 'Hakari',
      ability: 'Aliados a 3 cas.: +15% velocidad y guía por ruta corta',
      route: 'Conoce la ruta más corta y guía a sus compañeros'
    },
    d: {
      name: 'Demoledor Gonda',
      shortName: 'Gonda',
      ability: 'Destroza trampas y equipos adyacentes',
      route: 'Explora priorizando Recto → Derecha → Izquierda → Atrás'
    },
    k: {
      name: 'Jefe Sello',
      shortName: 'Jefe Sello',
      ability: 'Aliados a 3 cas.: +20% velocidad de ataque y oficina',
      route: 'Sigue a subordinados cercanos; si no, va recto'
    },
    t: {
      name: 'Dir. Tachibana',
      fullName: 'Director Tachibana',
      shortName: 'Tachibana',
      ability: '50% resist. púas, 1.5× trabajo en Oficina, anima aliados (+10% ATQ)',
      route: 'Conoce el camino más corto directo a la Oficina'
    }
  };

  const EQUIPMENT_ES = {
    spike: {
      name: 'Trampa Púas',
      desc: 'Hace 20 de daño al pisarla (+5 extra contra Demoledor Gonda).'
    },
    noise: {
      name: 'Bocina Ruidosa',
      desc: 'Despierta a Pisotón e inflige 5 de daño en el área.'
    },
    sticky: {
      name: 'Piso Pegajoso',
      desc: 'Hace 5 de daño y ralentiza 40% por 3s (recarga 5s).'
    },
    fake_sign: {
      name: 'Cartel Falso',
      desc: 'Desvía intrusos en un cruce; 8 de daño al llegar al siguiente cruce.'
    },
    pitfall: {
      name: 'Trampa Foso',
      desc: 'Hace 15 de daño y detiene al enemigo 2s. Un solo uso.'
    },
    haunted_tv: {
      name: 'TV Embrujada',
      desc: 'Empuja atrás a intrusos a 2 cas. y hace 10 de daño (recarga 12s).'
    },
    lunchbox: {
      name: 'Vianda Casera',
      desc: 'También cabe en cuartos vacíos. Cura 20 HP a un vecino (≤50% HP) a 3 cas. (2 usos, 10s CD; 30 HP con Brillita).'
    }
  };

  const STAGES_ES = [
    { name: 'Primer Aviso de Desalojo', warning: '¡Zampón duerme tras 3 mordiscos! Vigila el pasillo mientras descansa.' },
    { name: 'Caos en la Inducción', warning: '¡Yoshida entra en grupos de 3! Coloca bien a los inquilinos.' },
    { name: 'Llega el Veterano', warning: '¡Llega el Veterano Gen! Detecta trampas peligrosas y las esquiva.' },
    { name: 'Medición Subterránea', warning: '¡Llega Hakari! Acelera y guía a sus compañeros cercanos.' },
    { name: '¿Cuál Es el Atajo?', warning: 'Cuidado con la velocidad extra y la evasión de trampas.' },
    { name: 'Criterio de Campo', warning: 'Se acerca un equipo mixto con varias especialidades.' },
    { name: 'Demolición: Gonda', warning: '¡Llega Demoledor Gonda! Un rival duro que destroza equipos.' },
    { name: '¿Cómo Va la Obra?', warning: '¡Atacan juntos quienes esquivan y quienes rompen trampas!' },
    { name: 'Paredes de Adorno', warning: '¡El resistente Gonda avanza con apoyo veloz de Hakari!' },
    { name: 'Inspección del Jefe Sello', warning: '¡Llega Jefe Sello! Potencia el ataque y el trabajo de oficina.' },
    { name: '¡Para Hoy Mismo!', warning: '¡Un escuadrón cargado de bonos de apoyo combinados!' },
    { name: '¡Horas Extra para Todos!', warning: '¡Múltiples oleadas avanzan una detrás de otra!' },
    { name: 'Último Aviso de Desalojo', warning: 'Atento a los bonos combinados y la evasión de trampas.' },
    { name: 'Auditoría de Tachibana', warning: '¡Jefe final! Dir. Tachibana resiste púas y anima a todo su equipo.' },
    { name: '¡No Nos Mudamos!', warning: '¡Batalla final! ¡Los 6 tipos de agentes atacan en 3–4 oleadas!' }
  ];

  const STORY_CHAPTERS_ES = [
    {
      title: '¡No Nos Mudamos!',
      lines: [
        'Yoshida: "¡Holaaa! ¡Vengo a pedirles amablemente que desalojen!"',
        'Casero: "Vaya, qué pena. Aquí no pensamos mudarnos."',
        'Yoshida: "¡¿Q-qué?! ¡Mi jefe no me deja volver sin su sello!"',
        'Zampón: "...Qué escándalo. Dejen dormir la siesta."'
      ],
      note: '¡Llega la primera cuadrilla de desalojo! ¡Protege la Pensión Wakeari!'
    },
    {
      title: 'Pisotón el Dormilón',
      lines: [
        'Yoshida: "¡Esta vez sí se mudan, lo prometo!"',
        'Casero: "Vaya, ¿otra vez de visita tan pronto?"',
        'Pisotón: "...Pum... pum..."',
        'Zampón: "Oye, no despiertes a ese. Luego es un lío tremendo."'
      ],
      note: '¡Se unió Pisotón! Eso sí, cuidado cuando se despierta...'
    },
    {
      title: 'Instinto de Veterano',
      lines: [
        'Gen: "Con novatos no avanzamos. Iré yo mismo."',
        'Yoshida: "¡Genial, Sr. Gen! ¡Usted también sabe de trampas, ¿verdad?!"',
        'Gen: "Trucos viejos como esos no funcionan conmigo."',
        'Casero: "Vaya. Entonces probemos con trampas más modernas."'
      ]
    },
    {
      title: 'Vaya Atajo',
      lines: [
        'Yoshida: "¡Hoy tomaré el camino más corto de todos!"',
        'Casero: "Oh, ¿no cree que aquel pasillo es más rápido?"',
        'Yoshida: "¡¿De verdad?! ¡Muchísimas gracias!"',
        'Gen: "¡Oye! ¡Deja de pedirle indicaciones al enemigo!"'
      ]
    },
    {
      title: 'Rumores Bajo Tierra',
      lines: [
        'Yoshida: "¡Esta pensión es rarísima de verdad!"',
        'Gen: "Los vecinos son raros y el plano no tiene ningún sentido."',
        'Casero: "Ay, gracias, qué halago tan bonito."',
        'Gen: "¡No era un cumplido!"'
      ]
    },
    {
      title: 'Brillita la Reparadora',
      lines: [
        'Brillita: "¡Aaaah! ¡¿Quién rompió nuestras instalaciones?!"',
        'Casero: "Parece que fue la cuadrilla de desalojo."',
        'Brillita: "¡Imperdonable! ¡Lo dejaré todo reluciente como nuevo!"',
        'Gen: "...¿Los repara? Esto ya se está poniendo molesto."'
      ]
    },
    {
      title: 'Entra el Demoledor',
      lines: [
        'Gonda: "¡Quítense! ¡Paredes, trampas... lo haré trizas todo!"',
        'Brillita: "¡Y yo lo arreglaré todo detrás de ti!"',
        'Gonda: "¡Pues lo volveré a romper!"',
        'Casero: "Vamos, vamos, tampoco se hagan mejores amigos."'
      ]
    },
    {
      title: '¿Desalojo a la Fuerza?',
      lines: [
        'Gonda: "¡Hay demasiados trucos molestos en este lugar!"',
        'Zampón: "Dímelo a mí, el molesto aquí eres tú..."',
        'Tiemblina: "¡A-ayyy! ¡¡Volvieron otra veeeez!!"',
        'Pisotón: "...¿Quién me acaba de despertar?"'
      ]
    },
    {
      title: 'El Cuarto de Presumina',
      lines: [
        'Presumina: "¿Qué tal? ¡¿A que mi habitación es fabulosa?!"',
        'Yoshida: "¡Guau... hasta me dan ganas de asomarme!"',
        'Casero: "Disculpe, ¿y su trabajo de desalojo?"',
        'Presumina: "¡Olvida el trabajo y admira mi decoración!"'
      ]
    },
    {
      title: 'Llega el Jefe Sello',
      lines: [
        'Jefe Sello: "¡¿Cuántas veces piensan fracasar?!"',
        'Yoshida: "¡L-lo siento muchísimo, señor!"',
        'Jefe Sello: "¡Hoy SÍ conseguiré ese sello de desalojo!"',
        'Casero: "La verdad, prefiero una buena vianda antes que un sello."'
      ]
    },
    {
      title: 'Orgullo Corporativo',
      lines: [
        'Jefe Sello: "Si el Director Tachibana se entera, estamos acabados..."',
        'Gen: "Dicen por ahí que ya lo sabe."',
        'Yoshida: "¡¿Q-qué?! ¡¿El Director?!"',
        'Casero: "Vaya, parece que viene una visita muy importante."'
      ]
    },
    {
      title: 'La Pequeña Despiseta',
      lines: [
        'Despiseta: "¿Eh...? ¿Dónde estoy otra vez...?"',
        'Casero: "Despiseta querida, tu cuarto está por allá."',
        'Yoshida: "¡Auxilio! ¡Ahora yo tampoco sé dónde estoy!"',
        'Despiseta: "Ooh, entonces perdámonos juntos~"'
      ]
    },
    {
      title: 'Última Advertencia',
      lines: [
        'Jefe Sello: "¡Este es su último aviso!"',
        'Casero: "Caramba, ¿cuántos ‘últimos’ avisos van ya?"',
        'Jefe Sello: "¡La próxima vendrá el Director Tachibana en persona!"',
        'Zampón: "...Si es alguien importante, ¿al menos caminará en silencio?"'
      ]
    },
    {
      title: '¡Llega el Director Tachibana!',
      lines: [
        'Director Tachibana: "Sin duda nos han dado bastantes problemas."',
        'Casero: "¡Oh, Director! ¿Gusta una tacita de té?"',
        'Director Tachibana: "No, gracias. Hoy entregarán este edificio."',
        'Casero: "En ese caso, ¿por qué no charla primero con los vecinos?"'
      ]
    },
    {
      title: 'Última Defensa de Wakeari',
      lines: [
        'Director Tachibana: "Se acabó. ¡Todo el personal, avancen!"',
        'Yoshida: "¡Director! ¡Ya me da auténtico pánico esta pensión!"',
        'Pisotón: "...Qué gente tan ruidosa."',
        'Casero: "Chicos, hoy hagamos un pequeño esfuerzo extra."'
      ],
      note: 'Aquí bajo tierra hay un hogar por el que vale la pena luchar.'
    }
  ];

  const STORY_ENDING_ES = {
    title: '¡No Nos Mudamos!',
    lines: [
      'Yoshida: "Director... por favor, ¿ya nos podemos ir a casa...?"',
      'Director Tachibana: "...De acuerdo. Se cancela el plan de desalojo."',
      'Casero: "Oh, qué noticia tan maravillosa."',
      'Zampón: "...Por fin, silencio para echar una siesta."',
      'Tiemblina: "¡¡Lo logramoooos!!"',
      'Pisotón: "¡¡¡SILENCIO!!!"',
      'Y así volvió la paz a la Pensión Wakeari.',
      'Un casero algo excéntrico y unos vecinos aún más peculiares.',
      'La vida bajo tierra sigue tan animada como siempre.',
      '“¡No Nos Mudamos!” — FIN',
      '© 2026 Tovrinea Studio'
    ]
  };

  const UNIT_ACT_ES = {
    '待機': 'En espera',
    '待機中': 'En espera',
    '睡眠': 'Durmiendo',
    '睡眠 Zzz': 'Durmiendo Zzz',
    '満腹で睡眠 Zzz': 'Siesta llena Zzz',
    '起床準備': 'Despertando',
    '起床準備…': 'Despertando...',
    'かみつき！': '¡Mordisco!',
    '追跡': 'Persiguiendo',
    '追跡中': 'Persiguiendo',
    '帰宅・巡回': 'Volviendo / Ronda',
    '帰宅中': 'Volviendo a casa',
    '警報発動': '¡Alarma!',
    '再発動待ち': 'En recarga',
    '逃走中': 'Huyendo',
    '警報待機中': 'Vigilando',
    '巡回中': 'Patrullando',
    '巡回待機': 'Espera ronda',
    '設備強化中': 'Potenciando',
    '設備強化へ移動中': 'Yendo a potenciar',
    '設備を強化中': 'Potenciando...',
    '修理対象へ移動中': 'Yendo a reparar',
    '修理中': 'Reparando...',
    '修理完了': '¡Reparado!',
    'ドスン！範囲攻撃': '¡PISOTÓN! Área',
    '敵を威嚇中': 'Intimidando',
    '敵に接近中': 'Acercándose',
    '音の方向へ移動中': 'Yendo al ruido',
    '周囲を警戒': 'Alerta',
    '見栄状態': '¡Presumiendo!',
    '見栄状態・追跡中': 'Presumiendo / Caza',
    '通常攻撃': 'Atacando',
    '通常': 'En espera',
    '敵を誘導中': 'Atrayendo',
    '誘導成功': '¡Atraído!',
    '胞子発動': '¡Esporas!'
  };

  const WAKE_REASON_ES = {
    '戦闘': 'Combate',
    '騒音装置': 'Bocina',
    '警報': 'Alarma',
    '近くの業者': 'Intruso cerca',
    '物音': 'Ruido'
  };

  // --- Curated Game Dictionaries (Brazilian Portuguese — Comedy-Strategy Tone, Compact for Zero Overflow) ---
  const RESIDENTS_PT = {
    pak: {
      name: 'Bocão',
      shortDesc: '3×3 / Persegue e morde; tira soneca de 3s ao encher.',
      desc: 'Persegue e morde invasores perto. Tira uma soneca de 3s a cada 3 mordidas.',
      legend: 'Azul = Ronda / Amarelo = Detecta / Vermelho = Ataque',
      weakness: 'Soneca ao encher'
    },
    bibi: {
      name: 'Tremelica',
      shortDesc: '3×3 / Foge e dispara alarme ao avistar invasores.',
      desc: 'Ao ver invasores, foge e toca o alarme. Seu grito dá 5 de dano ao redor.',
      legend: 'Amarelo = Alarme 5q / Verde = Apoio 6q / Roxo = Rota',
      weakness: 'Pouco dano direto'
    },
    dos: {
      name: 'Pisão',
      shortDesc: '5×4 (20 q.) / Acorda com barulho para golpe em área.',
      desc: 'Acorda com barulho ou briga, avança até o som com golpes em área e volta a dormir.',
      legend: 'Azul = Avanço 7q / Vermelho = Golpe área 2q',
      weakness: 'Demora a acordar'
    },
    pika: {
      name: 'Brilhinho',
      shortDesc: '3×4 / Conserta equipamentos em 6s (até 2/onda).',
      desc: 'Conserta e fortalece armadilhas. Armadilhas fortalecidas causam dano extra.',
      legend: 'Amarelo = Conserta 6q / Verde = Reforça 4q',
      weakness: 'Demora a acordar'
    },
    mie: {
      name: 'Metidinha',
      shortDesc: '4×4 / Se exibe perto de aliados acordados (ATQ 9).',
      desc: 'Se exibe com aliados (ATQ 9, combo +8). Atrai invasores ao quarto por 5s (10 dano na porta, 12s CD).',
      legend: 'Verde = Aliado 3q / Vermelho = Ataque 1q',
      weakness: 'Precisa de aliados perto'
    },
    mayo: {
      name: 'Perdidão',
      shortDesc: '4×2 / Patrulha corredores e reduz velocidade em 30%.',
      desc: 'Patrulha soltando esporos tóxicos que reduzem velocidade em 30% e envenenam por 3s.',
      legend: 'Azul = Patrulha 8q / Vermelho = Esporo 1q',
      weakness: 'Pouco dano direto'
    }
  };

  const ENEMIES_PT = {
    y: {
      name: 'Novato Yoshida',
      shortName: 'Yoshida',
      ability: 'Sem habilidade especial',
      route: 'Explora priorizando Direita → Reto → Esquerda → Voltar'
    },
    g: {
      name: 'Veterano Gen',
      shortName: 'Gen',
      ability: 'Enxerga Piso Espinhos e Alçapões e desvia ileso',
      route: 'Prefere trechos novos, lembra becos e faz desvios seguros'
    },
    h: {
      name: 'Medidor Hakari',
      shortName: 'Hakari',
      ability: 'Aliados a 3 q.: +15% velocidade e guia pela rota curta',
      route: 'Conhece o menor caminho e guia os colegas'
    },
    d: {
      name: 'Demolidor Gonda',
      shortName: 'Gonda',
      ability: 'Quebra armadilhas e equipamentos ao lado',
      route: 'Explora priorizando Reto → Direita → Esquerda → Voltar'
    },
    k: {
      name: 'Chefe Carimbo',
      shortName: 'Chefe Carimbo',
      ability: 'Aliados a 3 q.: +20% velocidade de ataque e escritório',
      route: 'Segue subordinados próximos; senão, vai reto'
    },
    t: {
      name: 'Dir. Tachibana',
      fullName: 'Diretor Tachibana',
      shortName: 'Tachibana',
      ability: '50% resist. espinhos, 1,5× obra no Escritório, anima aliados (+10% ATQ)',
      route: 'Conhece o caminho mais curto direto ao Escritório'
    }
  };

  const EQUIPMENT_PT = {
    spike: {
      name: 'Piso Espinhos',
      desc: 'Causa 20 de dano ao pisar (+5 extra contra Demolidor Gonda).'
    },
    noise: {
      name: 'Buzina Alta',
      desc: 'Acorda o Pisão e causa 5 de dano em área.'
    },
    sticky: {
      name: 'Piso Grudento',
      desc: 'Causa 5 de dano e reduz velocidade em 40% por 3s (recarga 5s).'
    },
    fake_sign: {
      name: 'Placa Falsa',
      desc: 'Engana invasores no cruzamento; 8 de dano ao chegar no próximo.'
    },
    pitfall: {
      name: 'Alçapão',
      desc: 'Causa 15 de dano e prende o invasor por 2s. Uso único.'
    },
    haunted_tv: {
      name: 'TV Assombrada',
      desc: 'Empurra invasores a até 2 q. e causa 10 de dano (recarga 12s).'
    },
    lunchbox: {
      name: 'Marmita Caseira',
      desc: 'Cabe também em quartos vazios. Cura 20 HP de um morador (≤50% HP) a 3 q. (2 usos, 10s CD; 30 HP com Brilhinho).'
    }
  };

  const STAGES_PT = [
    { name: 'Primeiro Aviso de Despejo', warning: 'O Bocão cochila após 3 mordidas! Vigie o corredor enquanto ele descansa.' },
    { name: 'Caos na Integração', warning: 'Yoshida entra em grupos de 3! Posicione bem os moradores.' },
    { name: 'A Chegada do Veterano', warning: 'Chega o Veterano Gen! Ele enxerga armadilhas perigosas e desvia.' },
    { name: 'Medição no Subsolo', warning: 'Chega o Hakari! Ele acelera e guia os colegas por perto.' },
    { name: 'Cadê o Atalho?', warning: 'Cuidado com a velocidade extra e os desvios de armadilha.' },
    { name: 'Decisão em Campo', warning: 'Vem aí uma equipe mista com várias especialidades.' },
    { name: 'Demolição: Gonda', warning: 'Chega o Demolidor Gonda! Rival parrudo que quebra equipamentos.' },
    { name: 'Como Vai a Obra?', warning: 'Quem desvia e quem quebra armadilhas atacam juntos!' },
    { name: 'Parede É Só Enfeite', warning: 'O resistente Gonda avança acelerado pelo Hakari!' },
    { name: 'Vistoria do Chefe Carimbo', warning: 'Chega o Chefe Carimbo! Aumenta ataque e obra no Escritório.' },
    { name: 'Pra Hoje Sem Falta!', warning: 'Um esquadrão cheio de bônus de apoio acumulados!' },
    { name: 'Hora Extra Obrigatória!', warning: 'Várias ondas avançam uma atrás da outra!' },
    { name: 'Último Aviso de Despejo', warning: 'Fique de olho nos bônus acumulados e nos desvios.' },
    { name: 'Auditoria do Tachibana', warning: 'Alerta de chefe! Dir. Tachibana resiste a espinhos e anima o time.' },
    { name: 'Não Vamos Sair!', warning: 'Batalha final! Todos os 6 tipos de agentes atacam em 3–4 ondas!' }
  ];

  const STORY_CHAPTERS_PT = [
    {
      title: 'Não Vamos Sair!',
      lines: [
        'Yoshida: "Oiii! Vim pedir com jeitinho pra vocês desocuparem o imóvel!"',
        'Síndico: "Ora, que pena. A gente não vai se mudar não, viu?"',
        'Yoshida: "Quê?! Mas a empresa mandou eu voltar só com o carimbo!"',
        'Bocão: "...Que barulheira. Não atrapalha minha soneca."'
      ],
      note: 'A primeira equipe de despejo chegou! Proteja a Pensão Wakeari!'
    },
    {
      title: 'Pisão, o Dorminhoco',
      lines: [
        'Yoshida: "Dessa vez vocês vão desocupar, pode apostar!"',
        'Síndico: "Ora, já veio visitar de novo?"',
        'Pisão: "...Tum... tum..."',
        'Bocão: "Ei, não acorda esse cara. Dá trabalho demais."'
      ],
      note: 'Pisão entrou pro time! Só cuidado quando ele acordar...'
    },
    {
      title: 'Instinto de Veterano',
      lines: [
        'Gen: "Só com novato não sai do lugar. Eu mesmo vou."',
        'Yoshida: "Boa, Seu Gen! O senhor manja até de armadilhas, né?!"',
        'Gen: "Esses truques velhos não colam comigo."',
        'Síndico: "Ora, então vamos colocar umas armadilhas novas também."'
      ]
    },
    {
      title: 'Cadê o Atalho?',
      lines: [
        'Yoshida: "Agora sim vou pelo caminho mais curto!"',
        'Síndico: "Olha, acho que aquele corredor ali é mais perto, viu?"',
        'Yoshida: "Sério?! Muito obrigado!"',
        'Gen: "Ei! Para de ouvir conselho do inimigo!"'
      ]
    },
    {
      title: 'Fama no Subsolo',
      lines: [
        'Yoshida: "Essa pensão tem alguma coisa muito estranha!"',
        'Gen: "Os moradores são estranhos e a planta não faz sentido nenhum."',
        'Síndico: "Ah, que elogio gentil, muito obrigado!"',
        'Gen: "Não foi um elogio!"'
      ]
    },
    {
      title: 'Brilhinho, a Consertadora',
      lines: [
        'Brilhinho: "Aaaah! Quem foi que quebrou nossos equipamentos?!"',
        'Síndico: "Parece que foi o pessoal do despejo."',
        'Brilhinho: "Imperdoável! Vou consertar e deixar tudo brilhando!"',
        'Gen: "...Ela conserta? Agora o negócio complicou."'
      ]
    },
    {
      title: 'Chega o Demolidor',
      lines: [
        'Gonda: "Sai da frente! Parede, armadilha — vou quebrar tudo!"',
        'Brilhinho: "E eu conserto tudo logo atrás de você!"',
        'Gonda: "Então eu quebro de novo!"',
        'Síndico: "Calma, pessoal, não precisam virar melhores amigos."'
      ]
    },
    {
      title: 'Despejo na Marra?',
      lines: [
        'Gonda: "Tem traquitana chata demais nesse lugar!"',
        'Bocão: "Chato aqui é você, cara..."',
        'Tremelica: "S-Socorro! Eles voltaram de novooo!!"',
        'Pisão: "...Quem foi que me acordou?"'
      ]
    },
    {
      title: 'O Quarto Chique da Metidinha',
      lines: [
        'Metidinha: "E aí? Meu quarto não é um luxo?!"',
        'Yoshida: "Uau... deu até vontade de dar uma espiadinha!"',
        'Síndico: "Ora, e o seu serviço de despejo?"',
        'Metidinha: "Esquece o serviço e vem admirar minha decoração!"'
      ]
    },
    {
      title: 'A Vez do Chefe Carimbo',
      lines: [
        'Chefe Carimbo: "Quantas vezes vocês ainda pretendem falhar?!"',
        'Yoshida: "D-Desculpa, chefe!"',
        'Chefe Carimbo: "Dessa vez EU vou conseguir esse carimbo de despejo!"',
        'Síndico: "Olha, aqui a gente prefere uma marmita caprichada do que carimbo."'
      ]
    },
    {
      title: 'Orgulho da Firma',
      lines: [
        'Chefe Carimbo: "Se o Diretor Tachibana souber disso, estamos perdidos..."',
        'Gen: "Dizem por aí que ele já ficou sabendo."',
        'Yoshida: "Quê?! O Diretor?!"',
        'Síndico: "Nossa, parece que vem uma visita bem importante."'
      ]
    },
    {
      title: 'Perdidão, o Distraído',
      lines: [
        'Perdidão: "Ué... onde é que eu tô mesmo...?"',
        'Síndico: "Perdidão, querido, o seu quarto é logo ali."',
        'Yoshida: "Socorro! Agora nem eu sei mais onde tô!"',
        'Perdidão: "Então bora se perder juntos~"'
      ]
    },
    {
      title: 'Último Aviso de Despejo',
      lines: [
        'Chefe Carimbo: "Este é o aviso final!"',
        'Síndico: "Nossa, já é qual aviso ‘final’ mesmo?"',
        'Chefe Carimbo: "Na próxima, o Diretor Tachibana vem pessoalmente!"',
        'Bocão: "...Se é chefão, será que pelo menos anda sem fazer barulho?"'
      ]
    },
    {
      title: 'Diretor Tachibana em Cena!',
      lines: [
        'Diretor Tachibana: "Vocês nos deram bastante trabalho, pelo visto."',
        'Síndico: "Ora, Diretor! Aceita um cafezinho ou um chá?"',
        'Diretor Tachibana: "Dispenso. Hoje vocês vão entregar este prédio sem falta."',
        'Síndico: "Nesse caso, que tal conversar primeiro com os moradores?"'
      ]
    },
    {
      title: 'O Último Dia da Wakeari',
      lines: [
        'Diretor Tachibana: "Agora é pra valer. Equipe toda, avançar!"',
        'Yoshida: "Diretor! Eu já tô morrendo de medo dessa pensão!"',
        'Pisão: "...Que bando barulhento."',
        'Síndico: "Pessoal, hoje vamos dar só mais um gás, combinado?"'
      ],
      note: 'Aqui no subsolo existe um lar que vale a pena proteger.'
    }
  ];

  const STORY_ENDING_PT = {
    title: 'Não Saímos Daqui!',
    lines: [
      'Yoshida: "Diretor... por favor, já podemos ir pra casa...?"',
      'Diretor Tachibana: "...Muito bem. O plano de despejo está cancelado."',
      'Síndico: "Ora, que ótima notícia!"',
      'Bocão: "...Finalmente paz pra tirar minha soneca."',
      'Tremelica: "Conseguimoooos!!"',
      'Pisão: "SILÊNCIO!!!"',
      'E assim a paz voltou à Pensão Wakeari.',
      'Moradores um tanto excêntricos e um síndico bem peculiar.',
      'A vida no subsolo continua animada como sempre.',
      '“Não Vamos Sair!” — FIM',
      '© 2026 Tovrinea Studio'
    ]
  };

  const UNIT_ACT_PT = {
    '待機': 'Em espera',
    '待機中': 'Em espera',
    '睡眠': 'Dormindo',
    '睡眠 Zzz': 'Dormindo Zzz',
    '満腹で睡眠 Zzz': 'Soneca cheio Zzz',
    '起床準備': 'Acordando',
    '起床準備…': 'Acordando...',
    'かみつき！': 'Mordida!',
    '追跡': 'Perseguindo',
    '追跡中': 'Perseguindo',
    '帰宅・巡回': 'Voltando / Ronda',
    '帰宅中': 'Voltando pra casa',
    '警報発動': 'Alarme!',
    '再発動待ち': 'Em recarga',
    '逃走中': 'Fugindo',
    '警報待機中': 'De vigia',
    '巡回中': 'Patrulhando',
    '巡回待機': 'Pausa ronda',
    '設備強化中': 'Reforçando',
    '設備強化へ移動中': 'Indo reforçar',
    '設備を強化中': 'Reforçando...',
    '修理対象へ移動中': 'Indo consertar',
    '修理中': 'Consertando...',
    '修理完了': 'Consertado!',
    'ドスン！範囲攻撃': 'PISÃO! Área',
    '敵を威嚇中': 'Intimidando',
    '敵に接近中': 'Aproximando',
    '音の方向へ移動中': 'Indo ao barulho',
    '周囲を警戒': 'Em alerta',
    '見栄状態': 'Se exibindo!',
    '見栄状態・追跡中': 'Se exibindo / Caça',
    '通常攻撃': 'Atacando',
    '通常': 'Em espera',
    '敵を誘導中': 'Atraindo',
    '誘導成功': 'Atraído!',
    '胞子発動': 'Esporos!'
  };

  const WAKE_REASON_PT = {
    '戦闘': 'Combate',
    '騒音装置': 'Buzina',
    '警報': 'Alarme',
    '近くの業者': 'Invasor perto',
    '物音': 'Barulho'
  };

  // --- Curated Game Dictionaries (Taiwanese Traditional Chinese — Comedy-Strategy Tone, Compact & Natural) ---
  const RESIDENTS_ZH = {
    pak: {
      name: '大口怪',
      shortDesc: '3×3／追擊並大口咬住敵人，吃飽後會睡午覺3秒。',
      desc: '會追著敵人攻擊。每咬3次就會睡午覺3秒。',
      legend: '藍＝活動／黃＝索敵／紅框＝相鄰攻擊',
      weakness: '吃飽就會睡午覺'
    },
    bibi: {
      name: '抖抖妮',
      shortDesc: '3×3／發現敵人就邊逃跑邊拉警報。',
      desc: '發現敵人會立刻逃跑並拉響警報，尖叫聲會對附近敵人造成5點傷害。',
      legend: '黃＝警報偵測5格／綠＝支援夥伴6格／紫＝與預期路徑重疊',
      weakness: '正面火力偏低'
    },
    dos: {
      name: '咚隆怪',
      shortDesc: '5×4（20格）／聽到噪音或戰鬥就會醒來發動範圍攻擊。',
      desc: '因噪音或戰鬥驚醒，會走向聲源發動範圍攻擊，結束後回房間睡覺。',
      legend: '藍＝醒來後接近7格／紅框＝範圍攻擊2格',
      weakness: '需要起床準備'
    },
    pika: {
      name: '亮晶晶',
      shortDesc: '3×4／會前往受損設備並在6秒內修好（每波最多2次）。',
      desc: '負責修理與強化設備。被強化的部分設備會造成額外傷害。',
      legend: '黃＝修理範圍6格／綠＝設備強化4格',
      weakness: '需要起床準備'
    },
    mie: {
      name: '愛現妹',
      shortDesc: '4×4／附近有清醒的夥伴時會愛現，攻擊力提升至9。',
      desc: '在夥伴旁會大肆炫耀，攻擊力9、追擊8。會將敵人誘往豪華房間5秒，到達門口造成10點傷害（冷卻12秒）。',
      legend: '綠＝夥伴條件3格／紅框＝攻擊1格',
      weakness: '需要附近有夥伴'
    },
    mayo: {
      name: '迷路菇',
      shortDesc: '4×2／規律巡邏走廊，讓鄰近敵人減速30%。',
      desc: '巡邏時會留下毒孢子，使敵人減速30%並中毒3秒。',
      legend: '藍＝可巡邏8格／紅框＝孢子1格',
      weakness: '正面火力偏低'
    }
  };

  const ENEMIES_ZH = {
    y: {
      name: '菜鳥吉田',
      shortName: '吉田',
      ability: '無特殊能力',
      route: '依右轉→直走→左轉→後退的順序探索通道'
    },
    g: {
      name: '老鳥阿源',
      shortName: '阿源',
      ability: '能識破尖刺陷阱與地洞陷阱，自己閃避效果',
      route: '優先走未探索通道並記住死路，偏好安全的繞路'
    },
    h: {
      name: '阿測先生',
      shortName: '阿測',
      ability: '3格內同伴移動速度+15%，並引導走最短路徑',
      route: '掌握最短路徑並替同伴帶路'
    },
    d: {
      name: '破壞王權田',
      shortName: '權田',
      ability: '會直接破壞相鄰的設備',
      route: '依直走→右轉→左轉→後退的順序探索通道'
    },
    k: {
      name: '蓋章主任',
      shortName: '蓋章主任',
      ability: '3格內同伴攻擊頻率與管理室作業速度+20%',
      route: '跟隨附近部下，無部下時優先直走'
    },
    t: {
      name: '立花部長',
      fullName: '立花部長',
      shortName: '立花部長',
      ability: '尖刺耐性50%、管理室作業1.5倍、周圍同伴攻擊力+10%',
      route: '完全掌握通往管理室的最短路徑'
    }
  };

  const EQUIPMENT_ZH = {
    spike: {
      name: '尖刺陷阱',
      desc: '踩到的敵人受到20點傷害，對破壞王權田額外追加5點傷害。'
    },
    noise: {
      name: '噪音裝置',
      desc: '能吵醒咚隆怪，並對範圍內的敵人造成5點傷害。'
    },
    sticky: {
      name: '黏黏地板',
      desc: '踩到的敵人受到5點傷害並減速40%持續3秒（冷卻5秒）。'
    },
    fake_sign: {
      name: '假指示牌',
      desc: '在岔路誤導敵人方向，該敵人走到下一個岔路時會受到8點傷害。'
    },
    pitfall: {
      name: '地洞陷阱',
      desc: '踩到的敵人受到15點傷害並動彈不得2秒，限用一次。'
    },
    haunted_tv: {
      name: '鬧鬼電視',
      desc: '將通道距離2格內的敵人嚇退並造成10點傷害（冷卻12秒）。'
    },
    lunchbox: {
      name: '房東的愛心便當',
      desc: '也可放在房客房間的空地板上。自動幫通道距離3格內HP低於50%的房客回復20點HP（每波2次／冷卻10秒；亮晶晶強化時回復30點）。'
    }
  };

  const STAGES_ZH = [
    { name: '第一張拆遷通知', warning: '大口怪咬3次就會睡午覺，趁牠睡覺時也要留意通道狀況喔！' },
    { name: '新人訓練大失敗', warning: '菜鳥吉田會3人一組分批闖入，房客的擺放位置很重要！' },
    { name: '老鳥親自出馬', warning: '老鳥阿源跟在吉田後面登場！他能識破危險陷阱並自己閃開。' },
    { name: '配合地下測量', warning: '阿測先生登場！他會提升周圍拆遷業者的移動速度。' },
    { name: '請問哪邊是捷徑？', warning: '請小心移動加速與識破陷阱的組合。' },
    { name: '現場自行判斷', warning: '多種不同職能的拆遷業者將聯手闖入。' },
    { name: '拆除擔當、權田登場', warning: '破壞王權田登場！是會砸毀設備的難纏強敵。' },
    { name: '工程進度還順利嗎？', warning: '識破陷阱與破壞設備會同時發生。' },
    { name: '牆壁只是裝飾而已', warning: '血厚的權田還會獲得移動加速支援！' },
    { name: '蓋章主任的現場視察', warning: '蓋章主任登場！會強化周圍業者的攻擊與管理室作業速度。' },
    { name: '務必今天內搞定', warning: '各種支援效果層層疊加的混編部隊！' },
    { name: '全員加班拆遷！', warning: '多支隊伍將接連不斷地闖入！' },
    { name: '最後通牒通知書', warning: '請小心支援加成與閃避陷阱的聯手攻勢。' },
    { name: '立花部長突襲稽查', warning: '頭目登場！立花部長擁有尖刺耐性與周圍攻擊強化。' },
    { name: '絕不搬走！', warning: '最終決戰！全部6種拆遷業者將分3～4波大舉進攻！' }
  ];

  const STORY_CHAPTERS_ZH = [
    {
      title: '絕不搬走！',
      lines: [
        '吉田：「大家好～！我來拜託各位配合搬遷了！」',
        '房東：「哎呀呀。我們這裡可不打算搬家喔？」',
        '吉田：「欸……可是公司交代，說什麼都要拿到同意章……」',
        '大口怪：「……好吵喔，別打擾我睡午覺啦。」'
      ],
      note: '第一批拆遷業者來了！一起守住怪咖莊吧！'
    },
    {
      title: '剛睡醒的咚隆怪',
      lines: [
        '吉田：「這次一定要請你們搬走！」',
        '房東：「哎呀，您又來光顧啦？」',
        '咚隆怪：「……咚……咚……」',
        '大口怪：「喂，別吵醒那傢伙，會很麻煩的。」'
      ],
      note: '新房客「咚隆怪」加入！不過吵醒他可是大事不妙？'
    },
    {
      title: '老鳥的直覺',
      lines: [
        '阿源：「光靠菜鳥根本辦不成事，還是我來吧。」',
        '吉田：「不愧是阿源前輩！聽說您對陷阱也很內行對吧！」',
        '阿源：「這種老掉牙的陷阱，對我可沒用。」',
        '房東：「哎呀，那我們也來擺些新陷阱試試看吧。」'
      ]
    },
    {
      title: '本來想走捷徑的',
      lines: [
        '吉田：「這次我一定要走最短路線！」',
        '房東：「走這邊這條路，說不定比較近喔？」',
        '吉田：「真的嗎！？太感謝您了！」',
        '阿源：「喂！別聽敵人的話啊！」'
      ]
    },
    {
      title: '地下的傳聞',
      lines: [
        '吉田：「那棟公寓絕對哪裡怪怪的！」',
        '阿源：「房客怪就算了，連格局都怪得離譜。」',
        '房東：「承蒙誇獎，真是太榮幸了。」',
        '阿源：「我哪是在誇獎你！」'
      ]
    },
    {
      title: '修理達人亮晶晶',
      lines: [
        '亮晶晶：「啊——！是誰把這些設備弄壞的！」',
        '房東：「好像是拆遷業者幹的呢。」',
        '亮晶晶：「不可原諒！我要把全部設備都修得亮晶晶的！」',
        '阿源：「……還會自動修理嗎？這下可麻煩了。」'
      ]
    },
    {
      title: '破壞王參上',
      lines: [
        '權田：「讓開讓開！牆壁跟設備我全都給它砸爛！」',
        '亮晶晶：「你砸壞一個我就立刻修好一個！」',
        '權田：「那我就再砸一次！」',
        '房東：「兩位可別感情變太好了喔。」'
      ]
    },
    {
      title: '想用硬來的？',
      lines: [
        '權田：「這裡煩人的機關也太多了吧！」',
        '大口怪：「我們才覺得你們煩咧……」',
        '抖抖妮：「不、不好了！他們又來了啦啦啦！」',
        '咚隆怪：「……是誰把我吵醒的？」'
      ]
    },
    {
      title: '愛現妹的豪華套房',
      lines: [
        '愛現妹：「怎麼樣？我這間超豪華房間很美吧！」',
        '吉田：「哇啊……害我也有點想進去參觀一下……」',
        '房東：「哎呀，您不是來辦拆遷的嗎？」',
        '愛現妹：「別管那個了，快來看我的房間啦！」'
      ]
    },
    {
      title: '蓋章主任出馬',
      lines: [
        '蓋章主任：「你們到底要失敗幾次才甘心啊！」',
        '吉田：「對、對不起！」',
        '蓋章主任：「這次一定要拿到搬遷同意章！」',
        '房東：「比起印章，我們這裡還是比較歡迎便當喔。」'
      ]
    },
    {
      title: '公司的面子',
      lines: [
        '蓋章主任：「要是被立花部長知道了，我們就完蛋了……」',
        '阿源：「聽說部長早就知道了喔。」',
        '吉田：「欸！？部長要來了！？」',
        '房東：「哎呀，看來要來一位大人物了呢。」'
      ]
    },
    {
      title: '迷糊的迷路菇',
      lines: [
        '迷路菇：「咦……這裡是哪裡呀……」',
        '房東：「小迷路菇，你的房間在那邊喔。」',
        '吉田：「救命啊！連我也搞不清楚路了！」',
        '迷路菇：「那我們就一起迷路吧～」'
      ]
    },
    {
      title: '拆遷最後通牒',
      lines: [
        '蓋章主任：「這是最後一次通牒了！」',
        '房東：「哎呀，這已經是第幾次『最後』了呢？」',
        '蓋章主任：「下次可是立花部長親自出馬！」',
        '大口怪：「……大人物走路會比較安靜嗎？」'
      ]
    },
    {
      title: '立花部長現身！',
      lines: [
        '立花部長：「看來各位讓我們費了不少功夫呢。」',
        '房東：「哎呀，部長先生，要來杯熱茶嗎？」',
        '立花部長：「不必了。這棟建築我們一定會請各位騰空交還。」',
        '房東：「既然這樣，先請您和房客們聊聊吧。」'
      ]
    },
    {
      title: '怪咖莊的最後一天',
      lines: [
        '立花部長：「這真的是最後一次了。全員突擊！」',
        '吉田：「部長！我真的好怕這棟公寓喔！」',
        '咚隆怪：「……真是群吵死人的傢伙。」',
        '房東：「大家，今天稍微加把勁吧！」'
      ],
      note: '在這片地下，有著我們無論如何都想守護的家園。'
    }
  ];

  const STORY_ENDING_ZH = {
    title: '我們才沒搬走！',
    lines: [
      '吉田：「部長……我們還是回去吧……」',
      '立花部長：「……我知道了。拆遷計畫即刻撤回。」',
      '房東：「哎呀呀，那真是太好了。」',
      '大口怪：「……終於可以安靜睡覺了。」',
      '抖抖妮：「太好啦啦啦！！」',
      '咚隆怪：「吵死了！！！」',
      '就這樣，怪咖莊又恢復了往日的和平。',
      '有點古怪的房客們，加上有點古怪的房東。',
      '地下怪咖莊的生活，今天依然熱鬧非凡。',
      '『絕不搬走！』　THE END',
      '© 2026 Tovrinea Studio'
    ]
  };

  const UNIT_ACT_ZH = {
    '待機': '待機',
    '待機中': '待機中',
    '睡眠': '睡覺中',
    '睡眠 Zzz': '睡覺中 Zzz',
    '満腹で睡眠 Zzz': '吃飽睡午覺 Zzz',
    '起床準備': '準備起床',
    '起床準備…': '準備起床…',
    'かみつき！': '大口啃咬！',
    '追跡': '追擊中',
    '追跡中': '追擊中',
    '帰宅・巡回': '回房／巡邏',
    '帰宅中': '回房中',
    '警報発動': '拉響警報！',
    '再発動待ち': '冷卻中',
    '逃走中': '逃跑中',
    '警報待機中': '警戒待機',
    '巡回中': '巡邏中',
    '巡回待機': '巡邏待機',
    '設備強化中': '強化設備中',
    '設備強化へ移動中': '前往強化設備',
    '設備を強化中': '正在強化設備',
    '修理対象へ移動中': '前往修理設備',
    '修理中': '修理中…',
    '修理完了': '修理完成！',
    'ドスン！範囲攻撃': '咚隆！範圍重擊',
    '敵を威嚇中': '威嚇敵人中',
    '敵に接近中': '逼近敵人中',
    '音の方向へ移動中': '朝聲音方向前進',
    '周囲を警戒': '警戒四周',
    '見栄状態': '大肆炫耀！',
    '見栄状態・追跡中': '炫耀追擊中',
    '通常攻撃': '普通攻擊',
    '通常': '待機中',
    '敵を誘導中': '誘敵中',
    '誘導成功': '誘敵成功！',
    '胞子発動': '釋放毒孢子！'
  };

  const WAKE_REASON_ZH = {
    '戦闘': '戰鬥',
    '騒音装置': '噪音裝置',
    '警報': '警報',
    '近くの業者': '附近業者',
    '物音': '聲響'
  };

  // --- Curated Game Dictionaries (Korean — Natural Comedy-Strategy Tone & Speech Levels) ---
  const RESIDENTS_KO = {
    pak: {
      name: '와구몬',
      shortDesc: '3×3 / 적을 쫓아가 깨물고, 배부르면 3초간 낮잠을 잡니다.',
      desc: '적을 쫓아가 공격합니다. 3번 깨물 때마다 3초간 낮잠을 잡니다.',
      legend: '파랑=활동 / 노랑=감지 / 빨강 테두리=인접 공격',
      weakness: '배부르면 낮잠'
    },
    bibi: {
      name: '덜덜이',
      shortDesc: '3×3 / 적을 보면 도망치면서 경보를 울립니다.',
      desc: '적을 발견하면 도망치며 경보를 울립니다. 비명 소리로 주변 적에게 피해 5를 줍니다.',
      legend: '노랑=경보 감지 5칸 / 초록=동료 지원 6칸 / 보라=예상 경로 겹침',
      weakness: '직접 화력 약함'
    },
    dos: {
      name: '쿵쾅이',
      shortDesc: '5×4(20칸) / 소음이나 전투 소리에 깨어나 범위 공격을 합니다.',
      desc: '소음이나 전투로 깨어나 소리 나는 곳으로 다가가 범위 공격 후 다시 잠듭니다.',
      legend: '파랑=기상 후 접근 7칸 / 빨강 테두리=범위 공격 2칸',
      weakness: '기상 준비 필요'
    },
    pika: {
      name: '반짝이',
      shortDesc: '3×4 / 망가진 설비로 이동해 6초 만에 수리합니다(웨이브당 최대 2회).',
      desc: '설비를 수리하고 강화합니다. 강화된 일부 설비는 추가 피해를 줍니다.',
      legend: '노랑=수리 범위 6칸 / 초록=설비 강화 4칸',
      weakness: '기상 준비 필요'
    },
    mie: {
      name: '뽐내리',
      shortDesc: '4×4 / 근처에 깨어 있는 동료가 있으면 뽐내며 공격력이 9로 오릅니다.',
      desc: '동료 곁에서 뽐내며 공격력 9, 연계 추격 +8. 적을 5초간 호화로운 방으로 유인해 문 앞에서 피해 10(쿨타임 12초).',
      legend: '초록=동료 조건 3칸 / 빨강 테두리=공격 1칸',
      weakness: '주변 동료 필요'
    },
    mayo: {
      name: '헤매버섯',
      shortDesc: '4×2 / 복도를 순찰하며 인접한 적의 이동 속도를 30% 낮춥니다.',
      desc: '순찰하며 독 포자를 남겨 적을 30% 감속시키고 3초간 중독시킵니다.',
      legend: '파랑=순찰 가능 8칸 / 빨강 테두리=포자 1칸',
      weakness: '직접 화력 약함'
    }
  };

  const ENEMIES_KO = {
    y: {
      name: '신입 요시다',
      shortName: '요시다',
      ability: '특수 능력 없음',
      route: '우회전 → 직진 → 좌회전 → 후진 순으로 통로를 탐색'
    },
    g: {
      name: '베테랑 겐',
      shortName: '겐',
      ability: '가시 함정과 구멍 함정을 간파하고 피해 없이 회피',
      route: '미탐색 통로를 우선하고 막다른 길을 기억해 안전하게 우회'
    },
    h: {
      name: '측량사 하카리',
      shortName: '하카리',
      ability: '3칸 이내 동료의 이동 속도 +15%, 최단 경로로 안내',
      route: '최단 경로를 파악하고 주변 동료들을 이끎'
    },
    d: {
      name: '파괴왕 곤다',
      shortName: '곤다',
      ability: '인접한 함정과 설비를 직접 파괴',
      route: '직진 → 우회전 → 좌회전 → 후진 순으로 통로를 탐색'
    },
    k: {
      name: '도장 주임',
      shortName: '도장 주임',
      ability: '3칸 이내 동료의 공격 빈도·관리실 작업 속도 +20%',
      route: '주변 부하를 따라가며, 부하가 없으면 직진 우선'
    },
    t: {
      name: '타치바나 부장',
      fullName: '타치바나 부장',
      shortName: '타치바나 부장',
      ability: '가시 내성 50%, 관리실 작업 1.5배, 주변 동료 공격력 +10%',
      route: '관리실까지 이어지는 최단 경로를 완전히 파악'
    }
  };

  const EQUIPMENT_KO = {
    spike: {
      name: '가시 함정',
      desc: '밟은 적에게 피해 20을 줍니다(파괴왕 곤다에게는 추가 피해 +5).'
    },
    noise: {
      name: '소음 장치',
      desc: '쿵쾅이를 깨우고 범위 내 적에게 피해 5를 줍니다.'
    },
    sticky: {
      name: '끈적 바닥',
      desc: '밟은 적에게 피해 5를 주고 3초간 이동 속도를 40% 낮춥니다(쿨타임 5초).'
    },
    fake_sign: {
      name: '가짜 표지판',
      desc: '갈림길에서 적의 방향을 속이며, 다음 갈림길에 도달하면 피해 8을 줍니다.'
    },
    pitfall: {
      name: '구멍 함정',
      desc: '밟은 적에게 피해 15를 주고 2초간 이동을 멈춥니다. 1회용.'
    },
    haunted_tv: {
      name: '유령 TV',
      desc: '통로 거리 2칸 이내의 적을 뒤로 밀어내고 피해 10을 줍니다(쿨타임 12초).'
    },
    lunchbox: {
      name: '집주인의 도시락',
      desc: '세입자 방의 빈 바닥에도 놓을 수 있습니다. 통로 거리 3칸 이내 HP 50% 이하 세입자의 HP를 20 회복(웨이브당 2회/쿨타임 10초, 반짝이 강화 시 30 회복).'
    }
  };

  const STAGES_KO = [
    { name: '첫 번째 퇴거 통지', warning: '와구몬은 3번 깨물면 잠이 듭니다. 낮잠 자는 동안 통로도 꼭 살펴보세요!' },
    { name: '신입 교육 대소동', warning: '신입 요시다가 3명씩 나눠서 쳐들어옵니다. 세입자 배치가 중요해요!' },
    { name: '베테랑의 출근', warning: '요시다 뒤에 베테랑 겐이 등장! 위험한 함정을 간파하고 피해 갑니다.' },
    { name: '지하 측량 협조 요청', warning: '측량사 하카리 등장! 주변 철거 요원들의 이동 속도를 높여 줍니다.' },
    { name: '지름길이 어느 쪽이죠?', warning: '이동 속도 상승과 함정 회피 조합을 조심하세요.' },
    { name: '현장 재량으로 판단하라', warning: '여러 역할을 맡은 철거 요원들이 한꺼번에 몰려옵니다.' },
    { name: '철거 담당, 곤다 등장', warning: '파괴왕 곤다 등장! 설비를 부수는 만만치 않은 강적입니다.' },
    { name: '공사는 잘 돼 가나요?', warning: '함정 회피와 설비 파괴가 동시에 벌어집니다!' },
    { name: '벽 따위는 장식일 뿐', warning: '체력이 높은 곤다가 이동 속도 지원까지 받으며 전진합니다!' },
    { name: '도장 주임의 현장 시찰', warning: '도장 주임 등장! 주변 요원들의 공격과 관리실 작업 속도를 높입니다.' },
    { name: '오늘 안으로 끝내도록', warning: '지원 효과가 겹겹이 쌓이는 혼성 부대가 쳐들어옵니다!' },
    { name: '전원 야근 철거!', warning: '여러 조가 쉴 틈 없이 연달아 침입해 옵니다!' },
    { name: '최종 퇴거 통지서', warning: '지원 강화와 함정 회피의 연계 공세에 대비하세요.' },
    { name: '타치바나 부장 기습 감사', warning: '보스 등장! 타치바나 부장은 가시 내성과 주변 공격력 강화 능력을 지녔습니다.' },
    { name: '안 나가요!', warning: '최종 결전! 6종류 철거 요원 전원이 3~4개 조로 총공격합니다!' }
  ];

  const STORY_CHAPTERS_KO = [
    {
      title: '안 나가요!',
      lines: [
        '요시다: "안녕하세요~! 퇴거 부탁드리러 왔습니다!"',
        '집주인: "어머나. 저희는 이사할 생각 없는데요?"',
        '요시다: "엣…… 그래도 회사에서 꼭 도장을 받아 오라고 해서……"',
        '와구몬: "……시끄럽네. 낮잠 좀 방해하지 마."'
      ],
      note: '첫 철거 업체가 찾아왔다! 별난 하숙집을 지켜내자!'
    },
    {
      title: '잠 덜 깬 쿵쾅이',
      lines: [
        '요시다: "이번에야말로 꼭 퇴거해 주셔야 합니다!"',
        '집주인: "어머, 또 오셨어요?"',
        '쿵쾅이: "……쿵…… 쾅……"',
        '와구몬: "야, 저 녀석 깨우지 마. 귀찮아지니까."'
      ],
      note: '새 세입자 쿵쾅이가 합류했다! 단, 깨우면 큰일 날지도?'
    },
    {
      title: '베테랑의 직감',
      lines: [
        '겐: "신입들만 보내선 진척이 안 돼. 내가 가지."',
        '요시다: "역시 겐 선배님! 함정에도 훤하시잖아요!"',
        '겐: "이딴 구닥다리 함정은 나한테 안 통해."',
        '집주인: "어머, 그럼 새 함정도 좀 놓아 볼까요?"'
      ]
    },
    {
      title: '지름길인 줄 알았는데',
      lines: [
        '요시다: "이번엔 꼭 최단 경로로 가겠습니다!"',
        '집주인: "이쪽 길이 더 가까울지도 모르는데?"',
        '요시다: "정말요?! 감사합니다!"',
        '겐: "어이! 적의 말을 곧이곧대로 듣지 마!"'
      ]
    },
    {
      title: '지하의 소문',
      lines: [
        '요시다: "저 하숙집, 분명 뭔가 이상합니다!"',
        '겐: "세입자도 별나지만 구조도 제정신이 아니야."',
        '집주인: "칭찬해 주시니 영광이네요."',
        '겐: "칭찬한 거 아니거든!"'
      ]
    },
    {
      title: '수리 달인 반짝이',
      lines: [
        '반짝이: "으악! 누가 이 설비를 망가뜨린 거예요!"',
        '집주인: "철거 업체 분들이 그러셨대요."',
        '반짝이: "용서 못 해요! 전부 반짝반짝하게 고쳐 놓을 거예요!"',
        '겐: "……수리까지 하나? 골치 아파졌군."'
      ]
    },
    {
      title: '파괴왕 등장',
      lines: [
        '곤다: "비켜 비켜! 벽이든 설비든 다 때려 부숴 주마!"',
        '반짝이: "부수는 족족 제가 다 고쳐 놓을 거예요!"',
        '곤다: "그럼 또 부숴 버리지!"',
        '집주인: "두 분 너무 친해지지는 마세요."'
      ]
    },
    {
      title: '힘으로 밀어붙이기?',
      lines: [
        '곤다: "성가신 장치가 너무 많잖아!"',
        '와구몬: "성가신 건 너희 쪽이거든……"',
        '덜덜이: "크, 큰일 났어요! 또 왔어요오오!!"',
        '쿵쾅이: "……누구냐, 날 깨운 놈이."'
      ]
    },
    {
      title: '뽐내리의 호화로운 방',
      lines: [
        '뽐내리: "어때? 이 근사한 방 좀 봐!"',
        '요시다: "와아…… 저도 잠깐 구경해 보고 싶어요!"',
        '집주인: "어머, 퇴거 업무는 어쩌고요?"',
        '뽐내리: "그딴 건 됐고, 내 방 구경이나 해!"'
      ]
    },
    {
      title: '도장 주임 출동',
      lines: [
        '도장 주임: "자네들, 도대체 몇 번이나 실패해야 정신을 차릴 건가!"',
        '요시다: "죄, 죄송합니다!"',
        '도장 주임: "이번에야말로 퇴거 동의 도장을 받아내겠다!"',
        '집주인: "저희는 도장보다 도시락이 더 반가운데요."'
      ]
    },
    {
      title: '회사의 체면',
      lines: [
        '도장 주임: "타치바나 부장님 귀에 들어가면 우린 끝장이다……"',
        '겐: "이미 알고 계신다는 소문이던데."',
        '요시다: "엣?! 부장님이요?!"',
        '집주인: "어머, 꽤 높으신 분이 오시려나 보네요."'
      ]
    },
    {
      title: '길 잃은 헤매버섯',
      lines: [
        '헤매버섯: "어라…… 여기가 어디더라……"',
        '집주인: "헤매버섯, 방은 저쪽이에요."',
        '요시다: "살려 주세요! 저까지 길을 잃어버렸어요!"',
        '헤매버섯: "그럼 우리 같이 길 잃어 볼까요~"'
      ]
    },
    {
      title: '퇴거 최후통첩',
      lines: [
        '도장 주임: "이게 마지막 통고입니다!"',
        '집주인: "어머, 벌써 몇 번째 ‘마지막’이던가요?"',
        '도장 주임: "다음엔 타치바나 부장님이 직접 오십니다!"',
        '와구몬: "……높은 분이면 걸을 때라도 조용히 걸어 주려나?"'
      ]
    },
    {
      title: '타치바나 부장, 강림!',
      lines: [
        '타치바나 부장: "상당히 애를 먹여 주셨군요."',
        '집주인: "어머, 부장님. 차라도 한 잔 하실래요?"',
        '타치바나 부장: "사양하겠습니다. 이 건물은 반드시 비워 주셔야 합니다."',
        '집주인: "그렇다면 먼저 세입자들과 이야기를 나눠 보시죠."'
      ]
    },
    {
      title: '별난 하숙집의 마지막 날',
      lines: [
        '타치바나 부장: "정말로 이번이 끝입니다. 전원, 돌입!"',
        '요시다: "부장님! 저 이제 이 하숙집 정말 무서워요!"',
        '쿵쾅이: "……시끄러운 녀석들이군."',
        '집주인: "다들, 오늘만 조금 더 힘내 볼까요?"'
      ],
      note: '이 지하에는 우리가 꼭 지키고 싶은 일상이 있다.'
    }
  ];

  const STORY_ENDING_KO = {
    title: '안 나갔습니다!',
    lines: [
      '요시다: "부장님…… 이제 제발 돌아가요……"',
      '타치바나 부장: "……알겠습니다. 철거 계획은 전면 철회하죠."',
      '집주인: "어머나, 정말 다행이네요."',
      '와구몬: "……이제야 조용히 잘 수 있겠군."',
      '덜덜이: "해냈어요오오!!"',
      '쿵쾅이: "시끄러워!!!"',
      '그렇게 별난 하숙집에 다시 평화가 찾아왔다.',
      '조금 별난 세입자들과 조금 별난 집주인.',
      '지하의 일상은 오늘도 시끌벅적하다.',
      '『안 나가요!』　THE END',
      '© 2026 Tovrinea Studio'
    ]
  };

  const UNIT_ACT_KO = {
    '待機': '대기',
    '待機中': '대기 중',
    '睡眠': '수면 중',
    '睡眠 Zzz': '수면 중 Zzz',
    '満腹で睡眠 Zzz': '배불러서 낮잠 Zzz',
    '起床準備': '기상 준비',
    '起床準備…': '기상 준비…',
    'かみつき！': '와구와구!',
    '追跡': '추적',
    '追跡中': '추적 중',
    '帰宅・巡回': '귀가·순찰',
    '帰宅中': '귀가 중',
    '警報発動': '경보 발동!',
    '再発動待ち': '재발동 대기',
    '逃走中': '도주 중',
    '警報待機中': '경보 대기 중',
    '巡回中': '순찰 중',
    '巡回待機': '순찰 대기',
    '設備強化中': '설비 강화 중',
    '設備強化へ移動中': '설비 강화로 이동',
    '設備を強化中': '설비 강화 중…',
    '修理対象へ移動中': '수리하러 이동 중',
    '修理中': '수리 중…',
    '修理完了': '수리 완료!',
    'ドスン！範囲攻撃': '쿵쾅! 범위 공격',
    '敵を威嚇中': '적 위협 중',
    '敵に接近中': '적에게 접근 중',
    '音の方向へ移動中': '소리 쪽으로 이동',
    '周囲を警戒': '주변 경계 중',
    '見栄状態': '뽐내기 발동!',
    '見栄状態・追跡中': '뽐내며 추적 중',
    '通常攻撃': '일반 공격',
    '通常': '대기 중',
    '敵を誘導中': '적 유인 중',
    '誘導成功': '유인 성공!',
    '胞子発動': '포자 방출!'
  };

  const WAKE_REASON_KO = {
    '戦闘': '전투',
    '騒音装置': '소음 장치',
    '警報': '경보',
    '近くの業者': '근처 요원',
    '物音': '소리'
  };

  const MOGURU_EVENTS = {
    cant_dig: {
      ja: 'ここは掘れないみたいです……',
      en: 'Looks like we can’t dig here...',
      es: 'Parece que aquí no se puede cavar...',
      pt: 'Parece que não dá pra cavar aqui...',
      zh: '這裡好像挖不動耶……',
      ko: '여기는 팔 수 없는 것 같아요……'
    },
    room_created: {
      ja: 'これで新しい部屋ができました！',
      en: 'Hooray, a brand-new room!',
      es: '¡Genial, una habitación nueva!',
      pt: 'Oba, um quarto novinho!',
      zh: '太好了，新房間完成了！',
      ko: '드디어 새 방이 완성됐어요!'
    },
    resident_moved_in: {
      ja: 'どうぞ、よろしくお願いします！',
      en: 'Welcome to Wakeari Manor!',
      es: '¡Bienvenido a la Pensión Wakeari!',
      pt: 'Bem-vindo à Pensão Wakeari!',
      zh: '歡迎入住怪咖莊，請多多指教！',
      ko: '별난 하숙집에 오신 걸 환영해요!'
    },
    pak_nap: {
      ja: 'えっ、こんなときに寝るんですか！？',
      en: 'Wait—you’re napping NOW?!',
      es: '¡¿Espera, te duermes AHORA?!',
      pt: 'Ué, vai cochilar justo AGORA?!',
      zh: '欸！？竟然挑這種時候睡午覺！？',
      ko: '앗, 하필 지금 낮잠을 자나요?!'
    },
    bibi_alarm: {
      ja: 'ひゃっ！ また誰か来たんですか！？',
      en: 'Eek! More visitors already?!',
      es: '¡Ay! ¡¿Ya llegaron más visitas?!',
      pt: 'Ai! Já chegou mais visita?!',
      zh: '呀！又有誰來了嗎！？',
      ko: '으악! 또 누가 온 건가요?!'
    },
    dos_wake: {
      ja: 'お、起きたー！！',
      en: 'H-He’s awake!!',
      es: '¡¡S-se despertó!!',
      pt: 'E-Ele acordou!!',
      zh: '醒、醒過來了——！！',
      ko: '깨, 깨어났다——!!'
    },
    no_funds: {
      ja: 'あれっ、お金が足りない……',
      en: 'Uh-oh, we’re short on Funds...',
      es: 'Uy, nos faltan Fondos...',
      pt: 'Opa, faltou Caixa...',
      zh: '咦，管理費不夠了……',
      ko: '어라, 관리비가 모자라요……'
    },
    dig_ok: {
      ja: 'よいしょ、よいしょ！',
      en: 'Heave-ho, dig away!',
      es: '¡Ánimo, a cavar!',
      pt: 'Força, bora cavar!',
      zh: '嘿咻、嘿咻！',
      ko: '영차, 영차!'
    },
    wave_start: {
      ja: 'みんな、立ち退き業者が来ましたー！',
      en: 'Everyone, the eviction crew is here!',
      es: '¡Chicos, llegó la cuadrilla de desalojo!',
      pt: 'Pessoal, a equipe de despejo chegou!',
      zh: '大家注意，拆遷業者來了——！',
      ko: '여러분, 철거 업체가 왔어요——!'
    },
    win: {
      ja: 'やった！ 今日も守れました！',
      en: 'We did it! Safe for another day!',
      es: '¡Lo logramos! ¡A salvo otro día!',
      pt: 'Conseguimos! Salvos por hoje!',
      zh: '太棒了！今天也成功守住了！',
      ko: '해냈어요! 오늘도 무사히 지켜냈어요!'
    },
    lose: {
      ja: 'そ、そんなぁ……',
      en: 'N-No way...!',
      es: '¡N-no puede ser...!',
      pt: 'N-Não pode ser...!',
      zh: '怎、怎麼會這樣……',
      ko: '이, 이럴 수가……'
    },
    base: {
      ja: '今日から僕が大家さん……大丈夫かなぁ',
      en: 'I’m the landlord starting today... hope I can do this!',
      es: 'Desde hoy soy el casero... ¡espero poder con esto!',
      pt: 'A partir de hoje sou o síndico... tomara que dê certo!',
      zh: '今天起我就是房東了……真的沒問題嗎？',
      ko: '오늘부터 제가 집주인…… 잘 해낼 수 있을까요?'
    }
  };

  // --- Shell DOM Synchronization (index.html / desktop-game.html) ---
  function syncShellDocument() {
    if (typeof document === 'undefined') return;
    applyHtmlLang(currentLang);

    document.title = pick(
      '立ち退きません！ ～地下のわけあり荘～',
      "We Won't Move Out! ~The Quirky Basement Manor~",
      '¡No Nos Mudamos! ~La Pensión del Sótano~',
      'Não Vamos Sair! ~Pensão do Porão~',
      '絕不搬走！ ～地下怪咖莊～',
      '안 나가요! ~지하의 별난 하숙집~'
    );

    const setText = (id, jaText, enText, esText, ptText, zhText, koText) => {
      const el = document.getElementById(id);
      if (el) el.textContent = pick(jaText, enText, esText, ptText, zhText, koText);
    };
    const setAttr = (id, attr, jaVal, enVal, esVal, ptVal, zhVal, koVal) => {
      const el = document.getElementById(id);
      if (el) el.setAttribute(attr, pick(jaVal, enVal, esVal, ptVal, zhVal, koVal));
    };

    // Language cycle button in shell dock (ja -> en -> es -> pt-BR -> zh-TW -> ko-KR -> ja)
    const langBtn = document.getElementById('langToggleBtn');
    if (langBtn) {
      if (currentLang === 'ko-KR') {
        langBtn.innerHTML =
          '<span class="lang-pill">한국어</span><span class="lang-sep">/</span><span class="lang-alt">日本語</span><span class="lang-sep">/</span><span class="lang-alt">EN</span><span class="lang-sep">/</span><span class="lang-alt">ES</span><span class="lang-sep">/</span><span class="lang-alt">PT-BR</span><span class="lang-sep">/</span><span class="lang-alt">繁體</span>';
        langBtn.setAttribute('aria-label', '언어 변경 (한국어 / 日本語 / English / Español / PT-BR / 繁體中文)');
        langBtn.setAttribute('title', '언어 변경 → 日本語');
      } else if (currentLang === 'zh-TW') {
        langBtn.innerHTML =
          '<span class="lang-pill">繁體中文</span><span class="lang-sep">/</span><span class="lang-alt">한국어</span><span class="lang-sep">/</span><span class="lang-alt">日本語</span><span class="lang-sep">/</span><span class="lang-alt">EN</span><span class="lang-sep">/</span><span class="lang-alt">ES</span><span class="lang-sep">/</span><span class="lang-alt">PT-BR</span>';
        langBtn.setAttribute('aria-label', '切換語言（繁體中文／한국어／日本語／English／Español／PT-BR）');
        langBtn.setAttribute('title', '切換語言 → 한국어');
      } else if (currentLang === 'pt-BR') {
        langBtn.innerHTML =
          '<span class="lang-pill">PT-BR</span><span class="lang-sep">/</span><span class="lang-alt">繁體</span><span class="lang-sep">/</span><span class="lang-alt">한국어</span><span class="lang-sep">/</span><span class="lang-alt">日本語</span><span class="lang-sep">/</span><span class="lang-alt">EN</span><span class="lang-sep">/</span><span class="lang-alt">ES</span>';
        langBtn.setAttribute('aria-label', 'Trocar idioma (PT-BR / 繁體中文 / 한국어 / 日本語 / English / Español)');
        langBtn.setAttribute('title', 'Trocar idioma → 繁體中文');
      } else if (currentLang === 'es') {
        langBtn.innerHTML =
          '<span class="lang-pill">ES</span><span class="lang-sep">/</span><span class="lang-alt">PT-BR</span><span class="lang-sep">/</span><span class="lang-alt">繁體</span><span class="lang-sep">/</span><span class="lang-alt">한국어</span><span class="lang-sep">/</span><span class="lang-alt">日本語</span><span class="lang-sep">/</span><span class="lang-alt">EN</span>';
        langBtn.setAttribute('aria-label', 'Cambiar idioma (Español / PT-BR / 繁體中文 / 한국어 / 日本語 / English)');
        langBtn.setAttribute('title', 'Cambiar a Português (PT-BR)');
      } else if (currentLang === 'en') {
        langBtn.innerHTML =
          '<span class="lang-pill">EN</span><span class="lang-sep">/</span><span class="lang-alt">ES</span><span class="lang-sep">/</span><span class="lang-alt">PT-BR</span><span class="lang-sep">/</span><span class="lang-alt">繁體</span><span class="lang-sep">/</span><span class="lang-alt">한국어</span><span class="lang-sep">/</span><span class="lang-alt">日本語</span>';
        langBtn.setAttribute('aria-label', 'Switch language (English / Español / PT-BR / 繁體中文 / 한국어 / 日本語)');
        langBtn.setAttribute('title', 'Switch to Español');
      } else {
        langBtn.innerHTML =
          '<span class="lang-pill">日本語</span><span class="lang-sep">/</span><span class="lang-alt">EN</span><span class="lang-sep">/</span><span class="lang-alt">ES</span><span class="lang-sep">/</span><span class="lang-alt">PT-BR</span><span class="lang-sep">/</span><span class="lang-alt">繁體</span><span class="lang-sep">/</span><span class="lang-alt">한국어</span>';
        langBtn.setAttribute('aria-label', '言語切り替え (日本語 / English / Español / PT-BR / 繁體中文 / 한국어)');
        langBtn.setAttribute('title', 'Switch to English (英語)');
      }
    }

    setText('fsRecommendNote', '▲ 全画面プレイがおすすめ！', '▲ Fullscreen recommended!', '▲ ¡Mejor en pantalla completa!', '▲ Melhor em tela cheia!', '▲ 推薦使用全螢幕遊玩！', '▲ 전체 화면 플레이 추천!');
    const installSpan = document.querySelector('#installBtn span');
    if (installSpan) installSpan.textContent = pick('アプリとしてインストール', 'Install App', 'Instalar App', 'Instalar App', '安裝為應用程式', '앱으로 설치');
    setAttr('installBtn', 'aria-label', 'アプリとしてインストール', 'Install App', 'Instalar App', 'Instalar App', '安裝為應用程式', '앱으로 설치');

    const saveSpan = document.querySelector('#saveTransferBtn span');
    if (saveSpan) saveSpan.textContent = pick('💾 セーブ引き継ぎ', '💾 Save Backup', '💾 Respaldo', '💾 Backup', '💾 存檔備份', '💾 저장 백업');
    setAttr('saveTransferBtn', 'aria-label', 'セーブデータの書き出し・復元', 'Export / Restore Save Data', 'Exportar / Restaurar partida', 'Exportar / Restaurar save', '匯出／還原存檔資料', '저장 데이터 내보내기/복원');

    const updText = document.querySelector('#pwaUpdateBanner .pwa-update-text');
    if (updText) updText.textContent = pick('✨ 新しいバージョンが準備できました', '✨ A new version is ready', '✨ Hay una nueva versión lista', '✨ Nova versão disponível', '✨ 新版本已準備就緒', '✨ 새 버전이 준비되었습니다');
    setText('pwaUpdateApplyBtn', '今すぐ更新', 'Update Now', 'Actualizar', 'Atualizar', '立即更新', '지금 업데이트');
    setText('pwaUpdateLaterBtn', 'あとで', 'Later', 'Luego', 'Depois', '稍後再說', '나중에');

    const offSpan = document.querySelector('#offlineBadge span:last-child');
    if (offSpan) {
      offSpan.textContent = pick(
        'オフラインモード（保存済みデータでプレイ中）',
        'Offline Mode (Playing cached build)',
        'Modo sin conexión (versión guardada)',
        'Modo offline (jogando versão salva)',
        '離線模式（正使用已儲存的版本遊玩）',
        '오프라인 모드 (저장된 버전으로 플레이 중)'
      );
    }

    setText('rotateDismissBtn', 'このまま続ける', 'Continue Anyway', 'Seguir así', 'Continuar assim', '維持目前畫面繼續', '이대로 계속하기');

    // Fullscreen iOS Help Modal
    setText(
      'fsHelpTitle',
      'iPhone / iPad で全画面表示にする方法',
      'How to Play Fullscreen on iPhone / iPad',
      'Pantalla completa en iPhone / iPad',
      'Tela cheia no iPhone / iPad',
      '在 iPhone／iPad 上使用全螢幕的方法',
      'iPhone / iPad에서 전체 화면으로 플레이하는 방법'
    );
    const fsHelpCard = document.querySelector('#fullscreenHelpModal .fs-help-card');
    if (fsHelpCard) {
      const p = fsHelpCard.querySelector('p');
      if (p) {
        p.textContent = pick(
          'お使いのブラウザーは全画面APIに未対応のため、ホーム画面に追加して起動するとアドレスバーなしで全画面のように遊べます。',
          'Your browser does not support the Fullscreen API. Add this game to your Home Screen to launch it without browser bars.',
          'Tu navegador no admite pantalla completa directa. Añade el juego a la pantalla de inicio para abrirlo sin barras.',
          'Seu navegador não suporta tela cheia direta. Adicione o jogo à Tela de Início para abrir sem barras.',
          '您目前的瀏覽器不支援直接切換全螢幕。請將本遊戲加入主畫面後再開啟，即可隱藏網址列、像全螢幕一樣遊玩。',
          '현재 브라우저는 전체 화면 기능을 지원하지 않습니다. 홈 화면에 추가해 실행하면 주소창 없이 전체 화면처럼 플레이할 수 있습니다.'
        );
      }
      const ol = fsHelpCard.querySelector('.fs-help-steps');
      if (ol) {
        ol.innerHTML = pick(
          '<li>画面下部（または上部）の「共有」ボタンをタップ</li><li>「ホーム画面に追加」を選択して追加</li><li>ホーム画面の「わけあり荘」アイコンから起動</li>',
          '<li>Tap the <strong>Share</strong> button in Safari</li><li>Select <strong>Add to Home Screen</strong></li><li>Launch from the <strong>Wakeari Manor</strong> icon on your Home Screen</li>',
          '<li>Toca el botón <strong>Compartir</strong> en Safari</li><li>Selecciona <strong>Añadir a pantalla de inicio</strong></li><li>Ábrelo desde el ícono <strong>Pensión Wakeari</strong></li>',
          '<li>Toque no botão <strong>Compartilhar</strong> no Safari</li><li>Selecione <strong>Adicionar à Tela de Início</strong></li><li>Abra pelo ícone <strong>Pensão Wakeari</strong></li>',
          '<li>點選 Safari 畫面下方（或上方）的<strong>「分享」</strong>按鈕</li><li>選擇<strong>「加入主畫面」</strong>並確認新增</li><li>從主畫面點選<strong>「怪咖莊」</strong>圖示開啟遊戲</li>',
          '<li>Safari 하단(또는 상단)의 <strong>공유</strong> 버튼을 탭합니다</li><li><strong>홈 화면에 추가</strong>를 선택해 추가합니다</li><li>홈 화면의 <strong>별난 하숙집</strong> 아이콘으로 실행합니다</li>'
        );
      }
    }
    setText('fullscreenHelpClose', '通常表示のまま遊ぶ', 'Play in Normal View', 'Jugar en vista normal', 'Jogar no modo normal', '維持一般畫面遊玩', '일반 화면으로 플레이');
    setText('installHelpClose', 'とじる', 'Close', 'Cerrar', 'Fechar', '關閉', '닫기');

    // Save Transfer Modal
    setText(
      'saveModalTitle',
      '💾 セーブデータの引き継ぎ・バックアップ',
      '💾 Save Data Backup & Transfer',
      '💾 Respaldo y Transferencia',
      '💾 Backup e Transferência',
      '💾 存檔備份與轉移',
      '💾 저장 데이터 백업 및 이전'
    );
    const saveCard = document.querySelector('#saveTransferModal .save-card');
    if (saveCard) {
      const p = saveCard.querySelector('p');
      if (p) {
        p.textContent = pick(
          '進行状況・物語の解放記録・音量設定などをまとめて書き出し／復元できます。iPhone等でブラウザー版からホーム画面アプリ版へデータを移す際にもご利用ください。',
          'Export or restore your progress, unlocked chapters, audio settings, and language preference. Great for moving saves between browser and Home Screen app.',
          'Exporta o restaura tu progreso, capítulos, audio e idioma. Ideal para mover tu partida entre navegador y app instalada.',
          'Exporte ou restaure seu progresso, capítulos, áudio e idioma. Ótimo para mover o save entre o navegador e o app instalado.',
          '可一次匯出或還原遊戲進度、故事解鎖紀錄、音量與語言設定。在 iPhone 等裝置上從瀏覽器版轉移存檔到主畫面應用程式版時也非常實用。',
          '진행 상황, 스토리 해금 기록, 소리 및 언어 설정을 한꺼번에 내보내거나 복원할 수 있습니다. iPhone 등에서 브라우저 버전과 홈 화면 앱 사이에 데이터를 옮길 때도 유용합니다.'
        );
      }
      const h3s = saveCard.querySelectorAll('h3');
      if (h3s[0]) h3s[0].textContent = pick('1. 現在のセーブデータを書き出す', '1. Export Current Save Data', '1. Exportar partida actual', '1. Exportar save atual', '1. 匯出目前的存檔資料', '1. 현재 저장 데이터 내보내기');
      if (h3s[1]) h3s[1].textContent = pick('2. バックアップから復元する', '2. Restore from Backup', '2. Restaurar desde respaldo', '2. Restaurar de um backup', '2. 從備份資料還原', '2. 백업 데이터에서 복원하기');
    }
    setText('saveCopyBtn', 'コピーする', 'Copy', 'Copiar', 'Copiar', '複製', '복사하기');
    setText('saveDownloadBtn', 'ファイル保存 (.json)', 'Download (.json)', 'Descargar (.json)', 'Baixar (.json)', '下載檔案 (.json)', '파일 저장 (.json)');
    setAttr(
      'saveImportArea',
      'placeholder',
      'ここにバックアップデータ（JSON）を貼り付けるか、下のボタンからファイルを選択してください',
      'Paste your backup JSON here, or choose a file below',
      'Pega aquí tu respaldo JSON o elige un archivo abajo',
      'Cole aqui seu backup JSON ou escolha um arquivo abaixo',
      '請在此貼上備份資料（JSON），或點選下方按鈕選擇檔案',
      '여기에 백업 데이터(JSON)를 붙여넣거나 아래 버튼으로 파일을 선택해 주세요'
    );
    const fileLabel = document.querySelector('#saveTransferModal .save-file-label');
    if (fileLabel && fileLabel.firstChild && fileLabel.firstChild.nodeType === 3) {
      fileLabel.firstChild.nodeValue = pick('JSONファイルを選択\n          ', 'Choose JSON File\n          ', 'Elegir archivo JSON\n          ', 'Escolher arquivo JSON\n          ', '選擇 JSON 檔案\n          ', 'JSON 파일 선택\n          ');
    }
    setText('saveImportBtn', 'セーブデータを復元', 'Restore Save', 'Restaurar partida', 'Restaurar save', '還原存檔資料', '저장 데이터 복원');
    setText('saveModalClose', 'とじる', 'Close', 'Cerrar', 'Fechar', '關閉', '닫기');
  }

  applyHtmlLang(currentLang);

  return {
    STORAGE_KEY,
    SUPPORTED_LANGS,
    getLang: () => currentLang,
    isEn,
    isEs,
    isPt,
    isZh,
    isKo,
    setLang,
    toggleLang,
    onChange,
    pick,
    syncShellDocument,
    RESIDENTS_EN,
    ENEMIES_EN,
    EQUIPMENT_EN,
    STAGES_EN,
    STORY_CHAPTERS_EN,
    STORY_ENDING_EN,
    UNIT_ACT_EN,
    WAKE_REASON_EN,
    RESIDENTS_ES,
    ENEMIES_ES,
    EQUIPMENT_ES,
    STAGES_ES,
    STORY_CHAPTERS_ES,
    STORY_ENDING_ES,
    UNIT_ACT_ES,
    WAKE_REASON_ES,
    RESIDENTS_PT,
    ENEMIES_PT,
    EQUIPMENT_PT,
    STAGES_PT,
    STORY_CHAPTERS_PT,
    STORY_ENDING_PT,
    UNIT_ACT_PT,
    WAKE_REASON_PT,
    RESIDENTS_ZH,
    ENEMIES_ZH,
    EQUIPMENT_ZH,
    STAGES_ZH,
    STORY_CHAPTERS_ZH,
    STORY_ENDING_ZH,
    UNIT_ACT_ZH,
    WAKE_REASON_ZH,
    RESIDENTS_KO,
    ENEMIES_KO,
    EQUIPMENT_KO,
    STAGES_KO,
    STORY_CHAPTERS_KO,
    STORY_ENDING_KO,
    UNIT_ACT_KO,
    WAKE_REASON_KO,
    MOGURU_EVENTS
  };
})();
