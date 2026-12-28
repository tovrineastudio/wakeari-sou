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
  const t = (ja, en, es) =>
    typeof window !== 'undefined' && window.WakeariI18n && window.WakeariI18n.pick
      ? window.WakeariI18n.pick(ja, en, es)
      : isEs() && es != null ? es : isEn() ? en : ja;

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

  function getSteps() {
    return isEs() ? STEPS_ES : isEn() ? STEPS_EN : STEPS_JA;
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
        btn.textContent = t('📖 遊び方', '📖 Guide', '📖 Guía');
        btn.setAttribute('aria-label', t('遊び方ガイドを開く', 'Open Beginner Guide', 'Abrir guía rápida'));
        btn.setAttribute('title', t('遊び方ガイドを開く', 'Open Beginner Guide', 'Abrir guía rápida'));
      }
    }
    if (coachEl) {
      coachEl.setAttribute('aria-label', t('ステージ1 操作ガイド', 'Chapter 1 Step Guide', 'Guía paso a paso Cap. 1'));
      const gBtn = coachEl.querySelector('#coachGuideBtn');
      if (gBtn) gBtn.textContent = t('📖 詳しく', '📖 Details', '📖 Ver más');
      const cBtn = coachEl.querySelector('#coachCloseBtn');
      if (cBtn) cBtn.setAttribute('aria-label', t('ナビを閉じる', 'Hide Guide Bar', 'Ocultar barra guía'));
    }
    if (overlayEl) {
      const steps = getSteps();
      const headTitle = overlayEl.querySelector('.guide-head-title');
      if (headTitle) headTitle.textContent = t('📖 わけあり荘 遊び方ガイド', '📖 Wakeari Manor Guide', '📖 Guía de Pensión Wakeari');
      const closeTop = overlayEl.querySelector('#guideCloseTop');
      if (closeTop) {
        closeTop.textContent = t('✕ 閉じる', '✕ Close', '✕ Cerrar');
        closeTop.setAttribute('aria-label', t('ガイドを途中で閉じる', 'Close guide', 'Cerrar guía'));
      }
      const nav = overlayEl.querySelector('#guideStepNav');
      if (nav) {
        nav.setAttribute('aria-label', t('ガイドのステップ', 'Guide steps', 'Pasos de la guía'));
        nav.innerHTML = steps
          .map((st, idx) => `<button type="button" class="guide-step-tab" data-guide-step="${idx}">${st.tabLabel}</button>`)
          .join('');
      }
      const prevBtn = overlayEl.querySelector('#guidePrevBtn');
      if (prevBtn) prevBtn.textContent = t('← 前へ', '← Back', '← Atrás');
      const skipBtn = overlayEl.querySelector('#guideSkipBtn');
      if (skipBtn) skipBtn.textContent = t('途中で閉じる', 'Skip Guide', 'Saltar guía');
      const moguruImg = overlayEl.querySelector('.guide-moguru-tip img');
      if (moguruImg) moguruImg.alt = t('大家・モグル', 'Landlord Moguru', 'Casero Moguru');
      renderStep();
    }
    lastCoachSignature = '';
    if (lastSyncInfo) syncLive(lastSyncInfo);
  }

  function ensureDock() {
    if (dockEl || typeof document === 'undefined' || !document.body) return;
    dockEl = document.createElement('div');
    dockEl.id = 'guideDock';
    dockEl.innerHTML = `<button id="guideOpenBtn" type="button" aria-label="${t('遊び方ガイドを開く', 'Open Beginner Guide', 'Abrir guía rápida')}" title="${t('遊び方ガイドを開く', 'Open Beginner Guide', 'Abrir guía rápida')}">${t('📖 遊び方', '📖 Guide', '📖 Guía')}</button>`;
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
    coachEl.setAttribute('aria-label', t('ステージ1 操作ガイド', 'Chapter 1 Step Guide', 'Guía paso a paso Cap. 1'));
    coachEl.hidden = true;
    coachEl.innerHTML = `
      <img class="coach-moguru" src="assets/hero/character_moguru(1).png" alt="" onerror="this.style.display='none'">
      <div class="coach-copy">
        <span class="coach-step" id="coachStepLabel"></span>
        <span class="coach-text" id="coachText"></span>
      </div>
      <div class="coach-actions">
        <button type="button" class="coach-mini-btn" id="coachGuideBtn">${t('📖 詳しく', '📖 Details', '📖 Ver más')}</button>
        <button type="button" class="coach-mini-btn" id="coachCloseBtn" aria-label="${t('ナビを閉じる', 'Hide Guide Bar', 'Ocultar barra guía')}">✕</button>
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
            <h2 class="guide-head-title">${t('📖 わけあり荘 遊び方ガイド', '📖 Wakeari Manor Guide', '📖 Guía de Pensión Wakeari')}</h2>
            <span class="guide-step-count" id="guideStepCount">1 / ${steps.length}</span>
          </div>
          <button type="button" class="guide-close-top" id="guideCloseTop" aria-label="${t('ガイドを途中で閉じる', 'Close guide', 'Cerrar guía')}">${t('✕ 閉じる', '✕ Close', '✕ Cerrar')}</button>
        </header>
        <nav class="guide-step-nav" id="guideStepNav" aria-label="${t('ガイドのステップ', 'Guide steps', 'Pasos de la guía')}"></nav>
        <div class="guide-body" id="guideBody">
          <h3 class="guide-step-title" id="guideStepTitle"></h3>
          <div class="guide-visual" id="guideVisual"></div>
          <ul class="guide-points" id="guidePoints"></ul>
          <div class="guide-moguru-tip">
            <img src="assets/hero/character_moguru(1).png" alt="${t('大家・モグル', 'Landlord Moguru', 'Casero Moguru')}" onerror="this.style.display='none'">
            <span id="guideTipText"></span>
          </div>
        </div>
        <footer class="guide-foot">
          <button type="button" class="guide-btn" id="guidePrevBtn">${t('← 前へ', '← Back', '← Atrás')}</button>
          <div class="guide-foot-right">
            <button type="button" class="guide-btn is-ghost" id="guideSkipBtn">${t('途中で閉じる', 'Skip Guide', 'Saltar guía')}</button>
            <button type="button" class="guide-btn is-primary" id="guideNextBtn">${t('次へ →', 'Next →', 'Siguiente →')}</button>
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
    overlayEl.querySelector('#guideTipText').textContent = isEs()
      ? `Moguru: "${step.tip}"`
      : isEn()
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
    nextBtn.textContent = isLast ? t('さあ、始めよう！', 'Let’s Play!', '¡A Jugar!') : t('次へ →', 'Next →', 'Siguiente →');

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
      stepBadge = t('ステージ1手順 1 / 4（通路を掘る）', 'Ch.1 Step 1 / 4 (Dig a Path)', 'Cap.1 Paso 1 / 4 (Cava un Camino)');
      if (info.activeTab !== 'dig') {
        text = t('右の「⛏ 掘る」タブを選んで、地下の壁を掘ろう！', 'Select the "Dig" tab on the right to carve a hallway!', '¡Elige la pestaña "Cavar" a la derecha para abrir paso!');
        targetSelector = '#tabs button[data-tab="dig"]';
      } else if (info.mode !== 'dig') {
        text = t('「1マス掘る（-5）」を選んで壁をタップしよう！', 'Pick "Dig 1 Tile (-5)" and tap a wall!', '¡Elige "Cavar 1 Casilla (-5)" y toca un muro!');
        targetSelector = '#tools button[data-mode="dig"]';
      } else {
        targetTile = findNextDigTile(info.tiles);
        text = t('光っている壁をタップ！ 入口から管理室まで道をつなごう', 'Tap the glowing wall to connect Entry and Office!', '¡Toca el muro brillante para unir Entrada y Oficina!');
      }
    } else if (!info.units || info.units.length === 0) {
      stepBadge = t('ステージ1手順 2 / 4（住人を配置）', 'Ch.1 Step 2 / 4 (Place a Resident)', 'Cap.1 Paso 2 / 4 (Instala un Vecino)');
      if (info.activeTab !== 'home') {
        text = t('道がつながった！ 次は「🏠 住まい」タブを押そう', 'Path connected! Now select the "Homes" tab.', '¡Camino listo! Ahora abre la pestaña "Hogar".');
        targetSelector = '#tabs button[data-tab="home"]';
      } else if (info.mode !== 'pak' && info.mode !== 'bibi') {
        text = t('「パクゾー（-25）」か「ビビリーヌ（-20）」を選ぼう！', 'Pick "Chompo (-25)" or "Jitterina (-20)"!', '¡Elige a "Zampón (-25)" o "Tiemblina (-20)"!');
        targetSelector = '#tools button[data-mode="pak"]';
      } else {
        targetTile = findResidentSpot(info.tiles, info.rooms, info.equip);
        text = t('光っている3×3空き床の「左上マス」をタップして配置！', 'Tap the glowing top-left tile of an open 3×3 area!', '¡Toca la esquina superior izquierda del área 3×3 brillante!');
      }
    } else if ((!info.equip || Object.keys(info.equip).length === 0) && info.money >= 15) {
      stepBadge = t('ステージ1手順 3 / 4（罠を仕掛ける）', 'Ch.1 Step 3 / 4 (Set a Trap)', 'Cap.1 Paso 3 / 4 (Pon una Trampa)');
      if (info.activeTab !== 'trap') {
        text = t('住人が入居したよ！ 「🪤 罠」タブを押して設備を選ぼう', 'Resident moved in! Open the "Traps" tab next.', '¡Vecino instalado! Abre ahora la pestaña "Trampas".');
        targetSelector = '#tabs button[data-tab="trap"]';
      } else if (info.mode !== 'spike' && info.mode !== 'noise') {
        text = t('「トゲ罠（-15）」か「騒音装置（-15）」を選ぼう！', 'Pick "Spike Trap (-15)" or "Noise Maker (-15)"!', '¡Elige "Trampa Púas (-15)" o "Bocina Ruidosa (-15)"!');
        targetSelector = '#tools button[data-mode="spike"]';
      } else {
        targetTile = findTrapSpot(info.tiles, info.rooms, info.units, info.equip);
        text = t('光っている通路マスをタップして罠を仕掛けよう！', 'Tap the glowing hallway tile to set your trap!', '¡Toca el pasillo brillante para colocar tu trampa!');
      }
    } else {
      stepBadge = t('ステージ1手順 4 / 4（防衛スタート）', 'Ch.1 Step 4 / 4 (Start Defense)', 'Cap.1 Paso 4 / 4 (¡A Defender!)');
      text = t('準備OK！ 下の「📣 立ち退き業者を迎える」で戦闘開始！', 'All set! Hit "Bring On the Crew!" below to begin!', '¡Todo listo! Pulsa "¡Que Vengan!" abajo para empezar.');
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
