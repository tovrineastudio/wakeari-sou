/* Beginner's animated step-by-step guide, replay dock, and Stage 1 board coach for 立ち退きません！ */
const WakeariGuide = (() => {
  'use strict';

  const SEEN_KEY = 'wakeari-guide-seen-v1';
  const COACH_KEY = 'wakeari-stage1-coach-v1';
  const W = 20, H = 12, ENTRY = 5 * W, OFFICE = 5 * W + (W - 2);

  let seen = false;
  let coachDismissed = false;
  try {
    seen = localStorage.getItem(SEEN_KEY) === '1';
    coachDismissed = localStorage.getItem(COACH_KEY) === 'dismissed';
  } catch {}

  function saveSeen() {
    seen = true;
    try { localStorage.setItem(SEEN_KEY, '1'); } catch {}
  }

  function saveCoachDismissed(val) {
    coachDismissed = !!val;
    try {
      if (coachDismissed) localStorage.setItem(COACH_KEY, 'dismissed');
      else localStorage.removeItem(COACH_KEY);
    } catch {}
  }

  function clickSfx() {
    if (typeof WakeariAudio !== 'undefined' && WakeariAudio.playSfx) {
      WakeariAudio.playSfx('ui_click');
    }
  }

  const getLang = () => (typeof window !== 'undefined' && window.WakeariI18n ? window.WakeariI18n.getLang() : 'ja');
  const isEn = () => getLang() === 'en';
  const isEs = () => getLang() === 'es';
  const isPt = () => getLang() === 'pt-BR';
  const isZh = () => getLang() === 'zh-TW';
  const isKo = () => getLang() === 'ko-KR';
  const t = (ja, en, es, pt, zh, ko) =>
    typeof window !== 'undefined' && window.WakeariI18n && window.WakeariI18n.pick
      ? window.WakeariI18n.pick(ja, en, es, pt, zh, ko)
      : isKo() && ko != null ? ko : isZh() && zh != null ? zh : isPt() && pt != null ? pt : isEs() && es != null ? es : isEn() ? en : ja;

  const STEPS_JA = [
    {
      tabLabel: '1. ルール',
      title: '地下のわけあり荘を守り抜こう！',
      caption: '左の入口から来る業者を、右の管理室に着く前（作業ゲージ100%前）に全員撃退しよう',
      visual: () => `
        <div class="gv-grid" aria-hidden="true">
          <div class="gv-tile entry"><img src="assets/tiles/tile_entrance(1).png" alt="" onerror="this.style.display='none'"></div>
          <div class="gv-tile floor">
            <span class="gv-walker is-marching"><img src="assets/enemies/enemy_yoshida.png" alt="" onerror="this.textContent='👷'"></span>
          </div>
          <div class="gv-tile floor">
            <img src="assets/traps/trap_spike.png" alt="" onerror="this.textContent='📌'">
            <span class="gv-pop">-20</span>
          </div>
          <div class="gv-tile room"><img src="assets/characters/pakuzo.png" alt="" onerror="this.textContent='🍖'"></div>
          <div class="gv-tile floor"></div>
          <div class="gv-tile office"><img src="assets/tiles/tile_office(1).png" alt="" onerror="this.style.display='none'"></div>
        </div>
        <div class="gv-meter" aria-hidden="true">
          <span>管理室の作業</span>
          <span class="gv-meter-bar"><i></i></span>
          <span>100%で敗北</span>
        </div>
      `,
      points: [
        '左端の<strong>入口（🚪）</strong>から侵入する立ち退き業者を、右端の<strong>管理室（📜）</strong>に到達・占拠される前に全員撃退すれば防衛成功です。',
        '業者が管理室に到着して作業が進み、画面上部の「<strong>管理室の作業</strong>」ゲージが<strong>100%</strong>になると敗北になります。',
        '各ステージは「<strong>構築フェーズ（掘削・配置）</strong>」と「<strong>侵攻フェーズ（自動戦闘）</strong>」の2段階で進みます（全15話）。'
      ],
      tip: '最初は管理費150からスタート！ 業者を撃退したり防衛に成功すると管理費が増えます。'
    },
    {
      tabLabel: '2. 掘る',
      title: 'ステップ①：「掘る」を選んで道をつなぐ',
      caption: '「掘る」タブ →「1マス掘る」を選び、床に隣接する茶色の壁をタップして通路を開通！',
      visual: () => `
        <div class="gv-row" aria-hidden="true">
          <div class="gv-tabs">
            <span class="gv-tab is-picked">⛏ 掘る</span>
            <span class="gv-tab">🏠 住まい</span>
            <span class="gv-tab">🪤 罠</span>
          </div>
          <span class="gv-arrow">→</span>
          <span class="gv-tool is-picked"><img src="assets/icons/icon_dig.png" alt="" onerror="this.style.display='none'">1マス掘る (-5)</span>
        </div>
        <div class="gv-grid" aria-hidden="true">
          <div class="gv-tile entry"><img src="assets/tiles/tile_entrance(1).png" alt="" onerror="this.style.display='none'"></div>
          <div class="gv-tile floor"></div>
          <div class="gv-tile wall is-dig-anim is-green"><span class="gv-hand">👆</span></div>
          <div class="gv-tile wall is-dig-anim"></div>
          <div class="gv-tile bedrock" title="岩盤"></div>
          <div class="gv-tile office"><img src="assets/tiles/tile_office(1).png" alt="" onerror="this.style.display='none'"></div>
        </div>
      `,
      points: [
        '右の道具箱で「<strong>掘る</strong>」タブ →「<strong>1マス掘る</strong>（管理費5）」を選び、床や入口・管理室に隣接する壁をタップします。',
        '<strong>入口から管理室まで通路がつながっていないと、侵攻を開始できません。</strong>',
        '灰色の<strong>硬い岩盤</strong>やマップ外周のフチは掘れません（岩盤破壊は第6話で解放）。間違えたら「<strong>埋め戻す</strong>（+5）」で戻せます。'
      ],
      tip: 'まずは岩盤を避けながら、入口から管理室まで1本の道をつないでみましょう！'
    },
    {
      tabLabel: '3. 住まい',
      title: 'ステップ②：「住まい」を選んで住人を配置',
      caption: '「住まい」タブから住人を選び、緑枠が出る3×3空き床の「左上マス」をタップ！',
      visual: () => `
        <div class="gv-row" aria-hidden="true">
          <div class="gv-tabs">
            <span class="gv-tab">⛏ 掘る</span>
            <span class="gv-tab is-picked">🏠 住まい</span>
            <span class="gv-tab">🪤 罠</span>
          </div>
          <span class="gv-arrow">→</span>
          <span class="gv-tool is-picked"><img src="assets/characters/pakuzo.png" alt="" onerror="this.style.display='none'">パクゾー (3×3)</span>
        </div>
        <div class="gv-row" aria-hidden="true">
          <div class="gv-grid gv-grid-3x3">
            <div class="gv-tile floor is-room-anim is-green"><span class="gv-hand">👆</span></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
            <div class="gv-tile floor is-room-anim is-green"><img src="assets/characters/pakuzo.png" alt="" onerror="this.textContent='🍖'"></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
          </div>
          <div class="gv-tool"><img src="assets/characters/bibirine.png" alt="" onerror="this.style.display='none'">ビビリーヌ (20)</div>
        </div>
      `,
      points: [
        '「<strong>住まい</strong>」タブで住人を選び、必要な広さがある空き床の<strong>左上マス</strong>をタップすると部屋ごと入居できます（初期マップに3×3空き床が3か所あります）。',
        '第1話の仲間：近接攻撃の<strong>パクゾー</strong>（3×3・費用25／3回噛むと3秒昼寝）と、警報で味方を強化する<strong>ビビリーヌ</strong>（3×3・費用20）。第2話では5×4の<strong>ドスンガ</strong>も解放！',
        '構築中は<strong>盤面の住人（部屋）をクリックして別の空き床をクリック</strong>（または「引っ越し」）すれば無料で自由に移動できます。「<strong>退去</strong>」は入居費用を全額返還します。'
      ],
      tip: '緑色の枠が出れば配置OK！ 黄色は広さや管理費不足、赤色は障害物ありのサインです。'
    },
    {
      tabLabel: '4. 罠',
      title: 'ステップ③：「罠」を選んで通路に設置',
      caption: '「罠」タブからトゲ罠・騒音装置を選び、掘った通常の通路マスをタップ！',
      visual: () => `
        <div class="gv-row" aria-hidden="true">
          <div class="gv-tabs">
            <span class="gv-tab">⛏ 掘る</span>
            <span class="gv-tab">🏠 住まい</span>
            <span class="gv-tab is-picked">🪤 罠</span>
          </div>
          <span class="gv-arrow">→</span>
          <span class="gv-tool is-picked"><img src="assets/traps/trap_spike.png" alt="" onerror="this.style.display='none'">トゲ罠 (15)</span>
          <span class="gv-tool"><img src="assets/traps/trap_noise.png" alt="" onerror="this.style.display='none'">騒音装置 (15)</span>
        </div>
        <div class="gv-grid" aria-hidden="true">
          <div class="gv-tile entry"><img src="assets/tiles/tile_entrance(1).png" alt="" onerror="this.style.display='none'"></div>
          <div class="gv-tile floor"><span class="gv-walker is-marching"><img src="assets/enemies/enemy_yoshida.png" alt="" onerror="this.textContent='👷'"></span></div>
          <div class="gv-tile floor is-green">
            <img src="assets/traps/trap_spike.png" alt="" onerror="this.textContent='📌'">
            <span class="gv-hand">👆</span>
          </div>
          <div class="gv-tile floor">
            <img src="assets/traps/trap_noise.png" alt="" onerror="this.textContent='🔔'">
            <span class="gv-pop">-5</span>
          </div>
          <div class="gv-tile floor"></div>
          <div class="gv-tile office"><img src="assets/tiles/tile_office(1).png" alt="" onerror="this.style.display='none'"></div>
        </div>
      `,
      points: [
        '「<strong>罠</strong>」タブから設備を選び、住人の部屋・入口・管理室ではない<strong>通常の空き床（通路）</strong>をタップして設置します。',
        '<strong>トゲ罠</strong>（15）は踏んだ敵に20ダメージ、<strong>騒音装置</strong>（15）は範囲ダメージ5＋周囲のドスンガを起こします（第4話以降で新たな罠も解放）。',
        '構築中は<strong>盤面の罠をクリックして別の空き床をクリック</strong>すれば無料で移動できます。「<strong>設備撤去</strong>」で未使用の設備を外せば、<strong>購入費用が全額戻ります</strong>。'
      ],
      tip: 'まずは業者が必ず通る通路に「トゲ罠」を1つ置くだけでも大きく削れますよ！'
    },
    {
      tabLabel: '5. 敵対策',
      title: '予想進路と敵の特性を見て迎え撃とう！',
      caption: '「予想進路 ON」で業者のルートを水色で確認。敵のタイプに合わせて配置を工夫しよう',
      visual: () => `
        <div class="gv-grid" aria-hidden="true">
          <div class="gv-tile entry"><img src="assets/tiles/tile_entrance(1).png" alt="" onerror="this.style.display='none'"></div>
          <div class="gv-tile floor is-route"></div>
          <div class="gv-tile floor is-route"><img src="assets/traps/trap_spike.png" alt="" onerror="this.textContent='📌'"></div>
          <div class="gv-tile floor is-route"></div>
          <div class="gv-tile room"><img src="assets/characters/bibirine.png" alt="" onerror="this.textContent='🐰'"></div>
          <div class="gv-tile office"><img src="assets/tiles/tile_office(1).png" alt="" onerror="this.style.display='none'"></div>
        </div>
        <div class="gv-enemy-cards" aria-hidden="true">
          <div class="gv-enemy-mini"><img src="assets/enemies/enemy_yoshida.png" alt="" onerror="this.style.display='none'"><div><strong>ヨシダ(1話〜)</strong><br>右折優先で進行</div></div>
          <div class="gv-enemy-mini"><img src="assets/enemies/enemy_gen.png" alt="" onerror="this.style.display='none'"><div><strong>ゲン(3話〜)</strong><br>トゲ・穴を回避</div></div>
          <div class="gv-enemy-mini"><img src="assets/enemies/enemy_gonda.png" alt="" onerror="this.style.display='none'"><div><strong>権田(7話〜)</strong><br>設備を破壊する</div></div>
        </div>
      `,
      points: [
        '道具箱の「<strong>予想進路 ON/OFF</strong>」（罠を選ぶと自動ON）で、業者が通りやすいルートが水色で表示されます。',
        '住人の<strong>索敵範囲（黄色）</strong>や罠を予想進路に重ねると、効率よくダメージを与えられます。',
        'ステージが進むと、罠を見抜く<strong>ゲン</strong>や設備を壊す<strong>権田</strong>などが登場します。右下の「<strong>次の立ち退き業者</strong>」予報を確認して備えましょう。'
      ],
      tip: '一本道だけでなく少し遠回りに掘ると、住人や罠が攻撃する時間を稼げます！'
    },
    {
      tabLabel: '6. 戦闘',
      title: '準備ができたら立ち退き業者を迎え撃とう！',
      caption: '下の「立ち退き業者を迎える」で戦闘開始！ 敗北しても配置を直して何度でも再挑戦可能',
      visual: () => `
        <div class="gv-row" aria-hidden="true">
          <span class="gv-start-btn" style="position:relative">📣 立ち退き業者を迎える<span class="gv-hand">👆</span></span>
        </div>
        <div class="gv-row" aria-hidden="true">
          <span class="gv-tool"><img src="assets/icons/icon_pause.png" alt="" onerror="this.style.display='none'">一時停止</span>
          <span class="gv-tool">▶ ×1</span>
          <span class="gv-tool">▶▶ ×2</span>
          <span class="gv-tool" style="position:relative"><img src="assets/icons/icon_money.png" alt="" onerror="this.style.display='none'">忘れ物回収<span class="gv-pop is-gold">+10</span></span>
        </div>
      `,
      points: [
        '<strong>住人1人以上</strong>＆<strong>入口〜管理室の通路開通</strong>ができたら、画面下の「<strong>📣 立ち退き業者を迎える</strong>」ボタンで防衛開始です！',
        '戦闘中は住人と罠が自動で動きます。マップ上部のボタンで<strong>一時停止</strong>や速度切替（<strong>×1 / ×2</strong>）が使えます。',
        '負けても結果画面の「<strong>配置を変更して再挑戦</strong>」で侵攻直前からやり直せます。右上の「<strong>📖 遊び方</strong>」からいつでもこのガイドを開けます！'
      ],
      tip: '準備はOK！ まずはステージ1の盤面で「掘る → 住まい → 罠」を試してみましょう！'
    }
  ];

  const STEPS_EN = [
    {
      tabLabel: '1. Rules',
      title: 'Defend Wakeari Basement Manor!',
      caption: 'Stop the eviction crew coming from the left Entry before they fill the Office gauge on the right to 100%',
      visual: () => `
        <div class="gv-grid" aria-hidden="true">
          <div class="gv-tile entry"><img src="assets/tiles/tile_entrance(1).png" alt="" onerror="this.style.display='none'"></div>
          <div class="gv-tile floor">
            <span class="gv-walker is-marching"><img src="assets/enemies/enemy_yoshida.png" alt="" onerror="this.textContent='👷'"></span>
          </div>
          <div class="gv-tile floor">
            <img src="assets/traps/trap_spike.png" alt="" onerror="this.textContent='📌'">
            <span class="gv-pop">-20</span>
          </div>
          <div class="gv-tile room"><img src="assets/characters/pakuzo.png" alt="" onerror="this.textContent='🍖'"></div>
          <div class="gv-tile floor"></div>
          <div class="gv-tile office"><img src="assets/tiles/tile_office(1).png" alt="" onerror="this.style.display='none'"></div>
        </div>
        <div class="gv-meter" aria-hidden="true">
          <span>Office Progress</span>
          <span class="gv-meter-bar"><i></i></span>
          <span>100% = Evicted</span>
        </div>
      `,
      points: [
        'Defeat every eviction worker entering from the left <strong>Entry (🚪)</strong> before they reach and take over the <strong>Office (📜)</strong> on the right.',
        'When enemies work inside the Office, the top <strong>Office Progress</strong> bar fills up. Reaching <strong>100%</strong> means defeat.',
        'Each of the 15 chapters alternates between <strong>Build Phase</strong> (dig & place) and <strong>Raid Phase</strong> (auto-battle).'
      ],
      tip: 'You start with 150 Funds! Defeating enemies and clearing chapters earns more Funds.'
    },
    {
      tabLabel: '2. Dig',
      title: 'Step 1: Pick "Dig" and Connect the Path',
      caption: 'Open the "Dig" tab → pick "Dig 1 Tile", then tap brown walls next to open floor!',
      visual: () => `
        <div class="gv-row" aria-hidden="true">
          <div class="gv-tabs">
            <span class="gv-tab is-picked">⛏ Dig</span>
            <span class="gv-tab">🏠 Homes</span>
            <span class="gv-tab">🪤 Traps</span>
          </div>
          <span class="gv-arrow">→</span>
          <span class="gv-tool is-picked"><img src="assets/icons/icon_dig.png" alt="" onerror="this.style.display='none'">Dig 1 Tile (-5)</span>
        </div>
        <div class="gv-grid" aria-hidden="true">
          <div class="gv-tile entry"><img src="assets/tiles/tile_entrance(1).png" alt="" onerror="this.style.display='none'"></div>
          <div class="gv-tile floor"></div>
          <div class="gv-tile wall is-dig-anim is-green"><span class="gv-hand">👆</span></div>
          <div class="gv-tile wall is-dig-anim"></div>
          <div class="gv-tile bedrock" title="Bedrock"></div>
          <div class="gv-tile office"><img src="assets/tiles/tile_office(1).png" alt="" onerror="this.style.display='none'"></div>
        </div>
      `,
      points: [
        'In the right Toolbox, pick the <strong>Dig</strong> tab → <strong>Dig 1 Tile</strong> (5 Funds) and tap walls adjacent to floor, Entry, or Office.',
        '<strong>A connected corridor from Entry to Office is required before a raid can begin.</strong>',
        'Gray <strong>Bedrock</strong> and map borders can’t be dug (Break Bedrock unlocks in Ch. 6). Use <strong>Fill Back (+5)</strong> to undo mistakes.'
      ],
      tip: 'Start by weaving around the Bedrock to connect Entry and Office!'
    },
    {
      tabLabel: '3. Homes',
      title: 'Step 2: Pick "Homes" and Move Residents In',
      caption: 'Select a resident in "Homes", then tap the top-left tile of an open 3×3 green zone!',
      visual: () => `
        <div class="gv-row" aria-hidden="true">
          <div class="gv-tabs">
            <span class="gv-tab">⛏ Dig</span>
            <span class="gv-tab is-picked">🏠 Homes</span>
            <span class="gv-tab">🪤 Traps</span>
          </div>
          <span class="gv-arrow">→</span>
          <span class="gv-tool is-picked"><img src="assets/characters/pakuzo.png" alt="" onerror="this.style.display='none'">Chompo (3×3)</span>
        </div>
        <div class="gv-row" aria-hidden="true">
          <div class="gv-grid gv-grid-3x3">
            <div class="gv-tile floor is-room-anim is-green"><span class="gv-hand">👆</span></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
            <div class="gv-tile floor is-room-anim is-green"><img src="assets/characters/pakuzo.png" alt="" onerror="this.textContent='🍖'"></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
          </div>
          <div class="gv-tool"><img src="assets/characters/bibirine.png" alt="" onerror="this.style.display='none'">Jitterina (20)</div>
        </div>
      `,
      points: [
        'Pick a resident in the <strong>Homes</strong> tab and tap the <strong>top-left tile</strong> of a wide enough open floor (the map starts with three 3×3 pads).',
        'Chapter 1 allies: melee fighter <strong>Chompo</strong> (3×3, 25 Funds; naps 3s after 3 bites) and alarm supporter <strong>Jitterina</strong> (3×3, 20 Funds). 5×4 powerhouse <strong>Thumpga</strong> joins in Ch. 2!',
        'During Build Phase, click any resident’s room and then another open spot to <strong>relocate for free</strong>. <strong>Move Out</strong> refunds 100% of their move-in cost.'
      ],
      tip: 'Green means ready to place! Yellow means not enough space or Funds; red means blocked.'
    },
    {
      tabLabel: '4. Traps',
      title: 'Step 3: Pick "Traps" and Rig the Hallways',
      caption: 'Select Spike Trap or Noise Maker in "Traps" and tap a regular hallway tile!',
      visual: () => `
        <div class="gv-row" aria-hidden="true">
          <div class="gv-tabs">
            <span class="gv-tab">⛏ Dig</span>
            <span class="gv-tab">🏠 Homes</span>
            <span class="gv-tab is-picked">🪤 Traps</span>
          </div>
          <span class="gv-arrow">→</span>
          <span class="gv-tool is-picked"><img src="assets/traps/trap_spike.png" alt="" onerror="this.style.display='none'">Spike Trap (15)</span>
          <span class="gv-tool"><img src="assets/traps/trap_noise.png" alt="" onerror="this.style.display='none'">Noise Maker (15)</span>
        </div>
        <div class="gv-grid" aria-hidden="true">
          <div class="gv-tile entry"><img src="assets/tiles/tile_entrance(1).png" alt="" onerror="this.style.display='none'"></div>
          <div class="gv-tile floor"><span class="gv-walker is-marching"><img src="assets/enemies/enemy_yoshida.png" alt="" onerror="this.textContent='👷'"></span></div>
          <div class="gv-tile floor is-green">
            <img src="assets/traps/trap_spike.png" alt="" onerror="this.textContent='📌'">
            <span class="gv-hand">👆</span>
          </div>
          <div class="gv-tile floor">
            <img src="assets/traps/trap_noise.png" alt="" onerror="this.textContent='🔔'">
            <span class="gv-pop">-5</span>
          </div>
          <div class="gv-tile floor"></div>
          <div class="gv-tile office"><img src="assets/tiles/tile_office(1).png" alt="" onerror="this.style.display='none'"></div>
        </div>
      `,
      points: [
        'Pick a device in the <strong>Traps</strong> tab and tap any <strong>normal hallway floor tile</strong> (outside rooms, Entry, and Office).',
        '<strong>Spike Trap</strong> (15) deals 20 DMG on contact; <strong>Noise Maker</strong> (15) deals 5 AoE DMG and wakes nearby Thumpga (more traps unlock from Ch. 4+).',
        'Click any placed trap during Build Phase to <strong>move it for free</strong>. Removing an unused trap via <strong>Remove Trap</strong> gives a <strong>full refund</strong>.'
      ],
      tip: 'Even a single Spike Trap on a must-walk corridor softens up the crew big time!'
    },
    {
      tabLabel: '5. Counter',
      title: 'Check Expected Routes & Crew Traits!',
      caption: 'Toggle "Show Route ON" to preview light-blue paths and counter each worker’s specialty',
      visual: () => `
        <div class="gv-grid" aria-hidden="true">
          <div class="gv-tile entry"><img src="assets/tiles/tile_entrance(1).png" alt="" onerror="this.style.display='none'"></div>
          <div class="gv-tile floor is-route"></div>
          <div class="gv-tile floor is-route"><img src="assets/traps/trap_spike.png" alt="" onerror="this.textContent='📌'"></div>
          <div class="gv-tile floor is-route"></div>
          <div class="gv-tile room"><img src="assets/characters/bibirine.png" alt="" onerror="this.textContent='🐰'"></div>
          <div class="gv-tile office"><img src="assets/tiles/tile_office(1).png" alt="" onerror="this.style.display='none'"></div>
        </div>
        <div class="gv-enemy-cards" aria-hidden="true">
          <div class="gv-enemy-mini"><img src="assets/enemies/enemy_yoshida.png" alt="" onerror="this.style.display='none'"><div><strong>Yoshida (Ch.1+)</strong><br>Turns right first</div></div>
          <div class="gv-enemy-mini"><img src="assets/enemies/enemy_gen.png" alt="" onerror="this.style.display='none'"><div><strong>Gen (Ch.3+)</strong><br>Dodges spikes/pits</div></div>
          <div class="gv-enemy-mini"><img src="assets/enemies/enemy_gonda.png" alt="" onerror="this.style.display='none'"><div><strong>Gonda (Ch.7+)</strong><br>Smashes devices</div></div>
        </div>
      `,
      points: [
        'Use <strong>Show Route ON/OFF</strong> (auto-enabled when choosing traps) to preview the crew’s likely paths in light blue.',
        'Overlap residents’ <strong>detection zones (yellow)</strong> and traps along the blue path for maximum damage.',
        'Later chapters introduce trap-dodger <strong>Gen</strong> and device-smasher <strong>Gonda</strong>. Always check the <strong>Incoming Eviction Crew</strong> forecast at bottom-right.'
      ],
      tip: 'Digging a winding detour buys your residents and traps way more time to strike!'
    },
    {
      tabLabel: '6. Battle',
      title: 'Ready? Bring On the Eviction Crew!',
      caption: 'Hit "Bring On the Crew!" below to start! Even if you lose, you can tweak and retry anytime',
      visual: () => `
        <div class="gv-row" aria-hidden="true">
          <span class="gv-start-btn" style="position:relative">📣 Bring On the Crew!<span class="gv-hand">👆</span></span>
        </div>
        <div class="gv-row" aria-hidden="true">
          <span class="gv-tool"><img src="assets/icons/icon_pause.png" alt="" onerror="this.style.display='none'">Pause</span>
          <span class="gv-tool">▶ ×1</span>
          <span class="gv-tool">▶▶ ×2</span>
          <span class="gv-tool" style="position:relative"><img src="assets/icons/icon_money.png" alt="" onerror="this.style.display='none'">Lost &amp; Found<span class="gv-pop is-gold">+10</span></span>
        </div>
      `,
      points: [
        'Once you have <strong>at least 1 resident</strong> and a <strong>path from Entry to Office</strong>, hit <strong>📣 Bring On the Crew!</strong> to start!',
        'Residents and traps fight automatically. Use the buttons above the map to <strong>Pause</strong> or switch speed (<strong>×1 / ×2</strong>).',
        'If defeated, pick <strong>Edit Layout &amp; Retry</strong> to rewind right before the raid. Re-open this guide anytime via <strong>📖 Guide</strong> at top-right!'
      ],
      tip: 'You’re all set! Try "Dig → Homes → Traps" on Chapter 1 right now!'
    }
  ];

  const STEPS_ES = [
    {
      tabLabel: '1. Reglas',
      title: '¡Defiende la Pensión Wakeari!',
      caption: 'Detén a los agentes que entran por la izquierda antes de que llenen la Oficina al 100%',
      visual: () => `
        <div class="gv-grid" aria-hidden="true">
          <div class="gv-tile entry"><img src="assets/tiles/tile_entrance(1).png" alt="" onerror="this.style.display='none'"></div>
          <div class="gv-tile floor">
            <span class="gv-walker is-marching"><img src="assets/enemies/enemy_yoshida.png" alt="" onerror="this.textContent='👷'"></span>
          </div>
          <div class="gv-tile floor">
            <img src="assets/traps/trap_spike.png" alt="" onerror="this.textContent='📌'">
            <span class="gv-pop">-20</span>
          </div>
          <div class="gv-tile room"><img src="assets/characters/pakuzo.png" alt="" onerror="this.textContent='🍖'"></div>
          <div class="gv-tile floor"></div>
          <div class="gv-tile office"><img src="assets/tiles/tile_office(1).png" alt="" onerror="this.style.display='none'"></div>
        </div>
        <div class="gv-meter" aria-hidden="true">
          <span>Avance Oficina</span>
          <span class="gv-meter-bar"><i></i></span>
          <span>100% = Desalojo</span>
        </div>
      `,
      points: [
        'Derrota a todos los agentes de desalojo que entran por la <strong>Entrada (🚪)</strong> antes de que tomen la <strong>Oficina (📜)</strong> a la derecha.',
        'Si trabajan dentro de la Oficina, la barra superior <strong>Avance Oficina</strong> sube. Al llegar al <strong>100%</strong> pierdes.',
        'Cada uno de los 15 capítulos alterna entre <strong>Fase de Preparación</strong> (cavar y colocar) y <strong>Asalto</strong> (combate automático).'
      ],
      tip: '¡Empiezas con 150 Fondos! Derrotar agentes y superar capítulos te da más Fondos.'
    },
    {
      tabLabel: '2. Cavar',
      title: 'Paso 1: Elige "Cavar" y Conecta el Camino',
      caption: 'Abre la pestaña "Cavar" → elige "Cavar 1 Casilla" y toca paredes junto al suelo libre.',
      visual: () => `
        <div class="gv-row" aria-hidden="true">
          <div class="gv-tabs">
            <span class="gv-tab is-picked">⛏ Cavar</span>
            <span class="gv-tab">🏠 Hogar</span>
            <span class="gv-tab">🪤 Trampas</span>
          </div>
          <span class="gv-arrow">→</span>
          <span class="gv-tool is-picked"><img src="assets/icons/icon_dig.png" alt="" onerror="this.style.display='none'">Cavar 1 Casilla (-5)</span>
        </div>
        <div class="gv-grid" aria-hidden="true">
          <div class="gv-tile entry"><img src="assets/tiles/tile_entrance(1).png" alt="" onerror="this.style.display='none'"></div>
          <div class="gv-tile floor"></div>
          <div class="gv-tile wall is-dig-anim is-green"><span class="gv-hand">👆</span></div>
          <div class="gv-tile wall is-dig-anim"></div>
          <div class="gv-tile bedrock" title="Roca Madre"></div>
          <div class="gv-tile office"><img src="assets/tiles/tile_office(1).png" alt="" onerror="this.style.display='none'"></div>
        </div>
      `,
      points: [
        'En la Caja del Casero, abre <strong>Cavar</strong> → <strong>Cavar 1 Casilla</strong> (5 Fondos) y toca muros pegados al suelo, Entrada u Oficina.',
        '<strong>Debe existir un pasillo conectado de Entrada a Oficina para iniciar el asalto.</strong>',
        'La <strong>Roca Madre</strong> gris y los bordes no se cavan (Romper Roca se desbloquea en el Cap. 6). Usa <strong>Rellenar (+5)</strong> para corregir.'
      ],
      tip: '¡Primero rodea la Roca Madre para conectar la Entrada con la Oficina!'
    },
    {
      tabLabel: '3. Hogar',
      title: 'Paso 2: Elige "Hogar" e Instala Vecinos',
      caption: 'Elige un vecino en "Hogar" y toca la esquina superior izquierda de un área verde 3×3.',
      visual: () => `
        <div class="gv-row" aria-hidden="true">
          <div class="gv-tabs">
            <span class="gv-tab">⛏ Cavar</span>
            <span class="gv-tab is-picked">🏠 Hogar</span>
            <span class="gv-tab">🪤 Trampas</span>
          </div>
          <span class="gv-arrow">→</span>
          <span class="gv-tool is-picked"><img src="assets/characters/pakuzo.png" alt="" onerror="this.style.display='none'">Zampón (3×3)</span>
        </div>
        <div class="gv-row" aria-hidden="true">
          <div class="gv-grid gv-grid-3x3">
            <div class="gv-tile floor is-room-anim is-green"><span class="gv-hand">👆</span></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
            <div class="gv-tile floor is-room-anim is-green"><img src="assets/characters/pakuzo.png" alt="" onerror="this.textContent='🍖'"></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
          </div>
          <div class="gv-tool"><img src="assets/characters/bibirine.png" alt="" onerror="this.style.display='none'">Tiemblina (20)</div>
        </div>
      `,
      points: [
        'Elige un inquilino en <strong>Hogar</strong> y toca la <strong>esquina superior izquierda</strong> de un suelo libre suficiente (hay tres espacios 3×3 iniciales).',
        'Aliados del Cap. 1: <strong>Zampón</strong> (3×3, 25 Fondos; siesta 3s tras 3 mordiscos) y <strong>Tiemblina</strong> (3×3, 20 Fondos, da la alarma). ¡En el Cap. 2 llega <strong>Pisotón</strong> (5×4)!',
        'Al preparar, toca un cuarto y luego otro espacio libre para <strong>mudarlo gratis</strong>. <strong>Desalojar</strong> devuelve el 100% del coste.'
      ],
      tip: '¡Verde = listo! Amarillo indica falta de espacio o Fondos; rojo indica obstáculo.'
    },
    {
      tabLabel: '4. Trampas',
      title: 'Paso 3: Pon "Trampas" en los Pasillos',
      caption: 'Elige Trampa Púas o Bocina Ruidosa en "Trampas" y toca un pasillo normal.',
      visual: () => `
        <div class="gv-row" aria-hidden="true">
          <div class="gv-tabs">
            <span class="gv-tab">⛏ Cavar</span>
            <span class="gv-tab">🏠 Hogar</span>
            <span class="gv-tab is-picked">🪤 Trampas</span>
          </div>
          <span class="gv-arrow">→</span>
          <span class="gv-tool is-picked"><img src="assets/traps/trap_spike.png" alt="" onerror="this.style.display='none'">Trampa Púas (15)</span>
          <span class="gv-tool"><img src="assets/traps/trap_noise.png" alt="" onerror="this.style.display='none'">Bocina Ruidosa (15)</span>
        </div>
        <div class="gv-grid" aria-hidden="true">
          <div class="gv-tile entry"><img src="assets/tiles/tile_entrance(1).png" alt="" onerror="this.style.display='none'"></div>
          <div class="gv-tile floor"><span class="gv-walker is-marching"><img src="assets/enemies/enemy_yoshida.png" alt="" onerror="this.textContent='👷'"></span></div>
          <div class="gv-tile floor is-green">
            <img src="assets/traps/trap_spike.png" alt="" onerror="this.textContent='📌'">
            <span class="gv-hand">👆</span>
          </div>
          <div class="gv-tile floor">
            <img src="assets/traps/trap_noise.png" alt="" onerror="this.textContent='🔔'">
            <span class="gv-pop">-5</span>
          </div>
          <div class="gv-tile floor"></div>
          <div class="gv-tile office"><img src="assets/tiles/tile_office(1).png" alt="" onerror="this.style.display='none'"></div>
        </div>
      `,
      points: [
        'Elige un equipo en <strong>Trampas</strong> y toca cualquier <strong>pasillo libre normal</strong> (fuera de cuartos, Entrada y Oficina).',
        '<strong>Trampa Púas</strong> (15) hace 20 de daño al pisarla; <strong>Bocina Ruidosa</strong> (15) hace 5 en área y despierta a Pisotón (más trampas desde Cap. 4).',
        'Toca una trampa al preparar para <strong>moverla gratis</strong>. Quitar una sin usar con <strong>Quitar Trampa</strong> devuelve el <strong>100%</strong>.'
      ],
      tip: '¡Incluso una sola Trampa Púas en el paso obligado desgasta muchísimo a la cuadrilla!'
    },
    {
      tabLabel: '5. Rivales',
      title: '¡Revisa Rutas y Trucos de Cada Agente!',
      caption: 'Activa "Ver Ruta ON" para ver el trayecto azul y contrarrestar cada especialidad',
      visual: () => `
        <div class="gv-grid" aria-hidden="true">
          <div class="gv-tile entry"><img src="assets/tiles/tile_entrance(1).png" alt="" onerror="this.style.display='none'"></div>
          <div class="gv-tile floor is-route"></div>
          <div class="gv-tile floor is-route"><img src="assets/traps/trap_spike.png" alt="" onerror="this.textContent='📌'"></div>
          <div class="gv-tile floor is-route"></div>
          <div class="gv-tile room"><img src="assets/characters/bibirine.png" alt="" onerror="this.textContent='🐰'"></div>
          <div class="gv-tile office"><img src="assets/tiles/tile_office(1).png" alt="" onerror="this.style.display='none'"></div>
        </div>
        <div class="gv-enemy-cards" aria-hidden="true">
          <div class="gv-enemy-mini"><img src="assets/enemies/enemy_yoshida.png" alt="" onerror="this.style.display='none'"><div><strong>Yoshida (Cap.1+)</strong><br>Gira a la derecha</div></div>
          <div class="gv-enemy-mini"><img src="assets/enemies/enemy_gen.png" alt="" onerror="this.style.display='none'"><div><strong>Gen (Cap.3+)</strong><br>Esquiva púas/fosos</div></div>
          <div class="gv-enemy-mini"><img src="assets/enemies/enemy_gonda.png" alt="" onerror="this.style.display='none'"><div><strong>Gonda (Cap.7+)</strong><br>Destroza equipos</div></div>
        </div>
      `,
      points: [
        'Usa <strong>Ver Ruta ON/OFF</strong> (se activa sola al elegir trampas) para ver en azul claro el camino probable de los agentes.',
        'Superpón el <strong>rango de detección (amarillo)</strong> de tus vecinos y trampas sobre la ruta azul para maximizar el daño.',
        'Más adelante llegan <strong>Gen</strong> (esquiva trampas) y <strong>Gonda</strong> (rompe equipos). Revisa siempre el panel <strong>Desalojo en Camino</strong> abajo a la derecha.'
      ],
      tip: '¡Cavar un recorrido con curvas da mucho más tiempo a tus vecinos y trampas!'
    },
    {
      tabLabel: '6. Batalla',
      title: '¿Listo? ¡Que Vengan los de Desalojo!',
      caption: 'Pulsa "¡Que Vengan!" abajo para empezar. Si pierdes, puedes ajustar y reintentar sin límites',
      visual: () => `
        <div class="gv-row" aria-hidden="true">
          <span class="gv-start-btn" style="position:relative">📣 ¡Que Vengan!<span class="gv-hand">👆</span></span>
        </div>
        <div class="gv-row" aria-hidden="true">
          <span class="gv-tool"><img src="assets/icons/icon_pause.png" alt="" onerror="this.style.display='none'">Pausa</span>
          <span class="gv-tool">▶ ×1</span>
          <span class="gv-tool">▶▶ ×2</span>
          <span class="gv-tool" style="position:relative"><img src="assets/icons/icon_money.png" alt="" onerror="this.style.display='none'">Objetos hallados<span class="gv-pop is-gold">+10</span></span>
        </div>
      `,
      points: [
        'Con <strong>al menos 1 vecino</strong> y el <strong>camino Entrada–Oficina listo</strong>, pulsa <strong>📣 ¡Que Vengan!</strong> para iniciar la defensa.',
        'Los vecinos y trampas actúan solos. Usa los botones sobre el mapa para <strong>Pausar</strong> o cambiar la velocidad (<strong>×1 / ×2</strong>).',
        'Si pierdes, pulsa <strong>Editar y Reintentar</strong> para volver justo antes del asalto. ¡Reabre esta guía desde <strong>📖 Guía</strong> arriba!'
      ],
      tip: '¡Todo listo! Prueba ahora "Cavar → Hogar → Trampas" en el Capítulo 1.'
    }
  ];

  const STEPS_PT = [
    {
      tabLabel: '1. Regras',
      title: 'Defenda a Pensão Wakeari no Subsolo!',
      caption: 'Detenha os agentes vindos da Entrada à esquerda antes de encherem o Escritório à direita em 100%',
      visual: () => `
        <div class="gv-grid" aria-hidden="true">
          <div class="gv-tile entry"><img src="assets/tiles/tile_entrance(1).png" alt="" onerror="this.style.display='none'"></div>
          <div class="gv-tile floor">
            <span class="gv-walker is-marching"><img src="assets/enemies/enemy_yoshida.png" alt="" onerror="this.textContent='👷'"></span>
          </div>
          <div class="gv-tile floor">
            <img src="assets/traps/trap_spike.png" alt="" onerror="this.textContent='📌'">
            <span class="gv-pop">-20</span>
          </div>
          <div class="gv-tile room"><img src="assets/characters/pakuzo.png" alt="" onerror="this.textContent='🍖'"></div>
          <div class="gv-tile floor"></div>
          <div class="gv-tile office"><img src="assets/tiles/tile_office(1).png" alt="" onerror="this.style.display='none'"></div>
        </div>
        <div class="gv-meter" aria-hidden="true">
          <span>Obra Escritório</span>
          <span class="gv-meter-bar"><i></i></span>
          <span>100% = Despejo</span>
        </div>
      `,
      points: [
        'Derrote todos os agentes de despejo que entram pela <strong>Entrada (🚪)</strong> antes que tomem o <strong>Escritório (📜)</strong> à direita.',
        'Quando eles trabalham no Escritório, a barra superior <strong>Obra Escritório</strong> sobe. Chegando em <strong>100%</strong>, você perde.',
        'Cada um dos 15 capítulos alterna entre <strong>Preparo</strong> (cavar e posicionar) e <strong>Invasão</strong> (batalha automática).'
      ],
      tip: 'Você começa com 150 de Caixa! Derrotar invasores e vencer capítulos rende mais Caixa.'
    },
    {
      tabLabel: '2. Cavar',
      title: 'Passo 1: Escolha "Cavar" e Abra o Caminho',
      caption: 'Abra a aba "Cavar" → escolha "Cavar 1 Bloco" e toque nas paredes junto ao piso livre!',
      visual: () => `
        <div class="gv-row" aria-hidden="true">
          <div class="gv-tabs">
            <span class="gv-tab is-picked">⛏ Cavar</span>
            <span class="gv-tab">🏠 Morar</span>
            <span class="gv-tab">🪤 Armadilhas</span>
          </div>
          <span class="gv-arrow">→</span>
          <span class="gv-tool is-picked"><img src="assets/icons/icon_dig.png" alt="" onerror="this.style.display='none'">Cavar 1 Bloco (-5)</span>
        </div>
        <div class="gv-grid" aria-hidden="true">
          <div class="gv-tile entry"><img src="assets/tiles/tile_entrance(1).png" alt="" onerror="this.style.display='none'"></div>
          <div class="gv-tile floor"></div>
          <div class="gv-tile wall is-dig-anim is-green"><span class="gv-hand">👆</span></div>
          <div class="gv-tile wall is-dig-anim"></div>
          <div class="gv-tile bedrock" title="Rocha Dura"></div>
          <div class="gv-tile office"><img src="assets/tiles/tile_office(1).png" alt="" onerror="this.style.display='none'"></div>
        </div>
      `,
      points: [
        'Na Caixa do Síndico, abra <strong>Cavar</strong> → <strong>Cavar 1 Bloco</strong> (5 de Caixa) e toque em paredes ao lado do piso, Entrada ou Escritório.',
        '<strong>É preciso conectar um corredor da Entrada até o Escritório para começar a invasão.</strong>',
        'A <strong>Rocha Dura</strong> cinza e as bordas não podem ser cavadas (Quebrar Rocha libera no Cap. 6). Use <strong>Tapar (+5)</strong> para corrigir.'
      ],
      tip: 'Comece contornando a Rocha Dura para ligar a Entrada ao Escritório!'
    },
    {
      tabLabel: '3. Morar',
      title: 'Passo 2: Escolha "Morar" e Instale Moradores',
      caption: 'Escolha um morador em "Morar" e toque no canto superior esquerdo de uma área verde 3×3!',
      visual: () => `
        <div class="gv-row" aria-hidden="true">
          <div class="gv-tabs">
            <span class="gv-tab">⛏ Cavar</span>
            <span class="gv-tab is-picked">🏠 Morar</span>
            <span class="gv-tab">🪤 Armadilhas</span>
          </div>
          <span class="gv-arrow">→</span>
          <span class="gv-tool is-picked"><img src="assets/characters/pakuzo.png" alt="" onerror="this.style.display='none'">Bocão (3×3)</span>
        </div>
        <div class="gv-row" aria-hidden="true">
          <div class="gv-grid gv-grid-3x3">
            <div class="gv-tile floor is-room-anim is-green"><span class="gv-hand">👆</span></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
            <div class="gv-tile floor is-room-anim is-green"><img src="assets/characters/pakuzo.png" alt="" onerror="this.textContent='🍖'"></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
          </div>
          <div class="gv-tool"><img src="assets/characters/bibirine.png" alt="" onerror="this.style.display='none'">Tremelica (20)</div>
        </div>
      `,
      points: [
        'Escolha um morador em <strong>Morar</strong> e toque no <strong>canto superior esquerdo</strong> de um espaço livre adequado (há três áreas 3×3 iniciais).',
        'Aliados do Cap. 1: <strong>Bocão</strong> (3×3, 25 Caixa; cochila 3s após 3 mordidas) e <strong>Tremelica</strong> (3×3, 20 Caixa, toca o alarme). No Cap. 2 chega <strong>Pisão</strong> (5×4)!',
        'No Preparo, toque em um quarto e depois em outro espaço livre para <strong>mudar de graça</strong>. <strong>Despejar</strong> devolve 100% do custo.'
      ],
      tip: 'Verde = pronto pra instalar! Amarelo indica falta de espaço ou Caixa; vermelho indica obstáculo.'
    },
    {
      tabLabel: '4. Armadilhas',
      title: 'Passo 3: Monte "Armadilhas" nos Corredores',
      caption: 'Escolha Piso Espinhos ou Buzina Alta em "Armadilhas" e toque em um corredor comum!',
      visual: () => `
        <div class="gv-row" aria-hidden="true">
          <div class="gv-tabs">
            <span class="gv-tab">⛏ Cavar</span>
            <span class="gv-tab">🏠 Morar</span>
            <span class="gv-tab is-picked">🪤 Armadilhas</span>
          </div>
          <span class="gv-arrow">→</span>
          <span class="gv-tool is-picked"><img src="assets/traps/trap_spike.png" alt="" onerror="this.style.display='none'">Piso Espinhos (15)</span>
          <span class="gv-tool"><img src="assets/traps/trap_noise.png" alt="" onerror="this.style.display='none'">Buzina Alta (15)</span>
        </div>
        <div class="gv-grid" aria-hidden="true">
          <div class="gv-tile entry"><img src="assets/tiles/tile_entrance(1).png" alt="" onerror="this.style.display='none'"></div>
          <div class="gv-tile floor"><span class="gv-walker is-marching"><img src="assets/enemies/enemy_yoshida.png" alt="" onerror="this.textContent='👷'"></span></div>
          <div class="gv-tile floor is-green">
            <img src="assets/traps/trap_spike.png" alt="" onerror="this.textContent='📌'">
            <span class="gv-hand">👆</span>
          </div>
          <div class="gv-tile floor">
            <img src="assets/traps/trap_noise.png" alt="" onerror="this.textContent='🔔'">
            <span class="gv-pop">-5</span>
          </div>
          <div class="gv-tile floor"></div>
          <div class="gv-tile office"><img src="assets/tiles/tile_office(1).png" alt="" onerror="this.style.display='none'"></div>
        </div>
      `,
      points: [
        'Escolha um item em <strong>Armadilhas</strong> e toque em qualquer <strong>corredor livre comum</strong> (fora de quartos, Entrada e Escritório).',
        '<strong>Piso Espinhos</strong> (15) dá 20 de dano ao pisar; <strong>Buzina Alta</strong> (15) dá 5 em área e acorda o Pisão (mais armadilhas a partir do Cap. 4).',
        'Toque numa armadilha no Preparo para <strong>mover de graça</strong>. Retirar uma sem uso com <strong>Remover Item</strong> devolve <strong>100%</strong>.'
      ],
      tip: 'Só um Piso Espinhos na passagem obrigatória já desgasta bastante a equipe!'
    },
    {
      tabLabel: '5. Rivais',
      title: 'Confira Rotas e Truques de Cada Agente!',
      caption: 'Ative "Ver Rota ON" para ver o trajeto azul e driblar a especialidade de cada invasor',
      visual: () => `
        <div class="gv-grid" aria-hidden="true">
          <div class="gv-tile entry"><img src="assets/tiles/tile_entrance(1).png" alt="" onerror="this.style.display='none'"></div>
          <div class="gv-tile floor is-route"></div>
          <div class="gv-tile floor is-route"><img src="assets/traps/trap_spike.png" alt="" onerror="this.textContent='📌'"></div>
          <div class="gv-tile floor is-route"></div>
          <div class="gv-tile room"><img src="assets/characters/bibirine.png" alt="" onerror="this.textContent='🐰'"></div>
          <div class="gv-tile office"><img src="assets/tiles/tile_office(1).png" alt="" onerror="this.style.display='none'"></div>
        </div>
        <div class="gv-enemy-cards" aria-hidden="true">
          <div class="gv-enemy-mini"><img src="assets/enemies/enemy_yoshida.png" alt="" onerror="this.style.display='none'"><div><strong>Yoshida (Cap.1+)</strong><br>Vira à direita</div></div>
          <div class="gv-enemy-mini"><img src="assets/enemies/enemy_gen.png" alt="" onerror="this.style.display='none'"><div><strong>Gen (Cap.3+)</strong><br>Desvia espinhos</div></div>
          <div class="gv-enemy-mini"><img src="assets/enemies/enemy_gonda.png" alt="" onerror="this.style.display='none'"><div><strong>Gonda (Cap.7+)</strong><br>Quebra itens</div></div>
        </div>
      `,
      points: [
        'Use <strong>Ver Rota ON/OFF</strong> (liga sozinho ao escolher armadilhas) para ver em azul claro o caminho provável dos invasores.',
        'Alinhe o <strong>alcance de detecção (amarelo)</strong> dos moradores e armadilhas sobre a rota azul para dar muito mais dano.',
        'Mais adiante chegam <strong>Gen</strong> (desvia de armadilhas) e <strong>Gonda</strong> (quebra itens). Sempre confira o painel <strong>Despejo à Vista</strong> no canto inferior direito.'
      ],
      tip: 'Cavar um caminho cheio de curvas dá bem mais tempo pros moradores e armadilhas atacarem!'
    },
    {
      tabLabel: '6. Batalha',
      title: 'Pronto? Pode Vir, Equipe de Despejo!',
      caption: 'Clique em "Pode Vir!" abaixo para começar! Se perder, dá pra ajustar e tentar de novo sem limites',
      visual: () => `
        <div class="gv-row" aria-hidden="true">
          <span class="gv-start-btn" style="position:relative">📣 Pode Vir!<span class="gv-hand">👆</span></span>
        </div>
        <div class="gv-row" aria-hidden="true">
          <span class="gv-tool"><img src="assets/icons/icon_pause.png" alt="" onerror="this.style.display='none'">Pausa</span>
          <span class="gv-tool">▶ ×1</span>
          <span class="gv-tool">▶▶ ×2</span>
          <span class="gv-tool" style="position:relative"><img src="assets/icons/icon_money.png" alt="" onerror="this.style.display='none'">Achados<span class="gv-pop is-gold">+10</span></span>
        </div>
      `,
      points: [
        'Com <strong>pelo menos 1 morador</strong> e o <strong>caminho Entrada–Escritório ligado</strong>, clique em <strong>📣 Pode Vir!</strong> para começar a defesa!',
        'Os moradores e armadilhas agem sozinhos. Use os botões acima do mapa para <strong>Pausar</strong> ou mudar a velocidade (<strong>×1 / ×2</strong>).',
        'Se perder, clique em <strong>Editar e Tentar de Novo</strong> para voltar antes da invasão. Reabra este guia quando quiser em <strong>📖 Guia</strong> no topo!'
      ],
      tip: 'Tudo pronto! Teste agora "Cavar → Morar → Armadilhas" no Capítulo 1!'
    }
  ];

  const STEPS_ZH = [
    {
      tabLabel: '1. 規則',
      title: '死守地下怪咖莊！',
      caption: '在左方入口闖入的拆遷業者將右方管理室作業進度推到 100% 前，把他們全數擊退！',
      visual: () => `
        <div class="gv-grid" aria-hidden="true">
          <div class="gv-tile entry"><img src="assets/tiles/tile_entrance(1).png" alt="" onerror="this.style.display='none'"></div>
          <div class="gv-tile floor">
            <span class="gv-walker is-marching"><img src="assets/enemies/enemy_yoshida.png" alt="" onerror="this.textContent='👷'"></span>
          </div>
          <div class="gv-tile floor">
            <img src="assets/traps/trap_spike.png" alt="" onerror="this.textContent='📌'">
            <span class="gv-pop">-20</span>
          </div>
          <div class="gv-tile room"><img src="assets/characters/pakuzo.png" alt="" onerror="this.textContent='🍖'"></div>
          <div class="gv-tile floor"></div>
          <div class="gv-tile office"><img src="assets/tiles/tile_office(1).png" alt="" onerror="this.style.display='none'"></div>
        </div>
        <div class="gv-meter" aria-hidden="true">
          <span>管理室作業</span>
          <span class="gv-meter-bar"><i></i></span>
          <span>100% 即敗北</span>
        </div>
      `,
      points: [
        '在從左端<strong>入口（🚪）</strong>闖入的拆遷業者抵達並佔領右端<strong>管理室（📜）</strong>前，將所有人擊退即防衛成功。',
        '業者抵達管理室開始作業後，畫面上方的「<strong>管理室作業</strong>」進度條會持續上升，達到 <strong>100%</strong> 就算失敗。',
        '每一話都由「<strong>建造階段（挖掘・配置）</strong>」與「<strong>進攻階段（自動戰鬥）</strong>」兩部分構成（共 15 話）。'
      ],
      tip: '一開始會有 150 管理費！擊退業者或防衛成功都能賺取更多管理費喔。'
    },
    {
      tabLabel: '2. 挖掘',
      title: '步驟①：選「挖掘」打通道路',
      caption: '切到「挖掘」分頁 → 選「挖掘1格」，點選緊鄰地板的棕色土牆即可開路！',
      visual: () => `
        <div class="gv-row" aria-hidden="true">
          <div class="gv-tabs">
            <span class="gv-tab is-picked">⛏ 挖掘</span>
            <span class="gv-tab">🏠 居住</span>
            <span class="gv-tab">🪤 陷阱</span>
          </div>
          <span class="gv-arrow">→</span>
          <span class="gv-tool is-picked"><img src="assets/icons/icon_dig.png" alt="" onerror="this.style.display='none'">挖掘1格 (-5)</span>
        </div>
        <div class="gv-grid" aria-hidden="true">
          <div class="gv-tile entry"><img src="assets/tiles/tile_entrance(1).png" alt="" onerror="this.style.display='none'"></div>
          <div class="gv-tile floor"></div>
          <div class="gv-tile wall is-dig-anim is-green"><span class="gv-hand">👆</span></div>
          <div class="gv-tile wall is-dig-anim"></div>
          <div class="gv-tile bedrock" title="硬岩盤"></div>
          <div class="gv-tile office"><img src="assets/tiles/tile_office(1).png" alt="" onerror="this.style.display='none'"></div>
        </div>
      `,
      points: [
        '在右側工具箱點選「<strong>挖掘</strong>」分頁 →「<strong>挖掘1格</strong>（管理費 5）」，點選相鄰地板、入口或管理室的土牆即可挖開。',
        '<strong>入口與管理室之間必須打通通道，才能開始進攻。</strong>',
        '灰色的<strong>硬岩盤</strong>與地圖外圍邊界無法挖掘（第 6 話會解鎖破壞岩盤）。挖錯時可用「<strong>填回去</strong>（+5）」復原。'
      ],
      tip: '先繞過灰色岩盤，從入口一路挖到管理室連成一條通道吧！'
    },
    {
      tabLabel: '3. 居住',
      title: '步驟②：選「居住」安排房客入住',
      caption: '在「居住」分頁選擇房客，點選出現綠框的 3×3 空地板「左上角那一格」！',
      visual: () => `
        <div class="gv-row" aria-hidden="true">
          <div class="gv-tabs">
            <span class="gv-tab">⛏ 挖掘</span>
            <span class="gv-tab is-picked">🏠 居住</span>
            <span class="gv-tab">🪤 陷阱</span>
          </div>
          <span class="gv-arrow">→</span>
          <span class="gv-tool is-picked"><img src="assets/characters/pakuzo.png" alt="" onerror="this.style.display='none'">大口怪 (3×3)</span>
        </div>
        <div class="gv-row" aria-hidden="true">
          <div class="gv-grid gv-grid-3x3">
            <div class="gv-tile floor is-room-anim is-green"><span class="gv-hand">👆</span></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
            <div class="gv-tile floor is-room-anim is-green"><img src="assets/characters/pakuzo.png" alt="" onerror="this.textContent='🍖'"></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
          </div>
          <div class="gv-tool"><img src="assets/characters/bibirine.png" alt="" onerror="this.style.display='none'">抖抖妮 (20)</div>
        </div>
      `,
      points: [
        '在「<strong>居住</strong>」分頁選擇房客後，點選足夠寬敞空地板的<strong>左上角格</strong>，就能連同房間一起入住（初始地圖已有 3 塊 3×3 空地）。',
        '第 1 話夥伴：近戰主力<strong>大口怪</strong>（3×3・費用 25／咬 3 口會午睡 3 秒）與拉警報強化同伴的<strong>抖抖妮</strong>（3×3・費用 20）。第 2 話還會解鎖 5×4 的<strong>咚隆怪</strong>！',
        '建造階段中，<strong>點選地圖上的房間再點另一處空地</strong>（或使用「搬家」）即可免費調整位置。「<strong>退租</strong>」會全額退還入住費用。'
      ],
      tip: '出現綠框代表可以配置！黃框表示空間或管理費不足，紅框則是有障礙物喔。'
    },
    {
      tabLabel: '4. 陷阱',
      title: '步驟③：選「陷阱」佈置通道機關',
      caption: '從「陷阱」分頁選擇尖刺陷阱或噪音裝置，點選挖好的普通通道地板即可設置！',
      visual: () => `
        <div class="gv-row" aria-hidden="true">
          <div class="gv-tabs">
            <span class="gv-tab">⛏ 挖掘</span>
            <span class="gv-tab">🏠 居住</span>
            <span class="gv-tab is-picked">🪤 陷阱</span>
          </div>
          <span class="gv-arrow">→</span>
          <span class="gv-tool is-picked"><img src="assets/traps/trap_spike.png" alt="" onerror="this.style.display='none'">尖刺陷阱 (15)</span>
          <span class="gv-tool"><img src="assets/traps/trap_noise.png" alt="" onerror="this.style.display='none'">噪音裝置 (15)</span>
        </div>
        <div class="gv-grid" aria-hidden="true">
          <div class="gv-tile entry"><img src="assets/tiles/tile_entrance(1).png" alt="" onerror="this.style.display='none'"></div>
          <div class="gv-tile floor"><span class="gv-walker is-marching"><img src="assets/enemies/enemy_yoshida.png" alt="" onerror="this.textContent='👷'"></span></div>
          <div class="gv-tile floor is-green">
            <img src="assets/traps/trap_spike.png" alt="" onerror="this.textContent='📌'">
            <span class="gv-hand">👆</span>
          </div>
          <div class="gv-tile floor">
            <img src="assets/traps/trap_noise.png" alt="" onerror="this.textContent='🔔'">
            <span class="gv-pop">-5</span>
          </div>
          <div class="gv-tile floor"></div>
          <div class="gv-tile office"><img src="assets/tiles/tile_office(1).png" alt="" onerror="this.style.display='none'"></div>
        </div>
      `,
      points: [
        '在「<strong>陷阱</strong>」分頁選好設備後，點選非房間・非入口・非管理室的<strong>普通空地板（通道）</strong>即可放置。',
        '<strong>尖刺陷阱</strong>（15）可對踩上的敵人造成 20 傷害；<strong>噪音裝置</strong>（15）可造成範圍 5 傷害並吵醒附近的咚隆怪（第 4 話起會陸續解鎖新陷阱）。',
        '建造階段中<strong>點選場上陷阱再點另一處空地</strong>就能免費移動。用「<strong>拆除設備</strong>」撤除未使用過的設備，可<strong>全額退還費用</strong>。'
      ],
      tip: '先在業者必經的通道放一個「尖刺陷阱」，就能大幅削弱他們的體力喔！'
    },
    {
      tabLabel: '5. 敵情',
      title: '查看預期路線與業者特性，巧妙迎擊！',
      caption: '開啟「預期路線 ON」用水藍色預覽業者動線，針對敵人類型調整佈局',
      visual: () => `
        <div class="gv-grid" aria-hidden="true">
          <div class="gv-tile entry"><img src="assets/tiles/tile_entrance(1).png" alt="" onerror="this.style.display='none'"></div>
          <div class="gv-tile floor is-route"></div>
          <div class="gv-tile floor is-route"><img src="assets/traps/trap_spike.png" alt="" onerror="this.textContent='📌'"></div>
          <div class="gv-tile floor is-route"></div>
          <div class="gv-tile room"><img src="assets/characters/bibirine.png" alt="" onerror="this.textContent='🐰'"></div>
          <div class="gv-tile office"><img src="assets/tiles/tile_office(1).png" alt="" onerror="this.style.display='none'"></div>
        </div>
        <div class="gv-enemy-cards" aria-hidden="true">
          <div class="gv-enemy-mini"><img src="assets/enemies/enemy_yoshida.png" alt="" onerror="this.style.display='none'"><div><strong>吉田（第1話起）</strong><br>優先右轉前進</div></div>
          <div class="gv-enemy-mini"><img src="assets/enemies/enemy_gen.png" alt="" onerror="this.style.display='none'"><div><strong>阿源（第3話起）</strong><br>閃避尖刺與地洞</div></div>
          <div class="gv-enemy-mini"><img src="assets/enemies/enemy_gonda.png" alt="" onerror="this.style.display='none'"><div><strong>權田（第7話起）</strong><br>會破壞場上設備</div></div>
        </div>
      `,
      points: [
        '開啟工具箱的「<strong>預期路線 ON/OFF</strong>」（選擇陷阱時會自動開啟），即可用水藍色查看業者常走的動線。',
        '將房客的<strong>索敵範圍（黃色）</strong>與陷阱疊在預期路線上，就能高效率輸出傷害。',
        '關卡推進後會出現能看穿陷阱的<strong>阿源</strong>、會拆設備的<strong>權田</strong>等強敵，記得先看右下角的「<strong>下一波拆遷業者</strong>」預報做好準備。'
      ],
      tip: '別只挖直線通道，稍微繞點遠路就能幫房客和陷阱爭取更多攻擊時間！'
    },
    {
      tabLabel: '6. 戰鬥',
      title: '準備就緒就迎接拆遷業者吧！',
      caption: '按下方的「迎接拆遷業者」開戰！即使失敗也能微調佈局無限重來',
      visual: () => `
        <div class="gv-row" aria-hidden="true">
          <span class="gv-start-btn" style="position:relative">📣 迎接拆遷業者<span class="gv-hand">👆</span></span>
        </div>
        <div class="gv-row" aria-hidden="true">
          <span class="gv-tool"><img src="assets/icons/icon_pause.png" alt="" onerror="this.style.display='none'">暫停</span>
          <span class="gv-tool">▶ ×1</span>
          <span class="gv-tool">▶▶ ×2</span>
          <span class="gv-tool" style="position:relative"><img src="assets/icons/icon_money.png" alt="" onerror="this.style.display='none'">撿拾遺落物<span class="gv-pop is-gold">+10</span></span>
        </div>
      `,
      points: [
        '只要<strong>至少配置 1 位房客</strong>且<strong>入口～管理室通道暢通</strong>，就能按下畫面下方的「<strong>📣 迎接拆遷業者</strong>」開始防衛！',
        '戰鬥中房客與陷阱會自動行動，可用地圖上方的按鈕切換<strong>暫停</strong>或倍速（<strong>×1 / ×2</strong>）。',
        '就算失敗，點結算畫面的「<strong>調整配置重新挑戰</strong>」就能回到開戰前微調。隨時都能從上方「<strong>📖 玩法說明</strong>」重開本指南！'
      ],
      tip: '準備完成！現在就到第 1 話的地下空間試試「挖掘 → 居住 → 陷阱」吧！'
    }
  ];

  const STEPS_KO = [
    {
      tabLabel: '1. 규칙',
      title: '지하의 별난 하숙집을 지켜내자!',
      caption: '왼쪽 입구에서 오는 철거 업체를 오른쪽 관리실에 도착하기 전(작업 게이지 100% 전)에 모두 물리치세요',
      visual: () => `
        <div class="gv-grid" aria-hidden="true">
          <div class="gv-tile entry"><img src="assets/tiles/tile_entrance(1).png" alt="" onerror="this.style.display='none'"></div>
          <div class="gv-tile floor">
            <span class="gv-walker is-marching"><img src="assets/enemies/enemy_yoshida.png" alt="" onerror="this.textContent='👷'"></span>
          </div>
          <div class="gv-tile floor">
            <img src="assets/traps/trap_spike.png" alt="" onerror="this.textContent='📌'">
            <span class="gv-pop">-20</span>
          </div>
          <div class="gv-tile room"><img src="assets/characters/pakuzo.png" alt="" onerror="this.textContent='🍖'"></div>
          <div class="gv-tile floor"></div>
          <div class="gv-tile office"><img src="assets/tiles/tile_office(1).png" alt="" onerror="this.style.display='none'"></div>
        </div>
        <div class="gv-meter" aria-hidden="true">
          <span>관리실 작업</span>
          <span class="gv-meter-bar"><i></i></span>
          <span>100%면 패배</span>
        </div>
      `,
      points: [
        '왼쪽 끝 <strong>입구(🚪)</strong>로 침입하는 철거 업체를 오른쪽 끝 <strong>관리실(📜)</strong>에 도달해 점거하기 전에 모두 물리치면 방어 성공입니다.',
        '철거 업체가 관리실에 도착해 작업이 진행되고, 화면 위쪽 「<strong>관리실 작업</strong>」 게이지가 <strong>100%</strong>가 되면 패배합니다.',
        '각 스테이지는 「<strong>준비 단계(굴착·배치)</strong>」와 「<strong>침공 단계(자동 전투)</strong>」 2단계로 진행됩니다(총 15화).'
      ],
      tip: '처음에는 관리비 150으로 시작해요! 철거 업체를 물리치거나 방어에 성공하면 관리비가 늘어납니다.'
    },
    {
      tabLabel: '2. 파기',
      title: '단계 ①: 「파기」로 통로를 연결하세요',
      caption: '「파기」 탭 → 「1칸 파기」를 선택하고, 바닥에 인접한 갈색 벽을 탭해 통로를 뚫어요!',
      visual: () => `
        <div class="gv-row" aria-hidden="true">
          <div class="gv-tabs">
            <span class="gv-tab is-picked">⛏ 파기</span>
            <span class="gv-tab">🏠 입주</span>
            <span class="gv-tab">🪤 함정</span>
          </div>
          <span class="gv-arrow">→</span>
          <span class="gv-tool is-picked"><img src="assets/icons/icon_dig.png" alt="" onerror="this.style.display='none'">1칸 파기 (-5)</span>
        </div>
        <div class="gv-grid" aria-hidden="true">
          <div class="gv-tile entry"><img src="assets/tiles/tile_entrance(1).png" alt="" onerror="this.style.display='none'"></div>
          <div class="gv-tile floor"></div>
          <div class="gv-tile wall is-dig-anim is-green"><span class="gv-hand">👆</span></div>
          <div class="gv-tile wall is-dig-anim"></div>
          <div class="gv-tile bedrock" title="암반"></div>
          <div class="gv-tile office"><img src="assets/tiles/tile_office(1).png" alt="" onerror="this.style.display='none'"></div>
        </div>
      `,
      points: [
        '오른쪽 도구함에서 「<strong>파기</strong>」 탭 → 「<strong>1칸 파기</strong>(관리비 5)」를 선택하고, 바닥이나 입구·관리실에 맞닿은 벽을 탭하세요.',
        '<strong>입구부터 관리실까지 통로가 이어져 있지 않으면 침공을 시작할 수 없습니다.</strong>',
        '회색의 <strong>단단한 암반</strong>과 지도 테두리는 팔 수 없습니다(암반 파괴는 제6화에 해금). 실수하면 「<strong>메우기</strong>(+5)」로 되돌릴 수 있어요.'
      ],
      tip: '먼저 암반을 피해 입구에서 관리실까지 한 줄로 길을 이어 보세요!'
    },
    {
      tabLabel: '3. 입주',
      title: '단계 ②: 「입주」에서 세입자를 배치하세요',
      caption: '「입주」 탭에서 세입자를 고르고, 초록 테두리가 뜨는 3×3 빈 바닥의 「왼쪽 위 칸」을 탭!',
      visual: () => `
        <div class="gv-row" aria-hidden="true">
          <div class="gv-tabs">
            <span class="gv-tab">⛏ 파기</span>
            <span class="gv-tab is-picked">🏠 입주</span>
            <span class="gv-tab">🪤 함정</span>
          </div>
          <span class="gv-arrow">→</span>
          <span class="gv-tool is-picked"><img src="assets/characters/pakuzo.png" alt="" onerror="this.style.display='none'">와구몬 (3×3)</span>
        </div>
        <div class="gv-row" aria-hidden="true">
          <div class="gv-grid gv-grid-3x3">
            <div class="gv-tile floor is-room-anim is-green"><span class="gv-hand">👆</span></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
            <div class="gv-tile floor is-room-anim is-green"><img src="assets/characters/pakuzo.png" alt="" onerror="this.textContent='🍖'"></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
            <div class="gv-tile floor is-room-anim is-green"></div>
          </div>
          <div class="gv-tool"><img src="assets/characters/bibirine.png" alt="" onerror="this.style.display='none'">덜덜이 (20)</div>
        </div>
      `,
      points: [
        '「<strong>입주</strong>」 탭에서 세입자를 선택하고, 필요한 넓이의 빈 바닥 <strong>왼쪽 위 칸</strong>을 탭하면 방과 함께 바로 입주합니다(초기 지도에 3×3 빈터가 3곳 있어요).',
        '제1화 동료: 근접 공격의 <strong>와구몬</strong>(3×3·비용 25 / 3번 물면 3초 낮잠)과 경보로 아군을 강화하는 <strong>덜덜이</strong>(3×3·비용 20). 제2화에서는 5×4의 <strong>쿵쾅이</strong>도 해금!',
        '준비 중에는 <strong>지도의 세입자(방)를 클릭한 뒤 다른 빈 바닥을 클릭</strong>(또는 「이사」)하면 무료로 자유롭게 옮길 수 있어요. 「<strong>퇴거</strong>」 시 입주 비용이 전액 환급됩니다.'
      ],
      tip: '초록 테두리가 뜨면 배치 OK! 노란색은 공간이나 관리비 부족, 빨간색은 장애물이 있다는 신호예요.'
    },
    {
      tabLabel: '4. 함정',
      title: '단계 ③: 「함정」을 통로에 설치하세요',
      caption: '「함정」 탭에서 가시 함정·소음 장치를 고르고, 파 놓은 일반 통로 바닥을 탭!',
      visual: () => `
        <div class="gv-row" aria-hidden="true">
          <div class="gv-tabs">
            <span class="gv-tab">⛏ 파기</span>
            <span class="gv-tab">🏠 입주</span>
            <span class="gv-tab is-picked">🪤 함정</span>
          </div>
          <span class="gv-arrow">→</span>
          <span class="gv-tool is-picked"><img src="assets/traps/trap_spike.png" alt="" onerror="this.style.display='none'">가시 함정 (15)</span>
          <span class="gv-tool"><img src="assets/traps/trap_noise.png" alt="" onerror="this.style.display='none'">소음 장치 (15)</span>
        </div>
        <div class="gv-grid" aria-hidden="true">
          <div class="gv-tile entry"><img src="assets/tiles/tile_entrance(1).png" alt="" onerror="this.style.display='none'"></div>
          <div class="gv-tile floor"><span class="gv-walker is-marching"><img src="assets/enemies/enemy_yoshida.png" alt="" onerror="this.textContent='👷'"></span></div>
          <div class="gv-tile floor is-green">
            <img src="assets/traps/trap_spike.png" alt="" onerror="this.textContent='📌'">
            <span class="gv-hand">👆</span>
          </div>
          <div class="gv-tile floor">
            <img src="assets/traps/trap_noise.png" alt="" onerror="this.textContent='🔔'">
            <span class="gv-pop">-5</span>
          </div>
          <div class="gv-tile floor"></div>
          <div class="gv-tile office"><img src="assets/tiles/tile_office(1).png" alt="" onerror="this.style.display='none'"></div>
        </div>
      `,
      points: [
        '「<strong>함정</strong>」 탭에서 설비를 고르고, 세입자 방·입구·관리실이 아닌 <strong>일반 빈 바닥(통로)</strong>을 탭해 설치합니다.',
        '<strong>가시 함정</strong>(15)은 밟은 적에게 20 피해, <strong>소음 장치</strong>(15)는 범위 피해 5 + 주변 쿵쾅이를 깨웁니다(제4화부터 새 함정도 해금).',
        '준비 중에는 <strong>지도의 함정을 클릭하고 다른 빈 바닥을 클릭</strong>하면 무료로 이동할 수 있어요. 「<strong>설비 철거</strong>」로 미사용 설비를 치우면 <strong>구매 비용이 전액 환급</strong>됩니다.'
      ],
      tip: '먼저 업체가 꼭 지나가는 통로에 「가시 함정」 하나만 놓아도 체력을 크게 깎을 수 있어요!'
    },
    {
      tabLabel: '5. 적 대책',
      title: '예상 경로와 적 특성을 보고 맞서 싸우세요!',
      caption: '「예상 경로 ON」으로 업체의 이동 경로를 하늘색으로 확인하고, 적 유형에 맞춰 배치를 연구하세요',
      visual: () => `
        <div class="gv-grid" aria-hidden="true">
          <div class="gv-tile entry"><img src="assets/tiles/tile_entrance(1).png" alt="" onerror="this.style.display='none'"></div>
          <div class="gv-tile floor is-route"></div>
          <div class="gv-tile floor is-route"><img src="assets/traps/trap_spike.png" alt="" onerror="this.textContent='📌'"></div>
          <div class="gv-tile floor is-route"></div>
          <div class="gv-tile room"><img src="assets/characters/bibirine.png" alt="" onerror="this.textContent='🐰'"></div>
          <div class="gv-tile office"><img src="assets/tiles/tile_office(1).png" alt="" onerror="this.style.display='none'"></div>
        </div>
        <div class="gv-enemy-cards" aria-hidden="true">
          <div class="gv-enemy-mini"><img src="assets/enemies/enemy_yoshida.png" alt="" onerror="this.style.display='none'"><div><strong>요시다(1화~)</strong><br>우회전 우선 진행</div></div>
          <div class="gv-enemy-mini"><img src="assets/enemies/enemy_gen.png" alt="" onerror="this.style.display='none'"><div><strong>겐(3화~)</strong><br>가시·구멍 회피</div></div>
          <div class="gv-enemy-mini"><img src="assets/enemies/enemy_gonda.png" alt="" onerror="this.style.display='none'"><div><strong>곤다(7화~)</strong><br>설비를 파괴함</div></div>
        </div>
      `,
      points: [
        '도구함의 「<strong>예상 경로 ON/OFF</strong>」(함정 선택 시 자동 ON)를 켜면 업체가 지나가기 쉬운 경로가 하늘색으로 표시됩니다.',
        '세입자의 <strong>탐지 범위(노란색)</strong>와 함정을 예상 경로에 겹쳐 두면 효율적으로 피해를 줄 수 있어요.',
        '스테이지가 진행되면 함정을 간파하는 <strong>겐</strong>이나 설비를 부수는 <strong>곤다</strong> 등이 등장합니다. 오른쪽 아래 「<strong>다음 철거 업체</strong>」 예보를 보고 대비하세요.'
      ],
      tip: '직선 길보다 살짝 돌아가게 파면 세입자와 함정이 공격할 시간을 더 많이 벌 수 있어요!'
    },
    {
      tabLabel: '6. 전투',
      title: '준비가 끝나면 철거 업체를 맞이하세요!',
      caption: '아래 「철거 업체 맞서기」로 전투 시작! 패배해도 배치를 고쳐 몇 번이든 재도전할 수 있어요',
      visual: () => `
        <div class="gv-row" aria-hidden="true">
          <span class="gv-start-btn" style="position:relative">📣 철거 업체 맞서기<span class="gv-hand">👆</span></span>
        </div>
        <div class="gv-row" aria-hidden="true">
          <span class="gv-tool"><img src="assets/icons/icon_pause.png" alt="" onerror="this.style.display='none'">일시정지</span>
          <span class="gv-tool">▶ ×1</span>
          <span class="gv-tool">▶▶ ×2</span>
          <span class="gv-tool" style="position:relative"><img src="assets/icons/icon_money.png" alt="" onerror="this.style.display='none'">분실물 회수<span class="gv-pop is-gold">+10</span></span>
        </div>
      `,
      points: [
        '<strong>세입자 1명 이상</strong>과 <strong>입구~관리실 통로 연결</strong>이 끝나면, 화면 아래 「<strong>📣 철거 업체 맞서기</strong>」 버튼으로 방어를 시작하세요!',
        '전투 중에는 세입자와 함정이 자동으로 움직입니다. 위쪽 버튼으로 <strong>일시정지</strong>나 배속 전환(<strong>×1 / ×2</strong>)을 쓸 수 있어요.',
        '패배해도 결과 화면의 「<strong>배치를 바꿔 재도전</strong>」으로 침공 직전부터 다시 시작할 수 있습니다. 위쪽 「<strong>📖 플레이 방법</strong>」에서 언제든 이 가이드를 다시 열 수 있어요!'
      ],
      tip: '준비 완료! 먼저 제1화 지하에서 「파기 → 입주 → 함정」을 직접 해 볼까요?'
    }
  ];

  function getSteps() {
    return isKo() ? STEPS_KO : isZh() ? STEPS_ZH : isPt() ? STEPS_PT : isEs() ? STEPS_ES : isEn() ? STEPS_EN : STEPS_JA;
  }

  let currentStep = 0;
  let lastSyncInfo = null;
  let previousFocus = null;
  let dockEl = null;
  let overlayEl = null;
  let coachEl = null;
  let lastCoachSignature = '';

  function syncStaticLabels() {
    if (dockEl) {
      const btn = dockEl.querySelector('#guideOpenBtn');
      if (btn) {
        btn.textContent = t('📖 遊び方', '📖 Guide', '📖 Guía', '📖 Guia', '📖 玩法說明', '📖 플레이 방법');
        btn.setAttribute('aria-label', t('遊び方ガイドを開く', 'Open Beginner Guide', 'Abrir guía rápida', 'Abrir guia rápido', '開啟玩法說明指南', '플레이 방법 가이드 열기'));
        btn.setAttribute('title', t('遊び方ガイドを開く', 'Open Beginner Guide', 'Abrir guía rápida', 'Abrir guia rápido', '開啟玩法說明指南', '플레이 방법 가이드 열기'));
      }
    }
    if (coachEl) {
      coachEl.setAttribute('aria-label', t('ステージ1 操作ガイド', 'Chapter 1 Step Guide', 'Guía paso a paso Cap. 1', 'Guia passo a passo Cap. 1', '第 1 話操作引導', '제1화 조작 가이드'));
      const gBtn = coachEl.querySelector('#coachGuideBtn');
      if (gBtn) gBtn.textContent = t('📖 詳しく', '📖 Details', '📖 Ver más', '📖 Ver mais', '📖 詳細說明', '📖 자세히');
      const cBtn = coachEl.querySelector('#coachCloseBtn');
      if (cBtn) cBtn.setAttribute('aria-label', t('ナビを閉じる', 'Hide Guide Bar', 'Ocultar barra guía', 'Ocultar barra guia', '關閉操作引導', '가이드 닫기'));
    }
    if (overlayEl) {
      const steps = getSteps();
      const headTitle = overlayEl.querySelector('.guide-head-title');
      if (headTitle) headTitle.textContent = t('📖 わけあり荘 遊び方ガイド', '📖 Wakeari Manor Guide', '📖 Guía de Pensión Wakeari', '📖 Guia da Pensão Wakeari', '📖 怪咖莊 玩法指南', '📖 별난 하숙집 플레이 가이드');
      const closeTop = overlayEl.querySelector('#guideCloseTop');
      if (closeTop) {
        closeTop.textContent = t('✕ 閉じる', '✕ Close', '✕ Cerrar', '✕ Fechar', '✕ 關閉', '✕ 닫기');
        closeTop.setAttribute('aria-label', t('ガイドを途中で閉じる', 'Close guide', 'Cerrar guía', 'Fechar guia', '關閉玩法指南', '가이드 닫기'));
      }
      const nav = overlayEl.querySelector('#guideStepNav');
      if (nav) {
        nav.setAttribute('aria-label', t('ガイドのステップ', 'Guide steps', 'Pasos de la guía', 'Passos do guia', '指南步驟', '가이드 단계'));
        nav.innerHTML = steps
          .map((st, idx) => `<button type="button" class="guide-step-tab" data-guide-step="${idx}">${st.tabLabel}</button>`)
          .join('');
      }
      const prevBtn = overlayEl.querySelector('#guidePrevBtn');
      if (prevBtn) prevBtn.textContent = t('← 前へ', '← Back', '← Atrás', '← Voltar', '← 上一步', '← 이전');
      const skipBtn = overlayEl.querySelector('#guideSkipBtn');
      if (skipBtn) skipBtn.textContent = t('途中で閉じる', 'Skip Guide', 'Saltar guía', 'Pular guia', '先關閉指南', '중간에 닫기');
      const moguruImg = overlayEl.querySelector('.guide-moguru-tip img');
      if (moguruImg) moguruImg.alt = t('大家・モグル', 'Landlord Moguru', 'Casero Moguru', 'Síndico Moguru', '房東莫古魯', '집주인 모구루');
      renderStep();
    }
    lastCoachSignature = '';
    if (lastSyncInfo) syncLive(lastSyncInfo);
  }

  function ensureDock() {
    if (dockEl || typeof document === 'undefined' || !document.body) return;
    dockEl = document.createElement('div');
    dockEl.id = 'guideDock';
    dockEl.innerHTML = `<button id="guideOpenBtn" type="button" aria-label="${t('遊び方ガイドを開く', 'Open Beginner Guide', 'Abrir guía rápida', 'Abrir guia rápido', '開啟玩法說明指南', '플레이 방법 가이드 열기')}" title="${t('遊び方ガイドを開く', 'Open Beginner Guide', 'Abrir guía rápida', 'Abrir guia rápido', '開啟玩法說明指南', '플레이 방법 가이드 열기')}">${t('📖 遊び方', '📖 Guide', '📖 Guía', '📖 Guia', '📖 玩法說明', '📖 플레이 방법')}</button>`;
    document.body.append(dockEl);
    const btn = dockEl.querySelector('#guideOpenBtn');
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      clickSfx();
      open(0, { fromButton: true });
    });
  }

  function ensureCoach() {
    if (coachEl || typeof document === 'undefined' || !document.body) return;
    coachEl = document.createElement('aside');
    coachEl.id = 'stage1Coach';
    coachEl.setAttribute('aria-label', t('ステージ1 操作ガイド', 'Chapter 1 Step Guide', 'Guía paso a paso Cap. 1', 'Guia passo a passo Cap. 1', '第 1 話操作引導', '제1화 조작 가이드'));
    coachEl.hidden = true;
    coachEl.innerHTML = `
      <img class="coach-moguru" src="assets/hero/character_moguru(1).png" alt="" onerror="this.style.display='none'">
      <div class="coach-copy">
        <span class="coach-step" id="coachStepLabel"></span>
        <span class="coach-text" id="coachText"></span>
      </div>
      <div class="coach-actions">
        <button type="button" class="coach-mini-btn" id="coachGuideBtn">${t('📖 詳しく', '📖 Details', '📖 Ver más', '📖 Ver mais', '📖 詳細說明', '📖 자세히')}</button>
        <button type="button" class="coach-mini-btn" id="coachCloseBtn" aria-label="${t('ナビを閉じる', 'Hide Guide Bar', 'Ocultar barra guía', 'Ocultar barra guia', '關閉操作引導', '가이드 닫기')}">✕</button>
      </div>
    `;
    document.body.append(coachEl);

    coachEl.querySelector('#coachGuideBtn').addEventListener('click', () => {
      clickSfx();
      open(0, { fromButton: true });
    });
    coachEl.querySelector('#coachCloseBtn').addEventListener('click', () => {
      clickSfx();
      saveCoachDismissed(true);
      clearHighlights();
      coachEl.hidden = true;
    });
  }

  function ensureOverlay() {
    if (overlayEl || typeof document === 'undefined' || !document.body) return;
    const steps = getSteps();
    overlayEl = document.createElement('div');
    overlayEl.id = 'guideOverlay';
    overlayEl.setAttribute('role', 'dialog');
    overlayEl.setAttribute('aria-modal', 'true');
    overlayEl.setAttribute('aria-labelledby', 'guideStepTitle');
    overlayEl.hidden = true;
    overlayEl.innerHTML = `
      <div class="guide-card" id="guideCard">
        <header class="guide-head">
          <div class="guide-head-left">
            <h2 class="guide-head-title">${t('📖 わけあり荘 遊び方ガイド', '📖 Wakeari Manor Guide', '📖 Guía de Pensión Wakeari', '📖 Guia da Pensão Wakeari', '📖 怪咖莊 玩法指南', '📖 별난 하숙집 플레이 가이드')}</h2>
            <span class="guide-step-count" id="guideStepCount">1 / ${steps.length}</span>
          </div>
          <button type="button" class="guide-close-top" id="guideCloseTop" aria-label="${t('ガイドを途中で閉じる', 'Close guide', 'Cerrar guía', 'Fechar guia', '關閉玩法指南', '가이드 닫기')}">${t('✕ 閉じる', '✕ Close', '✕ Cerrar', '✕ Fechar', '✕ 關閉', '✕ 닫기')}</button>
        </header>
        <nav class="guide-step-nav" id="guideStepNav" aria-label="${t('ガイドのステップ', 'Guide steps', 'Pasos de la guía', 'Passos do guia', '指南步驟', '가이드 단계')}"></nav>
        <div class="guide-body" id="guideBody">
          <h3 class="guide-step-title" id="guideStepTitle"></h3>
          <div class="guide-visual" id="guideVisual"></div>
          <ul class="guide-points" id="guidePoints"></ul>
          <div class="guide-moguru-tip">
            <img src="assets/hero/character_moguru(1).png" alt="${t('大家・モグル', 'Landlord Moguru', 'Casero Moguru', 'Síndico Moguru', '房東莫古魯', '집주인 모구루')}" onerror="this.style.display='none'">
            <span id="guideTipText"></span>
          </div>
        </div>
        <footer class="guide-foot">
          <button type="button" class="guide-btn" id="guidePrevBtn">${t('← 前へ', '← Back', '← Atrás', '← Voltar', '← 上一步', '← 이전')}</button>
          <div class="guide-foot-right">
            <button type="button" class="guide-btn is-ghost" id="guideSkipBtn">${t('途中で閉じる', 'Skip Guide', 'Saltar guía', 'Pular guia', '先關閉指南', '중간에 닫기')}</button>
            <button type="button" class="guide-btn is-primary" id="guideNextBtn">${t('次へ →', 'Next →', 'Siguiente →', 'Próximo →', '下一步 →', '다음 →')}</button>
          </div>
        </footer>
      </div>
    `;
    document.body.append(overlayEl);

    const nav = overlayEl.querySelector('#guideStepNav');
    nav.innerHTML = steps.map((st, idx) =>
      `<button type="button" class="guide-step-tab" data-guide-step="${idx}">${st.tabLabel}</button>`
    ).join('');

    nav.addEventListener('click', (e) => {
      const b = e.target.closest('[data-guide-step]');
      if (!b) return;
      clickSfx();
      setStep(Number(b.dataset.guideStep));
    });

    overlayEl.querySelector('#guideCloseTop').addEventListener('click', () => {
      clickSfx();
      close(true);
    });
    overlayEl.querySelector('#guideSkipBtn').addEventListener('click', () => {
      clickSfx();
      close(true);
    });
    overlayEl.querySelector('#guidePrevBtn').addEventListener('click', () => {
      if (currentStep <= 0) return;
      clickSfx();
      setStep(currentStep - 1);
    });
    overlayEl.querySelector('#guideNextBtn').addEventListener('click', () => {
      clickSfx();
      if (currentStep >= getSteps().length - 1) {
        close(true);
      } else {
        setStep(currentStep + 1);
      }
    });
    overlayEl.addEventListener('click', (e) => {
      if (e.target === overlayEl) {
        clickSfx();
        close(true);
      }
    });
    document.addEventListener('keydown', (e) => {
      if (!isOpen()) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        close(true);
      } else if (e.key === 'ArrowRight') {
        if (currentStep < getSteps().length - 1) setStep(currentStep + 1);
      } else if (e.key === 'ArrowLeft') {
        if (currentStep > 0) setStep(currentStep - 1);
      }
    });
  }

  function renderStep() {
    if (!overlayEl) return;
    const steps = getSteps();
    const step = steps[currentStep];
    overlayEl.querySelector('#guideStepCount').textContent = `${currentStep + 1} / ${steps.length}`;
    overlayEl.querySelector('#guideStepTitle').textContent = step.title;
    overlayEl.querySelector('#guideVisual').innerHTML = `${step.visual()}<div class="gv-caption">${step.caption}</div>`;
    overlayEl.querySelector('#guidePoints').innerHTML = step.points.map((p) => `<li>${p}</li>`).join('');
    overlayEl.querySelector('#guideTipText').textContent = isKo()
      ? `모구루: 「${step.tip}」`
      : isZh()
      ? `莫古魯：「${step.tip}」`
      : (isPt() || isEs() || isEn())
      ? `Moguru: "${step.tip}"`
      : `モグル：「${step.tip}」`;

    const tabs = overlayEl.querySelectorAll('.guide-step-tab');
    tabs.forEach((btn, i) => {
      const active = i === currentStep;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-current', active ? 'step' : 'false');
    });

    const prevBtn = overlayEl.querySelector('#guidePrevBtn');
    const skipBtn = overlayEl.querySelector('#guideSkipBtn');
    const nextBtn = overlayEl.querySelector('#guideNextBtn');
    prevBtn.disabled = currentStep === 0;
    const isLast = currentStep === steps.length - 1;
    skipBtn.hidden = isLast;
    nextBtn.textContent = isLast ? t('さあ、始めよう！', 'Let’s Play!', '¡A Jugar!', 'Vamos Jogar!', '開始吧！', '자, 시작해 볼까요!') : t('次へ →', 'Next →', 'Siguiente →', 'Próximo →', '下一步 →', '다음 →');

    const bodyEl = overlayEl.querySelector('#guideBody');
    if (bodyEl) bodyEl.scrollTop = 0;
  }

  function setStep(idx) {
    currentStep = Math.max(0, Math.min(getSteps().length - 1, Number(idx) || 0));
    renderStep();
  }

  function isOpen() {
    return !!overlayEl && !overlayEl.hidden;
  }

  function open(stepIndex = 0) {
    ensureDock();
    ensureCoach();
    ensureOverlay();
    if (!overlayEl) return;
    previousFocus = document.activeElement;
    syncStaticLabels();
    setStep(stepIndex);
    overlayEl.hidden = false;
    clearHighlights();
    if (coachEl) coachEl.hidden = true;
    const nextBtn = overlayEl.querySelector('#guideNextBtn');
    nextBtn?.focus?.();
  }

  function close(markSeen = true) {
    if (markSeen) saveSeen();
    if (overlayEl) overlayEl.hidden = true;
    if (previousFocus && typeof previousFocus.focus === 'function') {
      try { previousFocus.focus(); } catch {}
    }
    previousFocus = null;
    if (lastSyncInfo) syncLive(lastSyncInfo);
  }

  function maybeAutoOpenFirst() {
    if (seen || isOpen()) return false;
    open(0);
    return true;
  }

  // --- Stage 1 Non-Blocking Live Coach Logic ---
  const isWalk = (tileType) => tileType === 'floor' || tileType === 'entry' || tileType === 'office';
  function near(p) {
    const x = p % W, y = Math.floor(p / W), out = [];
    if (y > 0) out.push(p - W);
    if (x < W - 1) out.push(p + 1);
    if (y < H - 1) out.push(p + W);
    if (x > 0) out.push(p - 1);
    return out;
  }

  function findNextDigTile(tiles) {
    if (!Array.isArray(tiles) || tiles.length !== W * H) return null;
    const distArr = new Int32Array(W * H).fill(1e9);
    const prev = new Int32Array(W * H).fill(-1);
    const dq = [ENTRY];
    distArr[ENTRY] = 0;
    while (dq.length) {
      const p = dq.shift();
      if (p === OFFICE) break;
      for (const n of near(p)) {
        const tileType = tiles[n];
        const nx = n % W, ny = Math.floor(n / W);
        const diggable = tileType === 'wall' && nx > 0 && nx < W - 1 && ny > 0 && ny < H - 1;
        if (!isWalk(tileType) && !diggable) continue;
        const w = isWalk(tileType) ? 0 : 1;
        if (distArr[p] + w < distArr[n]) {
          distArr[n] = distArr[p] + w;
          prev[n] = p;
          if (w === 0) dq.unshift(n);
          else dq.push(n);
        }
      }
    }
    if (prev[OFFICE] === -1) return null;
    const path = [];
    for (let cur = OFFICE; cur !== -1; cur = prev[cur]) path.unshift(cur);
    return path.find((p) => tiles[p] === 'wall') ?? null;
  }

  function findResidentSpot(tiles, rooms, equip) {
    if (!Array.isArray(tiles)) return null;
    const roomByCell = new Map();
    if (Array.isArray(rooms)) {
      for (const r of rooms) {
        for (const c of r.cells || []) roomByCell.set(c, r);
      }
    }
    const candidates = [[3, 2], [9, 7], [14, 2]];
    for (let y = 1; y <= H - 4; y++) {
      for (let x = 1; x <= W - 4; x++) {
        if (!candidates.some(([cx, cy]) => cx === x && cy === y)) candidates.push([x, y]);
      }
    }
    for (const [x, y] of candidates) {
      const topLeft = y * W + x;
      const firstRoom = roomByCell.get(topLeft) || null;
      const exactFreeRoom = firstRoom && firstRoom.cells?.length === 9 && firstRoom.cells[0] === topLeft;
      let ok = true;
      for (let dy = 0; dy < 3 && ok; dy++) {
        for (let dx = 0; dx < 3; dx++) {
          const p = (y + dy) * W + (x + dx);
          const cellRoom = roomByCell.get(p) || null;
          if (tiles[p] !== 'floor' || (equip && equip[p]) || (cellRoom && !(exactFreeRoom && cellRoom === firstRoom))) {
            ok = false;
            break;
          }
        }
      }
      if (ok) return topLeft;
    }
    return null;
  }

  function findTrapSpot(tiles, rooms, units, equip) {
    if (!Array.isArray(tiles)) return null;
    const q = [ENTRY];
    const seenSet = new Set([ENTRY]);
    const prev = new Map();
    let found = false;
    for (let i = 0; i < q.length; i++) {
      const p = q[i];
      if (p === OFFICE) { found = true; break; }
      for (const n of near(p)) {
        if (!seenSet.has(n) && isWalk(tiles[n])) {
          seenSet.add(n);
          prev.set(n, p);
          q.push(n);
        }
      }
    }
    if (!found) return null;
    const path = [];
    for (let cur = OFFICE; cur != null; cur = prev.get(cur)) path.unshift(cur);
    const roomCells = new Set();
    if (Array.isArray(rooms) && rooms.length) {
      for (const r of rooms) for (const c of r.cells || []) roomCells.add(c);
    } else {
      for (const u of units || []) {
        const ux = u.pos % W, uy = Math.floor(u.pos / W);
        for (let dy = 0; dy < 3; dy++) for (let dx = 0; dx < 3; dx++) roomCells.add((uy + dy) * W + (ux + dx));
      }
    }
    const floors = path.filter((p) => tiles[p] === 'floor' && !equip?.[p] && !roomCells.has(p));
    return floors[Math.floor(floors.length / 2)] ?? floors[0] ?? null;
  }

  function clearHighlights() {
    if (typeof document === 'undefined' || !document.querySelectorAll) return;
    document.querySelectorAll('.guide-focus-target').forEach((el) => el.classList.remove('guide-focus-target'));
    document.querySelectorAll('#map .tile.guide-tile-focus').forEach((el) => el.classList.remove('guide-tile-focus'));
    document.querySelectorAll('#map .tile .guide-tile-pin').forEach((el) => el.remove());
  }

  function applyFocusSelector(sel) {
    const el = document.querySelector?.(sel);
    if (el) el.classList.add('guide-focus-target');
  }

  function applyTileHighlight(pos) {
    if (pos == null) return;
    const mapEl = document.getElementById?.('map');
    const tile = mapEl?.children?.[pos];
    if (!tile) return;
    tile.classList.add('guide-tile-focus');
    if (document.createElement && !tile.querySelector?.('.guide-tile-pin')) {
      const pin = document.createElement('span');
      pin.className = 'guide-tile-pin';
      pin.setAttribute('aria-hidden', 'true');
      pin.textContent = '👆';
      tile.append(pin);
    }
  }

  function syncLive(info) {
    lastSyncInfo = info;
    ensureDock();
    ensureCoach();
    clearHighlights();

    const activeStage1 =
      !!info &&
      info.sessionActive &&
      info.wave === 0 &&
      info.phase === 'build' &&
      !info.storyOpen &&
      !info.modalOpen &&
      !isOpen() &&
      !coachDismissed;

    if (!activeStage1) {
      if (coachEl) coachEl.hidden = true;
      return;
    }

    let stepBadge = '';
    let text = '';
    let targetSelector = null;
    let targetTile = null;

    if (!info.connected) {
      stepBadge = t('ステージ1手順 1 / 4（通路を掘る）', 'Ch.1 Step 1 / 4 (Dig a Path)', 'Cap.1 Paso 1 / 4 (Cava un Camino)', 'Cap.1 Passo 1 / 4 (Cave um Caminho)', '第 1 話步驟 1 / 4（挖掘通道）', '제1화 단계 1 / 4 (통로 파기)');
      if (info.activeTab !== 'dig') {
        text = t('右の「⛏ 掘る」タブを選んで、地下の壁を掘ろう！', 'Select the "Dig" tab on the right to carve a hallway!', '¡Elige la pestaña "Cavar" a la derecha para abrir paso!', 'Abra a aba "Cavar" à direita para abrir um corredor!', '點選右側的「⛏ 挖掘」分頁，挖開地下牆壁吧！', '오른쪽 「⛏ 파기」 탭을 눌러 지하 벽을 파 보세요!');
        targetSelector = '#tabs button[data-tab="dig"]';
      } else if (info.mode !== 'dig') {
        text = t('「1マス掘る（-5）」を選んで壁をタップしよう！', 'Pick "Dig 1 Tile (-5)" and tap a wall!', '¡Elige "Cavar 1 Casilla (-5)" y toca un muro!', 'Escolha "Cavar 1 Bloco (-5)" e toque numa parede!', '選擇「挖掘1格（-5）」再點選牆壁吧！', '「1칸 파기(-5)」를 고르고 벽을 탭해 보세요!');
        targetSelector = '#tools button[data-mode="dig"]';
      } else {
        targetTile = findNextDigTile(info.tiles);
        text = t('光っている壁をタップ！ 入口から管理室まで道をつなごう', 'Tap the glowing wall to connect Entry and Office!', '¡Toca el muro brillante para unir Entrada y Oficina!', 'Toque na parede brilhante para ligar Entrada e Escritório!', '點選發光的牆壁！從入口一路打通到管理室吧', '빛나는 벽을 탭! 입구부터 관리실까지 길을 이어 보세요');
      }
    } else if (!info.units || info.units.length === 0) {
      stepBadge = t('ステージ1手順 2 / 4（住人を配置）', 'Ch.1 Step 2 / 4 (Place a Resident)', 'Cap.1 Paso 2 / 4 (Instala un Vecino)', 'Cap.1 Passo 2 / 4 (Instale um Morador)', '第 1 話步驟 2 / 4（配置房客）', '제1화 단계 2 / 4 (세입자 배치)');
      if (info.activeTab !== 'home') {
        text = t('道がつながった！ 次は「🏠 住まい」タブを押そう', 'Path connected! Now select the "Homes" tab.', '¡Camino listo! Ahora abre la pestaña "Hogar".', 'Caminho ligado! Agora abra a aba "Morar".', '通道打通了！接著點選「🏠 居住」分頁吧', '길이 이어졌어요! 다음은 「🏠 입주」 탭을 눌러 보세요');
        targetSelector = '#tabs button[data-tab="home"]';
      } else if (info.mode !== 'pak' && info.mode !== 'bibi') {
        text = t('「パクゾー（-25）」か「ビビリーヌ（-20）」を選ぼう！', 'Pick "Chompo (-25)" or "Jitterina (-20)"!', '¡Elige a "Zampón (-25)" o "Tiemblina (-20)"!', 'Escolha "Bocão (-25)" ou "Tremelica (-20)"!', '選擇「大口怪（-25）」或「抖抖妮（-20）」吧！', '「와구몬(-25)」이나 「덜덜이(-20)」를 골라 보세요!');
        targetSelector = '#tools button[data-mode="pak"]';
      } else {
        targetTile = findResidentSpot(info.tiles, info.rooms, info.equip);
        text = t('光っている3×3空き床の「左上マス」をタップして配置！', 'Tap the glowing top-left tile of an open 3×3 area!', '¡Toca la esquina superior izquierda del área 3×3 brillante!', 'Toque no canto superior esquerdo da área 3×3 brilhante!', '點選發光 3×3 空地板的「左上角格」即可配置！', '빛나는 3×3 빈 바닥의 「왼쪽 위 칸」을 탭해 배치하세요!');
      }
    } else if ((!info.equip || Object.keys(info.equip).length === 0) && info.money >= 15) {
      stepBadge = t('ステージ1手順 3 / 4（罠を仕掛ける）', 'Ch.1 Step 3 / 4 (Set a Trap)', 'Cap.1 Paso 3 / 4 (Pon una Trampa)', 'Cap.1 Passo 3 / 4 (Monte uma Armadilha)', '第 1 話步驟 3 / 4（設置陷阱）', '제1화 단계 3 / 4 (함정 설치)');
      if (info.activeTab !== 'trap') {
        text = t('住人が入居したよ！ 「🪤 罠」タブを押して設備を選ぼう', 'Resident moved in! Open the "Traps" tab next.', '¡Vecino instalado! Abre ahora la pestaña "Trampas".', 'Morador instalado! Agora abra a aba "Armadilhas".', '房客入住了！點選「🪤 陷阱」分頁挑選設備吧', '세입자가 입주했어요! 「🪤 함정」 탭을 눌러 설비를 골라 보세요');
        targetSelector = '#tabs button[data-tab="trap"]';
      } else if (info.mode !== 'spike' && info.mode !== 'noise') {
        text = t('「トゲ罠（-15）」か「騒音装置（-15）」を選ぼう！', 'Pick "Spike Trap (-15)" or "Noise Maker (-15)"!', '¡Elige "Trampa Púas (-15)" o "Bocina Ruidosa (-15)"!', 'Escolha "Piso Espinhos (-15)" ou "Buzina Alta (-15)"!', '選擇「尖刺陷阱（-15）」或「噪音裝置（-15）」吧！', '「가시 함정(-15)」이나 「소음 장치(-15)」를 골라 보세요!');
        targetSelector = '#tools button[data-mode="spike"]';
      } else {
        targetTile = findTrapSpot(info.tiles, info.rooms, info.units, info.equip);
        text = t('光っている通路マスをタップして罠を仕掛けよう！', 'Tap the glowing hallway tile to set your trap!', '¡Toca el pasillo brillante para colocar tu trampa!', 'Toque no corredor brilhante para armar sua armadilha!', '點選發光的通道格來佈置陷阱吧！', '빛나는 통로 칸을 탭해 함정을 설치하세요!');
      }
    } else {
      stepBadge = t('ステージ1手順 4 / 4（防衛スタート）', 'Ch.1 Step 4 / 4 (Start Defense)', 'Cap.1 Paso 4 / 4 (¡A Defender!)', 'Cap.1 Passo 4 / 4 (Defender!)', '第 1 話步驟 4 / 4（開始防衛）', '제1화 단계 4 / 4 (방어 시작)');
      text = t('準備OK！ 下の「📣 立ち退き業者を迎える」で戦闘開始！', 'All set! Hit "Bring On the Crew!" below to begin!', '¡Todo listo! Pulsa "¡Que Vengan!" abajo para empezar.', 'Tudo pronto! Clique em "Pode Vir!" abaixo para começar!', '準備就緒！按下方的「📣 迎接拆遷業者」開戰吧！', '준비 완료! 아래 「📣 철거 업체 맞서기」로 전투 시작!');
      targetSelector = '#start';
    }

    if (coachEl) {
      coachEl.hidden = false;
      const sig = `${stepBadge}|${text}`;
      if (sig !== lastCoachSignature) {
        lastCoachSignature = sig;
        const badgeEl = coachEl.querySelector('#coachStepLabel');
        const textEl = coachEl.querySelector('#coachText');
        if (badgeEl) badgeEl.textContent = stepBadge;
        if (textEl) textEl.textContent = text;
      }
    }

    if (targetSelector) applyFocusSelector(targetSelector);
    if (targetTile != null) applyTileHighlight(targetTile);
  }

  if (typeof document !== 'undefined') {
    const init = () => {
      ensureDock();
      ensureCoach();
      ensureOverlay();
      syncStaticLabels();
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
    else init();
  }

  if (typeof window !== 'undefined' && window.WakeariI18n && window.WakeariI18n.onChange) {
    window.WakeariI18n.onChange(syncStaticLabels);
  }

  return {
    open,
    close,
    isOpen,
    setStep,
    hasSeen: () => seen,
    maybeAutoOpenFirst,
    syncLive,
    getState: () => ({
      open: isOpen(),
      step: currentStep,
      totalSteps: getSteps().length,
      seen,
      coachDismissed,
      coachVisible: !!coachEl && !coachEl.hidden
    }),
    get STEPS() {
      return getSteps();
    }
  };
})();
