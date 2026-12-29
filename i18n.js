/* Shared JA/EN/ES/PT-BR localization engine & curated comedy-strategy translations for 立ち退きません！ ～地下のわけあり荘～ */
window.WakeariI18n = (() => {
  'use strict';

  const STORAGE_KEY = 'wakeari-lang-v1';
  const SUPPORTED_LANGS = ['ja', 'en', 'es', 'pt-BR'];
  const listeners = new Set();

  function normalizeLang(v) {
    if (v === 'en' || v === 'es') return v;
    if (typeof v === 'string' && v.toLowerCase().startsWith('pt')) return 'pt-BR';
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
  const pick = (ja, en, es, pt) => {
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

  const MOGURU_EVENTS = {
    cant_dig: {
      ja: 'ここは掘れないみたいです……',
      en: 'Looks like we can’t dig here...',
      es: 'Parece que aquí no se puede cavar...',
      pt: 'Parece que não dá pra cavar aqui...'
    },
    room_created: {
      ja: 'これで新しい部屋ができました！',
      en: 'Hooray, a brand-new room!',
      es: '¡Genial, una habitación nueva!',
      pt: 'Oba, um quarto novinho!'
    },
    resident_moved_in: {
      ja: 'どうぞ、よろしくお願いします！',
      en: 'Welcome to Wakeari Manor!',
      es: '¡Bienvenido a la Pensión Wakeari!',
      pt: 'Bem-vindo à Pensão Wakeari!'
    },
    pak_nap: {
      ja: 'えっ、こんなときに寝るんですか！？',
      en: 'Wait—you’re napping NOW?!',
      es: '¡¿Espera, te duermes AHORA?!',
      pt: 'Ué, vai cochilar justo AGORA?!'
    },
    bibi_alarm: {
      ja: 'ひゃっ！ また誰か来たんですか！？',
      en: 'Eek! More visitors already?!',
      es: '¡Ay! ¡¿Ya llegaron más visitas?!',
      pt: 'Ai! Já chegou mais visita?!'
    },
    dos_wake: {
      ja: 'お、起きたー！！',
      en: 'H-He’s awake!!',
      es: '¡¡S-se despertó!!',
      pt: 'E-Ele acordou!!'
    },
    no_funds: {
      ja: 'あれっ、お金が足りない……',
      en: 'Uh-oh, we’re short on Funds...',
      es: 'Uy, nos faltan Fondos...',
      pt: 'Opa, faltou Caixa...'
    },
    dig_ok: {
      ja: 'よいしょ、よいしょ！',
      en: 'Heave-ho, dig away!',
      es: '¡Ánimo, a cavar!',
      pt: 'Força, bora cavar!'
    },
    wave_start: {
      ja: 'みんな、立ち退き業者が来ましたー！',
      en: 'Everyone, the eviction crew is here!',
      es: '¡Chicos, llegó la cuadrilla de desalojo!',
      pt: 'Pessoal, a equipe de despejo chegou!'
    },
    win: {
      ja: 'やった！ 今日も守れました！',
      en: 'We did it! Safe for another day!',
      es: '¡Lo logramos! ¡A salvo otro día!',
      pt: 'Conseguimos! Salvos por hoje!'
    },
    lose: {
      ja: 'そ、そんなぁ……',
      en: 'N-No way...!',
      es: '¡N-no puede ser...!',
      pt: 'N-Não pode ser...!'
    },
    base: {
      ja: '今日から僕が大家さん……大丈夫かなぁ',
      en: 'I’m the landlord starting today... hope I can do this!',
      es: 'Desde hoy soy el casero... ¡espero poder con esto!',
      pt: 'A partir de hoje sou o síndico... tomara que dê certo!'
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
      'Não Vamos Sair! ~Pensão do Porão~'
    );

    const setText = (id, jaText, enText, esText, ptText) => {
      const el = document.getElementById(id);
      if (el) el.textContent = pick(jaText, enText, esText, ptText);
    };
    const setAttr = (id, attr, jaVal, enVal, esVal, ptVal) => {
      const el = document.getElementById(id);
      if (el) el.setAttribute(attr, pick(jaVal, enVal, esVal, ptVal));
    };

    // Language cycle button in shell dock (ja -> en -> es -> pt-BR -> ja)
    const langBtn = document.getElementById('langToggleBtn');
    if (langBtn) {
      if (currentLang === 'pt-BR') {
        langBtn.innerHTML =
          '<span class="lang-pill">PT-BR</span><span class="lang-sep">/</span><span class="lang-alt">日本語</span><span class="lang-sep">/</span><span class="lang-alt">EN</span><span class="lang-sep">/</span><span class="lang-alt">ES</span>';
        langBtn.setAttribute('aria-label', 'Trocar idioma (Português / 日本語 / English / Español)');
        langBtn.setAttribute('title', 'Trocar idioma → 日本語');
      } else if (currentLang === 'es') {
        langBtn.innerHTML =
          '<span class="lang-pill">ES</span><span class="lang-sep">/</span><span class="lang-alt">PT-BR</span><span class="lang-sep">/</span><span class="lang-alt">日本語</span><span class="lang-sep">/</span><span class="lang-alt">EN</span>';
        langBtn.setAttribute('aria-label', 'Cambiar idioma (Español / PT-BR / 日本語 / English)');
        langBtn.setAttribute('title', 'Cambiar a Português (PT-BR)');
      } else if (currentLang === 'en') {
        langBtn.innerHTML =
          '<span class="lang-pill">EN</span><span class="lang-sep">/</span><span class="lang-alt">ES</span><span class="lang-sep">/</span><span class="lang-alt">PT-BR</span><span class="lang-sep">/</span><span class="lang-alt">日本語</span>';
        langBtn.setAttribute('aria-label', 'Switch language (English / Español / PT-BR / 日本語)');
        langBtn.setAttribute('title', 'Switch to Español');
      } else {
        langBtn.innerHTML =
          '<span class="lang-pill">日本語</span><span class="lang-sep">/</span><span class="lang-alt">EN</span><span class="lang-sep">/</span><span class="lang-alt">ES</span><span class="lang-sep">/</span><span class="lang-alt">PT-BR</span>';
        langBtn.setAttribute('aria-label', '言語切り替え (日本語 / English / Español / PT-BR)');
        langBtn.setAttribute('title', 'Switch to English (英語)');
      }
    }

    setText('fsRecommendNote', '▲ 全画面プレイがおすすめ！', '▲ Fullscreen recommended!', '▲ ¡Mejor en pantalla completa!', '▲ Melhor em tela cheia!');
    const installSpan = document.querySelector('#installBtn span');
    if (installSpan) installSpan.textContent = pick('アプリとしてインストール', 'Install App', 'Instalar App', 'Instalar App');
    setAttr('installBtn', 'aria-label', 'アプリとしてインストール', 'Install App', 'Instalar App', 'Instalar App');

    const saveSpan = document.querySelector('#saveTransferBtn span');
    if (saveSpan) saveSpan.textContent = pick('💾 セーブ引き継ぎ', '💾 Save Backup', '💾 Respaldo', '💾 Backup');
    setAttr('saveTransferBtn', 'aria-label', 'セーブデータの書き出し・復元', 'Export / Restore Save Data', 'Exportar / Restaurar partida', 'Exportar / Restaurar save');

    const updText = document.querySelector('#pwaUpdateBanner .pwa-update-text');
    if (updText) updText.textContent = pick('✨ 新しいバージョンが準備できました', '✨ A new version is ready', '✨ Hay una nueva versión lista', '✨ Nova versão disponível');
    setText('pwaUpdateApplyBtn', '今すぐ更新', 'Update Now', 'Actualizar', 'Atualizar');
    setText('pwaUpdateLaterBtn', 'あとで', 'Later', 'Luego', 'Depois');

    const offSpan = document.querySelector('#offlineBadge span:last-child');
    if (offSpan) {
      offSpan.textContent = pick(
        'オフラインモード（保存済みデータでプレイ中）',
        'Offline Mode (Playing cached build)',
        'Modo sin conexión (versión guardada)',
        'Modo offline (jogando versão salva)'
      );
    }

    setText('rotateDismissBtn', 'このまま続ける', 'Continue Anyway', 'Seguir así', 'Continuar assim');

    // Fullscreen iOS Help Modal
    setText(
      'fsHelpTitle',
      'iPhone / iPad で全画面表示にする方法',
      'How to Play Fullscreen on iPhone / iPad',
      'Pantalla completa en iPhone / iPad',
      'Tela cheia no iPhone / iPad'
    );
    const fsHelpCard = document.querySelector('#fullscreenHelpModal .fs-help-card');
    if (fsHelpCard) {
      const p = fsHelpCard.querySelector('p');
      if (p) {
        p.textContent = pick(
          'お使いのブラウザーは全画面APIに未対応のため、ホーム画面に追加して起動するとアドレスバーなしで全画面のように遊べます。',
          'Your browser does not support the Fullscreen API. Add this game to your Home Screen to launch it without browser bars.',
          'Tu navegador no admite pantalla completa directa. Añade el juego a la pantalla de inicio para abrirlo sin barras.',
          'Seu navegador não suporta tela cheia direta. Adicione o jogo à Tela de Início para abrir sem barras.'
        );
      }
      const ol = fsHelpCard.querySelector('.fs-help-steps');
      if (ol) {
        ol.innerHTML = pick(
          '<li>画面下部（または上部）の「共有」ボタンをタップ</li><li>「ホーム画面に追加」を選択して追加</li><li>ホーム画面の「わけあり荘」アイコンから起動</li>',
          '<li>Tap the <strong>Share</strong> button in Safari</li><li>Select <strong>Add to Home Screen</strong></li><li>Launch from the <strong>Wakeari Manor</strong> icon on your Home Screen</li>',
          '<li>Toca el botón <strong>Compartir</strong> en Safari</li><li>Selecciona <strong>Añadir a pantalla de inicio</strong></li><li>Ábrelo desde el ícono <strong>Pensión Wakeari</strong></li>',
          '<li>Toque no botão <strong>Compartilhar</strong> no Safari</li><li>Selecione <strong>Adicionar à Tela de Início</strong></li><li>Abra pelo ícone <strong>Pensão Wakeari</strong></li>'
        );
      }
    }
    setText('fullscreenHelpClose', '通常表示のまま遊ぶ', 'Play in Normal View', 'Jugar en vista normal', 'Jogar no modo normal');
    setText('installHelpClose', 'とじる', 'Close', 'Cerrar', 'Fechar');

    // Save Transfer Modal
    setText(
      'saveModalTitle',
      '💾 セーブデータの引き継ぎ・バックアップ',
      '💾 Save Data Backup & Transfer',
      '💾 Respaldo y Transferencia',
      '💾 Backup e Transferência'
    );
    const saveCard = document.querySelector('#saveTransferModal .save-card');
    if (saveCard) {
      const p = saveCard.querySelector('p');
      if (p) {
        p.textContent = pick(
          '進行状況・物語の解放記録・音量設定などをまとめて書き出し／復元できます。iPhone等でブラウザー版からホーム画面アプリ版へデータを移す際にもご利用ください。',
          'Export or restore your progress, unlocked chapters, audio settings, and language preference. Great for moving saves between browser and Home Screen app.',
          'Exporta o restaura tu progreso, capítulos, audio e idioma. Ideal para mover tu partida entre navegador y app instalada.',
          'Exporte ou restaure seu progresso, capítulos, áudio e idioma. Ótimo para mover o save entre o navegador e o app instalado.'
        );
      }
      const h3s = saveCard.querySelectorAll('h3');
      if (h3s[0]) h3s[0].textContent = pick('1. 現在のセーブデータを書き出す', '1. Export Current Save Data', '1. Exportar partida actual', '1. Exportar save atual');
      if (h3s[1]) h3s[1].textContent = pick('2. バックアップから復元する', '2. Restore from Backup', '2. Restaurar desde respaldo', '2. Restaurar de um backup');
    }
    setText('saveCopyBtn', 'コピーする', 'Copy', 'Copiar', 'Copiar');
    setText('saveDownloadBtn', 'ファイル保存 (.json)', 'Download (.json)', 'Descargar (.json)', 'Baixar (.json)');
    setAttr(
      'saveImportArea',
      'placeholder',
      'ここにバックアップデータ（JSON）を貼り付けるか、下のボタンからファイルを選択してください',
      'Paste your backup JSON here, or choose a file below',
      'Pega aquí tu respaldo JSON o elige un archivo abajo',
      'Cole aqui seu backup JSON ou escolha um arquivo abaixo'
    );
    const fileLabel = document.querySelector('#saveTransferModal .save-file-label');
    if (fileLabel && fileLabel.firstChild && fileLabel.firstChild.nodeType === 3) {
      fileLabel.firstChild.nodeValue = pick('JSONファイルを選択\n          ', 'Choose JSON File\n          ', 'Elegir archivo JSON\n          ', 'Escolher arquivo JSON\n          ');
    }
    setText('saveImportBtn', 'セーブデータを復元', 'Restore Save', 'Restaurar partida', 'Restaurar save');
    setText('saveModalClose', 'とじる', 'Close', 'Cerrar', 'Fechar');
  }

  applyHtmlLang(currentLang);

  return {
    STORAGE_KEY,
    SUPPORTED_LANGS,
    getLang: () => currentLang,
    isEn,
    isEs,
    isPt,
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
    MOGURU_EVENTS
  };
})();
