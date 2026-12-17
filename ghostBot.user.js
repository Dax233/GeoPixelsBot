// ==UserScript==
// @name         GhostPixel Bot (Dax233's Fork)
// @namespace    https://github.com/Dax233
// @version      0.5.1
// @description  A bot to place pixels from the ghost image on https://geopixels.net
// @description:fr Place les pixels d’une image fantôme sur GeoPixels.
// @author       Dax233 (Original by nymtuta)
// @match        https://*.geopixels.net/*
// @updateURL    https://github.com/Dax233/GeoPixelsBot/raw/refs/heads/main/ghostBot.user.js
// @downloadURL  https://github.com/Dax233/GeoPixelsBot/raw/refs/heads/main/ghostBot.user.js
// @homepage     https://github.com/Dax233/GeoPixelsBot
// @icon         https://raw.githubusercontent.com/Dax233/GeoPixelsBot/refs/heads/main/img/icon.png
// @license      GPL-3.0
// @grant        unsafeWindow
// @grant        GM_info
// ==/UserScript==

(function () {
  const usw = unsafeWindow;
  const SCRIPT_VERSION = typeof GM_info !== "undefined" ? String(GM_info?.script?.version ?? "?") : "?";
  let ghostPixelData;
  let ignoredColors = new Set();
  const gIdOnloadElement = document.getElementById("g_id_onload");
  let GOOGLE_CLIENT_ID;

  // Localization is presentation-only and has its own storage key.
  const DEFAULT_LANGUAGE = "auto";
  const LANGUAGE_KEY = "ghostBotLanguage_v1";
  const MESSAGES = {
    "minimize": {
        "en": "Minimize / Restore",
        "zh": "最小化/还原",
        "source": "最小化/还原",
        "fr": "Réduire / Rétablir"
    },
    "hide": {
        "en": "Hide panel (continues in background)",
        "zh": "隐藏面板 (后台继续运行)",
        "source": "隐藏面板 (后台继续运行)",
        "fr": "Masquer le panneau (activité maintenue)"
    },
    "stopped": {
        "en": "Stopped",
        "zh": "已停止",
        "source": "已停止",
        "fr": "Arrêté"
    },
    "initialStatus": {
        "en": "Status: Stopped",
        "zh": "状态：已停止",
        "source": " 状态: 已停止",
        "fr": "État : arrêté"
    },
    "mode": {
        "en": "Mode:",
        "zh": "运行模式：",
        "source": "运行模式:",
        "fr": "Mode :"
    },
    "canvas": {
        "en": "Target Canvas:",
        "zh": "目标画布：",
        "fr": "Canevas cible :"
    },
    "canvasWorld": {
        "en": "🌍 World Canvas",
        "zh": "🌍 世界画布 (World)",
        "fr": "🌍 Canevas Monde"
    },
    "canvasEvent": {
        "en": "🎄 Event Canvas",
        "zh": "🎄 活动画布 (Event)",
        "fr": "🎄 Canevas Événement"
    },
    "eventId": {
        "en": "Event ID:",
        "zh": "活动 ID：",
        "fr": "ID d’événement :"
    },
    "eventIdHelp": {
        "en": "EventId for the event canvas (1 for Christmas)",
        "zh": "活动画布对应的 EventId（圣诞活动为 1）",
        "fr": "EventId du canevas événement (1 pour Noël)"
    },
    "orderStrategy": {
        "en": "Pixel Order:",
        "zh": "绘制顺序：",
        "fr": "Ordre de placement :"
    },
    "orderSmart": {
        "en": "🧠 Smart Co-op",
        "zh": "🧠 智能协作",
        "fr": "🧠 Coopération intelligente"
    },
    "orderColorFreq": {
        "en": "🎨 Rarest Color First",
        "zh": "🎨 按颜色从少到多",
        "fr": "🎨 Couleurs rares d’abord"
    },
    "orderOutline": {
        "en": "✏️ Outline First",
        "zh": "✏️ 轮廓边缘优先",
        "fr": "✏️ Contours d’abord"
    },
    "orderDarkToLight": {
        "en": "🌑 Dark to Light",
        "zh": "🌑 颜色由深至浅",
        "fr": "🌑 Du foncé au clair"
    },
    "orderTopToBottom": {
        "en": "⬇️ Top to Bottom",
        "zh": "⬇️ 从上到下逐行",
        "fr": "⬇️ De haut en bas"
    },
    "orderRandom": {
        "en": "🎲 Random",
        "zh": "🎲 随机分散",
        "fr": "🎲 Aléatoire"
    },
    "ignoredColors": {
        "en": "Ignored Colors:",
        "zh": "忽略颜色：",
        "fr": "Couleurs ignorées :"
    },
    "refreshColors": {
        "en": "Scan colors from ghost image",
        "zh": "从 Ghost 图扫描颜色",
        "fr": "Analyser les couleurs de l’image fantôme"
    },
    "clearIgnored": {
        "en": "Clear all ignored colors",
        "zh": "清空所有忽略颜色",
        "fr": "Effacer toutes les couleurs ignorées"
    },
    "noGhostColors": {
        "en": "Load a ghost image, then click 🔄 to pick colors",
        "zh": "加载 Ghost 图后点 🔄 即可勾选忽略颜色",
        "fr": "Chargez une image fantôme puis cliquez sur 🔄"
    },
    "tabControl": {
        "en": "Control",
        "zh": "控制",
        "fr": "Contrôle"
    },
    "tabColors": {
        "en": "Colors",
        "zh": "颜色",
        "fr": "Couleurs"
    },
    "tabSettings": {
        "en": "Settings",
        "zh": "设置",
        "fr": "Réglages"
    },
    "build": {
        "en": "🔨 Build Mode",
        "zh": "🔨 建造",
        "source": "🔨 建造",
        "fr": "🔨 Mode construction"
    },
    "maintain": {
        "en": "🛡️ Maintain Mode",
        "zh": "🛡️ 维护",
        "source": "🛡️ 维护",
        "fr": "🛡️ Mode maintenance"
    },
    "threshold": {
        "en": "Energy Threshold:",
        "zh": "充能阈值：",
        "source": "充能阈值:",
        "fr": "Seuil d’énergie :"
    },
    "refreshMax": {
        "en": "Refresh Max Energy",
        "zh": "刷新最大能量上限",
        "source": "刷新最大能量上限",
        "fr": "Actualiser l’énergie maximale"
    },
    "dragThreshold": {
        "en": "Drag to adjust",
        "zh": "拖动调整",
        "source": "拖动调整",
        "fr": "Faire glisser pour ajuster"
    },
    "enterThreshold": {
        "en": "Enter an exact value",
        "zh": "精准输入",
        "source": "精准输入",
        "fr": "Saisir une valeur précise"
    },
    "freeHelp": {
        "en": "Include free colors, such as white and black",
        "zh": "是否绘制白色/黑色等常见背景色",
        "source": "是否绘制白色/黑色等常见背景色",
        "fr": "Inclure les couleurs gratuites, comme le blanc et le noir"
    },
    "free": {
        "en": "Place Free Colors",
        "zh": "绘制免费/背景色",
        "source": "绘制免费/背景色",
        "fr": "Utiliser les couleurs gratuites"
    },
    "transparentHelp": {
        "en": "Try placing transparent pixels",
        "zh": "是否尝试绘制透明像素",
        "source": "是否尝试绘制透明像素",
        "fr": "Essayer de placer les pixels transparents"
    },
    "transparent": {
        "en": "Place Transparent Pixels",
        "zh": "绘制透明层",
        "source": "绘制透明层",
        "fr": "Placer les pixels transparents"
    },
    "audioHelp": {
        "en": "Play a sound when the build is complete",
        "zh": "任务完成时播放提示音",
        "source": "任务完成时播放提示音",
        "fr": "Émettre un son à la fin de la construction"
    },
    "audio": {
        "en": "Audio Alerts",
        "zh": "完成提示音",
        "source": "完成提示音",
        "fr": "Alertes sonores"
    },
    "progress": {
        "en": "Progress",
        "zh": "进度",
        "source": "进度",
        "fr": "Progression"
    },
    "etaLabel": {
        "en": "Estimated time left",
        "zh": "预计剩余时间",
        "fr": "Temps restant estimé"
    },
    "etaIdle": {
        "en": "Estimated time left: --:--",
        "zh": "预计剩余时间：--:--",
        "source": "ETA: --:--",
        "fr": "Temps restant estimé : --:--"
    },
    "etaCalculating": {
        "en": "Estimated time left: calculating…",
        "zh": "预计剩余时间：计算中…",
        "source": "ETA: 计算中...",
        "fr": "Temps restant estimé : calcul en cours…"
    },
    "etaPending": {
        "en": "Estimated time left: …",
        "zh": "预计剩余时间：…",
        "source": "ETA: ...",
        "fr": "Temps restant estimé : …"
    },
    "etaOver": {
        "en": "Estimated time left: > 180 d",
        "zh": "预计剩余时间：> 180 天",
        "source": "ETA: > 180d",
        "fr": "Temps restant estimé : > 180 j"
    },
    "pixels": {
        "en": "🖌️ Correct pixels",
        "zh": "🖌️ 像素完成度",
        "source": "🖌️ 像素完成度",
        "fr": "🖌️ Pixels corrects"
    },
    "repairs": {
        "en": "🛡️ Pixels repaired",
        "zh": "🛡️ 已修复总数",
        "source": "🛡️ 已修复总数",
        "fr": "🛡️ Pixels réparés"
    },
    "start": {
        "en": "Start",
        "zh": "启动",
        "source": "启动",
        "fr": "Démarrer"
    },
    "stop": {
        "en": "Stop",
        "zh": "停止",
        "source": "停止",
        "fr": "Arrêter"
    },
    "launcher": {
        "en": "GhostPixel Bot Settings",
        "zh": "GhostPixel Bot 设置",
        "source": "打开 GhostPixel Bot",
        "fr": "Paramètres de GhostPixel Bot"
    },
    "language": {
        "en": "Language",
        "zh": "语言",
        "fr": "Langue"
    },
    "missingGhost": {
        "en": "Ghost image not loaded",
        "zh": "Ghost 图未加载",
        "source": "Ghost 图未加载",
        "fr": "Image fantôme non chargée"
    },
    "waitingData": {
        "en": "Waiting for data…",
        "zh": "等待数据…",
        "source": "等待数据...",
        "fr": "En attente des données…"
    },
    "noValidData": {
        "en": "No valid pixel data; please retry later",
        "zh": "未获取到有效像素数据，请稍后重试",
        "source": "未获取到有效像素数据，请稍后重试",
        "fr": "Aucune donnée de pixel valide ; réessayez plus tard"
    },
    "complete": {
        "en": "Build Complete!",
        "zh": "画作已完成！",
        "source": "画作已完成！",
        "fr": "Construction terminée !"
    },
    "completeToast": {
        "en": "GhostPixel Bot: Build Complete!",
        "zh": "GhostPixel Bot：建造完成！",
        "source": "GhostPixel Bot: 建造完成！",
        "fr": "GhostPixel Bot : construction terminée !"
    },
    "monitoring": {
        "en": "Monitoring… all pixels correct",
        "zh": "监控中… 画面完美",
        "source": "监控中... 画面完美",
        "fr": "Surveillance… tous les pixels sont corrects"
    },
    "loggedOut": {
        "en": "Logged out",
        "zh": "已登出",
        "source": "已登出",
        "fr": "Déconnecté"
    },
    "loadConfig": {
        "en": "Failed to load settings",
        "zh": "无法加载设置",
        "source": "Failed to load config",
        "fr": "Impossible de charger les paramètres"
    },
    "saveConfig": {
        "en": "Could not save settings; changes apply to this session only",
        "zh": "无法保存设置；更改仅在本次会话生效",
        "source": "Failed to save config; continuing without persisting changes",
        "fr": "Impossible d’enregistrer les paramètres ; les changements restent valables pour cette session"
    },
    "audioFailed": {
        "en": "Could not play the alert sound",
        "zh": "无法播放提示音",
        "source": "Audio play failed",
        "fr": "Impossible de jouer l’alerte sonore"
    },
    "noControls": {
        "en": "Could not find #controls-left before the timeout. Launcher not added.",
        "zh": "等待超时，未找到 #controls-left，未添加启动按钮。",
        "source": "Could not find #controls-left after 60s. Launcher not injected.",
        "fr": "Délai dépassé : élément #controls-left introuvable. Bouton non ajouté."
    },
    "noGoogle": {
        "en": "Could not find the Google Sign-In element (\"g_id_onload\").",
        "zh": "找不到 Google 登录元素（\"g_id_onload\"）。",
        "source": "Could not find the Google Sign-In element (\"g_id_onload\").",
        "fr": "Élément de connexion Google (« g_id_onload ») introuvable."
    },
    "autoLogin": {
        "en": "Attempting automatic sign-in…",
        "zh": "正在尝试自动登录…",
        "source": "Attempting AutoLogin...",
        "fr": "Tentative de connexion automatique…"
    },
    "relogin": {
        "en": "Automatic sign-in failed; trying Google sign-in",
        "zh": "自动登录失败，正在尝试 Google 登录",
        "source": "AutoLogin failed, attempting relog with google",
        "fr": "Échec de la connexion automatique ; tentative via Google"
    },
    "googleFailed": {
        "en": "Google sign-in failed",
        "zh": "Google 登录失败",
        "source": "Google authentication failed",
        "fr": "Échec de la connexion Google"
    },
    "reload": {
        "en": "Loading ghost image pixels…",
        "zh": "正在加载图像像素…",
        "source": "Setting/Reloading ghost pixel data...",
        "fr": "Chargement des pixels de l’image fantôme…"
    },
    "noColors": {
        "en": "The page’s `Colors` variable is unavailable.",
        "zh": "页面的 `Colors` 变量不可用。",
        "source": "Page's `Colors` variable not available.",
        "fr": "La variable « Colors » de la page est indisponible."
    },
    "noTiles": {
        "en": "The page’s `tileImageCache` Map is unavailable.",
        "zh": "页面的 `tileImageCache` Map 不可用。",
        "source": "Page's `tileImageCache` Map is not available.",
        "fr": "La table « tileImageCache » de la page est indisponible."
    },
    "noGhostLog": {
        "en": "Ghost image not loaded.",
        "zh": "未加载图像。",
        "source": "Ghost image not loaded.",
        "fr": "Image fantôme non chargée."
    },
    "emptyData": {
        "en": "Ghost image data empty; retrying…",
        "zh": "图像数据为空，正在重试…",
        "source": "Ghost data empty, retrying...",
        "fr": "Données de l’image fantôme vides ; nouvelle tentative…"
    },
    "completeLog": {
        "en": "Build Complete!",
        "zh": "建造完成！",
        "source": "Build Complete!",
        "fr": "Construction terminée !"
    },
    "stopCommand": {
        "en": "Stop command received.",
        "zh": "已收到停止命令。",
        "source": "Stopping bot command received.",
        "fr": "Commande d’arrêt reçue."
    },
    "charging": {
        "en": "Charging… {spinner} ({current}/{target}) [Threshold: {threshold}]",
        "zh": "充能中… {spinner} ({current}/{target}) [阈值：{threshold}]",
        "fr": "Recharge en cours… {spinner} ({current}/{target}) [Seuil : {threshold}]"
    },
    "drawing": {
        "en": "Placing {count} pixels (batch {batch})…",
        "zh": "正在绘制 {count} 个点（批次 {batch}）…",
        "fr": "Placement de {count} pixels (lot {batch})…"
    },
    "maxSynced": {
        "en": "Max energy synced: {value}",
        "zh": "最大能量已同步：{value}",
        "fr": "Énergie maximale actualisée : {value}"
    },
    "filtered": {
        "en": "Filtered ghost pixels. Total: {value}",
        "zh": "筛选后的像素总数：{value}",
        "fr": "Pixels retenus dans l’image fantôme : {value}"
    },
    "placeFailed": {
        "en": "Failed to place pixels: {detail}",
        "zh": "像素放置失败：{detail}",
        "fr": "Échec du placement des pixels : {detail}"
    },
    "rateLimited": {
        "en": "Rate limited (429). Waiting {value} ms…",
        "zh": "触发频率限制（429），等待 {value} 毫秒…",
        "fr": "Limite de requêtes atteinte (429). Attente de {value} ms…"
    },
    "starting": {
        "en": "Starting Ghost Bot in {mode} mode…",
        "zh": "正在启动 Ghost Bot：{mode}…",
        "fr": "Démarrage de Ghost Bot : {mode}…"
    },
    "invalidHex": {
        "en": "Invalid hex color: {detail}",
        "zh": "无效的十六进制颜色：{detail}",
        "fr": "Couleur hexadécimale incorrecte : {detail}"
    },
    "loaded": {
        "en": "GhostPixel Bot v{version} loaded.",
        "zh": "GhostPixel Bot v{version} 已加载。",
        "fr": "GhostPixel Bot v{version} chargé."
    },
    "second": {
        "en": "s",
        "zh": "秒",
        "fr": "s"
    },
    "minute": {
        "en": "min",
        "zh": "分",
        "fr": "min"
    },
    "hour": {
        "en": "h",
        "zh": "小时",
        "fr": "h"
    },
    "day": {
        "en": "d",
        "zh": "天",
        "fr": "j"
    }
};
  const hasLanguage = (value) => ["en", "fr", "zh"].includes(value);
  const detectLanguage = () => {
    const code = (navigator.language || "en").split("-")[0].toLowerCase();
    return hasLanguage(code) && MESSAGES.language[code] ? code : "en";
  };
  let language = DEFAULT_LANGUAGE === "auto" ? detectLanguage() : DEFAULT_LANGUAGE;
  try {
    const savedLanguage = localStorage.getItem(LANGUAGE_KEY);
    if (hasLanguage(savedLanguage)) language = savedLanguage;
  } catch (_) { /* Storage may be blocked; the UI still works. */ }
  const t = (key, params = {}) => {
    const entry = Object.prototype.hasOwnProperty.call(MESSAGES, key) ? MESSAGES[key] : null;
    const text = entry?.[language] ?? entry?.en ?? key;
    return text.replace(/\{(\w+)\}/g, (match, name) =>
      Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match);
  };
  const formatNumber = (value, options = {}) => new Intl.NumberFormat(
    { fr: "fr-FR", en: "en-US", zh: "zh-CN" }[language], options
  ).format(value);
  const sourceKeys = new Map(Object.entries(MESSAGES)
    .filter(([, entry]) => entry.source !== undefined)
    .map(([key, entry]) => [entry.source, key]));
  const messagePatterns = [
    [/^充能中\.\.\. (.) \(([^/]+)\/([^)]*)\) \[Req: ([^\]]+)\]$/, "charging", ["spinner", "current", "target", "threshold"]],
    [/^正在绘制 (\d+) 个点 \(批次 (\d+)\)\.\.\.$/, "drawing", ["count", "batch"]],
    [/^Max energy synced: (.+)$/, "maxSynced", ["value"]],
    [/^Filtered ghost pixels\. Total: (.+)$/, "filtered", ["value"]],
    [/^Failed to place pixels: ([\s\S]*)$/, "placeFailed", ["detail"]],
    [/^Rate limited \(429\)\. Waiting (.+)ms\.\.\.$/, "rateLimited", ["value"]],
    [/^Starting Ghost Bot in \[(BUILD|MAINTAIN)\] mode\.\.\.$/, "starting", ["mode"]],
    [/^Invalid hex color: ([\s\S]*)$/, "invalidHex", ["detail"]],
    [/^GhostPixel Bot v(.+) Loaded\.$/, "loaded", ["version"]],
  ];
  const translateMessage = (message) => {
    if (typeof message !== "string") return message;
    if (sourceKeys.has(message)) return t(sourceKeys.get(message));
    for (const [pattern, key, names] of messagePatterns) {
      const match = message.match(pattern);
      if (!match) continue;
      const params = Object.fromEntries(names.map((name, index) => [name, match[index + 1]]));
      for (const name of ["current", "target", "threshold", "count", "batch", "value"]) {
        if (params[name] !== undefined && Number.isFinite(Number(params[name])))
          params[name] = formatNumber(Number(params[name]));
      }
      if (params.mode) params.mode = t(params.mode === "BUILD" ? "build" : "maintain").replace(/^[^\p{L}]+/u, "");
      return t(key, params);
    }
    // Unknown site/server errors remain available verbatim for diagnosis.
    return message;
  };
  let lastStatus = [" 状态: 已停止", "#ff595e", "🔴"];
  let lastProgress = null;
  let lastFixCount = 0;
  const renderLanguage = () => {
    const panel = document.getElementById("ghostBot-gui-panel");
    if (!panel) return;
    panel.lang = language;
    panel.querySelectorAll("[data-gb-i18n]").forEach((el) => {
      el.textContent = t(el.dataset.gbI18n);
    });
    panel.querySelectorAll("[data-gb-title]").forEach((el) => {
      const text = t(el.dataset.gbTitle);
      el.title = text;
      el.setAttribute("aria-label", text);
    });
    const launcher = document.getElementById("ghostBot-launcher");
    if (launcher) {
      launcher.title = t("launcher");
      launcher.setAttribute("aria-label", t("launcher"));
    }
    panel.querySelector("#bot-language-select").value = language;
    updateGuiStatus(...lastStatus);
    if (lastProgress && usw.ghostBotGui) usw.ghostBotGui.updateProgress(lastProgress);
    else {
      panel.querySelector("#stats-progress-text").innerText = formatNumber(0, { style: "percent" });
      panel.querySelector("#stats-eta").innerText = t("etaIdle");
    }
    if (usw.ghostBotGui) usw.ghostBotGui.updateFixCount(lastFixCount);
    if (usw.ghostBotGui && usw.ghostBotGui.refreshPalette)
      usw.ghostBotGui.refreshPalette();
    document.querySelectorAll(".gb-notification[data-gb-message]").forEach((el) => {
      el.innerText = translateMessage(el.dataset.gbMessage);
    });
  };
  const setLanguage = (value) => {
    if (!hasLanguage(value)) value = "en";
    language = value;
    try { localStorage.setItem(LANGUAGE_KEY, value); } catch (_) { /* Session-only choice. */ }
    renderLanguage();
  };

  // 运行时状态
  let isRunning = false;
  let fixCounter = 0;
  let sessionStartTime = 0;
  let sessionPixelsPlaced = 0;

  // 配置管理
  const DEFAULT_CONFIG = {
    energyThreshold: 10,
    maxEnergyLimit: 200,
    mode: "build",
    canvasMode: "world",
    eventId: 1,
    orderStrategy: "smart",
    ignoredColors: [],
    placeTransparent: false,
    placeFree: true,
    audioAlert: false,
  };

  let botConfig = { ...DEFAULT_CONFIG };
  try {
    const saved = localStorage.getItem("ghostBotConfig_v2");
    if (saved) botConfig = { ...DEFAULT_CONFIG, ...JSON.parse(saved) };
  } catch (e) {
    console.error(t("loadConfig"), e);
  }

  // Wrap localStorage write in try/catch
  const saveConfig = () => {
    try {
      localStorage.setItem("ghostBotConfig_v2", JSON.stringify(botConfig));
    } catch (e) {
      console.warn(
        t("saveConfig"),
        e
      );
    }
  };

  // Decoupled Config Logic
  // 1. Update state & persist
  const updateConfig = (key, value) => {
    botConfig[key] = value;
    saveConfig();
  };

  // 2. Apply config to runtime bot instance
  const applyConfigToBot = () => {
    if (!usw.ghostBot) return;
    usw.ghostBot.placeFreeColors = botConfig.placeFree;
    usw.ghostBot.placeTransparentGhostPixels = botConfig.placeTransparent;
    usw.ghostBot.reload();
  };

  //#region Utils & Helpers
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  Number.prototype.iToH = function () {
    return this.toString(16).padStart(2, "0");
  };
  String.prototype.hToI = function () {
    return parseInt(this, 16);
  };
  String.prototype.toFullHex = function () {
    let h = this.toLowerCase();
    if (!h.startsWith("#")) h = `#${h}`;
    if (h.length === 4 || h.length === 5)
      h = "#" + [...h.slice(1)].map((c) => c + c).join("");
    if (h.length === 7) h += "ff";
    return h;
  };

  class Color {
    constructor(r, g, b, a = 255) {
      this.r = r;
      this.g = g;
      this.b = b;
      this.a = a;
    }
    static fromObject(obj) {
      return new Color(obj.r, obj.g, obj.b, obj.a);
    }
    static fromHex(hex) {
      hex = hex.toFullHex();
      const r = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(
        hex
      );
      if (!r) throw new Error("Invalid hex color: " + hex);
      return new Color(r[1].hToI(), r[2].hToI(), r[3].hToI(), r[4].hToI());
    }
    static fromId(id) {
      if (id === -1) return new Color(0, 0, 0, 0);
      return new Color((id >> 16) & 0xff, (id >> 8) & 0xff, id & 0xff, 255);
    }
    hex = () =>
      `#${this.r.iToH()}${this.g.iToH()}${this.b.iToH()}${this.a.iToH()}`;
    websiteId = () =>
      this.a == 0 ? -1 : (this.r << 16) + (this.g << 8) + this.b;
    val = () => this.websiteId();
  }

  const pixelToGridCoord = (i, topLeft, size) => ({
    x: topLeft.x + (i % size.width),
    y: topLeft.y - Math.floor(i / size.width),
  });

  const LOG_LEVELS = {
    error: { label: "ERR", color: "red" },
    info: { label: "INF", color: "lime" },
    warn: { label: "WRN", color: "yellow" },
    success: { label: "SUC", color: "#00ff00" },
  };
  const log = (lvl, ...args) => {
    console.log(
      `%c[ghostBot] %c[${lvl.label}]`,
      "color: rebeccapurple;",
      `color:${lvl.color};`,
      ...args.map(translateMessage)
    );
  }

  class ImageData {
    constructor(imageData, topLeft, size) {
      this.data = imageData.map((d) => ({
        i: d.i,
        gridCoord: pixelToGridCoord(d.i, topLeft, size),
        color: Color.fromObject(d),
      }));
    }
  }

  const FREE_COLORS = [
    "#FFFFFF",
    "#FFCA3A",
    "#FF595E",
    "#F3BBC2",
    "#BD637D",
    "#6A4C93",
    "#A8D0DC",
    "#1A535C",
    "#1982C4",
    "#8AC926",
    "#6B4226",
    "#CFD078",
    "#8B1D24",
    "#C49A6C",
    "#000000",
    "#00000000",
  ].map((c) => Color.fromHex(c));
  const freeColorSet = new Set(FREE_COLORS.map((c) => c.val()));

  const syncIgnoredColorsFromConfig = () => {
    const list = Array.isArray(botConfig.ignoredColors)
      ? botConfig.ignoredColors
      : [];
    const next = new Set();
    const normalized = [];
    for (const raw of list) {
      if (typeof raw !== "string" || !raw.trim()) continue;
      try {
        const c = Color.fromHex(raw.trim());
        const hex = c.hex();
        if (!next.has(c.val())) {
          next.add(c.val());
          normalized.push(hex);
        }
      } catch (_) {}
    }
    ignoredColors = next;
    botConfig.ignoredColors = normalized;
  };
  syncIgnoredColorsFromConfig();

  const withErrorHandling = (asyncFn) => {
    return async function (...args) {
      try {
        return await asyncFn(...args);
      } catch (e) {
        log(LOG_LEVELS.error, e?.message ?? e);
        console.error(e);
      }
    };
  }

  const TILE_SIZE = 1000;
  const offscreen = document.createElement("canvas");
  const offCtx = offscreen.getContext("2d", { willReadFrequently: true });
  const tilePixelCache = new Map();
  const serverTileCache = new Map();
  const tileTimestamps = new Map();

  const loadImageAsync = (src) =>
    new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });

  const webpToTileData = async (webp, width = TILE_SIZE, height = TILE_SIZE) => {
    const img = await loadImageAsync(`data:image/webp;base64,${webp}`);
    offscreen.width = width;
    offscreen.height = height;
    offCtx.clearRect(0, 0, width, height);
    offCtx.drawImage(img, 0, 0);
    return offCtx.getImageData(0, 0, width, height).data;
  };

  const getTileData = (tileKey, bitmap) => {
    if (!tilePixelCache.has(tileKey)) {
      offscreen.width = bitmap.width;
      offscreen.height = bitmap.height;
      offCtx.clearRect(0, 0, bitmap.width, bitmap.height);
      offCtx.drawImage(bitmap, 0, 0);
      const { data } = offCtx.getImageData(0, 0, bitmap.width, bitmap.height);
      tilePixelCache.set(tileKey, data);
    }
    return tilePixelCache.get(tileKey);
  }

  const needsPlacing = (pixel, tileKey, tileData, width, height) => {
    const [tx, ty] = tileKey.split(",").map(Number);
    const lx = pixel.gridCoord.x - tx;
    const ly = pixel.gridCoord.y - ty;
    if (lx < 0 || lx >= width || ly < 0 || ly >= height) return true;
    const idx = (ly * width + lx) * 4;
    return (
      tileData[idx] !== pixel.color.r ||
      tileData[idx + 1] !== pixel.color.g ||
      tileData[idx + 2] !== pixel.color.b ||
      tileData[idx + 3] !== pixel.color.a
    );
  }

  const evaluateAction = ({
    mode,
    currentEnergy,
    pixelCount,
    threshold,
    maxEnergy,
  }) => {
    let target = 0;
    if (mode === "maintain") target = 1;
    else {
      const effectiveThreshold = Math.min(maxEnergy, threshold);
      target =
        pixelCount >= effectiveThreshold ? effectiveThreshold : pixelCount;
      if (pixelCount > 0) target = Math.max(1, target);
    }
    return { shouldAct: currentEnergy >= target && pixelCount > 0, target };
  }

  const playNotificationSound = () => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = "sine";
      osc.frequency.setValueAtTime(523.25, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.8);
      osc.start();
      osc.stop(ctx.currentTime + 0.8);
    } catch (e) {
      console.error(t("audioFailed"), e);
    }
  };

  const showCompletionNotification = (message) => {
    const notification = document.createElement("div");
    notification.className = "gb-notification";
    notification.dataset.gbMessage = message;
    notification.innerText = translateMessage(message);
    document.body.appendChild(notification);
    setTimeout(() => {
      notification.style.transition = "opacity 0.5s";
      notification.style.opacity = "0";
      setTimeout(() => notification.remove(), 500);
    }, 4000);
  };

  // Target canvas energy source (isolated from frontend World/Event tab switch)
  const getTargetEnergySource = () => {
    if (botConfig.canvasMode === "event") {
      const eventId = Number(botConfig.eventId) || 1;
      if (typeof getEventEnergyEntry === "function") {
        return getEventEnergyEntry(eventId);
      }
      if (
        typeof userData !== "undefined" &&
        Array.isArray(userData?.eventEnergy)
      ) {
        return userData.eventEnergy.find((e) => e.eventId === eventId) || null;
      }
      return null;
    }
    if (
      typeof userData !== "undefined" &&
      userData &&
      Object.keys(userData).length > 0
    ) {
      return userData;
    }
    return null;
  };

  // Centralized Max Energy Logic
  const MaxEnergy = (() => {
    let cached = null;

    const detect = () => {
      const src = getTargetEnergySource();
      if (src && typeof src.maxEnergy === "number" && src.maxEnergy > 0) {
        return src.maxEnergy;
      }
      if (typeof usw.maxEnergy !== "undefined") return usw.maxEnergy;
      if (typeof maxEnergy !== "undefined") return maxEnergy;
      return null;
    };

    const get = () => {
      if (cached !== null) return cached;
      const detected = detect();
      // 移除默认的 200 限制，直接使用网页检测到的真实上限（如果未检测到则暂定为200）
      cached = detected !== null ? detected : 200;
      return cached;
    };

    const refresh = (forceSave = false) => {
      cached = null; // force re-detect
      const value = get();
      if (forceSave) updateConfig("maxEnergyLimit", value);
      return value;
    };

    return { get, refresh };
  })();
  //#endregion

  // GUI Styles & Components
  const GUI_STYLES = `
    /* Launcher Button */
    #ghostBot-launcher {
        width: 40px; height: 40px;
        background: white; border-radius: 50%;
        box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        display: flex; align-items: center; justify-content: center;
        cursor: pointer; font-size: 16px; user-select: none;
        transition: transform 0.2s, background 0.2s;
        position: relative; z-index: 9000;
    }
    #ghostBot-launcher:hover { transform: scale(1.1); background: #f0f0f0; }

    /* Main Panel */
    #ghostBot-gui-panel {
        position: fixed; top: 60px; left: 60px; width: 300px;
        background: rgba(20, 20, 30, 0.95); color: #eee;
        border: 1px solid #444; border-radius: 8px;
        padding: 12px; z-index: 10000; font-family: 'Segoe UI', sans-serif;
        box-shadow: 0 8px 20px rgba(0,0,0,0.6); backdrop-filter: blur(8px);
        font-size: 13px; display: none; /* Hidden by default */
    }
    #ghostBot-gui-panel.gb-visible { display: block; animation: gb-fade-in 0.2s ease-out; }
    @keyframes gb-fade-in { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }

    #ghostBot-gui-panel.gb-minimized { width: auto; min-width: 200px; padding-bottom: 6px; }
    #ghostBot-gui-panel.gb-minimized .gb-content { display: none; }
    #ghostBot-gui-panel.gb-minimized .gb-header { margin-bottom: 0; border-bottom: none; padding-bottom: 0; }

    .gb-header { display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; border-bottom:1px solid #555; padding-bottom:8px; cursor: move; user-select: none; }
    .gb-window-ctrls { display:flex; align-items:center; gap: 4px; }
    .gb-min-btn, .gb-close { width:22px; height:22px; display:inline-flex; align-items:center; justify-content:center; border-radius:4px; cursor:pointer; color:#9aa0b4; transition:background 0.15s, color 0.15s; }
    .gb-min-btn:hover { color: #fff; background: rgba(255,255,255,0.12); }
    .gb-close:hover { color: #fff; background: rgba(255,89,94,0.28); }
    .gb-title { margin:0; font-size:16px; color:#a8d0dc; font-weight:bold; }
    .gb-ver { font-size:10px; color:#666; }

    #ghost-status-line { margin-bottom:10px; font-size:13px; font-weight:bold; color:#ff595e; display:flex; align-items:center; gap:5px; }
    .gb-tabs { display:flex; gap:3px; background:#14141c; border:1px solid #353545; border-radius:6px; padding:3px; margin-bottom:10px; }
    .gb-tab-btn { flex:1; border:none; background:transparent; color:#9aa0b4; padding:5px 6px; border-radius:4px; cursor:pointer; font-size:12px; font-weight:600; transition:background 0.15s, color 0.15s; }
    .gb-tab-btn:hover { color:#fff; background:rgba(255,255,255,0.06); }
    .gb-tab-btn.gb-active { background:#1982c4; color:#fff; }
    .gb-tab-pane { display:none; }
    .gb-tab-pane.gb-active { display:block; }

    .gb-controls { display:flex; flex-direction:column; gap:8px; margin-bottom:10px; }
    .gb-ctrl-row { display:flex; flex-direction:column; gap: 4px; }
    .gb-ctrl-inline { flex-direction:row; align-items:center; justify-content:space-between; gap:8px; }
    .gb-label-row { display:flex; justify-content:space-between; align-items:center; }
    .gb-label { color:#ccc; font-size: 12px; }
    .gb-refresh-btn { cursor: pointer; font-size: 14px; color: #888; transition: transform 0.3s ease; }
    .gb-refresh-btn:hover { color: #fff; transform: rotate(180deg); }
    .gb-input { width:100%; background:#333; color:white; border:1px solid #555; border-radius:4px; padding:4px; box-sizing:border-box; }
    .gb-input-group { display: flex; gap: 6px; align-items: center; width: 100%; }
    .gb-slider { flex: 1; cursor: pointer; height: 6px; accent-color: #1982c4; }
    .gb-num-small { width: 56px; text-align: center; font-family: monospace; }

    .gb-settings { background: #252530; border: 1px solid #3d3d4d; border-radius: 4px; padding: 8px; margin-bottom: 10px; }
    .gb-setting-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px; }
    .gb-setting-row:last-child { margin-bottom: 0; }
    .gb-checkbox { cursor: pointer; }

    .gb-palette-box { background: #1e1e28; border: 1px solid #3d3d4d; border-radius: 4px; padding: 6px 8px; margin-bottom: 10px; }
    .gb-palette-actions { display: flex; align-items: center; gap: 8px; }
    .gb-clear-btn { cursor: pointer; color: #888; font-weight: bold; font-size: 13px; }
    .gb-clear-btn:hover { color: #ff595e; }
    .gb-palette-grid { display: flex; flex-wrap: wrap; gap: 5px; max-height: 148px; overflow-y: auto; margin-top: 6px; padding: 2px; scrollbar-width: thin; scrollbar-color: #555 #1e1e28; }
    .gb-palette-grid::-webkit-scrollbar { width: 6px; }
    .gb-palette-grid::-webkit-scrollbar-track { background: #1e1e28; border-radius: 3px; }
    .gb-palette-grid::-webkit-scrollbar-thumb { background: #555; border-radius: 3px; }
    .gb-palette-grid::-webkit-scrollbar-thumb:hover { background: #777; }
    .gb-swatch { width: 20px; height: 20px; padding: 0; border-radius: 3px; border: 1px solid rgba(255,255,255,0.28); cursor: pointer; position: relative; box-sizing: border-box; transition: transform 0.12s, opacity 0.12s; }
    .gb-swatch:hover { transform: scale(1.15); z-index: 1; }
    .gb-swatch.gb-ignored { opacity: 0.35; border: 2px solid #ff595e; }
    .gb-swatch.gb-ignored::after { content: "✕"; position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: bold; color: #ff595e; text-shadow: 0 0 2px #000; }
    .gb-palette-empty { font-size: 11px; color: #888; }

    .gb-stats { background:#1a1a24; padding:10px; border-radius:6px; border:1px solid #444; margin-bottom:12px; }
    .gb-row-between { display:flex; justify-content:space-between; }
    .gb-progress-track { height:6px; background:#333; border-radius:3px; overflow:hidden; margin-bottom:8px; }
    #stats-progress-bar { width:0%; height:100%; background:#1982c4; transition: width 0.3s ease; }
    .gb-stat-item { font-size:12px; margin-bottom:5px; }
    .gb-stat-val { font-family:monospace; color:#eee; }
    #stats-eta { font-size: 11px; color: #888; text-align: right; margin-top: -4px; margin-bottom: 6px; }
    #maintain-stats { display:none; border-top:1px solid #333; padding-top:5px; margin-top:5px; }

    .gb-label { min-width: 0; overflow-wrap: anywhere; }
    .gb-setting-row { gap: 8px; }
    .gb-stat-item { gap: 6px; flex-wrap: wrap; }
    .gb-stat-val { overflow-wrap: anywhere; }
    #gb-status-text { min-width: 0; overflow-wrap: anywhere; }
    .gb-actions { display:flex; gap:8px; }
    .gb-btn { flex:1; border:none; padding:8px; border-radius:4px; cursor:pointer; font-weight:bold; transition:all 0.2s; }
    .gb-btn-start { background:#1982c4; color:white; }
    .gb-btn-start:disabled { background:#444; color:#aaa; cursor:not-allowed; }
    .gb-btn-stop { background:#8b1d24; color:white; }
    .gb-btn-stop:disabled { background:#444; color:#aaa; cursor:not-allowed; }

    .gb-notification { position: fixed; bottom: 30px; right: 30px; background: #ffca3a; color: #222; padding: 16px 24px; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.25); font-size: 1.1em; font-weight: bold; font-family: 'Segoe UI', sans-serif; z-index: 10001; animation: gb-slide-up 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
    @keyframes gb-slide-up { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
  `;

  const ICON_MINIMIZE = `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><line x1="2" y1="6" x2="10" y2="6"/></svg>`;
  const ICON_RESTORE = `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><rect x="2.2" y="2.2" width="7.6" height="7.6" rx="1.2"/></svg>`;
  const ICON_CLOSE = `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><line x1="2.5" y1="2.5" x2="9.5" y2="9.5"/><line x1="9.5" y1="2.5" x2="2.5" y2="9.5"/></svg>`;

  const GUI_HTML = `
    <div class="gb-header">
      <h3 class="gb-title">👻 GhostPixel Bot <span class="gb-ver" id="gb-version"></span></h3>
      <div class="gb-window-ctrls">
        <span class="gb-min-btn" data-gb-title="minimize" title="${t("minimize")}" aria-label="${t("minimize")}">${ICON_MINIMIZE}</span>
        <span class="gb-close" data-gb-title="hide" title="${t("hide")}" aria-label="${t("hide")}">${ICON_CLOSE}</span>
      </div>
    </div>
    <div class="gb-content">
        <div id="ghost-status-line">
          <span id="gb-status-icon">🔴</span>
          <span id="gb-status-text" data-gb-i18n="initialStatus">${t("initialStatus")}</span>
        </div>
        <div class="gb-tabs" role="tablist">
          <button type="button" class="gb-tab-btn gb-active" data-gb-tab="control" data-gb-i18n="tabControl">${t("tabControl")}</button>
          <button type="button" class="gb-tab-btn" data-gb-tab="colors" data-gb-i18n="tabColors">${t("tabColors")}</button>
          <button type="button" class="gb-tab-btn" data-gb-tab="settings" data-gb-i18n="tabSettings">${t("tabSettings")}</button>
        </div>
        <div class="gb-tab-pane gb-active" data-gb-pane="control">
          <div class="gb-controls">
            <div class="gb-ctrl-row">
              <label for="bot-mode-select" class="gb-label" data-gb-i18n="mode">${t("mode")}</label>
              <select id="bot-mode-select" class="gb-input">
                <option value="build" data-gb-i18n="build">${t("build")}</option>
                <option value="maintain" data-gb-i18n="maintain">${t("maintain")}</option>
              </select>
            </div>
            <div class="gb-ctrl-row">
              <label for="bot-canvas-select" class="gb-label" data-gb-i18n="canvas">${t("canvas")}</label>
              <select id="bot-canvas-select" class="gb-input">
                <option value="world" data-gb-i18n="canvasWorld">${t("canvasWorld")}</option>
                <option value="event" data-gb-i18n="canvasEvent">${t("canvasEvent")}</option>
              </select>
            </div>
            <div class="gb-ctrl-row gb-ctrl-inline" id="event-id-row" style="display:none">
              <label for="event-id-input" class="gb-label" data-gb-i18n="eventId">${t("eventId")}</label>
              <input id="event-id-input" type="number" min="1" step="1" class="gb-input gb-num-small" data-gb-title="eventIdHelp" title="${t("eventIdHelp")}" aria-label="${t("eventIdHelp")}">
            </div>
            <div class="gb-ctrl-row">
              <div class="gb-label-row">
                  <label for="energy-threshold-input" class="gb-label" data-gb-i18n="threshold">${t("threshold")}</label>
                  <span id="btn-refresh-max" class="gb-refresh-btn" data-gb-title="refreshMax" title="${t("refreshMax")}" aria-label="${t("refreshMax")}">🔄</span>
              </div>
              <div class="gb-input-group">
                  <input id="energy-threshold-slider" type="range" min="1" max="200" class="gb-slider" data-gb-title="dragThreshold" title="${t("dragThreshold")}" aria-label="${t("dragThreshold")}">
                  <input id="energy-threshold-input" type="number" class="gb-input gb-num-small" min="1" max="200" data-gb-title="enterThreshold" title="${t("enterThreshold")}" aria-label="${t("enterThreshold")}">
              </div>
            </div>
          </div>
          <div class="gb-stats">
            <div class="gb-row-between gb-progress-meta">
              <span style="color:#bbb" data-gb-i18n="progress">${t("progress")}</span>
              <span id="stats-progress-text" style="color:#1982c4; font-weight:bold">0%</span>
            </div>
            <div class="gb-progress-track">
              <div id="stats-progress-bar"></div>
            </div>
            <div id="stats-eta" data-gb-i18n="etaIdle">${t("etaIdle")}</div>
            <div class="gb-row-between gb-stat-item">
              <span style="color:#bbb" data-gb-i18n="pixels">${t("pixels")}</span>
              <span id="stats-pixel-count" class="gb-stat-val">- / -</span>
            </div>
            <div id="maintain-stats">
              <div class="gb-row-between gb-stat-item">
                <span style="color:#8ac926" data-gb-i18n="repairs">${t("repairs")}</span>
                <span id="fix-count-display" class="gb-stat-val" style="color:#8ac926; font-weight:bold">0</span>
              </div>
            </div>
          </div>
        </div>
        <div class="gb-tab-pane" data-gb-pane="colors">
          <div class="gb-settings">
            <div class="gb-setting-row">
                <label class="gb-label" for="chk-free-color" data-gb-title="freeHelp" title="${t("freeHelp")}" aria-label="${t("freeHelp")}" data-gb-i18n="free">${t("free")}</label>
                <input type="checkbox" id="chk-free-color" class="gb-checkbox">
            </div>
            <div class="gb-setting-row">
                <label class="gb-label" for="chk-transparent" data-gb-title="transparentHelp" title="${t("transparentHelp")}" aria-label="${t("transparentHelp")}" data-gb-i18n="transparent">${t("transparent")}</label>
                <input type="checkbox" id="chk-transparent" class="gb-checkbox">
            </div>
          </div>
          <div class="gb-palette-box">
            <div class="gb-label-row">
              <span class="gb-label" data-gb-i18n="ignoredColors">${t("ignoredColors")}</span>
              <div class="gb-palette-actions">
                <span id="btn-refresh-colors" class="gb-refresh-btn" data-gb-title="refreshColors" title="${t("refreshColors")}" aria-label="${t("refreshColors")}">🔄</span>
                <span id="btn-clear-ignored" class="gb-clear-btn" data-gb-title="clearIgnored" title="${t("clearIgnored")}" aria-label="${t("clearIgnored")}">✕</span>
              </div>
            </div>
            <div id="gb-ignored-colors-grid" class="gb-palette-grid"></div>
          </div>
        </div>
        <div class="gb-tab-pane" data-gb-pane="settings">
          <div class="gb-controls">
            <div class="gb-ctrl-row">
              <label for="bot-language-select" class="gb-label" data-gb-i18n="language">${t("language")}</label>
              <select id="bot-language-select" class="gb-input">
                <option value="fr" lang="fr">Français</option>
                <option value="en" lang="en">English</option>
                <option value="zh" lang="zh">中文</option>
              </select>
            </div>
            <div class="gb-ctrl-row">
              <label for="bot-order-select" class="gb-label" data-gb-i18n="orderStrategy">${t("orderStrategy")}</label>
              <select id="bot-order-select" class="gb-input">
                <option value="smart" data-gb-i18n="orderSmart">${t("orderSmart")}</option>
                <option value="colorFreq" data-gb-i18n="orderColorFreq">${t("orderColorFreq")}</option>
                <option value="darkToLight" data-gb-i18n="orderDarkToLight">${t("orderDarkToLight")}</option>
                <option value="outline" data-gb-i18n="orderOutline">${t("orderOutline")}</option>
                <option value="topToBottom" data-gb-i18n="orderTopToBottom">${t("orderTopToBottom")}</option>
                <option value="random" data-gb-i18n="orderRandom">${t("orderRandom")}</option>
              </select>
            </div>
          </div>
          <div class="gb-settings">
            <div class="gb-setting-row">
                <label class="gb-label" for="chk-audio" data-gb-title="audioHelp" title="${t("audioHelp")}" aria-label="${t("audioHelp")}" data-gb-i18n="audio">${t("audio")}</label>
                <input type="checkbox" id="chk-audio" class="gb-checkbox">
            </div>
          </div>
        </div>
        <div class="gb-actions">
          <button id="btn-start" class="gb-btn gb-btn-start" data-gb-i18n="start">${t("start")}</button>
          <button id="btn-stop" class="gb-btn gb-btn-stop" disabled data-gb-i18n="stop">${t("stop")}</button>
        </div>
    </div>
  `;

  // UI Initialization
  const initLauncher = () => {
    const style = document.createElement("style");
    style.textContent = GUI_STYLES;
    document.head.appendChild(style);

    const mount = (controlsLeft) => {
      createLauncherButton(controlsLeft);
      createPanel(); // Prepare panel but keep hidden
      applyConfigToBot(); // Apply config once bot/ui is ready
    };

    const existing = document.getElementById("controls-left");
    if (existing) {
      mount(existing);
      return;
    }

    // Wait only for #controls-left to appear (do NOT block on usw.maxEnergy/usw.Colors,
    // which are page lexical let/const globals and never exist on unsafeWindow).
    let attempts = 0;
    const MAX_ATTEMPTS = 120;
    const checkControls = setInterval(() => {
      const controlsLeft = document.getElementById("controls-left");
      if (controlsLeft) {
        clearInterval(checkControls);
        mount(controlsLeft);
      } else if (++attempts >= MAX_ATTEMPTS) {
        clearInterval(checkControls);
        log(
          LOG_LEVELS.warn,
          "Could not find #controls-left after 60s. Launcher not injected."
        );
      }
    }, 500);
  };

  const createLauncherButton = (parent) => {
    const btn = document.createElement("div");
    btn.id = "ghostBot-launcher";
    btn.innerHTML = "👻";
    btn.title = t("launcher");
    btn.setAttribute("aria-label", t("launcher"));
    btn.onclick = () => {
      const panel = document.getElementById("ghostBot-gui-panel");
      if (panel) {
        panel.classList.add("gb-visible");
        btn.style.display = "none";
        // Trigger max energy & palette update when opening, ensuring data is loaded
        if (usw.ghostBotGui && usw.ghostBotGui.refreshMax)
          usw.ghostBotGui.refreshMax();
        if (usw.ghostBotGui && usw.ghostBotGui.refreshPalette)
          usw.ghostBotGui.refreshPalette();
      }
    };
    parent.appendChild(btn);
  };

  // Split createPanel into smaller helpers
  const wirePanelDragging = (panel) => {
    const header = panel.querySelector(".gb-header");
    let isDragging = false,
      startX,
      startY,
      initialLeft,
      initialTop;
    const onMove = (e) => {
      if (!isDragging) return;
      const rect = panel.getBoundingClientRect();
      const winW = window.innerWidth,
        winH = window.innerHeight;
      const newLeft = Math.min(
        Math.max(initialLeft + (e.clientX - startX), 0),
        winW - rect.width
      );
      const newTop = Math.min(
        Math.max(initialTop + (e.clientY - startY), 0),
        winH - rect.height
      );
      panel.style.left = `${newLeft}px`;
      panel.style.top = `${newTop}px`;
    };
    const onUp = () => {
      isDragging = false;
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
    };
    header.addEventListener("mousedown", (e) => {
      if (e.target.closest(".gb-window-ctrls")) return;
      // Prevent text selection during drag
      e.preventDefault();
      isDragging = true;
      startX = e.clientX;
      startY = e.clientY;
      const rect = panel.getBoundingClientRect();
      initialLeft = rect.left;
      initialTop = rect.top;
      panel.style.right = "auto";
      panel.style.bottom = "auto";
      panel.style.left = `${initialLeft}px`;
      panel.style.top = `${initialTop}px`;
      document.addEventListener("mousemove", onMove);
      document.addEventListener("mouseup", onUp);
    });
  };

  const wirePanelControls = (panel) => {
    const thresholdInput = panel.querySelector("#energy-threshold-input");
    const thresholdSlider = panel.querySelector("#energy-threshold-slider");
    const modeSelect = panel.querySelector("#bot-mode-select");
    const canvasSelect = panel.querySelector("#bot-canvas-select");
    const eventIdRow = panel.querySelector("#event-id-row");
    const eventIdInput = panel.querySelector("#event-id-input");
    const orderSelect = panel.querySelector("#bot-order-select");
    const chkFree = panel.querySelector("#chk-free-color");
    const chkTrans = panel.querySelector("#chk-transparent");
    const chkAudio = panel.querySelector("#chk-audio");
    const statsDiv = panel.querySelector("#maintain-stats");

    // Close / Minimize Logic
    panel.querySelector(".gb-close").addEventListener("click", () => {
      panel.classList.remove("gb-visible");
      const launcher = document.getElementById("ghostBot-launcher");
      if (launcher) launcher.style.display = "flex";
    });
    const minBtn = panel.querySelector(".gb-min-btn");
    minBtn.addEventListener("click", () => {
      panel.classList.toggle("gb-minimized");
      minBtn.innerHTML = panel.classList.contains("gb-minimized")
        ? ICON_RESTORE
        : ICON_MINIMIZE;
    });

    // Inputs
    panel.addEventListener("click", (e) => {
      const tabBtn = e.target.closest ? e.target.closest(".gb-tab-btn") : null;
      if (tabBtn && tabBtn.dataset.gbTab) {
        const targetTab = tabBtn.dataset.gbTab;
        panel.querySelectorAll(".gb-tab-btn").forEach((b) => {
          b.classList.toggle("gb-active", b.dataset.gbTab === targetTab);
        });
        panel.querySelectorAll(".gb-tab-pane").forEach((p) => {
          p.classList.toggle("gb-active", p.dataset.gbPane === targetTab);
        });
        if (targetTab === "colors" && usw.ghostBotGui?.refreshPalette) {
          usw.ghostBotGui.refreshPalette();
        }
        return;
      }
      if (e.target.id === "btn-start") if (usw.ghostBot) usw.ghostBot.start();
      if (e.target.id === "btn-stop") if (usw.ghostBot) usw.ghostBot.stop();
      if (e.target.id === "btn-refresh-max") {
        if (usw.ghostBotGui) usw.ghostBotGui.refreshMax(true);
        e.target.style.transform = "rotate(360deg)";
        setTimeout(() => (e.target.style.transform = "rotate(0deg)"), 500);
      }
      if (e.target.id === "btn-refresh-colors") {
        if (usw.ghostBotGui && usw.ghostBotGui.refreshPalette)
          usw.ghostBotGui.refreshPalette();
        e.target.style.transform = "rotate(360deg)";
        setTimeout(() => (e.target.style.transform = "rotate(0deg)"), 500);
      }
      if (e.target.id === "btn-clear-ignored") {
        updateConfig("ignoredColors", []);
        syncIgnoredColorsFromConfig();
        invalidateGhostPixelCache();
        if (isRunning) setGhostPixelData();
        if (usw.ghostBotGui && usw.ghostBotGui.refreshPalette)
          usw.ghostBotGui.refreshPalette();
      }
      const swatch = e.target.closest ? e.target.closest(".gb-swatch") : null;
      if (swatch && swatch.dataset.hex) {
        const hex = swatch.dataset.hex;
        const current = Array.isArray(botConfig.ignoredColors)
          ? [...botConfig.ignoredColors]
          : [];
        const idx = current.indexOf(hex);
        if (idx >= 0) current.splice(idx, 1);
        else current.push(hex);
        updateConfig("ignoredColors", current);
        syncIgnoredColorsFromConfig();
        invalidateGhostPixelCache();
        if (isRunning) setGhostPixelData();
        if (usw.ghostBotGui && usw.ghostBotGui.refreshPalette)
          usw.ghostBotGui.refreshPalette();
      }
    });

    // Use updateConfig & applyConfigToBot
    panel.addEventListener("change", (e) => {
      if (e.target.id === "bot-language-select") setLanguage(e.target.value);
      if (e.target.id === "bot-mode-select") {
        updateConfig("mode", e.target.value);
        if (statsDiv)
          statsDiv.style.display =
            botConfig.mode === "maintain" ? "block" : "none";
      }
      if (e.target.id === "bot-canvas-select") {
        updateConfig("canvasMode", e.target.value);
        if (eventIdRow)
          eventIdRow.style.display =
            botConfig.canvasMode === "event" ? "flex" : "none";
        if (usw.ghostBotGui) usw.ghostBotGui.refreshMax(true);
      }
      if (e.target.id === "event-id-input") {
        const parsed = Math.max(1, parseInt(e.target.value, 10) || 1);
        e.target.value = parsed;
        updateConfig("eventId", parsed);
        if (usw.ghostBotGui) usw.ghostBotGui.refreshMax(true);
      }
      if (e.target.id === "bot-order-select") {
        updateConfig("orderStrategy", e.target.value);
      }
      if (e.target.id === "chk-free-color") {
        updateConfig("placeFree", e.target.checked);
        applyConfigToBot();
      }
      if (e.target.id === "chk-transparent") {
        updateConfig("placeTransparent", e.target.checked);
        applyConfigToBot();
      }
      if (e.target.id === "chk-audio")
        updateConfig("audioAlert", e.target.checked);
    });

    // [Unified] Threshold setting logic
    const setThreshold = (rawVal) => {
      const max = MaxEnergy.get();
      let val = parseInt(rawVal, 10);
      if (isNaN(val) || val < 1) val = 1;
      if (val > max) val = max;

      if (thresholdInput) thresholdInput.value = val;
      if (thresholdSlider) thresholdSlider.value = val;
      updateConfig("energyThreshold", val);
    };

    if (thresholdSlider)
      thresholdSlider.addEventListener("input", (e) =>
        setThreshold(e.target.value)
      );
    if (thresholdInput)
      thresholdInput.addEventListener("input", (e) =>
        setThreshold(e.target.value)
      );

    // Initial Values
    if (thresholdInput) thresholdInput.value = botConfig.energyThreshold;
    if (thresholdSlider) thresholdSlider.value = botConfig.energyThreshold;
    if (modeSelect) modeSelect.value = botConfig.mode;
    if (canvasSelect) canvasSelect.value = botConfig.canvasMode || "world";
    if (eventIdInput) eventIdInput.value = Number(botConfig.eventId) || 1;
    if (eventIdRow)
      eventIdRow.style.display =
        botConfig.canvasMode === "event" ? "flex" : "none";
    if (orderSelect) orderSelect.value = botConfig.orderStrategy || "smart";
    if (chkFree) chkFree.checked = botConfig.placeFree;
    if (chkTrans) chkTrans.checked = botConfig.placeTransparent;
    if (chkAudio) chkAudio.checked = botConfig.audioAlert;
    if (statsDiv)
      statsDiv.style.display = botConfig.mode === "maintain" ? "block" : "none";
  };

  // ETA calculation helper moved inside GUI logic
  const computeEta = (sessionStartTime, sessionPixelsPlaced, remaining) => {
    if (!isRunning || sessionStartTime <= 0 || remaining <= 0)
      return t("etaIdle");
    const elapsedSec = (Date.now() - sessionStartTime) / 1000;
    if (sessionPixelsPlaced <= 2 || elapsedSec <= 5) return t("etaCalculating");
    const pixelsPerSec = sessionPixelsPlaced / elapsedSec;
    if (pixelsPerSec <= 0) return t("etaPending");
    const remainingSec = remaining / pixelsPerSec;
    if (remainingSec < 60) return `${t("etaLabel")}: ${formatNumber(Math.floor(remainingSec))} ${t("second")}`;
    if (remainingSec < 3600)
      return `${t("etaLabel")}: ${formatNumber(Math.floor(remainingSec / 60))} ${t("minute")} ${formatNumber(Math.floor(remainingSec % 60))} ${t("second")}`;
    if (remainingSec < 86400)
      return `${t("etaLabel")}: ${formatNumber(Math.floor(remainingSec / 3600))} ${t("hour")} ${formatNumber(Math.floor((remainingSec % 3600) / 60))} ${t("minute")}`;
    if (remainingSec < 15552000)
      return `${t("etaLabel")}: ${formatNumber(Math.floor(remainingSec / 86400))} ${t("day")} ${formatNumber(Math.floor((remainingSec % 86400) / 3600))} ${t("hour")}`;
    return t("etaOver");
  };

  const createPanel = () => {
    const panel = document.createElement("div");
    panel.id = "ghostBot-gui-panel";
    panel.innerHTML = GUI_HTML;
    panel.querySelector("#gb-version").textContent = `v${SCRIPT_VERSION}`;
    panel.lang = language;
    document.body.appendChild(panel);

    wirePanelDragging(panel);
    wirePanelControls(panel);

    // Only updates UI elements, does NOT control logic `isRunning`
    const updateGuiState = (running) => {
      const btnStart = panel.querySelector("#btn-start");
      const btnStop = panel.querySelector("#btn-stop");
      const modeSelect = panel.querySelector("#bot-mode-select");
      const canvasSelect = panel.querySelector("#bot-canvas-select");
      const eventIdInput = panel.querySelector("#event-id-input");
      if (btnStart && btnStop && modeSelect) {
        btnStart.disabled = running;
        btnStop.disabled = !running;
        modeSelect.disabled = running;
      }
      if (canvasSelect) canvasSelect.disabled = running;
      if (eventIdInput) eventIdInput.disabled = running;
    };

    // Core: Update Max Energy & Clamp
    const updateMaxEnergyLimit = (forceSave = false) => {
      const newMax = MaxEnergy.refresh(forceSave);

      const thresholdSlider = panel.querySelector("#energy-threshold-slider");
      const thresholdInput = panel.querySelector("#energy-threshold-input");

      if (thresholdSlider && thresholdInput) {
        thresholdSlider.max = newMax;
        thresholdInput.max = newMax;
        if (botConfig.energyThreshold > newMax) {
          updateConfig("energyThreshold", newMax);
          thresholdSlider.value = newMax;
          thresholdInput.value = newMax;
        }
      }
      log(LOG_LEVELS.info, `Max energy synced: ${newMax}`);
    };

    const fixCountDisplay = panel.querySelector("#fix-count-display");
    const statsProgressText = panel.querySelector("#stats-progress-text");
    const statsProgressBar = panel.querySelector("#stats-progress-bar");
    const statsPixelCount = panel.querySelector("#stats-pixel-count");
    const statsEta = panel.querySelector("#stats-eta");

    const renderIgnoredColorsPalette = () => {
      const grid = panel.querySelector("#gb-ignored-colors-grid");
      if (!grid) return;

      const colorCounts = new Map();
      if (
        typeof ghostImageOriginalData !== "undefined" &&
        ghostImageOriginalData?.data
      ) {
        const raw = ghostImageOriginalData.data;
        const includeTransparent = !!botConfig.placeTransparent;
        for (let i = 0; i < raw.length; i += 4) {
          const a = raw[i + 3];
          if (!includeTransparent && a === 0) continue;
          const val =
            a === 0 ? -1 : (raw[i] << 16) + (raw[i + 1] << 8) + raw[i + 2];
          colorCounts.set(val, (colorCounts.get(val) || 0) + 1);
        }
      }

      const entryMap = new Map();
      for (const [val, count] of colorCounts.entries()) {
        const c = Color.fromId(val);
        entryMap.set(val, { color: c, hex: c.hex(), count });
      }
      // Include persisted ignored colors even when ghost image is not loaded yet
      for (const hex of botConfig.ignoredColors || []) {
        try {
          const c = Color.fromHex(hex);
          if (!entryMap.has(c.val())) {
            entryMap.set(c.val(), { color: c, hex: c.hex(), count: 0 });
          }
        } catch (_) {}
      }

      const entries = Array.from(entryMap.values()).sort(
        (a, b) => b.count - a.count
      );
      grid.innerHTML = "";
      if (entries.length === 0) {
        const hint = document.createElement("span");
        hint.className = "gb-palette-empty";
        hint.textContent = t("noGhostColors");
        grid.appendChild(hint);
        return;
      }
      for (const item of entries) {
        const btn = document.createElement("button");
        btn.type = "button";
        const isIgnored = ignoredColors.has(item.color.val());
        btn.className = isIgnored ? "gb-swatch gb-ignored" : "gb-swatch";
        btn.dataset.hex = item.hex;
        btn.style.background = `rgba(${item.color.r},${item.color.g},${item.color.b},${(item.color.a / 255).toFixed(2)})`;
        const shortHex = item.hex.slice(0, 7).toUpperCase();
        btn.title = item.count > 0 ? `${shortHex} (${formatNumber(item.count)})` : shortHex;
        btn.setAttribute("aria-label", btn.title);
        grid.appendChild(btn);
      }
    };

    usw.ghostBotGui = {
      setRunning: updateGuiState, // Renamed to reflect visual-only nature
      refreshMax: updateMaxEnergyLimit,
      refreshPalette: renderIgnoredColorsPalette,
      updateFixCount: (count) => {
        lastFixCount = count;
        if (fixCountDisplay) fixCountDisplay.innerText = formatNumber(count);
      },

      // UpdateProgress now takes an object payload and handles ETA internally
      updateProgress: ({ total, remaining, sessionStart, placed }) => {
        lastProgress = { total, remaining, sessionStart, placed };
        if (!statsPixelCount) return;
        if (total <= 0) return;

        const placedCount = total - remaining;
        const pct =
          total > 0 ? ((placedCount / total) * 100).toFixed(1) : "0.0";
        statsPixelCount.innerText = `${formatNumber(placedCount)} / ${formatNumber(total)}`;
        statsProgressText.innerText = formatNumber(Number(pct) / 100, { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 });
        statsProgressBar.style.width = `${pct}%`;

        const isComplete = pct === "100.0";
        const color = isComplete ? "#ffca3a" : "#1982c4";
        statsProgressText.style.color = color;
        statsProgressBar.style.background = color;

        if (statsEta) {
          statsEta.innerText = computeEta(sessionStart, placed, remaining);
        }
      },
    };

    // Initial sync
    updateMaxEnergyLimit();
    renderLanguage();
  };

  const updateGuiStatus = (status, color = "white", icon = "ℹ️") => {
    lastStatus = [status, color, icon];
    const iconEl = document.getElementById("gb-status-icon");
    const textEl = document.getElementById("gb-status-text");
    if (iconEl) iconEl.innerText = icon;
    if (textEl) {
      textEl.innerText = translateMessage(status);
      textEl.style.color = color;
    }
  };

  if (gIdOnloadElement) {
    GOOGLE_CLIENT_ID = gIdOnloadElement.getAttribute("data-client_id");
  } else {
    log(
      LOG_LEVELS.warn,
      'Could not find the Google Sign-In element ("g_id_onload").'
    );
  }

  const tryRelog = withErrorHandling(async () => {
    tokenUser = "";
    if (typeof usw.tryAutoLogin === "function") {
      log(LOG_LEVELS.info, "Attempting AutoLogin...");
      try {
        await usw.tryAutoLogin();
      } catch (e) {
        log(LOG_LEVELS.warn, e?.message ?? e);
      }
    }
    if (!tokenUser.length && GOOGLE_CLIENT_ID && typeof google !== "undefined") {
      log(LOG_LEVELS.info, "AutoLogin failed, attempting relog with google");
      await new Promise((resolve) => {
        google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: async (e) => {
            const r = await fetch("/auth/google", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ token: e.credential }),
            });
            if (!r.ok) {
              log(LOG_LEVELS.info, "Google authentication failed");
              return resolve();
            }
            const data = await r.json();
            await logIn(data);
            resolve();
          },
          auto_select: true,
          context: "signin",
        });
        google.accounts.id.prompt();
      });
    }
    return !!tokenUser.length;
  });

  const getGhostImageData = () => {
    if (!ghostImage || !ghostImageOriginalData || !ghostImageTopLeft)
      return null;
    const data = [];
    for (let i = 0; i < ghostImageOriginalData.data.length; i += 4) {
      data.push({
        i: i / 4,
        r: ghostImageOriginalData.data[i],
        g: ghostImageOriginalData.data[i + 1],
        b: ghostImageOriginalData.data[i + 2],
        a: ghostImageOriginalData.data[i + 3],
      });
    }
    return new ImageData(
      data,
      { x: ghostImageTopLeft.gridX, y: ghostImageTopLeft.gridY },
      ghostImage
    );
  };

  // Smart Co-op precomputation (flat Int32Array grid + periodic async yield to avoid UI freeze):
  // Phase 1: 2-ring inner border + deepest-interior center cross for large blocks
  // Phase 2: small/fine detail pixels (rarest color first)
  // Phase 3: remaining large-block interiors via connected BFS wave from a corner
  const computeSmartRanks = async (pixels) => {
    const n = pixels.length;
    if (n === 0) return;

    const LARGE_BLOCK_MIN_AREA = 100;
    const LARGE_BLOCK_MIN_DIST = 4;
    const BORDER_RINGS = 2;

    let sliceStart = Date.now();
    const maybeYield = async () => {
      if (Date.now() - sliceStart >= 12) {
        await sleep(0);
        sliceStart = Date.now();
      }
    };

    let minX = Infinity,
      maxX = -Infinity,
      minY = Infinity,
      maxY = -Infinity;
    const colorVals = new Int32Array(n);
    const xs = new Int32Array(n);
    const ys = new Int32Array(n);
    for (let i = 0; i < n; i++) {
      const x = pixels[i].gridCoord.x;
      const y = pixels[i].gridCoord.y;
      xs[i] = x;
      ys[i] = y;
      colorVals[i] = pixels[i].color.val();
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }

    const spanW = maxX - minX + 1;
    const spanH = maxY - minY + 1;
    const useFlatGrid = spanW * spanH <= 16000000;
    let flatGrid = null;
    let coordToIdx = null;
    if (useFlatGrid) {
      flatGrid = new Int32Array(spanW * spanH);
      flatGrid.fill(-1);
      for (let i = 0; i < n; i++) {
        flatGrid[(ys[i] - minY) * spanW + (xs[i] - minX)] = i;
      }
    } else {
      coordToIdx = new Map();
      for (let i = 0; i < n; i++) {
        coordToIdx.set(`${xs[i]},${ys[i]}`, i);
      }
    }

    const lookup = (x, y) => {
      if (useFlatGrid) {
        const lx = x - minX;
        const ly = y - minY;
        if (lx < 0 || lx >= spanW || ly < 0 || ly >= spanH) return -1;
        return flatGrid[ly * spanW + lx];
      }
      const v = coordToIdx.get(`${x},${y}`);
      return v === undefined ? -1 : v;
    };

    const visited = new Uint8Array(n);
    const compId = new Int32Array(n);
    compId.fill(-1);
    const distArr = new Int32Array(n);
    const queue = new Int32Array(n);
    const largeBlocks = [];
    const detailIndices = [];
    const dirs = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];

    // 1. Find 4-connected same-color components
    let nextCompId = 0;
    for (let i = 0; i < n; i++) {
      if (visited[i]) continue;
      const cid = nextCompId++;
      const cval = colorVals[i];
      let qHead = 0,
        qTail = 0;
      queue[qTail++] = i;
      visited[i] = 1;
      compId[i] = cid;

      while (qHead < qTail) {
        const cur = queue[qHead++];
        const x = xs[cur];
        const y = ys[cur];
        for (let d = 0; d < 4; d++) {
          const nb = lookup(x + dirs[d][0], y + dirs[d][1]);
          if (nb !== -1 && !visited[nb] && colorVals[nb] === cval) {
            visited[nb] = 1;
            compId[nb] = cid;
            queue[qTail++] = nb;
          }
        }
        if ((qHead & 4095) === 0) await maybeYield();
      }

      if (qTail < LARGE_BLOCK_MIN_AREA) {
        for (let k = 0; k < qTail; k++) detailIndices.push(queue[k]);
        continue;
      }

      const comp = queue.slice(0, qTail);

      // 2. Multi-source BFS distance transform from component boundary
      let bHead = 0,
        bTail = 0;
      for (let k = 0; k < comp.length; k++) {
        const idx = comp[k];
        const x = xs[idx];
        const y = ys[idx];
        let isBoundary = false;
        for (let d = 0; d < 4; d++) {
          const nb = lookup(x + dirs[d][0], y + dirs[d][1]);
          if (nb === -1 || compId[nb] !== cid) {
            isBoundary = true;
            break;
          }
        }
        if (isBoundary) {
          distArr[idx] = 1;
          queue[bTail++] = idx;
        }
      }

      let maxDist = 1;
      let centerIdx = comp[0];
      while (bHead < bTail) {
        const cur = queue[bHead++];
        const dVal = distArr[cur];
        if (dVal > maxDist) {
          maxDist = dVal;
          centerIdx = cur;
        }
        const x = xs[cur];
        const y = ys[cur];
        for (let d = 0; d < 4; d++) {
          const nb = lookup(x + dirs[d][0], y + dirs[d][1]);
          if (nb !== -1 && compId[nb] === cid && distArr[nb] === 0) {
            distArr[nb] = dVal + 1;
            queue[bTail++] = nb;
          }
        }
        if ((bHead & 4095) === 0) await maybeYield();
      }

      if (maxDist < LARGE_BLOCK_MIN_DIST) {
        for (let k = 0; k < comp.length; k++) detailIndices.push(comp[k]);
        continue;
      }

      largeBlocks.push({ cid, comp, maxDist, centerIdx });
    }

    // Order large blocks from largest to smallest
    largeBlocks.sort((a, b) => b.comp.length - a.comp.length);

    let rank = 0;
    const assigned = new Uint8Array(n);

    // Phase 1: 2-ring inner border (ring 1 then ring 2) + center cross
    for (const block of largeBlocks) {
      for (let ring = 1; ring <= BORDER_RINGS; ring++) {
        const ringPixels = [];
        for (let k = 0; k < block.comp.length; k++) {
          const idx = block.comp[k];
          if (distArr[idx] === ring) ringPixels.push(idx);
        }
        ringPixels.sort((a, b) => ys[b] - ys[a] || xs[a] - xs[b]);
        for (let k = 0; k < ringPixels.length; k++) {
          const idx = ringPixels[k];
          pixels[idx].smartRank = rank++;
          assigned[idx] = 1;
        }
      }

      const cx = xs[block.centerIdx];
      const cy = ys[block.centerIdx];
      const crossRadius = Math.min(3, Math.max(1, block.maxDist - BORDER_RINGS));
      const crossCoords = [[cx, cy]];
      for (let d = 1; d <= crossRadius; d++) {
        crossCoords.push([cx + d, cy], [cx - d, cy], [cx, cy + d], [cx, cy - d]);
      }
      for (const [x, y] of crossCoords) {
        const idx = lookup(x, y);
        if (idx !== -1 && compId[idx] === block.cid && !assigned[idx]) {
          pixels[idx].smartRank = rank++;
          assigned[idx] = 1;
        }
      }
      await maybeYield();
    }

    // Phase 2: fine details / small blocks (rarest color first)
    const detailFreq = new Map();
    for (let k = 0; k < detailIndices.length; k++) {
      const val = colorVals[detailIndices[k]];
      detailFreq.set(val, (detailFreq.get(val) || 0) + 1);
    }
    detailIndices.sort(
      (a, b) =>
        detailFreq.get(colorVals[a]) - detailFreq.get(colorVals[b]) ||
        ys[b] - ys[a] ||
        xs[a] - xs[b]
    );
    for (let k = 0; k < detailIndices.length; k++) {
      const idx = detailIndices[k];
      if (!assigned[idx]) {
        pixels[idx].smartRank = rank++;
        assigned[idx] = 1;
      }
    }
    await maybeYield();

    // Phase 3: remaining large-block interiors via connected BFS wave from top-left corner
    for (const block of largeBlocks) {
      const remaining = [];
      for (let k = 0; k < block.comp.length; k++) {
        const idx = block.comp[k];
        if (!assigned[idx]) remaining.push(idx);
      }
      remaining.sort((a, b) => ys[b] - ys[a] || xs[a] - xs[b]);
      for (let k = 0; k < remaining.length; k++) {
        const startIdx = remaining[k];
        if (assigned[startIdx]) continue;
        let qHead = 0,
          qTail = 0;
        queue[qTail++] = startIdx;
        assigned[startIdx] = 1;
        while (qHead < qTail) {
          const cur = queue[qHead++];
          pixels[cur].smartRank = rank++;
          const x = xs[cur];
          const y = ys[cur];
          for (let d = 0; d < 4; d++) {
            const nb = lookup(x + dirs[d][0], y + dirs[d][1]);
            if (nb !== -1 && compId[nb] === block.cid && !assigned[nb]) {
              assigned[nb] = 1;
              queue[qTail++] = nb;
            }
          }
          if ((qHead & 4095) === 0) await maybeYield();
        }
      }
    }
  };

  const orderGhostPixels = (pixels) => {
    const strategy = botConfig.orderStrategy || "smart";
    if (strategy === "smart") {
      return pixels.sort(
        (a, b) => (a.smartRank ?? Number.MAX_SAFE_INTEGER) - (b.smartRank ?? Number.MAX_SAFE_INTEGER)
      );
    }
    if (strategy === "darkToLight") {
      const luminance = (c) =>
        c.a === 0 ? Infinity : 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
      return pixels.sort(
        (a, b) =>
          luminance(a.color) - luminance(b.color) ||
          b.gridCoord.y - a.gridCoord.y ||
          a.gridCoord.x - b.gridCoord.x
      );
    }
    if (strategy === "topToBottom") {
      return pixels.sort(
        (a, b) =>
          b.gridCoord.y - a.gridCoord.y || a.gridCoord.x - b.gridCoord.x
      );
    }
    if (strategy === "random") {
      for (let i = pixels.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pixels[i], pixels[j]] = [pixels[j], pixels[i]];
      }
      return pixels;
    }
    const freqMap = new Map();
    for (const pixel of pixels) {
      const val = pixel.color.val();
      freqMap.set(val, (freqMap.get(val) || 0) + 1);
    }
    if (strategy === "outline") {
      const coordSet = new Set();
      for (const p of ghostPixelData || pixels) {
        coordSet.add(`${p.gridCoord.x},${p.gridCoord.y}`);
      }
      const edgeSet = new Set();
      for (const p of pixels) {
        const { x, y } = p.gridCoord;
        if (
          !coordSet.has(`${x + 1},${y}`) ||
          !coordSet.has(`${x - 1},${y}`) ||
          !coordSet.has(`${x},${y + 1}`) ||
          !coordSet.has(`${x},${y - 1}`)
        ) {
          edgeSet.add(p);
        }
      }
      return pixels.sort((a, b) => {
        const edgeDiff = (edgeSet.has(b) ? 1 : 0) - (edgeSet.has(a) ? 1 : 0);
        if (edgeDiff !== 0) return edgeDiff;
        return freqMap.get(a.color.val()) - freqMap.get(b.color.val());
      });
    }
    return pixels.sort(
      (a, b) => freqMap.get(a.color.val()) - freqMap.get(b.color.val())
    );
  };

  let lastGhostDataRef = null;
  let lastGhostMetaKey = "";
  let smartRanksComputed = false;
  let isStarting = false;

  const invalidateGhostPixelCache = () => {
    lastGhostDataRef = null;
    lastGhostMetaKey = "";
    smartRanksComputed = false;
  };

  const setGhostPixelData = async (force = false) => {
    // Colors check
    if (typeof Colors === "undefined" || !Array.isArray(Colors)) {
      log(LOG_LEVELS.error, "Page's `Colors` variable not available.");
      ghostPixelData = [];
      invalidateGhostPixelCache();
      return;
    }
    if (!ghostImage || !ghostImageOriginalData || !ghostImageTopLeft) {
      ghostPixelData = [];
      invalidateGhostPixelCache();
      return;
    }

    const width = ghostImage.width;
    const topLeftX = ghostImageTopLeft.gridX;
    const topLeftY = ghostImageTopLeft.gridY;
    const placeTrans = !!usw.ghostBot?.placeTransparentGhostPixels;
    const placeFree = !!usw.ghostBot?.placeFreeColors;
    const ignoredKey = (botConfig.ignoredColors || []).join(",");
    const metaKey = `${topLeftX},${topLeftY},${width}x${ghostImage.height}|${placeTrans}|${placeFree}|${ignoredKey}|${Colors.length}`;

    // Fast path: reuse cached ghostPixelData if image reference and filters are unchanged
    if (
      !force &&
      ghostPixelData &&
      ghostImageOriginalData === lastGhostDataRef &&
      metaKey === lastGhostMetaKey
    ) {
      if (
        (botConfig.orderStrategy || "smart") === "smart" &&
        !smartRanksComputed &&
        ghostPixelData.length > 0
      ) {
        await computeSmartRanks(ghostPixelData);
        smartRanksComputed = true;
      }
      return;
    }

    log(LOG_LEVELS.info, "Setting/Reloading ghost pixel data...");
    const availableColorSet = new Set(
      Colors.map((c) => Color.fromHex(c).val())
    );
    const raw = ghostImageOriginalData.data;
    const totalRaw = raw.length;
    const filtered = [];
    const colorCache = new Map();
    const tileKeyCache = new Map();

    let sliceStart = Date.now();
    const CHUNK_BYTES = 65536 * 4;
    for (let offset = 0; offset < totalRaw; offset += CHUNK_BYTES) {
      const end = Math.min(offset + CHUNK_BYTES, totalRaw);
      for (let i = offset; i < end; i += 4) {
        const a = raw[i + 3];
        if (!placeTrans && a === 0) continue;
        const val =
          a === 0 ? -1 : (raw[i] << 16) + (raw[i + 1] << 8) + raw[i + 2];
        if (!placeFree && freeColorSet.has(val)) continue;
        if (!availableColorSet.has(val)) continue;
        if (ignoredColors.has(val)) continue;

        let colorObj = colorCache.get(val);
        if (!colorObj) {
          colorObj =
            a === 0
              ? new Color(0, 0, 0, 0)
              : new Color(raw[i], raw[i + 1], raw[i + 2], a);
          colorCache.set(val, colorObj);
        }

        const pixelIdx = i >> 2;
        const gx = topLeftX + (pixelIdx % width);
        const gy = topLeftY - Math.floor(pixelIdx / width);
        const tileX = Math.floor(gx / TILE_SIZE) * TILE_SIZE;
        const tileY = Math.floor(gy / TILE_SIZE) * TILE_SIZE;
        const tileHash = tileX * 4294967296 + tileY;
        let tileKey = tileKeyCache.get(tileHash);
        if (!tileKey) {
          tileKey = `${tileX},${tileY}`;
          tileKeyCache.set(tileHash, tileKey);
        }

        filtered.push({
          i: pixelIdx,
          gridCoord: { x: gx, y: gy },
          color: colorObj,
          tileX,
          tileY,
          tileKey,
        });
      }
      if (end < totalRaw && Date.now() - sliceStart >= 12) {
        await sleep(0);
        sliceStart = Date.now();
      }
    }

    ghostPixelData = filtered;
    lastGhostDataRef = ghostImageOriginalData;
    lastGhostMetaKey = metaKey;
    smartRanksComputed = false;

    if (
      (botConfig.orderStrategy || "smart") === "smart" &&
      ghostPixelData.length > 0
    ) {
      await computeSmartRanks(ghostPixelData);
      smartRanksComputed = true;
    }

    log(
      LOG_LEVELS.info,
      `Filtered ghost pixels. Total: ${ghostPixelData.length}`
    );
  };

  const updatePlacedPixels = async () => {
    if (!ghostPixelData || ghostPixelData.length === 0) return false;

    const tileMap = new Map();
    for (const p of ghostPixelData) {
      if (!tileMap.has(p.tileKey)) {
        tileMap.set(p.tileKey, { x: p.tileX, y: p.tileY, key: p.tileKey });
      }
    }
    const tilesToFetch = Array.from(tileMap.values());
    if (tilesToFetch.length === 0) return false;

    try {
      for (let i = 0; i < tilesToFetch.length; i += 9) {
        const batch = tilesToFetch.slice(i, i + 9);
        const res = await fetch("/GetPixelsCached", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            Tiles: batch.map((tile) => ({
              x: tile.x,
              y: tile.y,
              timestamp: serverTileCache.has(tile.key)
                ? tileTimestamps.get(tile.key) || 0
                : 0,
            })),
          }),
        });
        if (!res.ok) {
          throw new Error(`GetPixelsCached HTTP ${res.status}`);
        }
        const r = await res.json();
        const serverTs = r.ServerTimestamp;
        if (!r.Tiles || typeof r.Tiles !== "object") continue;

        for (const [n, tile] of Object.entries(r.Tiles)) {
          const coord = n
            .split("_")
            .filter((s) => s !== "")
            .map(Number)
            .filter(Number.isFinite);
          if (coord.length < 2) continue;
          const [tx, ty] = coord;
          const tileKey = `${tx},${ty}`;

          if (tile.Type === "full" && tile.ColorWebP) {
            const tileData = await webpToTileData(
              tile.ColorWebP,
              TILE_SIZE,
              TILE_SIZE
            );
            serverTileCache.set(tileKey, tileData);
            if (serverTs) tileTimestamps.set(tileKey, serverTs);
          } else if (tile.Type === "delta") {
            const tileData = serverTileCache.get(tileKey);
            if (tileData && Array.isArray(tile.Pixels)) {
              for (const p of tile.Pixels) {
                const [gridX, gridY, colorId] = p;
                const lx = gridX - tx;
                const ly = gridY - ty;
                if (lx < 0 || lx >= TILE_SIZE || ly < 0 || ly >= TILE_SIZE)
                  continue;
                const idx = (ly * TILE_SIZE + lx) * 4;
                const c = Color.fromId(colorId);
                tileData[idx] = c.r;
                tileData[idx + 1] = c.g;
                tileData[idx + 2] = c.b;
                tileData[idx + 3] = c.a;
              }
              if (serverTs) tileTimestamps.set(tileKey, serverTs);
            }
          }
        }
      }
      return true;
    } catch (e) {
      log(LOG_LEVELS.warn, `GetPixelsCached fallback: ${e?.message ?? e}`);
      return false;
    }
  };

  const getPixelsToPlace = async () => {
    if (!ghostPixelData) await setGhostPixelData();
    if (!ghostPixelData || ghostPixelData.length === 0) return [];

    // Event canvas mode: read from the event layer's tile cache (separate from World)
    if (botConfig.canvasMode === "event") {
      const eventId = Number(botConfig.eventId) || 1;
      if (typeof syncEventLayers === "function") {
        isPageVisible = true;
        await syncEventLayers("full");
      }
      tilePixelCache.clear();
      const eventState =
        typeof eventLayers !== "undefined" &&
        eventLayers !== null &&
        typeof eventLayers.get === "function"
          ? eventLayers.get(eventId)
          : null;
      const eventTileCache = eventState?.cache;
      if (!eventTileCache || typeof eventTileCache.get !== "function") {
        log(
          LOG_LEVELS.warn,
          `Event layer ${eventId} tile cache is not available.`
        );
        return [];
      }
      const pixelsToPlace = [];
      for (const p of ghostPixelData) {
        const tile = eventTileCache.get(p.tileKey);
        if (tile?.colorBitmap) {
          const tileData = getTileData(p.tileKey, tile.colorBitmap);
          if (
            needsPlacing(
              p,
              p.tileKey,
              tileData,
              tile.colorBitmap.width,
              tile.colorBitmap.height
            )
          )
            pixelsToPlace.push(p);
        } else {
          pixelsToPlace.push(p);
        }
      }
      return orderGhostPixels(pixelsToPlace);
    }

    const fetchedFromServer = await updatePlacedPixels();
    tilePixelCache.clear();

    const hasPageTileCache =
      typeof tileImageCache !== "undefined" &&
      tileImageCache !== null &&
      typeof tileImageCache.get === "function";

    if (!fetchedFromServer) {
      if (typeof synchronize === "function") {
        isPageVisible = true;
        await synchronize("full");
      }
      if (!hasPageTileCache) {
        log(LOG_LEVELS.error, "Page's `tileImageCache` Map is not available.");
        return [];
      }
    }

    const pixelsToPlace = [];
    for (const p of ghostPixelData) {
      const serverTile = serverTileCache.get(p.tileKey);
      if (serverTile) {
        if (needsPlacing(p, p.tileKey, serverTile, TILE_SIZE, TILE_SIZE))
          pixelsToPlace.push(p);
        continue;
      }
      if (hasPageTileCache) {
        const tile = tileImageCache.get(p.tileKey);
        if (tile?.colorBitmap) {
          const tileData = getTileData(p.tileKey, tile.colorBitmap);
          if (
            needsPlacing(
              p,
              p.tileKey,
              tileData,
              tile.colorBitmap.width,
              tile.colorBitmap.height
            )
          )
            pixelsToPlace.push(p);
          continue;
        }
      }
      pixelsToPlace.push(p);
    }
    return orderGhostPixels(pixelsToPlace);
  };

  // Flattened sendPixels with Iterative Retry Logic
  const sendPixels = async (pixels) => {
    const MAX_RETRIES = 3;
    let lastStatus = -1;
    let lastHeaders = null;

    const isEventCanvas = botConfig.canvasMode === "event";
    const endpoint = isEventCanvas
      ? "https://geopixels.net/PlacePixelsEvent"
      : "https://geopixels.net/PlacePixel";

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        const payload = isEventCanvas
          ? {
              UserId: userID,
              Token: tokenUser,
              EventId: Number(botConfig.eventId) || 1,
              Pixels: pixels.map((c) => ({
                GridX: c.GridX,
                GridY: c.GridY,
                Color: c.Color,
              })),
            }
          : {
              Token: tokenUser,
              Subject: subject,
              UserId: userID,
              Pixels: pixels.map((c) => ({ ...c, UserId: userID })),
            };
        const r = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        lastStatus = r.status;
        lastHeaders = r.headers;

        if (r.ok) {
          return { success: true, status: 200, headers: r.headers };
        }

        log(LOG_LEVELS.warn, "Failed to place pixels: " + (await r.text()));

        if (r.status === 401 && (await tryRelog())) {
          // retry immediately in next loop iteration
          continue;
        }

        // Non-401 errors: stop retry loop
        break;
      } catch (e) {
        log(LOG_LEVELS.error, e.message);
        console.error(e);
        await sleep(1000); // Short backoff on network error
      }
    }

    return { success: false, status: lastStatus, headers: lastHeaders };
  }

  const getCurrentEnergy = () => {
    const src = getTargetEnergySource();
    if (src) {
      if (typeof computeEnergyState === "function") {
        return computeEnergyState(src).current;
      }
      if (typeof src.energy === "number") return src.energy;
    }
    if (typeof usw.currentEnergy !== "undefined") return usw.currentEnergy;
    if (typeof currentEnergy !== "undefined") return currentEnergy;
    return 0;
  };

  // Wait Logic with Throttling & Initial Pixels
  const waitForEnergyAndPixels = async (initialPixels, totalPixelsInTemplate) => {
    let throttleCounter = 0;
    let lastPixels = initialPixels;

    while (!stopWhileLoop && isRunning) {
      const currentEnergy = getCurrentEnergy();
      const safeMaxEnergy = MaxEnergy.get();

      // Throttle expensive pixel calculation (every 5 ticks/seconds)
      if (throttleCounter > 0 && throttleCounter % 5 === 0) {
        lastPixels = await getPixelsToPlace();
        // Update progress bar during wait
        if (usw.ghostBotGui) {
          usw.ghostBotGui.updateProgress({
            total: totalPixelsInTemplate,
            remaining: lastPixels.length,
            sessionStart: sessionStartTime,
            placed: sessionPixelsPlaced,
          });
        }
      }

      if (lastPixels.length === 0) {
        return { currentEnergy, pixelsToPlace: [] }; // Completed
      }

      const { shouldAct, target } = evaluateAction({
        mode: botConfig.mode,
        currentEnergy,
        pixelCount: lastPixels.length,
        threshold: botConfig.energyThreshold,
        maxEnergy: safeMaxEnergy,
      });

      if (shouldAct && lastPixels.length > 0) {
        return { currentEnergy, pixelsToPlace: lastPixels }; // Ready
      }

      // UI Status Update (Waiting...)
      const spinner = ["|", "/", "-", "\\"][throttleCounter % 4];
      updateGuiStatus(
        `充能中... ${spinner} (${currentEnergy}/${safeMaxEnergy}) [Req: ${target}]`,
        "#1982c4",
        "⏳"
      );

      throttleCounter++;
      await sleep(1000);
    }
    return null; // Stopped
  }

  // API Backoff Helper
  const handleApiBackoff = async (status, headers) => {
    if (status === 429) {
      const retryAfter = headers ? headers.get("Retry-After") : null;
      const waitMs = retryAfter ? parseInt(retryAfter, 10) * 1000 : 5000;
      log(LOG_LEVELS.warn, `Rate limited (429). Waiting ${waitMs}ms...`);
      await sleep(waitMs);
    } else if (status !== 401) {
      // General error backoff
      await sleep(1000);
    }
  };

  let stopWhileLoop = false;
  let promiseResolve;

  const startGhostBot = withErrorHandling(async () => {
    if (!ghostImage || !ghostImageOriginalData || !ghostImageTopLeft) {
      log(LOG_LEVELS.warn, "Ghost image not loaded.");
      updateGuiStatus("Ghost 图未加载", "red", "❌");
      return;
    }
    if (isRunning || isStarting) return;

    log(
      LOG_LEVELS.info,
      `Starting Ghost Bot in [${botConfig.mode.toUpperCase()}] mode...`
    );

    // Non-blocking ghost pixel data refresh on start (0ms cache hit if unchanged)
    isStarting = true;
    try {
      updateGuiStatus("Setting/Reloading ghost pixel data...", "#A8D0DC", "⏳");
      await setGhostPixelData();
    } finally {
      isStarting = false;
    }
    if (!ghostPixelData || ghostPixelData.length === 0) {
      log(LOG_LEVELS.warn, "未获取到有效像素数据，请稍后重试");
      updateGuiStatus("未获取到有效像素数据，请稍后重试", "orange", "⚠️");
      return;
    }

    // Master switch ON
    isRunning = true;
    if (usw.ghostBotGui) usw.ghostBotGui.setRunning(true);

    stopWhileLoop = false;
    sessionStartTime = Date.now();
    sessionPixelsPlaced = 0;
    if (botConfig.mode === "maintain" && fixCounter === 0 && usw.ghostBotGui)
      usw.ghostBotGui.updateFixCount(0);

    while (!stopWhileLoop && isRunning) {
      let pixelsToPlace = await getPixelsToPlace();
      const totalPixelsInTemplate = ghostPixelData ? ghostPixelData.length : 0;

      if (totalPixelsInTemplate === 0) {
        log(LOG_LEVELS.warn, "未获取到有效像素数据，请稍后重试");
        updateGuiStatus("未获取到有效像素数据，请稍后重试", "orange", "⚠️");
        stopWhileLoop = true;
        break;
      }

      // Initial progress update using new object payload
      if (usw.ghostBotGui) {
        usw.ghostBotGui.updateProgress({
          total: totalPixelsInTemplate,
          remaining: pixelsToPlace.length,
          sessionStart: sessionStartTime,
          placed: sessionPixelsPlaced,
        });
      }

      // Pass initial pixels to avoid double calculation
      const readyState = await waitForEnergyAndPixels(
        pixelsToPlace,
        totalPixelsInTemplate
      );
      if (!readyState) break; // Stopped

      const { currentEnergy, pixelsToPlace: readyPixels } = readyState;
      pixelsToPlace = readyPixels;

      if (pixelsToPlace.length === 0) {
        if (botConfig.mode === "build") {
          log(LOG_LEVELS.success, `Build Complete!`);
          updateGuiStatus("画作已完成！", "#ffca3a", "✨");
          if (botConfig.audioAlert) playNotificationSound();
          showCompletionNotification("GhostPixel Bot: 建造完成！");

          // Stop sequence
          stopWhileLoop = true;
          isRunning = false;
          if (usw.ghostBotGui) usw.ghostBotGui.setRunning(false);
          break;
        } else {
          updateGuiStatus("监控中... 画面完美", "#8ac926", "🛡️");
          await sleep(5000);
          continue;
        }
      }

      // Execution
      const countToSend = Math.min(currentEnergy, pixelsToPlace.length);
      // 先截取出当前能量允许发送的安全总数
      const pixelsThisRequest = pixelsToPlace.slice(0, countToSend);
      const MAX_BATCH_SIZE = 5000;

      // 对安全总数按 MAX_BATCH_SIZE 进行分批处理
      for (let i = 0; i < pixelsThisRequest.length; i += MAX_BATCH_SIZE) {
        if (!isRunning || stopWhileLoop) break;

        const chunk = pixelsThisRequest.slice(i, i + MAX_BATCH_SIZE);

        if (chunk.length > 0) {
          updateGuiStatus(
            `正在绘制 ${chunk.length} 个点 (批次 ${Math.floor(i / MAX_BATCH_SIZE) + 1})...`,
            "#A8D0DC",
            "🖌️"
          );

          // Handle API response object
          const result = await sendPixels(
            chunk.map((d) => ({
              GridX: d.gridCoord.x,
              GridY: d.gridCoord.y,
              Color: d.color.websiteId(),
            }))
          );

          if (!tokenUser) {
            updateGuiStatus("已登出", "orange", "⚠️");
            // Stop sequence
            stopWhileLoop = true;
            isRunning = false;
            if (usw.ghostBotGui) usw.ghostBotGui.setRunning(false);
            break;
          }

          if (result.success) {
            const energySrc = getTargetEnergySource();
            if (energySrc && typeof spendLocalEnergy === "function") {
              spendLocalEnergy(energySrc, chunk.length);
            }
            sessionPixelsPlaced += chunk.length;
            const estimatedRemaining = pixelsToPlace.length - (i + chunk.length);

            if (usw.ghostBotGui) {
              usw.ghostBotGui.updateProgress({
                total: totalPixelsInTemplate,
                remaining: Math.max(0, estimatedRemaining),
                sessionStart: sessionStartTime,
                placed: sessionPixelsPlaced,
              });
            }

            if (botConfig.mode === "maintain") {
              fixCounter += chunk.length;
              if (usw.ghostBotGui) usw.ghostBotGui.updateFixCount(fixCounter);
            }

            // 分批发送之间添加短暂延迟，避免突发流量被判定为滥用
            if (i + MAX_BATCH_SIZE < pixelsThisRequest.length) {
               await sleep(500);
            }
          } else {
            // API Backoff logic
            await handleApiBackoff(result.status, result.headers);
            break;
          }
        }
      }

      // Anti-stuck mechanism for 0 energy
      const safeEnergy = getCurrentEnergy();
      if (typeof window.energyWaitStart === "undefined")
        window.energyWaitStart = Date.now();
      if (safeEnergy === 0 && Date.now() - window.energyWaitStart > 60000)
        window.energyWaitStart = Date.now();
      if (safeEnergy > 0) window.energyWaitStart = undefined;
    }

    // Ensure UI resets if loop exits
    isRunning = false;
    if (usw.ghostBotGui) usw.ghostBotGui.setRunning(false);
  });

  usw.ghostBot = {
    placeTransparentGhostPixels: botConfig.placeTransparent,
    placeFreeColors: botConfig.placeFree,
    ignoreColors: withErrorHandling(async (input, sep = ",") => {
      const colorList =
        input == null ? [] : Array.isArray(input) ? input : input.split(sep);
      const hexList = colorList
        .map((c) => String(c).trim())
        .filter(Boolean)
        .map((c) => Color.fromHex(c).hex());
      updateConfig("ignoredColors", hexList);
      syncIgnoredColorsFromConfig();
      await setGhostPixelData();
      if (usw.ghostBotGui && usw.ghostBotGui.refreshPalette)
        usw.ghostBotGui.refreshPalette();
    }),
    start: startGhostBot,
    stop: () => {
      stopWhileLoop = true;
      isRunning = false;
      promiseResolve?.();
      log(LOG_LEVELS.info, "Stopping bot command received.");
      updateGuiStatus("已停止", "#ff595e", "🔴");
      if (usw.ghostBotGui) usw.ghostBotGui.setRunning(false);
    },
    reload: () => {
      serverTileCache.clear();
      tileTimestamps.clear();
      invalidateGhostPixelCache();
      return setGhostPixelData(true);
    },
    config: botConfig,
  };

  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", initLauncher);
  else initLauncher();

  log(LOG_LEVELS.info, t("loaded", { version: SCRIPT_VERSION }));
})();
