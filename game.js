/* ==========================================================
   ラブ・マッチ '94 (LOVE MATCH '94) — JUSTIN ♥ TIRZAH
   1990s Japanese Anime x 16-Bit Retro Arcade Tennis Engine
   ========================================================== */

(() => {
  "use strict";

  const SCORE_LABELS = ["LOVE", "15", "30", "40", "GAME"];

  function buildLoveNotes(playerName) {
    const p = playerName || "Justin";
    return [
      {
        scoreBadge: "15 - LOVE ♥",
        sfx: "キュン♥ SWOON",
        text: `15-LOVE! Careful, ${p} — one more return like that and I'm calling a court violation for stealing my heart.`,
        cta: "次へ • KEEP COURTING ▶",
      },
      {
        scoreBadge: "30 - LOVE ♥",
        sfx: "ドキッ♥ HEARTBEAT",
        text: `30-LOVE! In tennis, 'love' means zero... which is funny, ${p}, because with you it means absolutely everything.`,
        cta: "次へ • SERVE IT UP ▶",
      },
      {
        scoreBadge: "40 - LOVE • MATCH POINT!",
        sfx: "大好き♥ LOVE YOU",
        text: `MATCH POINT, ${p}!! I've been courting you all game... win this final rally and come claim your championship kiss.`,
        cta: "決勝 • PLAY MATCH POINT ♥",
        triggerCutIn: true,
      },
    ];
  }

  const NO_DODGE_QUIPS = [
    "フォルト!! ♥",
    "フットフォルト!!",
    "アウト!! ♥",
    "審判却下!!",
    "レット!! もう一回 ♥",
    "NOは反則!! ♥",
    "YESのみ有効!! ♥",
  ];

  /* ---- DOM References ---- */
  const el = {
    screenTitle: document.getElementById("screenTitle"),
    screenGame: document.getElementById("screenGame"),
    screenProposal: document.getElementById("screenProposal"),
    screenVictory: document.getElementById("screenVictory"),

    btnAudio: document.getElementById("btnAudio"),
    btnCrt: document.getElementById("btnCrt"),
    btnCustomize: document.getElementById("btnCustomize"),
    btnStartGame: document.getElementById("btnStartGame"),
    btnNextPoint: document.getElementById("btnNextPoint"),
    btnSwingMobile: document.getElementById("btnSwingMobile"),
    btnYesKiss: document.getElementById("btnYesKiss"),
    btnNoKiss: document.getElementById("btnNoKiss"),
    btnRematch: document.getElementById("btnRematch"),
    btnOpenShare: document.getElementById("btnOpenShare"),

    titlePlayerName: document.getElementById("titlePlayerName"),
    titlePlayerJp: document.getElementById("titlePlayerJp"),
    titleOppName: document.getElementById("titleOppName"),
    titleOppJp: document.getElementById("titleOppJp"),
    hudPlayerName: document.getElementById("hudPlayerName"),
    hudOppName: document.getElementById("hudOppName"),
    hudPlayerScore: document.getElementById("hudPlayerScore"),
    hudOppScore: document.getElementById("hudOppScore"),
    hudRallyTag: document.getElementById("hudRallyTag"),
    heartPips: Array.from(document.querySelectorAll(".heart-pip")),

    stageWrap: document.getElementById("stageWrap"),
    canvas: document.getElementById("gameCanvas"),
    matchPointAura: document.getElementById("matchPointAura"),
    stageBanner: document.getElementById("stageBanner"),
    servePrompt: document.getElementById("servePrompt"),
    animeCutIn: document.getElementById("animeCutIn"),
    cutInTitle: document.getElementById("cutInTitle"),
    loveNoteModal: document.getElementById("loveNoteModal"),
    noteScoreBadge: document.getElementById("noteScoreBadge"),
    noteSpeaker: document.getElementById("noteSpeaker"),
    noteText: document.getElementById("noteText"),
    portraitSfx: document.querySelector(".portrait-sfx"),
    streakBadge: document.getElementById("streakBadge"),
    perfectBadge: document.getElementById("perfectBadge"),

    proposalQuestion: document.getElementById("proposalQuestion"),
    umpireQuip: document.getElementById("umpireQuip"),
    proposalArena: document.getElementById("proposalArena"),

    confettiCanvas: document.getElementById("confettiCanvas"),
    voucherTo: document.getElementById("voucherTo"),
    voucherFrom: document.getElementById("voucherFrom"),
    voucherStats: document.getElementById("voucherStats"),

    customizeModal: document.getElementById("customizeModal"),
    btnCloseCustomize: document.getElementById("btnCloseCustomize"),
    customizeForm: document.getElementById("customizeForm"),
    inputTo: document.getElementById("inputTo"),
    inputFrom: document.getElementById("inputFrom"),
    inputNote: document.getElementById("inputNote"),
    btnCopyLink: document.getElementById("btnCopyLink"),
    copyFeedback: document.getElementById("copyFeedback"),
    petalsLayer: document.getElementById("petalsLayer"),
  };

  const ctx = el.canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;

  /* ---- Personalization Config (Defaults: Justin & Tirzah!) ---- */
  const config = {
    to: "Justin",
    from: "Tirzah",
    bonusNote: "",
  };

  function loadConfigFromUrl() {
    const params = new URLSearchParams(window.location.search);
    config.to = (params.get("to") || "Justin").trim().slice(0, 20) || "Justin";
    config.from = (params.get("from") || "Tirzah").trim().slice(0, 20) || "Tirzah";
    config.bonusNote = (params.get("note") || "").trim().slice(0, 90);
    applyPersonalization();
  }

  function applyPersonalization() {
    const pName = config.to.toUpperCase();
    const oName = config.from.toUpperCase();
    const isDefaultJustin = config.to.toLowerCase() === "justin";
    const isDefaultTirzah = config.from.toLowerCase() === "tirzah";

    el.titlePlayerName.textContent = pName;
    el.titlePlayerJp.textContent = isDefaultJustin ? "ジャスティン" : "プレイヤー1";
    el.titleOppName.textContent = oName;
    el.titleOppJp.textContent = isDefaultTirzah ? "ティルザ" : "運命の相手";

    el.hudPlayerName.textContent = pName;
    el.hudOppName.textContent = oName;
    el.noteSpeaker.textContent = isDefaultTirzah ? `${oName} • ティルザ` : `FROM ${oName}`;

    el.voucherTo.textContent = isDefaultJustin ? "ジャスティン" : pName;
    el.voucherFrom.textContent = isDefaultTirzah ? "ティルザ ♥" : `${oName} ♥`;

    if (config.bonusNote) {
      el.proposalQuestion.innerHTML = `<span class="proposal-jp-main">${escapeHtml(config.bonusNote)}</span><span class="hl-pink proposal-en-kiss">WILL YOU KISS ME? ♥</span>`;
    } else {
      const jpName = isDefaultJustin ? "ジャスティン" : escapeHtml(config.to);
      el.proposalQuestion.innerHTML = `<span class="proposal-jp-main">${jpName}、キスしてくれる？</span><span class="hl-pink proposal-en-kiss">WILL YOU KISS ME? ♥</span>`;
    }

    el.umpireQuip.textContent = "40 - LOVE ♥";

    el.inputTo.value = config.to;
    el.inputFrom.value = config.from;
    el.inputNote.value = config.bonusNote;
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ---- Ambient Falling Sakura / Hearts ---- */
  function spawnAmbientPetals() {
    const glyphs = ["✿", "♥", "✦", "❀", "桜"];
    for (let i = 0; i < 16; i++) {
      const span = document.createElement("span");
      span.className = "petal";
      span.textContent = glyphs[i % glyphs.length];
      span.style.left = `${Math.random() * 100}%`;
      span.style.animationDuration = `${6.5 + Math.random() * 7.5}s`;
      span.style.animationDelay = `${-Math.random() * 10}s`;
      span.style.fontSize = `${11 + Math.random() * 8}px`;
      el.petalsLayer.appendChild(span);
    }
  }

  /* ---- Screen Management ---- */
  function showScreen(name) {
    [el.screenTitle, el.screenGame, el.screenProposal, el.screenVictory].forEach((s) =>
      s.classList.remove("screen--active")
    );
    if (name === "title") el.screenTitle.classList.add("screen--active");
    if (name === "game") el.screenGame.classList.add("screen--active");
    if (name === "proposal") el.screenProposal.classList.add("screen--active");
    if (name === "victory") el.screenVictory.classList.add("screen--active");
  }

  /* ==========================================================
     TENNIS COURT PERSPECTIVE PROJECTION (320 x 390 Canvas)
     ========================================================== */
  const CW = 320;
  const CH = 390;

  const COURT_TOP_Y = 126;
  const COURT_BOT_Y = 362;
  const HALF_W_TOP = 72;
  const HALF_W_BOT = 138;

  function project(u, v, z = 0) {
    const p = Math.pow(Math.max(-0.2, v), 1.12);
    const y = COURT_TOP_Y + (COURT_BOT_Y - COURT_TOP_Y) * p;
    const halfW = HALF_W_TOP + (HALF_W_BOT - HALF_W_TOP) * p;
    const x = CW / 2 + u * halfW;
    const scale = 0.58 + 0.52 * p;
    return {
      x,
      y: y - z * scale,
      groundY: y,
      scale,
    };
  }

  /* ---- Game State ---- */
  const state = {
    mode: "idle",
    pointsWon: 0,
    rallyHits: 0,
    targetRallyHits: 3,
    maxRally: 0,
    perfectShots: 0,
    hitStopFrames: 0,
    shakeFrames: 0,
    animeFlashFrames: 0,
    netRipple: 0,
    tick: 0,
    bannerTimer: null,
    typeTimer: null,

    player: {
      u: 0,
      targetU: 0,
      v: 0.94,
      swingTimer: 0,
      swingDir: 1,
      moveAnim: 0,
      celebrateTimer: 0,
    },

    opp: {
      u: 0,
      v: 0.08,
      swingTimer: 0,
      moveAnim: 0,
      swoonTimer: 0,
      emote: null,
    },

    ball: {
      active: false,
      u: 0,
      v: 0.9,
      z: 18,
      vu: 0,
      vv: 0,
      vz: 0,
      bounced: false,
      isSuper: false,
      lastHitter: "player",
      trail: [],
    },

    particles: [],
    sfxPopups: [], // Floating Japanese manga SFX ("バシッ!!", "キュン♥", "ドキッ!")
    courtPetals: Array.from({ length: 10 }, () => ({
      x: Math.random() * CW,
      y: Math.random() * CH,
      vx: 0.25 + Math.random() * 0.4,
      vy: 0.35 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
    })),
    keys: { left: false, right: false },
  };

  /* ---- Particles & Manga SFX Popups ---- */
  function spawnBurst(x, y, color, count = 10, hearts = false) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const spd = 0.9 + Math.random() * 2.5;
      state.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.85,
        life: 26 + Math.floor(Math.random() * 18),
        maxLife: 44,
        color,
        heart: hearts && i % 2 === 0,
        star: !hearts && i % 3 === 0,
        size: hearts && i % 2 === 0 ? 5 : 2 + Math.floor(Math.random() * 2),
      });
    }
  }

  function spawnMangaSfx(x, y, text, subEn = "", color = "#ffd94a", big = false) {
    state.sfxPopups.push({
      x: Math.max(44, Math.min(CW - 44, x)),
      y: Math.max(44, Math.min(CH - 36, y)),
      text,
      subEn,
      color,
      big,
      life: big ? 54 : 40,
      maxLife: big ? 54 : 40,
      rot: (Math.random() - 0.5) * 0.2,
    });
  }

  function showBanner(html, duration = 1200) {
    clearTimeout(state.bannerTimer);
    el.stageBanner.innerHTML = html;
    el.stageBanner.classList.add("visible");
    if (duration > 0) {
      state.bannerTimer = setTimeout(() => {
        el.stageBanner.classList.remove("visible");
      }, duration);
    }
  }

  function updateHud() {
    el.hudPlayerScore.textContent = SCORE_LABELS[Math.min(state.pointsWon, 4)];
    el.hudOppScore.textContent = "LOVE";
    el.streakBadge.textContent = `RALLY: ${state.rallyHits}`;
    el.perfectBadge.textContent = `ACES: ${state.perfectShots}`;

    if (state.pointsWon === 3) {
      el.hudRallyTag.textContent = "★ MATCH POINT • 決勝 ★";
      el.matchPointAura.classList.add("active");
    } else if (state.pointsWon >= 4) {
      el.hudRallyTag.textContent = "♥ GAME SET KISS • 試合終了 ♥";
      el.matchPointAura.classList.remove("active");
    } else {
      el.hudRallyTag.textContent = "第1セット • SET 1 COURTING";
      el.matchPointAura.classList.remove("active");
    }

    el.heartPips.forEach((pip, idx) => {
      const filled = idx < state.pointsWon;
      pip.textContent = filled ? "♥" : "♡";
      pip.classList.toggle("filled", filled);
    });
  }

  /* ---- Start / Reset Match ---- */
  function startNewMatch() {
    state.pointsWon = 0;
    state.rallyHits = 0;
    state.maxRally = 0;
    state.perfectShots = 0;
    state.particles = [];
    state.sfxPopups = [];
    state.hitStopFrames = 0;
    state.shakeFrames = 0;
    state.animeFlashFrames = 0;

    el.loveNoteModal.classList.remove("active");
    el.animeCutIn.classList.remove("active");
    el.stageBanner.classList.remove("visible");

    showScreen("game");
    window.retroAudio.playStart();
    window.retroAudio.startBgm("rally");

    preparePoint();
  }

  function preparePoint() {
    state.mode = "readyServe";
    state.rallyHits = 0;
    state.targetRallyHits = state.pointsWon < 2 ? 3 : 4;

    state.player.u = 0;
    state.player.targetU = 0;
    state.player.swingTimer = 0;
    state.player.celebrateTimer = 0;

    state.opp.u = 0;
    state.opp.swingTimer = 0;
    state.opp.swoonTimer = 0;
    state.opp.emote = "♥";

    state.ball.active = false;
    state.ball.u = 0.08;
    state.ball.v = 0.91;
    state.ball.z = 22;
    state.ball.trail = [];
    state.ball.isSuper = false;

    updateHud();
    el.servePrompt.classList.add("visible");

    if (state.pointsWon === 3) {
      showBanner("★ マッチポイント!! ★<br/>SERVE FOR TIRZAH'S KISS ♥", 1500);
    } else if (state.pointsWon === 0) {
      showBanner("試合開始 • LOVE-ALL!<br/>LET THE COURTING BEGIN ♥", 1450);
    }
  }

  /* ---- Player Swing / Serve Action ---- */
  function triggerPlayerAction() {
    if (state.mode === "readyServe") {
      serveBall();
      return;
    }
    if (state.mode !== "playing") return;

    state.player.swingTimer = 14;
    state.player.swingDir = state.ball.u >= state.player.u ? 1 : -1;

    if (state.ball.active && state.ball.vv > 0 && state.ball.v >= 0.72 && state.ball.v <= 1.12) {
      const distU = Math.abs(state.ball.u - state.player.u);
      if (distU <= 0.42) {
        const isPerfect = distU <= 0.2 && state.ball.v >= 0.8 && state.ball.v <= 1.01;
        hitBallByPlayer(isPerfect);
      }
    }
  }

  function serveBall() {
    state.mode = "playing";
    el.servePrompt.classList.remove("visible");
    state.player.swingTimer = 14;

    state.ball.active = true;
    state.ball.u = state.player.u;
    state.ball.v = 0.89;
    state.ball.z = 28;
    state.ball.bounced = false;
    state.ball.isSuper = false;
    state.ball.lastHitter = "player";
    state.ball.trail = [];

    const aimU = Math.random() * 0.9 - 0.45;
    const flightFrames = 52;
    state.ball.vu = (aimU - state.ball.u) / flightFrames;
    state.ball.vv = (0.14 - state.ball.v) / flightFrames;
    state.ball.vz = 2.6;

    const p = project(state.ball.u, state.ball.v, state.ball.z);
    spawnBurst(p.x, p.y, "#ffd94a", 8, true);
    spawnMangaSfx(p.x + 14, p.y - 18, "サーブ!!", "SERVE!!", "#4ef2e8", false);
    window.retroAudio.playServe();
  }

  function hitBallByPlayer(isPerfect) {
    state.rallyHits++;
    if (state.rallyHits > state.maxRally) state.maxRally = state.rallyHits;

    const isWinningShot = state.rallyHits >= state.targetRallyHits;
    const isSuper = isPerfect || isWinningShot;

    if (isPerfect) {
      state.perfectShots++;
    }

    state.ball.lastHitter = "player";
    state.ball.bounced = false;
    state.ball.isSuper = isSuper;

    let targetU;
    if (isWinningShot) {
      targetU = state.opp.u >= 0 ? -0.74 : 0.74;
    } else {
      targetU = Math.max(-0.72, Math.min(0.72, (state.ball.u - state.player.u) * 2.1 + (Math.random() * 0.7 - 0.35)));
    }

    const speedBoost = isWinningShot ? 34 : isSuper ? 42 : 48 - state.pointsWon * 2;
    state.ball.vu = (targetU - state.ball.u) / speedBoost;
    state.ball.vv = (0.09 - state.ball.v) / speedBoost;
    state.ball.vz = isWinningShot ? 2.1 : 2.55;

    const p = project(state.ball.u, state.ball.v, state.ball.z);
    spawnBurst(p.x, p.y, isSuper ? "#ff6fa8" : "#ffd94a", isSuper ? 18 : 9, true);

    if (isWinningShot) {
      state.hitStopFrames = 8;
      state.shakeFrames = 11;
      state.animeFlashFrames = 6;
      state.opp.swoonTimer = 95;
      spawnMangaSfx(p.x, p.y - 24, "ドォォン!!", "LOVE SMASH!!", "#ffd94a", true);
      showBanner(
        state.pointsWon === 3 ? "♥ 決着 • MATCH POINT ACE!! ♥" : "★ 恋のウィナー • LOVE WINNER! ★",
        1150
      );
    } else if (isPerfect) {
      state.hitStopFrames = 4;
      state.shakeFrames = 6;
      state.animeFlashFrames = 3;
      spawnMangaSfx(p.x, p.y - 20, "バシッ!!", "PERFECT HIT!!", "#ff9ec7", true);
      showBanner("♥ 完璧 • PERFECT LOVE SHOT! ♥", 720);
    } else {
      spawnMangaSfx(p.x + (Math.random() * 20 - 10), p.y - 16, "パンッ!", "SMACK!", "#fff6e8", false);
    }

    window.retroAudio.playHit(isSuper);
    updateHud();
  }

  function hitBallByOpp() {
    state.opp.swingTimer = 14;
    state.opp.emote = "♥";
    state.ball.lastHitter = "opp";
    state.ball.bounced = false;
    state.ball.isSuper = false;

    const spread = 0.62;
    const targetU = Math.max(-spread, Math.min(spread, (Math.random() * 2 - 1) * spread));
    const flightFrames = Math.max(46, 56 - state.pointsWon * 3);

    state.ball.vu = (targetU - state.ball.u) / flightFrames;
    state.ball.vv = (0.93 - state.ball.v) / flightFrames;
    state.ball.vz = 2.65;

    const p = project(state.ball.u, state.ball.v, state.ball.z);
    spawnBurst(p.x, p.y, "#ff9ec7", 8, true);
    const isEven = state.rallyHits % 2 === 0;
    spawnMangaSfx(p.x, p.y - 16, isEven ? "キュン♥" : "ドキッ♥", isEven ? "SWOON ♥" : "HEARTBEAT ♥", "#ff9ec7", false);
    window.retroAudio.playOppHit();
  }

  /* ---- Winning a Point & Triggering 90s Anime Cut-In + Love Notes ---- */
  function handlePointWon() {
    state.mode = "pointPause";
    state.ball.active = false;
    state.pointsWon++;
    state.player.celebrateTimer = 75;
    updateHud();

    window.retroAudio.playPointWin();

    for (let i = 0; i < 3; i++) {
      spawnBurst(90 + i * 70, 150 + (i % 2) * 40, i === 1 ? "#ffd94a" : "#ff6fa8", 14, true);
    }
    spawnMangaSfx(160, 172, "キターッ!!", "POINT WON!!", "#ffd94a", true);

    if (state.pointsWon >= 4) {
      showBanner("★ 試合終了 • GAME, SET, KISS!! ★", 1600);
      setTimeout(() => {
        openProposalScreen();
      }, 1550);
      return;
    }

    const notes = buildLoveNotes(config.to);
    const noteData = notes[state.pointsWon - 1];
    if (noteData.triggerCutIn) {
      setTimeout(() => {
        playAnimeCutIn("恋のスマッシュ!!", () => {
          openLoveNote(noteData);
        });
      }, 650);
    } else {
      setTimeout(() => {
        openLoveNote(noteData);
      }, 850);
    }
  }

  function playAnimeCutIn(title, onComplete) {
    state.mode = "cutIn";
    el.cutInTitle.textContent = title;
    el.animeCutIn.classList.add("active");
    el.animeCutIn.setAttribute("aria-hidden", "false");
    window.retroAudio.playCutIn();

    setTimeout(() => {
      el.animeCutIn.classList.remove("active");
      el.animeCutIn.setAttribute("aria-hidden", "true");
      if (onComplete) onComplete();
    }, 1850);
  }

  function openLoveNote(noteData) {
    state.mode = "loveNote";
    el.noteScoreBadge.textContent = noteData.scoreBadge;
    el.btnNextPoint.textContent = noteData.cta;
    if (el.portraitSfx && noteData.sfx) {
      el.portraitSfx.textContent = noteData.sfx;
    }
    el.noteText.textContent = "";
    el.loveNoteModal.classList.add("active");
    el.loveNoteModal.setAttribute("aria-hidden", "false");

    clearInterval(state.typeTimer);
    let idx = 0;
    const fullText = noteData.text;
    state.typeTimer = setInterval(() => {
      idx++;
      el.noteText.textContent = fullText.slice(0, idx);
      if (idx % 3 === 0) window.retroAudio.playTypeBlip();
      if (idx >= fullText.length) {
        clearInterval(state.typeTimer);
      }
    }, 24);
  }

  function handleForfeitMiss() {
    state.mode = "pointPause";
    state.ball.active = false;
    window.retroAudio.playLet();
    showBanner("レット! ♥ LET!<br/>LOVE ALWAYS GETS A DO-OVER", 1250);
    setTimeout(() => {
      if (state.mode === "pointPause") {
        preparePoint();
      }
    }, 1300);
  }

  /* ==========================================================
     PHYSICS UPDATE LOOP
     ========================================================== */
  function update() {
    state.tick++;

    // Drifting sakura petals on canvas
    state.courtPetals.forEach((pt) => {
      pt.x += pt.vx + Math.sin(state.tick * 0.04 + pt.phase) * 0.35;
      pt.y += pt.vy;
      if (pt.x > CW + 10) pt.x = -10;
      if (pt.y > CH + 10) {
        pt.y = -8;
        pt.x = Math.random() * CW;
      }
    });

    if (state.hitStopFrames > 0) {
      state.hitStopFrames--;
      return;
    }
    if (state.shakeFrames > 0) state.shakeFrames--;
    if (state.animeFlashFrames > 0) state.animeFlashFrames--;
    if (state.netRipple > 0) state.netRipple *= 0.88;

    // Update particles
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.vy += 0.04;
      pt.life--;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }

    // Update manga SFX popups
    for (let i = state.sfxPopups.length - 1; i >= 0; i--) {
      const sfx = state.sfxPopups[i];
      sfx.y -= 0.45;
      sfx.life--;
      if (sfx.life <= 0) state.sfxPopups.splice(i, 1);
    }

    // Player movement
    const prevPlayerU = state.player.u;
    if (state.keys.left) state.player.targetU -= 0.045;
    if (state.keys.right) state.player.targetU += 0.045;
    state.player.targetU = Math.max(-0.92, Math.min(0.92, state.player.targetU));
    state.player.u += (state.player.targetU - state.player.u) * 0.26;
    if (Math.abs(state.player.u - prevPlayerU) > 0.004) {
      state.player.moveAnim += 0.28;
    }
    if (state.player.swingTimer > 0) state.player.swingTimer--;
    if (state.player.celebrateTimer > 0) state.player.celebrateTimer--;

    // Opponent AI movement
    const prevOppU = state.opp.u;
    if (state.opp.swoonTimer > 0) {
      state.opp.swoonTimer--;
    } else if (state.ball.active && state.ball.vv < 0) {
      const isUnstoppable = state.rallyHits >= state.targetRallyHits;
      const trackSpeed = isUnstoppable ? 0.015 : 0.055;
      const diff = state.ball.u - state.opp.u;
      state.opp.u += Math.max(-trackSpeed, Math.min(trackSpeed, diff * 0.14));
    } else {
      state.opp.u += (0 - state.opp.u) * 0.04;
    }
    state.opp.u = Math.max(-0.82, Math.min(0.82, state.opp.u));
    if (Math.abs(state.opp.u - prevOppU) > 0.003) state.opp.moveAnim += 0.25;
    if (state.opp.swingTimer > 0) state.opp.swingTimer--;

    // Ball motion when playing
    if (state.mode === "playing" && state.ball.active) {
      const b = state.ball;
      const prevV = b.v;

      b.u += b.vu;
      b.v += b.vv;
      b.z += b.vz;
      b.vz -= 0.115;

      if ((prevV < 0.5 && b.v >= 0.5) || (prevV > 0.5 && b.v <= 0.5)) {
        state.netRipple = 1;
      }

      if (b.z <= 0) {
        b.z = 0;
        if (!b.bounced) {
          b.bounced = true;
          b.vz = Math.max(1.35, Math.abs(b.vz) * 0.58);
          window.retroAudio.playBounce();
          const gp = project(b.u, b.v, 0);
          spawnBurst(gp.x, gp.y, "#fff6e8", 4, false);
        } else {
          b.vz = Math.abs(b.vz) * 0.45;
        }
      }

      const proj = project(b.u, b.v, b.z);
      b.trail.push({ x: proj.x, y: proj.y, super: b.isSuper });
      if (b.trail.length > 11) b.trail.shift();

      if (b.vv < 0 && b.v <= 0.12) {
        const isWinningShot = state.rallyHits >= state.targetRallyHits;
        if (!isWinningShot && Math.abs(b.u - state.opp.u) <= 0.46) {
          hitBallByOpp();
        } else if (b.v <= 0.02) {
          handlePointWon();
        }
      }

      // Gentle auto-return assist if Justin is right in front of the ball at baseline
      if (b.vv > 0 && b.v >= 0.91 && b.v <= 0.99) {
        const distU = Math.abs(b.u - state.player.u);
        if (distU <= 0.25 && state.player.swingTimer === 0) {
          state.player.swingTimer = 14;
          state.player.swingDir = b.u >= state.player.u ? 1 : -1;
          hitBallByPlayer(false);
        }
      }

      if (b.vv > 0 && b.v > 1.13) {
        handleForfeitMiss();
      }
    }
  }

  /* ==========================================================
     16-BIT PIXEL ART + 1990s ANIME COURT RENDERER
     ========================================================== */
  function render() {
    ctx.save();
    if (state.shakeFrames > 0) {
      const sx = Math.round((Math.random() - 0.5) * 6);
      const sy = Math.round((Math.random() - 0.5) * 5);
      ctx.translate(sx, sy);
    }

    drawSunsetBackdrop();
    drawPerspectiveCourt();

    drawOppSprite();
    drawTennisNet();
    if (state.ball.active || state.mode === "readyServe") {
      drawBall();
    }
    drawPlayerSprite();
    drawCourtPetals();
    drawParticles();
    drawMangaSfxPopups();

    // Brief 90s anime cel impact flash on super smashes!
    if (state.animeFlashFrames > 0) {
      ctx.fillStyle = `rgba(255, 240, 200, ${state.animeFlashFrames * 0.055})`;
      ctx.fillRect(0, 0, CW, CH);
    }

    ctx.restore();
  }

  function drawSunsetBackdrop() {
    const bands = [
      [0, 18, "#22134d"],
      [18, 18, "#4c226e"],
      [36, 18, "#8c2c7a"],
      [54, 16, "#d94d7f"],
      [70, 14, "#ff8768"],
      [84, 14, "#ffd578"],
    ];
    bands.forEach(([y, h, col]) => {
      ctx.fillStyle = col;
      ctx.fillRect(0, y, CW, h);
    });

    // Twinkling shojo anime 4-point stars
    const stars = [
      [26, 12], [68, 26], [116, 14], [208, 16], [260, 26], [295, 13],
    ];
    stars.forEach(([x, y], i) => {
      const on = ((state.tick >> 4) + i) % 3 !== 0;
      if (on) {
        ctx.fillStyle = "#fff8d6";
        ctx.fillRect(x, y - 2, 1, 5);
        ctx.fillRect(x - 2, y, 5, 1);
      }
    });

    // Setting Pixel Sun
    ctx.fillStyle = "rgba(255, 240, 168, 0.35)";
    ctx.beginPath();
    ctx.arc(160, 88, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff5bd";
    ctx.beginPath();
    ctx.arc(160, 88, 17, 0, Math.PI * 2);
    ctx.fill();

    // Retro Pixel Clouds
    const cloudOffset = Math.floor(state.tick * 0.08) % 360;
    drawPixelCloud((40 + cloudOffset) % 360 - 30, 56, "#ffb7a1");
    drawPixelCloud((220 + cloudOffset) % 360 - 30, 48, "#ffb7a1");

    // Shimmering Ocean Strip
    ctx.fillStyle = "#3c3b85";
    ctx.fillRect(0, 96, CW, 16);
    ctx.fillStyle = "#6c4ea3";
    ctx.fillRect(0, 96, CW, 6);
    const glintShift = Math.sin(state.tick * 0.1) * 3;
    ctx.fillStyle = "#ffe58f";
    ctx.fillRect(142 + glintShift, 98, 36, 2);
    ctx.fillRect(148 - glintShift, 103, 24, 2);
    ctx.fillRect(152 + glintShift * 0.5, 108, 16, 2);

    // Seaside Court Fence & Cheering Crowd
    ctx.fillStyle = "#1f0f3b";
    ctx.fillRect(0, 110, CW, 16);
    ctx.fillStyle = "#4d2c78";
    ctx.fillRect(0, 110, CW, 2);

    for (let i = 0; i < 16; i++) {
      const cx = 12 + i * 20;
      const cheerBob = state.player.celebrateTimer > 0 ? Math.abs(Math.sin(state.tick * 0.35 + i)) * 3 : 0;
      ctx.fillStyle = i % 2 === 0 ? "#2d184f" : "#3a1f63";
      ctx.fillRect(cx, 115 - cheerBob, 8, 9);
      ctx.fillRect(cx + 2, 111 - cheerBob, 4, 4);
      if (state.player.celebrateTimer > 0 && i % 3 === 0) {
        ctx.fillStyle = "#ff6fa8";
        ctx.fillRect(cx + 3, 106 - cheerBob, 3, 3);
      }
    }
  }

  function drawPixelCloud(x, y, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y + 4, 34, 6);
    ctx.fillRect(x + 6, y, 20, 6);
    ctx.fillStyle = "#fff1d6";
    ctx.fillRect(x + 8, y + 1, 14, 2);
  }

  function drawPerspectiveCourt() {
    const apronGrad = ctx.createLinearGradient(0, COURT_TOP_Y - 4, 0, CH);
    apronGrad.addColorStop(0, "#b84757");
    apronGrad.addColorStop(1, "#69203a");
    ctx.fillStyle = apronGrad;
    ctx.fillRect(0, COURT_TOP_Y - 4, CW, CH - COURT_TOP_Y + 4);

    const tl = project(-1, 0);
    const tr = project(1, 0);
    const br = project(1, 1);
    const bl = project(-1, 1);

    const courtGrad = ctx.createLinearGradient(0, COURT_TOP_Y, 0, COURT_BOT_Y);
    courtGrad.addColorStop(0, "#1c9c70");
    courtGrad.addColorStop(0.5, "#198061");
    courtGrad.addColorStop(1, "#125c4a");

    ctx.fillStyle = courtGrad;
    ctx.beginPath();
    ctx.moveTo(tl.x, tl.y);
    ctx.lineTo(tr.x, tr.y);
    ctx.lineTo(br.x, br.y);
    ctx.lineTo(bl.x, bl.y);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "rgba(255, 255, 255, 0.045)";
    for (let i = 0; i < 6; i += 2) {
      const v0 = i / 6;
      const v1 = (i + 1) / 6;
      const a = project(-1, v0);
      const b = project(1, v0);
      const c = project(1, v1);
      const d = project(-1, v1);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.lineTo(c.x, c.y);
      ctx.lineTo(d.x, d.y);
      ctx.closePath();
      ctx.fill();
    }

    ctx.strokeStyle = "#fff7eb";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tl.x, tl.y);
    ctx.lineTo(tr.x, tr.y);
    ctx.lineTo(br.x, br.y);
    ctx.lineTo(bl.x, bl.y);
    ctx.closePath();
    ctx.stroke();

    drawCourtLine(-0.78, 0, -0.78, 1);
    drawCourtLine(0.78, 0, 0.78, 1);
    drawCourtLine(-0.78, 0.24, 0.78, 0.24);
    drawCourtLine(-0.78, 0.76, 0.78, 0.76);
    drawCourtLine(0, 0.24, 0, 0.76);
    drawCourtLine(0, 0, 0, 0.04);
    drawCourtLine(0, 0.96, 0, 1);
  }

  function drawCourtLine(u1, v1, u2, v2) {
    const p1 = project(u1, v1);
    const p2 = project(u2, v2);
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();
  }

  function drawTennisNet() {
    const left = project(-1.08, 0.5);
    const right = project(1.08, 0.5);
    const netH = 22;
    const ripple = Math.sin(state.tick * 0.6) * state.netRipple * 2.5;

    ctx.fillStyle = "rgba(12, 32, 34, 0.35)";
    ctx.fillRect(left.x, left.y + 1, right.x - left.x, 5);

    ctx.strokeStyle = "rgba(255, 248, 238, 0.38)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = left.x; x <= right.x; x += 8) {
      ctx.moveTo(x, left.y - netH + ripple);
      ctx.lineTo(x, left.y);
    }
    for (let y = left.y - netH + 5; y < left.y; y += 5) {
      ctx.moveTo(left.x, y + ripple * 0.5);
      ctx.lineTo(right.x, y + ripple * 0.5);
    }
    ctx.stroke();

    ctx.fillStyle = "#fffaf2";
    ctx.fillRect(left.x, left.y - netH + ripple, right.x - left.x, 4);
    ctx.fillStyle = "#d9c7e8";
    ctx.fillRect(left.x, left.y - netH + 3 + ripple, right.x - left.x, 1);

    ctx.fillStyle = "#fffaf2";
    ctx.fillRect(CW / 2 - 2, left.y - netH + ripple, 4, netH);

    ctx.fillStyle = "#2b144d";
    ctx.fillRect(left.x - 3, left.y - netH - 2, 5, netH + 4);
    ctx.fillRect(right.x - 2, right.y - netH - 2, 5, netH + 4);
    ctx.fillStyle = "#ffd94a";
    ctx.fillRect(left.x - 3, left.y - netH - 2, 5, 3);
    ctx.fillRect(right.x - 2, right.y - netH - 2, 5, 3);
  }

  /* ---- 16-BIT PIXEL SPRITE: TIRZAH (Opponent) ---- */
  function drawOppSprite() {
    const pos = project(state.opp.u, state.opp.v, 0);
    const s = pos.scale * 1.15;
    const x = Math.round(pos.x);
    const bob = Math.round(Math.sin(state.opp.moveAnim) * 2);
    const y = Math.round(pos.y) + bob;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);

    ctx.fillStyle = "rgba(16, 8, 30, 0.42)";
    ctx.fillRect(-11, -2, 22, 5);

    const step = Math.round(Math.sin(state.opp.moveAnim) * 2);
    ctx.fillStyle = "#8a4e32";
    ctx.fillRect(-6, -13 + step, 4, 10);
    ctx.fillRect(2, -13 - step, 4, 10);
    ctx.fillStyle = "#fff7ee";
    ctx.fillRect(-7, -4 + step, 6, 4);
    ctx.fillRect(1, -4 - step, 6, 4);
    ctx.fillStyle = "#ff5e9c";
    ctx.fillRect(-7, -2 + step, 6, 1);
    ctx.fillRect(1, -2 - step, 6, 1);

    ctx.fillStyle = "#fff7ee";
    ctx.fillRect(-9, -20, 18, 8);
    ctx.fillStyle = "#ff5e9c";
    ctx.fillRect(-9, -14, 18, 2);

    ctx.fillStyle = "#fff5eb";
    ctx.fillRect(-7, -31, 14, 12);
    ctx.fillStyle = "#ff6fa8";
    ctx.fillRect(-7, -31, 14, 3);
    ctx.fillStyle = "#ffe58f";
    ctx.fillRect(-2, -29, 4, 2);

    const hairSway = Math.round(Math.sin(state.tick * 0.14) * 1.5);
    ctx.fillStyle = "#170b1d";
    ctx.fillRect(-10 + hairSway, -44, 20, 22);
    ctx.fillRect(-11 + hairSway, -38, 4, 18);
    ctx.fillRect(7 + hairSway, -38, 4, 18);

    ctx.fillStyle = "#915336";
    ctx.fillRect(-7, -45, 14, 14);
    ctx.fillStyle = "#b56e4b";
    ctx.fillRect(-5, -42, 4, 5);

    ctx.fillStyle = "#170b1d";
    ctx.fillRect(-8, -48, 16, 6);
    ctx.fillStyle = "#ff5e9c";
    ctx.fillRect(-9, -45, 18, 3);
    ctx.fillStyle = "#ffd94a";
    ctx.fillRect(-6, -45, 12, 1);

    ctx.fillStyle = "#180a26";
    if (state.opp.swoonTimer > 0) {
      ctx.fillStyle = "#ff5e9c";
      ctx.fillRect(-5, -39, 3, 3);
      ctx.fillRect(2, -39, 3, 3);
    } else {
      ctx.fillRect(-4, -39, 2, 3);
      ctx.fillRect(2, -39, 2, 3);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(-4, -39, 1, 1);
      ctx.fillRect(2, -39, 1, 1);
    }
    ctx.fillStyle = "#ff7aa8";
    ctx.fillRect(-6, -35, 3, 2);
    ctx.fillRect(3, -35, 3, 2);

    ctx.fillStyle = "#fff8d6";
    ctx.fillRect(-8, -36, 2, 2);
    ctx.fillRect(6, -36, 2, 2);

    const swing = state.opp.swingTimer > 0 ? -12 : 0;
    ctx.fillStyle = "#8a4e32";
    ctx.fillRect(7, -28 + swing * 0.4, 5, 4);
    ctx.strokeStyle = "#180a26";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(11, -26 + swing * 0.4);
    ctx.lineTo(18, -33 + swing);
    ctx.stroke();
    ctx.fillStyle = "#ff5e9c";
    ctx.beginPath();
    ctx.ellipse(20, -37 + swing, 5, 7, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff7eb";
    ctx.beginPath();
    ctx.ellipse(20, -37 + swing, 3, 5, 0.3, 0, Math.PI * 2);
    ctx.fill();

    if (state.opp.swoonTimer > 0 || state.mode === "readyServe") {
      const floatY = Math.sin(state.tick * 0.18) * 3;
      drawPixelHeart(0, -58 + floatY, "#ff6fa8", 1.2);
    }

    ctx.restore();
  }

  /* ---- 16-BIT PIXEL SPRITE: JUSTIN (Player 1) ---- */
  function drawPlayerSprite() {
    const pos = project(state.player.u, state.player.v, 0);
    const s = pos.scale * 1.18;
    const x = Math.round(pos.x);
    const celebJump = state.player.celebrateTimer > 0 ? Math.abs(Math.sin(state.tick * 0.35)) * 11 : 0;
    const bob = Math.round(Math.sin(state.player.moveAnim) * 2);
    const y = Math.round(pos.y - celebJump) + bob;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);

    ctx.fillStyle = "rgba(16, 8, 30, 0.45)";
    ctx.fillRect(-13, celebJump - 2, 26, 6);

    const step = Math.round(Math.sin(state.player.moveAnim) * 2.5);
    ctx.fillStyle = "#7a442a";
    ctx.fillRect(-8, -14 + step, 5, 11);
    ctx.fillRect(3, -14 - step, 5, 11);
    ctx.fillStyle = "#fff6e8";
    ctx.fillRect(-9, -4 + step, 7, 5);
    ctx.fillRect(2, -4 - step, 7, 5);
    ctx.fillStyle = "#4ef2e8";
    ctx.fillRect(-9, -1 + step, 7, 2);
    ctx.fillRect(2, -1 - step, 7, 2);

    ctx.fillStyle = "#ede3d2";
    ctx.fillRect(-10, -23, 20, 10);
    ctx.fillStyle = "#2b1548";
    ctx.fillRect(-1, -18, 2, 5);

    ctx.fillStyle = "#2f5391";
    ctx.fillRect(-11, -39, 22, 17);
    ctx.fillStyle = "#4973bd";
    ctx.fillRect(-10, -38, 20, 5);
    ctx.fillStyle = "#fff7ee";
    ctx.fillRect(-5, -39, 10, 3);
    ctx.fillStyle = "#e6f2ff";
    ctx.fillRect(-4, -36, 8, 2);

    ctx.fillStyle = "#7a442a";
    ctx.fillRect(-4, -43, 8, 5);
    ctx.fillRect(-8, -56, 16, 14);

    ctx.fillStyle = "#180b1c";
    ctx.fillRect(-8, -61, 16, 8);
    ctx.fillRect(-9, -58, 18, 5);
    ctx.fillRect(-7, -63, 3, 2);
    ctx.fillRect(-2, -64, 4, 3);
    ctx.fillRect(4, -63, 3, 2);
    ctx.fillStyle = "#331a29";
    ctx.fillRect(-8, -53, 2, 4);
    ctx.fillRect(6, -53, 2, 4);

    if (state.player.celebrateTimer > 0) {
      ctx.fillStyle = "#ff5e9c";
      ctx.fillRect(-6, -51, 5, 4);
      ctx.fillRect(1, -51, 5, 4);
      ctx.fillStyle = "#ffd94a";
      ctx.fillRect(-1, -50, 2, 1);
      ctx.fillStyle = "#160a18";
      ctx.fillRect(-4, -46, 8, 2);
      ctx.fillStyle = "#fffaf4";
      ctx.fillRect(-3, -44, 6, 2);
    }

    const dir = state.player.swingDir;
    const swinging = state.player.swingTimer > 0;
    const armX = swinging ? (dir > 0 ? 11 : -16) : 10;
    const armY = swinging ? -37 : -31;

    ctx.fillStyle = "#7a442a";
    ctx.fillRect(armX, armY, 6, 5);

    if (swinging) {
      ctx.strokeStyle = state.ball.isSuper ? "#ff6fa8" : "#ffd94a";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -34, 24, dir > 0 ? -1.4 : Math.PI - 0.6, dir > 0 ? 0.3 : Math.PI + 1.4);
      ctx.stroke();
    }

    const rx = swinging ? (dir > 0 ? 20 : -20) : 17;
    const ry = swinging ? -48 : -40;
    ctx.strokeStyle = "#fff7ee";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(armX + 3, armY + 2);
    ctx.lineTo(rx, ry + 6);
    ctx.stroke();

    ctx.fillStyle = "#4ef2e8";
    ctx.beginPath();
    ctx.ellipse(rx, ry, 6, 8, swinging ? dir * 0.5 : 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff7eb";
    ctx.beginPath();
    ctx.ellipse(rx, ry, 4, 6, swinging ? dir * 0.5 : 0.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawBall() {
    const b = state.ball;

    b.trail.forEach((pt, idx) => {
      const ratio = (idx + 1) / b.trail.length;
      ctx.fillStyle = pt.super
        ? `rgba(255, 94, 156, ${ratio * 0.72})`
        : `rgba(255, 224, 92, ${ratio * 0.45})`;
      const r = 2 + ratio * (pt.super ? 4.8 : 3);
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
      ctx.fill();
    });

    const shadow = project(b.u, b.v, 0);
    const sr = Math.max(2, (5 - b.z * 0.05) * shadow.scale);
    ctx.fillStyle = "rgba(14, 6, 28, 0.45)";
    ctx.beginPath();
    ctx.ellipse(shadow.x, shadow.y, sr * 1.2, sr * 0.6, 0, 0, Math.PI * 2);
    ctx.fill();

    const pos = project(b.u, b.v, b.z);
    const radius = Math.max(3.5, 5.2 * pos.scale);

    if (b.isSuper) {
      ctx.fillStyle = "rgba(255, 94, 156, 0.5)";
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, radius * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#180a26";
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, radius + 1.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = b.isSuper ? "#fff275" : "#e5ff4d";
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(Math.round(pos.x - radius * 0.45), Math.round(pos.y - radius * 0.45), 2, 2);
  }

  function drawCourtPetals() {
    ctx.fillStyle = "rgba(255, 183, 213, 0.78)";
    state.courtPetals.forEach((pt) => {
      ctx.fillRect(Math.round(pt.x), Math.round(pt.y), 3, 2);
      ctx.fillRect(Math.round(pt.x + 1), Math.round(pt.y + 1), 2, 2);
    });
  }

  function drawParticles() {
    state.particles.forEach((pt) => {
      const alpha = Math.max(0, pt.life / pt.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      if (pt.heart) {
        drawPixelHeart(pt.x, pt.y, pt.color, 0.88);
      } else if (pt.star) {
        ctx.fillStyle = "#fff8d6";
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y - 2), 1, 5);
        ctx.fillRect(Math.round(pt.x - 2), Math.round(pt.y), 5, 1);
      } else {
        ctx.fillStyle = pt.color;
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
      }
      ctx.restore();
    });
  }

  function drawMangaSfxPopups() {
    state.sfxPopups.forEach((sfx) => {
      const alpha = Math.min(1, sfx.life / 12);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(Math.round(sfx.x), Math.round(sfx.y));
      ctx.rotate(sfx.rot);
      ctx.font = sfx.big ? "bold 16px 'Dela Gothic One', 'DotGothic16', sans-serif" : "bold 11px 'DotGothic16', sans-serif";
      ctx.textAlign = "center";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#180a29";
      ctx.strokeText(sfx.text, 0, 0);
      ctx.fillStyle = sfx.color;
      ctx.fillText(sfx.text, 0, 0);

      // Classic 90s anime yellow English subtitle right beneath manga SFX!
      if (sfx.subEn) {
        ctx.font = "bold 9px 'DotGothic16', monospace";
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#120821";
        ctx.strokeText(sfx.subEn, 0, 11);
        ctx.fillStyle = "#ffe854";
        ctx.fillText(sfx.subEn, 0, 11);
      }
      ctx.restore();
    });
  }

  function drawPixelHeart(x, y, color, scale = 1) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(scale, scale);
    ctx.fillStyle = color;
    ctx.fillRect(-4, -3, 3, 3);
    ctx.fillRect(1, -3, 3, 3);
    ctx.fillRect(-5, -1, 10, 3);
    ctx.fillRect(-3, 2, 6, 2);
    ctx.fillRect(-1, 4, 2, 2);
    ctx.restore();
  }

  function loop() {
    if (el.screenGame.classList.contains("screen--active")) {
      update();
      render();
    }
    requestAnimationFrame(loop);
  }

  /* ==========================================================
     SCREEN 3: MATCH POINT PROPOSAL & PLAYFUL DODGING "NO"
     ========================================================== */
  let noAttempts = 0;

  function openProposalScreen() {
    state.mode = "proposal";
    noAttempts = 0;
    resetNoButton();
    el.umpireQuip.textContent = "40 - LOVE ♥";
    el.btnYesKiss.style.transform = "scale(1)";

    showScreen("proposal");
    window.retroAudio.startBgm("romance");
  }

  function resetNoButton() {
    el.btnNoKiss.style.position = "static";
    el.btnNoKiss.style.left = "";
    el.btnNoKiss.style.top = "";
    el.btnNoKiss.textContent = "✕ NO";
    el.btnNoKiss.classList.remove("arcade-btn--yes");
    el.btnNoKiss.classList.add("arcade-btn--no");
  }

  function dodgeNoButton(e) {
    if (noAttempts >= NO_DODGE_QUIPS.length) {
      openVictoryScreen();
      return;
    }

    if (e) e.preventDefault();
    window.retroAudio.playDodge();

    const quip = NO_DODGE_QUIPS[noAttempts % NO_DODGE_QUIPS.length].replace("Justin", config.to);
    el.umpireQuip.textContent = quip;
    noAttempts++;

    const yesScale = Math.min(1.24, 1 + noAttempts * 0.04);
    el.btnYesKiss.style.transform = `scale(${yesScale})`;

    if (noAttempts >= NO_DODGE_QUIPS.length) {
      el.btnNoKiss.style.position = "static";
      el.btnNoKiss.textContent = "♥ YES • KISS ♥";
      el.btnNoKiss.classList.remove("arcade-btn--no");
      el.btnNoKiss.classList.add("arcade-btn--yes");
      return;
    }

    const arenaRect = el.proposalArena.getBoundingClientRect();
    const btnW = el.btnNoKiss.offsetWidth || 96;
    const btnH = el.btnNoKiss.offsetHeight || 42;
    const maxX = Math.max(10, arenaRect.width - btnW - 12);
    const maxY = Math.max(8, arenaRect.height - btnH - 8);

    el.btnNoKiss.style.position = "absolute";
    el.btnNoKiss.style.left = `${Math.floor(6 + Math.random() * maxX)}px`;
    el.btnNoKiss.style.top = `${Math.floor(4 + Math.random() * maxY)}px`;
  }

  /* ==========================================================
     SCREEN 4: VICTORY VOUCHER & CONFETTI HEARTS
     ========================================================== */
  let confettiAnimId = null;

  function openVictoryScreen() {
    state.mode = "victory";
    if (el.voucherStats) {
      el.voucherStats.textContent = `MAX RALLY ${Math.max(1, state.maxRally)} • PERFECTS ${state.perfectShots}`;
    }

    showScreen("victory");
    window.retroAudio.stopBgm();
    window.retroAudio.playKissFanfare();
    setTimeout(() => {
      if (state.mode === "victory") window.retroAudio.startBgm("romance");
    }, 2200);

    startVictoryConfetti();
  }

  function startVictoryConfetti() {
    cancelAnimationFrame(confettiAnimId);
    const cCanvas = el.confettiCanvas;
    const cCtx = cCanvas.getContext("2d");
    const rect = cCanvas.parentElement.getBoundingClientRect();
    cCanvas.width = Math.max(320, Math.floor(rect.width));
    cCanvas.height = Math.max(520, Math.floor(rect.height));

    const colors = ["#ff5e9c", "#ffd94a", "#4ef2e8", "#ff9ec7", "#fff6e8"];
    const glyphs = ["♥", "✿", "★", "桜"];
    const pieces = Array.from({ length: 62 }, (_, i) => ({
      x: Math.random() * cCanvas.width,
      y: Math.random() * -cCanvas.height,
      vx: (Math.random() - 0.5) * 1.8,
      vy: 1.5 + Math.random() * 2.5,
      size: 6 + Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      glyph: i % 3 === 0 ? null : glyphs[i % glyphs.length],
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.1,
    }));

    function drawConfetti() {
      if (state.mode !== "victory") return;
      cCtx.clearRect(0, 0, cCanvas.width, cCanvas.height);

      pieces.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vrot;
        if (p.y > cCanvas.height + 20) {
          p.y = -15;
          p.x = Math.random() * cCanvas.width;
        }

        cCtx.save();
        cCtx.translate(p.x, p.y);
        cCtx.rotate(p.rot);
        cCtx.fillStyle = p.color;
        if (p.glyph) {
          cCtx.font = `${Math.round(p.size * 1.45)}px 'DotGothic16', monospace`;
          cCtx.fillText(p.glyph, -p.size * 0.5, p.size * 0.5);
        } else {
          cCtx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
        }
        cCtx.restore();
      });

      confettiAnimId = requestAnimationFrame(drawConfetti);
    }

    drawConfetti();
  }

  /* ==========================================================
     CONTROLS & EVENT WIRING
     ========================================================== */
  function mapClientXToCourtU(clientX) {
    const rect = el.canvas.getBoundingClientRect();
    const norm = (clientX - rect.left) / rect.width;
    return Math.max(-0.92, Math.min(0.92, (norm - 0.5) * 2.25));
  }

  window.addEventListener("keydown", (e) => {
    if (el.customizeModal.classList.contains("active")) return;

    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
      state.keys.left = true;
    } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
      state.keys.right = true;
    } else if (e.key === " " || e.key === "Enter") {
      if (state.mode === "readyServe" || state.mode === "playing") {
        e.preventDefault();
        triggerPlayerAction();
      } else if (state.mode === "loveNote") {
        e.preventDefault();
        el.btnNextPoint.click();
      }
    }
  });

  window.addEventListener("keyup", (e) => {
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") state.keys.left = false;
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") state.keys.right = false;
  });

  el.canvas.addEventListener("pointermove", (e) => {
    if (state.mode !== "playing" && state.mode !== "readyServe") return;
    state.player.targetU = mapClientXToCourtU(e.clientX);
  });

  el.canvas.addEventListener("pointerdown", (e) => {
    if (state.mode !== "playing" && state.mode !== "readyServe") return;
    state.player.targetU = mapClientXToCourtU(e.clientX);
    triggerPlayerAction();
  });

  el.btnSwingMobile.addEventListener("click", () => {
    triggerPlayerAction();
  });

  el.btnStartGame.addEventListener("click", () => {
    startNewMatch();
  });

  el.btnNextPoint.addEventListener("click", () => {
    clearInterval(state.typeTimer);
    if (document.activeElement && el.loveNoteModal.contains(document.activeElement)) {
      document.activeElement.blur();
    }
    el.loveNoteModal.classList.remove("active");
    el.loveNoteModal.setAttribute("aria-hidden", "true");
    preparePoint();
  });

  el.btnYesKiss.addEventListener("click", () => {
    openVictoryScreen();
  });

  el.btnNoKiss.addEventListener("mouseenter", dodgeNoButton);
  el.btnNoKiss.addEventListener("click", dodgeNoButton);
  el.btnNoKiss.addEventListener("touchstart", dodgeNoButton, { passive: false });

  el.btnRematch.addEventListener("click", () => {
    startNewMatch();
  });

  el.btnAudio.addEventListener("click", () => {
    const next = !window.retroAudio.enabled;
    window.retroAudio.setEnabled(next);
    el.btnAudio.textContent = next ? "♪ SFX: ON" : "♪ SFX: OFF";
    el.btnAudio.setAttribute("aria-pressed", String(next));
  });

  el.btnCrt.addEventListener("click", () => {
    const on = document.body.classList.toggle("crt-on");
    el.btnCrt.textContent = on ? "CRT: ON" : "CRT: OFF";
    el.btnCrt.setAttribute("aria-pressed", String(on));
  });

  function openCustomizeModal() {
    el.copyFeedback.textContent = "";
    el.customizeModal.classList.add("active");
    el.customizeModal.setAttribute("aria-hidden", "false");
  }

  function closeCustomizeModal() {
    if (document.activeElement && el.customizeModal.contains(document.activeElement)) {
      document.activeElement.blur();
    }
    el.customizeModal.classList.remove("active");
    el.customizeModal.setAttribute("aria-hidden", "true");
  }

  function buildShareUrl() {
    const url = new URL(window.location.href);
    url.search = "";
    if (config.to) url.searchParams.set("to", config.to);
    if (config.from) url.searchParams.set("from", config.from);
    if (config.bonusNote) url.searchParams.set("note", config.bonusNote);
    return url.toString();
  }

  el.btnCustomize.addEventListener("click", openCustomizeModal);
  el.btnOpenShare.addEventListener("click", openCustomizeModal);
  el.btnCloseCustomize.addEventListener("click", closeCustomizeModal);
  el.customizeModal.addEventListener("click", (e) => {
    if (e.target === el.customizeModal) closeCustomizeModal();
  });

  el.customizeForm.addEventListener("submit", (e) => {
    e.preventDefault();
    config.to = el.inputTo.value.trim().slice(0, 20) || "Justin";
    config.from = el.inputFrom.value.trim().slice(0, 20) || "Tirzah";
    config.bonusNote = el.inputNote.value.trim().slice(0, 90);
    applyPersonalization();
    const newUrl = buildShareUrl();
    window.history.replaceState({}, "", newUrl);
    el.copyFeedback.textContent = "保存しました！SAVED ♥";
    setTimeout(closeCustomizeModal, 650);
  });

  el.btnCopyLink.addEventListener("click", async () => {
    config.to = el.inputTo.value.trim().slice(0, 20) || "Justin";
    config.from = el.inputFrom.value.trim().slice(0, 20) || "Tirzah";
    config.bonusNote = el.inputNote.value.trim().slice(0, 90);
    applyPersonalization();
    const shareUrl = buildShareUrl();
    window.history.replaceState({}, "", shareUrl);

    try {
      await navigator.clipboard.writeText(shareUrl);
      el.copyFeedback.textContent = "リンクをコピーしました！LINK COPIED ♥";
    } catch {
      el.copyFeedback.textContent = "URL UPDATED IN ADDRESS BAR ♥";
    }
  });

  /* ---- Handle Fold / Unfold & Orientation Changes (e.g., iPhone Duo!) ---- */
  function handleViewportChange() {
    if (state.mode === "proposal" && el.btnNoKiss.style.position === "absolute") {
      // Keep dodging NO button safely inside resized arena bounds
      const arenaRect = el.proposalArena.getBoundingClientRect();
      const btnW = el.btnNoKiss.offsetWidth || 96;
      const btnH = el.btnNoKiss.offsetHeight || 42;
      const curL = parseFloat(el.btnNoKiss.style.left) || 0;
      const curT = parseFloat(el.btnNoKiss.style.top) || 0;
      el.btnNoKiss.style.left = `${Math.max(6, Math.min(curL, Math.max(10, arenaRect.width - btnW - 12)))}px`;
      el.btnNoKiss.style.top = `${Math.max(4, Math.min(curT, Math.max(8, arenaRect.height - btnH - 8)))}px`;
    }
    if (state.mode === "victory") {
      startVictoryConfetti();
    }
  }

  window.addEventListener("resize", handleViewportChange);
  window.addEventListener("orientationchange", handleViewportChange);
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", handleViewportChange);
  }

  /* ---- Init ---- */
  spawnAmbientPetals();
  loadConfigFromUrl();
  updateHud();
  loop();

  // Register offline Service Worker for iOS Home Screen App (PWA)
  if ("serviceWorker" in navigator && window.location.protocol !== "file:") {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  // Show subtle iOS Safari "Add to Home Screen" tip only when not yet installed
  const iosTip = document.getElementById("iosInstallTip");
  const btnDismissInstall = document.getElementById("btnDismissInstall");
  const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent);
  const isStandalone = window.navigator.standalone === true || window.matchMedia("(display-mode: standalone)").matches;
  if (iosTip && isIos && !isStandalone && !sessionStorage.getItem("lm94_install_dismissed")) {
    iosTip.hidden = false;
  }
  if (btnDismissInstall && iosTip) {
    btnDismissInstall.addEventListener("click", () => {
      iosTip.hidden = true;
      sessionStorage.setItem("lm94_install_dismissed", "1");
    });
  }

  // Optional direct screen preview mode (e.g. ?preview=proposal or ?preview=victory)
  const previewMode = new URLSearchParams(window.location.search).get("preview");
  if (previewMode === "cutin") {
    showScreen("game");
    state.pointsWon = 3;
    updateHud();
    playAnimeCutIn("恋のスマッシュ!!", () => {
      openLoveNote(buildLoveNotes(config.to)[2]);
    });
  } else if (previewMode === "proposal") {
    state.pointsWon = 4;
    state.maxRally = 4;
    state.perfectShots = 2;
    openProposalScreen();
  } else if (previewMode === "victory") {
    state.pointsWon = 4;
    state.maxRally = 4;
    state.perfectShots = 2;
    openVictoryScreen();
  }
})();
