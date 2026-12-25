/* Shared JA/EN localization engine & curated comedy-strategy translations for 立ち退きません！ ～地下のわけあり荘～ */
window.WakeariI18n = (() => {
  'use strict';

  const STORAGE_KEY = 'wakeari-lang-v1';
  const listeners = new Set();

  function normalizeLang(v) {
    return v === 'en' ? 'en' : 'ja';
  }

  function detectInitialLang() {
    try {
      const qs = new URLSearchParams(window.location.search || '');
      const qLang = qs.get('lang');
      if (qLang === 'en' || qLang === 'ja') return qLang;
    } catch {}
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'ja') return saved;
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
    return setLang(currentLang === 'en' ? 'ja' : 'en');
  }

  function onChange(fn) {
    if (typeof fn === 'function') listeners.add(fn);
    return () => listeners.delete(fn);
  }

  const isEn = () => currentLang === 'en';
  const pick = (ja, en) => (currentLang === 'en' ? en : ja);

  // Sync across iframe <-> shell and across tabs
  if (typeof window !== 'undefined') {
    window.addEventListener('message', (event) => {
      if (event.origin && window.location.origin && event.origin !== 'null' && event.origin !== window.location.origin) {
        return;
      }
      const data = event.data;
      if (data && data.type === 'wakeari-lang-change' && (data.lang === 'ja' || data.lang === 'en')) {
        setLang(data.lang, { persist: false, broadcast: false });
      }
    });
    window.addEventListener('storage', (event) => {
      if (event.key === STORAGE_KEY && (event.newValue === 'ja' || event.newValue === 'en')) {
        setLang(event.newValue, { persist: false, broadcast: false });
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
    { name: 'Rookie Orientation Gone Wrong', warning: 'Yoshida arrives in staggered groups of 3. Smart resident placement is key!' },
    { name: 'The Veteran Clocks In', warning: 'Veteran Gen enters behind Yoshida! He spots dangerous traps and dodges them.' },
    { name: 'Underground Survey, Please', warning: 'Surveyor Hakari arrives! He speeds up and guides nearby crew members.' },
    { name: 'Which Way Is the Shortcut?', warning: 'Watch out for both speed buffs and trap-dodging.' },
    { name: 'Use Your Field Judgment', warning: 'A mixed crew with multiple specialties is moving in.' },
    { name: 'Demolition Duty: Gonda', warning: 'Crusher Gonda arrives! A tough foe who smashes traps & devices.' },
    { name: 'How’s Construction Going?', warning: 'Trap-dodgers and device-smashers strike together!' },
    { name: 'Walls Are Just Decoration', warning: 'High-HP Gonda advances with Hakari’s speed support!' },
    { name: 'Chief Stamp’s Site Inspection', warning: 'Chief Stamp arrives! He boosts nearby allies’ attack & office work speed.' },
    { name: 'By End of Business Today', warning: 'A stacked squad with overlapping support buffs!' },
    { name: 'Mandatory Overtime, Everyone!', warning: 'Multiple waves are marching in back-to-back!' },
    { name: 'Final Eviction Notice', warning: 'Watch out for combined support buffs and trap evasion.' },
    { name: 'Director Tachibana’s Surprise Audit', warning: 'Boss alert: Director Tachibana! Spike-resistant and rallies his whole team.' },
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

  const MOGURU_EVENTS = {
    cant_dig: { ja: 'ここは掘れないみたいです……', en: 'Looks like we can’t dig here...' },
    room_created: { ja: 'これで新しい部屋ができました！', en: 'Hooray, a brand-new room!' },
    resident_moved_in: { ja: 'どうぞ、よろしくお願いします！', en: 'Welcome to Wakeari Manor!' },
    pak_nap: { ja: 'えっ、こんなときに寝るんですか！？', en: 'Wait—you’re napping NOW?!' },
    bibi_alarm: { ja: 'ひゃっ！ また誰か来たんですか！？', en: 'Eek! More visitors already?!' },
    dos_wake: { ja: 'お、起きたー！！', en: 'H-He’s awake!!' },
    no_funds: { ja: 'あれっ、お金が足りない……', en: 'Uh-oh, we’re short on Funds...' },
    dig_ok: { ja: 'よいしょ、よいしょ！', en: 'Heave-ho, dig away!' },
    wave_start: { ja: 'みんな、立ち退き業者が来ましたー！', en: 'Everyone, the eviction crew is here!' },
    win: { ja: 'やった！ 今日も守れました！', en: 'We did it! Safe for another day!' },
    lose: { ja: 'そ、そんなぁ……', en: 'N-No way...!' },
    base: { ja: '今日から僕が大家さん……大丈夫かなぁ', en: 'I’m the landlord starting today... hope I can do this!' }
  };

  // --- Shell DOM Synchronization (index.html / desktop-game.html) ---
  function syncShellDocument() {
    if (typeof document === 'undefined') return;
    const en = isEn();
    applyHtmlLang(currentLang);

    document.title = en
      ? "We Won't Move Out! ~The Quirky Basement Manor~"
      : '立ち退きません！ ～地下のわけあり荘～';

    const setText = (id, jaText, enText) => {
      const el = document.getElementById(id);
      if (el) el.textContent = en ? enText : jaText;
    };
    const setAttr = (id, attr, jaVal, enVal) => {
      const el = document.getElementById(id);
      if (el) el.setAttribute(attr, en ? enVal : jaVal);
    };

    // Language toggle button in shell
    const langBtn = document.getElementById('langToggleBtn');
    if (langBtn) {
      langBtn.innerHTML = en
        ? '<span class="lang-pill">EN</span><span class="lang-sep">/</span><span class="lang-alt">日本語</span>'
        : '<span class="lang-pill">日本語</span><span class="lang-sep">/</span><span class="lang-alt">EN</span>';
      langBtn.setAttribute('aria-label', en ? 'Switch language to Japanese' : '英語に切り替え (Switch to English)');
      langBtn.setAttribute('title', en ? 'Switch to Japanese (日本語)' : 'Switch to English (英語)');
    }

    setText('fsRecommendNote', '▲ 全画面プレイがおすすめ！', '▲ Fullscreen recommended!');
    const installSpan = document.querySelector('#installBtn span');
    if (installSpan) installSpan.textContent = en ? 'Install App' : 'アプリとしてインストール';
    setAttr('installBtn', 'aria-label', 'アプリとしてインストール', 'Install App');

    const saveSpan = document.querySelector('#saveTransferBtn span');
    if (saveSpan) saveSpan.textContent = en ? '💾 Save Backup' : '💾 セーブ引き継ぎ';
    setAttr('saveTransferBtn', 'aria-label', 'セーブデータの書き出し・復元', 'Export / Restore Save Data');

    const updText = document.querySelector('#pwaUpdateBanner .pwa-update-text');
    if (updText) updText.textContent = en ? '✨ A new version is ready' : '✨ 新しいバージョンが準備できました';
    setText('pwaUpdateApplyBtn', '今すぐ更新', 'Update Now');
    setText('pwaUpdateLaterBtn', 'あとで', 'Later');

    const offSpan = document.querySelector('#offlineBadge span:last-child');
    if (offSpan) offSpan.textContent = en ? 'Offline Mode (Playing cached build)' : 'オフラインモード（保存済みデータでプレイ中）';

    setText('rotateDismissBtn', 'このまま続ける', 'Continue Anyway');

    // Fullscreen iOS Help Modal
    setText('fsHelpTitle', 'iPhone / iPad で全画面表示にする方法', 'How to Play Fullscreen on iPhone / iPad');
    const fsHelpCard = document.querySelector('#fullscreenHelpModal .fs-help-card');
    if (fsHelpCard) {
      const p = fsHelpCard.querySelector('p');
      if (p) {
        p.textContent = en
          ? 'Your browser does not support the Fullscreen API. Add this game to your Home Screen to launch it without browser bars.'
          : 'お使いのブラウザーは全画面APIに未対応のため、ホーム画面に追加して起動するとアドレスバーなしで全画面のように遊べます。';
      }
      const ol = fsHelpCard.querySelector('.fs-help-steps');
      if (ol) {
        ol.innerHTML = en
          ? '<li>Tap the <strong>Share</strong> button in Safari</li><li>Select <strong>Add to Home Screen</strong></li><li>Launch from the <strong>Wakeari Manor</strong> icon on your Home Screen</li>'
          : '<li>画面下部（または上部）の「共有」ボタンをタップ</li><li>「ホーム画面に追加」を選択して追加</li><li>ホーム画面の「わけあり荘」アイコンから起動</li>';
      }
    }
    setText('fullscreenHelpClose', '通常表示のまま遊ぶ', 'Play in Normal View');
    setText('installHelpClose', 'とじる', 'Close');

    // Save Transfer Modal
    setText('saveModalTitle', '💾 セーブデータの引き継ぎ・バックアップ', '💾 Save Data Backup & Transfer');
    const saveCard = document.querySelector('#saveTransferModal .save-card');
    if (saveCard) {
      const p = saveCard.querySelector('p');
      if (p) {
        p.textContent = en
          ? 'Export or restore your progress, unlocked chapters, audio settings, and language preference. Great for moving saves between browser and Home Screen app.'
          : '進行状況・物語の解放記録・音量設定などをまとめて書き出し／復元できます。iPhone等でブラウザー版からホーム画面アプリ版へデータを移す際にもご利用ください。';
      }
      const h3s = saveCard.querySelectorAll('h3');
      if (h3s[0]) h3s[0].textContent = en ? '1. Export Current Save Data' : '1. 現在のセーブデータを書き出す';
      if (h3s[1]) h3s[1].textContent = en ? '2. Restore from Backup' : '2. バックアップから復元する';
    }
    setText('saveCopyBtn', 'コピーする', 'Copy');
    setText('saveDownloadBtn', 'ファイル保存 (.json)', 'Download (.json)');
    setAttr(
      'saveImportArea',
      'placeholder',
      'ここにバックアップデータ（JSON）を貼り付けるか、下のボタンからファイルを選択してください',
      'Paste your backup JSON here, or choose a file below'
    );
    const fileLabel = document.querySelector('#saveTransferModal .save-file-label');
    if (fileLabel && fileLabel.firstChild && fileLabel.firstChild.nodeType === 3) {
      fileLabel.firstChild.nodeValue = en ? 'Choose JSON File\n          ' : 'JSONファイルを選択\n          ';
    }
    setText('saveImportBtn', 'セーブデータを復元', 'Restore Save');
    setText('saveModalClose', 'とじる', 'Close');
  }

  applyHtmlLang(currentLang);

  return {
    STORAGE_KEY,
    getLang: () => currentLang,
    isEn,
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
    MOGURU_EVENTS
  };
})();
