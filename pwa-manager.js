(() => {
  'use strict';

  const APP_ID = 'wakeari-sou';
  const SAVE_KEYS = [
    'wakeari-game-autosave-v1',
    'wakeari-story-unlocked-v1',
    'wakeari-audio-prefs-v1',
    'wakeari-guide-seen-v1',
    'wakeari-stage1-coach-v1',
    'wakeari-lang-v1'
  ];
  const t = (ja, en, es, pt, zh) => (window.WakeariI18n ? window.WakeariI18n.pick(ja, en, es, pt, zh) : ja);

  const root = document.documentElement;
  const frame = document.getElementById('game-frame');
  const installBtn = document.getElementById('installBtn');
  const installHelpModal = document.getElementById('installHelpModal');
  const installHelpTitle = document.getElementById('installHelpTitle');
  const installHelpIntro = document.getElementById('installHelpIntro');
  const installHelpSteps = document.getElementById('installHelpSteps');
  const installHelpClose = document.getElementById('installHelpClose');

  const updateBanner = document.getElementById('pwaUpdateBanner');
  const updateApplyBtn = document.getElementById('pwaUpdateApplyBtn');
  const updateLaterBtn = document.getElementById('pwaUpdateLaterBtn');
  const offlineBadge = document.getElementById('offlineBadge');

  const saveTransferBtn = document.getElementById('saveTransferBtn');
  const saveModal = document.getElementById('saveTransferModal');
  const saveModalClose = document.getElementById('saveModalClose');
  const saveExportArea = document.getElementById('saveExportArea');
  const saveCopyBtn = document.getElementById('saveCopyBtn');
  const saveDownloadBtn = document.getElementById('saveDownloadBtn');
  const saveImportArea = document.getElementById('saveImportArea');
  const saveImportFile = document.getElementById('saveImportFile');
  const saveImportBtn = document.getElementById('saveImportBtn');
  const saveTransferStatus = document.getElementById('saveTransferStatus');

  let deferredPrompt = null;
  let swReg = null;
  let waitingWorker = null;
  let pendingUpdatedVersion = null;
  let activeVersion = null;
  let updateDismissedVersion = null;
  let reloadingForUpdate = false;
  let lastUpdateCheckAt = 0;

  function showToast(msg) {
    if (window.WakeariViewport && typeof window.WakeariViewport.showToast === 'function') {
      window.WakeariViewport.showToast(msg);
      return;
    }
    const el = document.getElementById('shellToast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    window.setTimeout(() => {
      el.hidden = true;
    }, 3600);
  }

  function isStandalonePwa() {
    if (window.WakeariViewport && typeof window.WakeariViewport.isStandalonePwa === 'function') {
      return window.WakeariViewport.isStandalonePwa();
    }
    try {
      if (window.navigator && window.navigator.standalone === true) return true;
      if (typeof window.matchMedia === 'function') {
        if (window.matchMedia('(display-mode: standalone)').matches) return true;
        if (window.matchMedia('(display-mode: fullscreen)').matches) return true;
      }
    } catch {
      // ignore
    }
    return false;
  }

  function isIosDevice() {
    const ua = navigator.userAgent || '';
    const platform = navigator.platform || '';
    return /iPad|iPhone|iPod/.test(ua) || (platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }

  function isAndroidDevice() {
    return /Android/i.test(navigator.userAgent || '');
  }

  function currentScreen() {
    return (window.WakeariViewport && window.WakeariViewport.getScreen?.()) || root.dataset.screen || 'title';
  }

  // --- Install UI ---
  function syncInstallUi() {
    const installed = isStandalonePwa();
    root.dataset.pwa = installed ? 'true' : 'false';
    if (installBtn) {
      installBtn.hidden = installed;
    }
  }

  function openInstallGuide() {
    if (!installHelpModal || !installHelpTitle || !installHelpIntro || !installHelpSteps) return;
    if (isIosDevice()) {
      installHelpTitle.textContent = t('iPhone / iPad でアプリとして追加', 'Install on iPhone / iPad', 'Instalar en iPhone / iPad', 'Instalar no iPhone / iPad', '在 iPhone / iPad 加入主畫面應用程式');
      installHelpIntro.textContent = t(
        'Safariの「ホーム画面に追加」からインストールすると、アドレスバーなしの横画面アプリとして起動できます。',
        'Add this game from Safari to your Home Screen to launch it as a full-screen landscape app.',
        'Añade este juego a tu pantalla de inicio desde Safari para abrirlo en pantalla completa horizontal.',
        'Adicione o jogo à Tela de Início pelo Safari para abrir em tela cheia na horizontal.',
        '透過 Safari 的「加入主畫面」安裝後，即可像應用程式一樣無網址列橫向全螢幕啟動。'
      );
      installHelpSteps.innerHTML = t(
        '<li>Safariの画面下部（または上部）の「共有」ボタンをタップ</li><li>メニューから「ホーム画面に追加」を選択</li><li>ホーム画面の「わけあり荘」アイコンから起動</li>',
        '<li>Tap the <strong>Share</strong> button in Safari</li><li>Select <strong>Add to Home Screen</strong></li><li>Launch from the <strong>Wakeari Manor</strong> icon on your Home Screen</li>',
        '<li>Toca el botón <strong>Compartir</strong> en Safari</li><li>Selecciona <strong>Añadir a pantalla de inicio</strong></li><li>Ábrelo desde el ícono <strong>Pensión Wakeari</strong></li>',
        '<li>Toque no botão <strong>Compartilhar</strong> no Safari</li><li>Selecione <strong>Adicionar à Tela de Início</strong></li><li>Abra pelo ícone <strong>Pensão Wakeari</strong></li>',
        '<li>點選 Safari 下方（或上方）的<strong>分享</strong>按鈕</li><li>從選單選擇<strong>加入主畫面</strong></li><li>從主畫面的<strong>怪咖莊</strong>圖示啟動遊戲</li>'
      );
    } else if (isAndroidDevice()) {
      installHelpTitle.textContent = t('Android でアプリとしてインストール', 'Install on Android', 'Instalar en Android', 'Instalar no Android', '在 Android 安裝應用程式');
      installHelpIntro.textContent = t(
        'ブラウザーのメニューからホーム画面に追加すると、アプリとして全画面・横画面で快適に遊べます。',
        'Add this game from your browser menu to play comfortably as a full-screen landscape app.',
        'Añade este juego desde el menú del navegador para jugar en pantalla completa horizontal.',
        'Adicione pelo menu do navegador para jogar em tela cheia na horizontal como app.',
        '從瀏覽器選單加入主畫面後，即可像應用程式一樣以全螢幕橫向流暢遊玩。'
      );
      installHelpSteps.innerHTML = t(
        '<li>Chromeなどの右上メニュー（⋮）をタップ</li><li>「アプリをインストール」または「ホーム画面に追加」を選択</li><li>ホーム画面の「わけあり荘」アイコンから起動</li>',
        '<li>Tap the top-right browser menu (⋮) in Chrome</li><li>Select <strong>Install app</strong> or <strong>Add to Home screen</strong></li><li>Launch from the <strong>Wakeari Manor</strong> icon on your Home Screen</li>',
        '<li>Toca el menú superior derecho (⋮) en Chrome</li><li>Elige <strong>Instalar app</strong> o <strong>Añadir a pantalla de inicio</strong></li><li>Ábrelo desde el ícono <strong>Pensión Wakeari</strong></li>',
        '<li>Toque no menu superior direito (⋮) no Chrome</li><li>Escolha <strong>Instalar app</strong> ou <strong>Adicionar à tela inicial</strong></li><li>Abra pelo ícone <strong>Pensão Wakeari</strong></li>',
        '<li>點選 Chrome 等瀏覽器右上角的選單（⋮）</li><li>選擇<strong>安裝應用程式</strong>或<strong>加到主畫面</strong></li><li>從主畫面的<strong>怪咖莊</strong>圖示啟動遊戲</li>'
      );
    } else {
      installHelpTitle.textContent = t('アプリとしてインストールする方法', 'How to Install as an App', 'Cómo instalar como App', 'Como instalar como App', '如何安裝為應用程式');
      installHelpIntro.textContent = t(
        '対応ブラウザー（Chrome / Edge など）では、アドレスバーのアイコンやメニューからアプリとして追加できます。通常のブラウザーのままでも全機能プレイ可能です。',
        'In supported browsers (Chrome, Edge, etc.), you can install from the address bar icon or browser menu. All features also work directly in the browser.',
        'En navegadores compatibles (Chrome, Edge, etc.), puedes instalarlo desde la barra de direcciones o el menú. También puedes jugar completo desde el navegador.',
        'Em navegadores compatíveis (Chrome, Edge, etc.), você pode instalar pela barra de endereços ou pelo menu. Também funciona completo direto no navegador.',
        '在支援的瀏覽器（如 Chrome / Edge）中，可從網址列圖示或選單安裝為應用程式；直接使用一般瀏覽器也能暢玩全部功能。'
      );
      installHelpSteps.innerHTML = t(
        '<li>Chrome / Edge のアドレスバー右端にあるインストールアイコンをクリック</li><li>またはブラウザーメニューから「アプリをインストール」「ホーム画面に追加」を選択</li><li>非対応ブラウザーでも通常どおりそのまま遊べます</li>',
        '<li>Click the install icon on the right side of the Chrome / Edge address bar</li><li>Or choose <strong>Install app</strong> from the browser menu</li><li>You can also keep playing directly in any browser</li>',
        '<li>Haz clic en el ícono de instalar en la barra de Chrome / Edge</li><li>O elige <strong>Instalar app</strong> en el menú del navegador</li><li>También puedes seguir jugando en cualquier navegador</li>',
        '<li>Clique no ícone de instalar na barra do Chrome / Edge</li><li>Ou escolha <strong>Instalar app</strong> no menu do navegador</li><li>Você também pode continuar jogando em qualquer navegador</li>',
        '<li>點選 Chrome / Edge 網址列右側的安裝圖示</li><li>或從瀏覽器選單選擇<strong>安裝應用程式</strong>／<strong>加到主畫面</strong></li><li>不支援的瀏覽器也可直接照常遊玩</li>'
      );
    }
    installHelpModal.hidden = false;
    installHelpClose?.focus();
  }

  function closeInstallGuide() {
    if (!installHelpModal) return;
    installHelpModal.hidden = true;
    installBtn?.focus();
  }

  async function handleInstallClick() {
    if (isStandalonePwa()) {
      syncInstallUi();
      return;
    }
    if (deferredPrompt) {
      try {
        const promptEvent = deferredPrompt;
        deferredPrompt = null;
        await promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        if (choice && choice.outcome === 'accepted') {
          showToast(t('アプリをインストールしています…', 'Installing app...', 'Instalando app...', 'Instalando app...', '正在安裝應用程式…'));
        }
      } catch {
        openInstallGuide();
      }
      return;
    }
    openInstallGuide();
  }

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event;
    syncInstallUi();
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    root.dataset.pwa = 'true';
    if (installBtn) installBtn.hidden = true;
    showToast(t('ホーム画面に「わけあり荘」を追加しました！', 'Added Wakeari Manor to your Home Screen!', '¡Pensión Wakeari añadida a tu pantalla de inicio!', 'Pensão Wakeari adicionada à Tela de Início!', '已將「怪咖莊」加入主畫面！'));
  });

  if (installBtn) {
    installBtn.addEventListener('click', handleInstallClick);
  }
  if (installHelpClose) {
    installHelpClose.addEventListener('click', closeInstallGuide);
  }
  if (installHelpModal) {
    installHelpModal.addEventListener('click', (event) => {
      if (event.target === installHelpModal) closeInstallGuide();
    });
  }

  // --- Offline Status ---
  function syncOfflineBadge() {
    if (!offlineBadge) return;
    const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
    offlineBadge.hidden = !isOffline;
    root.dataset.offline = isOffline ? 'true' : 'false';
  }

  window.addEventListener('offline', () => {
    syncOfflineBadge();
  });

  window.addEventListener('online', () => {
    syncOfflineBadge();
    checkForUpdates(true);
  });

  // --- Safe Auto-Update Lifecycle ---
  function showUpdateBannerIfSafe() {
    if (!updateBanner || (!waitingWorker && !pendingUpdatedVersion)) return;
    // Never interrupt gameplay or story playback; present banner only on Title Screen
    if (currentScreen() !== 'title') {
      updateBanner.hidden = true;
      return;
    }
    const targetVer = pendingUpdatedVersion || activeVersion || 'pending';
    if (updateDismissedVersion && updateDismissedVersion === targetVer) {
      return;
    }
    updateBanner.hidden = false;
  }

  function hideUpdateBanner() {
    if (updateBanner) updateBanner.hidden = true;
  }

  function flushGameAutosave() {
    try {
      if (frame && frame.contentWindow) {
        const origin = window.location.origin && window.location.origin !== 'null' ? window.location.origin : '*';
        frame.contentWindow.postMessage({ type: 'wakeari-flush-save' }, origin);
      }
    } catch {
      // ignore cross-context errors
    }
  }

  function applyPendingUpdate() {
    if (!waitingWorker && !pendingUpdatedVersion) {
      hideUpdateBanner();
      return;
    }
    flushGameAutosave();
    if (updateApplyBtn) {
      updateApplyBtn.disabled = true;
      updateApplyBtn.textContent = t('更新を適用中…', 'Updating...', 'Actualizando...', 'Atualizando...', '正在套用更新…');
    }
    reloadingForUpdate = true;
    window.setTimeout(() => {
      if (waitingWorker) {
        try {
          waitingWorker.postMessage({ type: 'SKIP_WAITING' });
          window.setTimeout(() => window.location.reload(), 900);
          return;
        } catch {
          // fall through to reload
        }
      }
      window.location.reload();
    }, 90);
  }

  function trySafeAutoReloadOnTitle(newVersion) {
    if (reloadingForUpdate || currentScreen() !== 'title') return false;
    const guardKey = `wakeari-sw-reloaded-${newVersion || 'latest'}`;
    try {
      if (sessionStorage.getItem(guardKey)) return false;
      sessionStorage.setItem(guardKey, '1');
    } catch {
      return false;
    }
    reloadingForUpdate = true;
    flushGameAutosave();
    window.setTimeout(() => window.location.reload(), 120);
    return true;
  }

  function attachInstallingListener(worker) {
    if (!worker) return;
    worker.addEventListener('statechange', () => {
      if (worker.state === 'installed' && navigator.serviceWorker.controller) {
        waitingWorker = worker;
        updateDismissedVersion = null;
        showUpdateBannerIfSafe();
      } else if (worker.state === 'activated' && !navigator.serviceWorker.controller) {
        scheduleMediaPrefetch();
      }
    });
  }

  function queryActiveSwStatus() {
    return new Promise((resolve) => {
      const ctrl = navigator.serviceWorker && navigator.serviceWorker.controller;
      if (!ctrl) {
        resolve(null);
        return;
      }
      const ch = new MessageChannel();
      const timer = window.setTimeout(() => resolve(null), 1500);
      ch.port1.onmessage = (e) => {
        window.clearTimeout(timer);
        if (e.data && e.data.version) activeVersion = e.data.version;
        resolve(e.data || null);
      };
      try {
        ctrl.postMessage({ type: 'GET_STATUS' }, [ch.port2]);
      } catch {
        window.clearTimeout(timer);
        resolve(null);
      }
    });
  }

  function scheduleMediaPrefetch() {
    window.setTimeout(() => {
      if (navigator.onLine === false) return;
      const ctrl = navigator.serviceWorker && navigator.serviceWorker.controller;
      if (ctrl) {
        try {
          ctrl.postMessage({ type: 'PREFETCH_MEDIA' });
        } catch {
          // ignore
        }
      }
    }, 2200);
  }

  async function checkForUpdates(force = false) {
    if (!swReg || navigator.onLine === false) return false;
    const now = Date.now();
    if (!force && now - lastUpdateCheckAt < 60000) return false;
    lastUpdateCheckAt = now;

    try {
      const res = await fetch('./pwa-version.json', { cache: 'no-store' });
      if (res && res.ok) {
        const info = await res.json();
        if (info && info.appId === APP_ID && info.version) {
          if (!activeVersion) await queryActiveSwStatus();
          if (activeVersion && info.version !== activeVersion) {
            await swReg.update();
            return true;
          }
        }
      }
    } catch {
      // Offline or transient network error: keep playing existing version safely
    }

    try {
      await swReg.update();
    } catch {
      // ignore update errors offline
    }
    return false;
  }

  async function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    if (window.location.protocol !== 'https:' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
      return;
    }

    const hadControllerAtStart = Boolean(navigator.serviceWorker.controller);

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (reloadingForUpdate) return;
      if (waitingWorker) {
        reloadingForUpdate = true;
        window.location.reload();
        return;
      }
      if (hadControllerAtStart) {
        if (!trySafeAutoReloadOnTitle(pendingUpdatedVersion || 'controller')) {
          pendingUpdatedVersion = pendingUpdatedVersion || 'updated';
          showUpdateBannerIfSafe();
        }
      }
    });

    navigator.serviceWorker.addEventListener('message', (event) => {
      const data = event.data;
      if (!data || typeof data !== 'object') return;
      if (data.type === 'WAK_PWA_UPDATED' && data.version) {
        if (activeVersion && data.version !== activeVersion) {
          pendingUpdatedVersion = data.version;
          updateDismissedVersion = null;
          if (!trySafeAutoReloadOnTitle(data.version)) {
            showUpdateBannerIfSafe();
          }
        }
        return;
      }
      if (data.type === 'WAK_PWA_MEDIA_READY' && data.cached >= data.total && data.total > 0) {
        const key = `wakeari-offline-toast-${data.version}`;
        try {
          if (!sessionStorage.getItem(key)) {
            sessionStorage.setItem(key, '1');
            if (currentScreen() === 'title') {
              showToast(t('オフラインプレイの準備ができました。', 'Ready for offline play!', '¡Listo para jugar sin conexión!', 'Pronto para jogar offline!', '已完成離線遊玩準備！'));
            }
          }
        } catch {
          // ignore
        }
      }
    });

    try {
      swReg = await navigator.serviceWorker.register('./sw.js', {
        scope: './',
        updateViaCache: 'none'
      });

      if (swReg.waiting && navigator.serviceWorker.controller) {
        waitingWorker = swReg.waiting;
        showUpdateBannerIfSafe();
      }
      if (swReg.installing) {
        attachInstallingListener(swReg.installing);
      }
      swReg.addEventListener('updatefound', () => {
        attachInstallingListener(swReg.installing);
      });

      await queryActiveSwStatus();
      scheduleMediaPrefetch();
      // Promptly check for updates on startup
      window.setTimeout(() => checkForUpdates(true), 600);
    } catch {
      // Service Worker registration unavailable (e.g. private browsing restrictions): game still plays normally
    }
  }

  if (updateApplyBtn) {
    updateApplyBtn.addEventListener('click', applyPendingUpdate);
  }
  if (updateLaterBtn) {
    updateLaterBtn.addEventListener('click', () => {
      updateDismissedVersion = pendingUpdatedVersion || activeVersion || 'pending';
      hideUpdateBanner();
    });
  }

  // React to screen transitions from game.html so waiting updates appear safely on Title Screen
  window.addEventListener('message', (event) => {
    if (event.origin && window.location.origin && event.origin !== 'null' && event.origin !== window.location.origin) {
      return;
    }
    const data = event.data;
    if (!data || data.type !== 'wakeari-screen-state') return;
    if (data.screen === 'title') {
      if (waitingWorker || pendingUpdatedVersion) {
        showUpdateBannerIfSafe();
      } else {
        checkForUpdates(false);
      }
    } else {
      hideUpdateBanner();
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      syncInstallUi();
      syncOfflineBadge();
      checkForUpdates(false);
    }
  });

  // --- Save Data Export / Import (Protects saves across iOS Safari <-> Home Screen PWA & device changes) ---
  function readAllSaves() {
    const data = {};
    for (const key of SAVE_KEYS) {
      try {
        const val = localStorage.getItem(key);
        if (val !== null) data[key] = val;
      } catch {
        // ignore storage errors
      }
    }
    return {
      appId: APP_ID,
      formatVersion: 1,
      exportedAt: new Date().toISOString(),
      data
    };
  }

  function validateBackupObject(parsed) {
    if (!parsed || typeof parsed !== 'object') return t('バックアップ形式が正しくありません。', 'Invalid backup format.', 'Formato de respaldo no válido.', 'Formato de backup inválido.', '備份格式不正確。');
    if (parsed.appId !== APP_ID || parsed.formatVersion !== 1 || !parsed.data || typeof parsed.data !== 'object') {
      return t('「わけあり荘」のセーブデータ形式ではありません。', 'This is not a valid Wakeari Manor save file.', 'No es un archivo de guardado de Pensión Wakeari.', 'Este não é um arquivo de save da Pensão Wakeari.', '這不是「怪咖莊」的有效存檔格式。');
    }
    const keys = Object.keys(parsed.data).filter((k) => SAVE_KEYS.includes(k));
    if (keys.length === 0) {
      return t('復元できるセーブデータが含まれていません。', 'No restorable save data found in this backup.', 'No se encontraron datos restaurables en este respaldo.', 'Nenhum dado restaurável encontrado neste backup.', '此備份中不包含可還原的存檔資料。');
    }
    // Validate autosave payload if present so corrupted data never overwrites a working save
    if (typeof parsed.data['wakeari-game-autosave-v1'] === 'string') {
      try {
        const inner = JSON.parse(parsed.data['wakeari-game-autosave-v1']);
        if (!inner || inner.version !== 1 || !inner.state || !Array.isArray(inner.state.tiles) || inner.state.tiles.length !== 240) {
          return t('ゲーム進行データの内容が破損しているため復元を中止しました。', 'Game progress data appears corrupted. Restore canceled.', 'Los datos de partida están dañados. Restauración cancelada.', 'Os dados do jogo parecem corrompidos. Restauração cancelada.', '遊戲進度資料似乎已損毀，已中止還原。');
        }
      } catch {
        return t('ゲーム進行データのJSON解析に失敗しました。', 'Failed to parse game progress JSON.', 'Error al leer el JSON del progreso.', 'Erro ao ler o JSON do progresso.', '解析遊戲進度 JSON 失敗。');
      }
    }
    if (typeof parsed.data['wakeari-story-unlocked-v1'] === 'string') {
      try {
        const st = JSON.parse(parsed.data['wakeari-story-unlocked-v1']);
        if (!st || typeof st !== 'object') return t('物語解放データの形式が不正です。', 'Invalid story unlock data.', 'Datos de capítulos desbloqueados no válidos.', 'Dados de capítulos desbloqueados inválidos.', '故事解鎖資料格式不正確。');
      } catch {
        return t('物語解放データの解析に失敗しました。', 'Failed to parse story unlock data.', 'Error al leer los datos de historia.', 'Erro ao ler os dados da história.', '解析故事解鎖資料失敗。');
      }
    }
    return null;
  }

  function setSaveStatus(text, isError = false) {
    if (!saveTransferStatus) return;
    saveTransferStatus.textContent = text;
    saveTransferStatus.classList.toggle('is-error', isError);
    saveTransferStatus.hidden = !text;
  }

  function openSaveModal() {
    if (!saveModal) return;
    flushGameAutosave();
    window.setTimeout(() => {
      const payload = readAllSaves();
      const json = JSON.stringify(payload, null, 2);
      if (saveExportArea) saveExportArea.value = json;
      if (saveImportArea) saveImportArea.value = '';
      setSaveStatus('');
      saveModal.hidden = false;
      saveModalClose?.focus();
    }, 60);
  }

  function closeSaveModal() {
    if (!saveModal) return;
    saveModal.hidden = true;
    saveTransferBtn?.focus();
  }

  function importSaveText(rawText) {
    const trimmed = (rawText || '').trim();
    if (!trimmed) {
      setSaveStatus(t('復元したいバックアップデータ（JSON）を貼り付けるかファイルを選択してください。', 'Please paste backup JSON or choose a file to restore.', 'Pega un respaldo JSON o elige un archivo para restaurar.', 'Cole um backup JSON ou escolha um arquivo para restaurar.', '請貼上要還原的備份資料（JSON）或選擇檔案。'), true);
      return false;
    }
    let parsed;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      setSaveStatus(t('JSONの形式が正しくありません。全文をコピーして貼り付けてください。', 'Invalid JSON format. Please copy and paste the entire backup.', 'JSON no válido. Copia y pega el respaldo completo.', 'JSON inválido. Copie e cole o backup inteiro.', 'JSON 格式不正確，請複製並貼上完整備份內容。'), true);
      return false;
    }
    const err = validateBackupObject(parsed);
    if (err) {
      setSaveStatus(err, true);
      return false;
    }
    try {
      for (const key of SAVE_KEYS) {
        if (typeof parsed.data[key] === 'string') {
          localStorage.setItem(key, parsed.data[key]);
        }
      }
    } catch {
      setSaveStatus(t('端末の保存領域への書き込みに失敗しました。空き容量や設定をご確認ください。', 'Failed to write to device storage. Please check available space and browser settings.', 'No se pudo guardar en el dispositivo. Revisa espacio y permisos.', 'Não foi possível salvar no aparelho. Verifique o espaço e as permissões.', '寫入裝置儲存空間失敗，請檢查剩餘容量與瀏覽器設定。'), true);
      return false;
    }

    setSaveStatus(t('セーブデータを復元しました！ゲーム画面に反映します…', 'Save data restored! Reloading game...', '¡Partida restaurada! Recargando juego...', 'Save restaurado! Recarregando o jogo...', '存檔已還原！正在重新載入遊戲畫面…'), false);
    window.setTimeout(() => {
      closeSaveModal();
      if (frame && frame.contentWindow) {
        frame.contentWindow.location.reload();
      }
      showToast(t('セーブデータを復元しました。', 'Save data restored.', 'Partida restaurada.', 'Save restaurado.', '存檔已還原。'));
    }, 500);
    return true;
  }

  if (saveTransferBtn) {
    saveTransferBtn.addEventListener('click', openSaveModal);
  }
  if (saveModalClose) {
    saveModalClose.addEventListener('click', closeSaveModal);
  }
  if (saveModal) {
    saveModal.addEventListener('click', (event) => {
      if (event.target === saveModal) closeSaveModal();
    });
  }
  if (saveCopyBtn) {
    saveCopyBtn.addEventListener('click', async () => {
      const text = saveExportArea ? saveExportArea.value : JSON.stringify(readAllSaves());
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
        } else if (saveExportArea) {
          saveExportArea.select();
          document.execCommand('copy');
        }
        setSaveStatus(t('バックアップデータをクリップボードにコピーしました。', 'Backup copied to clipboard.', 'Respaldo copiado al portapapeles.', 'Backup copiado para a área de transferência.', '已將備份資料複製到剪貼簿。'), false);
      } catch {
        setSaveStatus(t('コピーに失敗しました。テキスト欄を全選択してコピーしてください。', 'Copy failed. Please select all text in the box and copy manually.', 'Error al copiar. Selecciona el texto y cópialo manualmente.', 'Falha ao copiar. Selecione todo o texto e copie manualmente.', '複製失敗，請全選文字欄內容後手動複製。'), true);
      }
    });
  }
  if (saveDownloadBtn) {
    saveDownloadBtn.addEventListener('click', () => {
      const text = saveExportArea ? saveExportArea.value : JSON.stringify(readAllSaves(), null, 2);
      const blob = new Blob([text], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const stamp = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `wakeari-sou-save-${stamp}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setSaveStatus(t('セーブデータファイル（JSON）を保存しました。', 'Saved backup JSON file.', 'Archivo de respaldo JSON guardado.', 'Arquivo de backup JSON salvo.', '已下載存檔備份檔案（JSON）。'), false);
    });
  }
  if (saveImportFile) {
    saveImportFile.addEventListener('change', () => {
      const file = saveImportFile.files && saveImportFile.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (saveImportArea) saveImportArea.value = String(reader.result || '');
        setSaveStatus(t('ファイルを読み込みました。「セーブデータを復元」を押して反映してください。', 'File loaded. Click "Restore Save" to apply.', 'Archivo cargado. Pulsa "Restaurar partida" para aplicar.', 'Arquivo carregado. Clique em "Restaurar save" para aplicar.', '已讀取檔案，請點選「還原存檔」套用。'), false);
      };
      reader.onerror = () => {
        setSaveStatus(t('ファイルの読み込みに失敗しました。', 'Failed to read file.', 'Error al leer el archivo.', 'Erro ao ler o arquivo.', '讀取檔案失敗。'), true);
      };
      reader.readAsText(file);
    });
  }
  if (saveImportBtn) {
    saveImportBtn.addEventListener('click', () => {
      importSaveText(saveImportArea ? saveImportArea.value : '');
    });
  }

  window.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (installHelpModal && !installHelpModal.hidden) closeInstallGuide();
    if (saveModal && !saveModal.hidden) closeSaveModal();
  });

  // Initialize
  syncInstallUi();
  syncOfflineBadge();
  registerServiceWorker();

  window.WakeariPWA = {
    APP_ID,
    SAVE_KEYS,
    isStandalonePwa,
    checkForUpdates,
    applyPendingUpdate,
    getActiveVersion: () => activeVersion,
    hasPendingUpdate: () => Boolean(waitingWorker),
    exportSaves: readAllSaves,
    importSaveText
  };
})();
