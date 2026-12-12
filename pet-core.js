/* 電子寵物金仔 + 花仔 — 核心邏輯（GitHub 版）
   同一隻金仔嘅狀態存喺 GitHub repo 嘅 pet-state branch 入面嘅 state.json。
   呢個檔案只係邏輯：狀態衰減、互動效果、密碼加密 token、GitHub API 讀寫。
   唔好喺呢度放任何真密碼或者 token。 */
"use strict";

const PetCore = (() => {
  const clamp = (n) => Math.max(0, Math.min(100, Math.round(n)));
  const LONELY_HOURS = 4;
  const BEGGING_FULLNESS = 50;
  const ESCAPE_HOURS = 8; // 8 小時無任何人探，金仔走佬
  const OVERFULL_FULLNESS = 80;
  const SICK_FULLNESS = 90;
  const PLAY_HAPPINESS = 75;   // 心情低過 75：想你陪佢玩
  const SLEEPY_ENERGY = 40;    // 精力低過 40：眼瞓
  const EXHAUSTED_ENERGY = 20; // 精力低過 20：攰到爆，夾硬玩心情健康一齊跌
  // 數值節奏（同 Muse 版一樣）：食飽約 4 小時再肚餓、約 3 小時悶到想玩、
  // 醒住約 6 小時眼瞓、4 小時無人探寂寞、8 小時走佬。瞓覺回精力最快。
  const FULLNESS_DECAY = 12, HAPPINESS_DECAY = 8;
  const ENERGY_AWAKE_DECAY = 10, ENERGY_SLEEP_GAIN = 30, AFFECTION_DECAY = 2;

  /* 玩嘅後果跟精力，永遠唔鎖互動：眼瞓住玩心情幾乎唔升、健康跌；
     攰到爆仲玩，心情同健康一齊跌，要瞓覺先回得返。 */
  function applyPlay(s, kind) {
    const mouse = kind === "play_mouse";
    if (s.energy >= SLEEPY_ENERGY) {
      s.happiness = clamp(s.happiness + (mouse ? 10 : 9));
      s.energy = clamp(s.energy - (mouse ? 9 : 8));
      s.fullness = clamp(s.fullness - (mouse ? 7 : 6));
      s.affection = clamp(s.affection + 2);
    } else if (s.energy >= EXHAUSTED_ENERGY) {
      s.happiness = clamp(s.happiness + 1);
      s.energy = clamp(s.energy - (mouse ? 13 : 12));
      s.fullness = clamp(s.fullness - 5);
      s.health = Math.max(25, clamp(s.health - 3));
      s.affection = clamp(s.affection + 1);
    } else {
      s.happiness = clamp(s.happiness - 7);
      s.energy = clamp(s.energy - 10);
      s.fullness = clamp(s.fullness - 4);
      s.health = Math.max(25, clamp(s.health - 6));
    }
  }

  const COOLDOWNS = {
    feed_crab: { group: "feed", seconds: 180 },
    feed_pudding: { group: "feed", seconds: 180 },
    pet: { group: "pet", seconds: 15 },
    paw: { group: "paw", seconds: 25 },
    play_paper: { group: "play", seconds: 45 },
    play_mouse: { group: "play", seconds: 45 },
    sleep: { group: "sleepwake", seconds: 10 },
    wake: { group: "sleepwake", seconds: 10 },
    talk: { group: "talk", seconds: 15 },
    boop: { group: "boop", seconds: 10 },
    belly_rub: { group: "belly", seconds: 20 },
    scoop: { group: "scoop", seconds: 5 },
    doctor: { group: "doctor", seconds: 5 },
    catch: { group: "catch", seconds: 5 },
    toilet: { group: "toilet", seconds: 10 },
    pet_fazai: { group: "pet_fazai", seconds: 15 },
    fazai_pat: { group: "fazai_pat", seconds: 20 },
    fazai_lick: { group: "fazai_lick", seconds: 20 },
  };

  const LOG_LABELS = {
    feed_crab: "餵咗蟹肉畀金仔",
    feed_pudding: "餵咗布甸畀金仔",
    pet: "摸咗金仔個頭",
    paw: "同金仔握咗手（俾手）",
    play_paper: "同金仔玩咗紙球",
    play_mouse: "同金仔玩咗玩具老鼠",
    sleep: "哄咗金仔瞓覺",
    wake: "叫醒咗金仔",
    talk: "同金仔傾咗陣偈",
    boop: "篤咗金仔個鼻",
    belly_rub: "摸咗金仔個肚仔",
    scoop: "幫金仔剷咗屎，清乾淨砂盤",
    doctor: "帶金仔睇醫生，餵咗藥",
    catch: "捉返走佬嘅金仔返入屋",
    toilet: "陪金仔去砂盤大小便",
    pet_fazai: "摸咗花仔個頭，花仔合眼融化",
    fazai_pat: "叫金仔輕拍咗花仔個頭",
    fazai_lick: "叫金仔舔咗花仔個頭",
  };

  function initialState(now) {
    return {
      version: 1,
      fullness: 70, happiness: 75, energy: 80, affection: 20,
      sleeping: false, interactions: 0,
      health: 100, sick: false, escaped: false,
      waste: 0, toiletNeed: 30,
      lastAt: now, lastInteractionAt: now, createdAt: now,
      activity: [], cooldowns: {},
    };
  }

  /* 將時間衰減套用到狀態（就地修改傳入嘅副本）。
     讀取時用嚟計顯示值，唔會寫返 GitHub；做動作 commit 嗰陣先一齊存低。 */
  function applyDecay(s, now) {
    if (!s.createdAt) { s.createdAt = now; s.lastAt = now; s.lastInteractionAt = now; }
    const hours = Math.max(0, (now - (s.lastAt || now)) / 3600000);
    const lastVisit = s.lastInteractionAt > 0 ? s.lastInteractionAt : s.createdAt;
    const hoursSinceVisit = Math.max(0, (now - lastVisit) / 3600000);
    if (s.interactions > 0 && hoursSinceVisit >= ESCAPE_HOURS) s.escaped = true;
    if (s.escaped) s.sleeping = false;
    let toiletNeed = (s.toiletNeed || 0) + hours * 6;
    let waste = s.waste || 0;
    if (!s.escaped && toiletNeed >= 100) {
      waste = Math.min(5, waste + Math.floor(toiletNeed / 100));
      toiletNeed = toiletNeed % 100;
    }
    s.toiletNeed = clamp(toiletNeed);
    s.waste = waste;
    // 醒住攰，健康唔會自己回滿：眼瞓嗰陣停回，攰到爆仲會跌，瞓覺先回。
    const tiredDrag = s.sleeping ? 0 : s.energy < EXHAUSTED_ENERGY ? 3 : s.energy < SLEEPY_ENERGY ? 1 : 0;
    s.fullness = clamp(s.fullness - hours * (s.sleeping ? FULLNESS_DECAY / 2 : FULLNESS_DECAY));
    s.happiness = clamp(s.happiness - hours * (s.sleeping ? HAPPINESS_DECAY / 2 : HAPPINESS_DECAY)
      - hours * waste * 1.5 - hours * tiredDrag - (s.sick ? hours * 2 : 0));
    // 精力永遠唔會鎖住互動；醒住慢慢跌，瞓覺先回（食嘢唔回精力）。
    s.energy = clamp(s.energy + hours * (s.sleeping ? ENERGY_SLEEP_GAIN : -ENERGY_AWAKE_DECAY)
      - (s.sick ? hours * 3 : 0));
    s.affection = clamp(s.affection - hours * (s.sleeping ? AFFECTION_DECAY / 2 : AFFECTION_DECAY));
    s.health = s.sick ? Math.max(20, clamp(s.health - hours * 1.5))
      : s.sleeping ? clamp(s.health + hours * 5)
      : s.energy < EXHAUSTED_ENERGY ? Math.max(25, clamp(s.health - hours * 2))
      : s.energy < SLEEPY_ENERGY ? clamp(s.health)
      : clamp(s.health + hours * 3);
    s.lastAt = now;
    return s;
  }

  /* 顯示用狀態：衰減 + 推導欄位。唔改原本儲存嘅狀態。 */
  function derive(stored, now) {
    const s = applyDecay(JSON.parse(JSON.stringify(stored)), now);
    const lastVisit = s.lastInteractionAt > 0 ? s.lastInteractionAt : s.createdAt;
    const hoursSinceVisit = Math.max(0, (now - lastVisit) / 3600000);
    s.hoursSinceVisit = Math.round(hoursSinceVisit * 10) / 10;
    s.escapeInHours = Math.round(Math.max(0, ESCAPE_HOURS - hoursSinceVisit) * 10) / 10;
    s.hygiene = clamp(100 - s.waste * 22);
    s.overfull = s.fullness >= OVERFULL_FULLNESS;
    s.lonely = !s.escaped && !s.sleeping && s.interactions > 0 && hoursSinceVisit >= LONELY_HOURS;
    s.begging = !s.escaped && !s.sick && !s.sleeping && s.fullness < BEGGING_FULLNESS;
    s.daysTogether = Math.max(1, Math.floor((now - s.createdAt) / 86400000) + 1);
    s.activity = (s.activity || []).slice(0, 14);
    const counts = {};
    for (const a of stored.activity || []) counts[a.visitor] = (counts[a.visitor] || 0) + 1;
    s.carers = Object.entries(counts).map(([visitor, count]) => ({ visitor, count }))
      .sort((a, b) => b.count - a.count).slice(0, 5);
    return s;
  }

  /* 做一個互動。回傳 { state（要存嘅新狀態）, changed（使唔使 commit）, cooldownSeconds }
     動作畫面永遠照播；冷卻只係靜靜封頂數值同紀錄，唔會擋住食同玩。 */
  function applyAction(stored, kind, visitor, now) {
    const s = applyDecay(JSON.parse(JSON.stringify(stored)), now);
    if (!COOLDOWNS[kind]) throw new Error("unknown kind: " + kind);
    // 走佬期間：只有捉返佢（同摸花仔）先計數，唔會靜靜雞重置探訪計時。
    if (s.escaped && kind !== "catch" && kind !== "pet_fazai") {
      return { state: s, changed: false, cooldownSeconds: 0, escaped: true };
    }
    const recovery = kind === "scoop" || kind === "doctor" || kind === "catch";
    const cd = COOLDOWNS[kind];
    s.cooldowns = s.cooldowns || {};
    const cdKey = visitor + "|" + cd.group;
    const lastCd = s.cooldowns[cdKey] || 0;
    const remaining = Math.ceil(cd.seconds - (now - lastCd) / 1000);
    if (!recovery && lastCd > 0 && remaining > 0 && kind !== "sleep") {
      // 冷卻期間狂餵到爆肚，照樣會病——後果係重點。
      if ((kind === "feed_crab" || kind === "feed_pudding") && !s.escaped) {
        s.toiletNeed = clamp(s.toiletNeed + 20);
        if (s.fullness >= SICK_FULLNESS || s.sick) {
          s.sick = true;
          s.health = Math.max(20, clamp(s.health - 25));
          s.happiness = Math.min(s.happiness, 40);
          s.energy = Math.min(s.energy, 35);
        }
        s.lastInteractionAt = now;
        return { state: s, changed: true, cooldownSeconds: remaining };
      }
      // 冷卻期間夾硬同攰到爆嘅金仔玩，照樣跌心情健康。
      if ((kind === "play_paper" || kind === "play_mouse") && !s.escaped && s.energy < EXHAUSTED_ENERGY) {
        applyPlay(s, kind);
        s.lastInteractionAt = now;
        return { state: s, changed: true, cooldownSeconds: remaining };
      }
      if (s.sleeping && kind !== "pet" && kind !== "talk") {
        s.sleeping = false;
        s.energy = clamp(s.energy + 10);
        s.lastInteractionAt = now;
        return { state: s, changed: true, cooldownSeconds: remaining };
      }
      return { state: s, changed: false, cooldownSeconds: remaining };
    }

    const wasSleeping = s.sleeping;
    if (kind !== "sleep" && kind !== "pet" && kind !== "talk") {
      s.sleeping = false;
      if (wasSleeping) s.energy = clamp(s.energy + 10);
    }
    const fullnessBefore = s.fullness;
    switch (kind) {
      case "feed_crab":
        // 肚餓餵一次蟹只係變滿足，唔會即刻肚脹；食嘢唔回精力，瞓覺先回。
        s.fullness = clamp(s.fullness + 28); s.happiness = clamp(s.happiness + 8);
        s.affection = clamp(s.affection + 2);
        s.toiletNeed = clamp(s.toiletNeed + 24); break;
      case "feed_pudding":
        s.fullness = clamp(s.fullness + 18); s.happiness = clamp(s.happiness + 5);
        s.affection = clamp(s.affection + 1);
        s.toiletNeed = clamp(s.toiletNeed + 18); break;
      case "pet":
        s.happiness = clamp(s.happiness + (s.sleeping ? 2 : 6));
        s.affection = clamp(s.affection + 2); break;
      case "paw":
        s.happiness = clamp(s.happiness + 5); s.affection = clamp(s.affection + 2);
        s.fullness = clamp(s.fullness - 1); break;
      case "play_paper":
      case "play_mouse":
        applyPlay(s, kind); break;
      case "sleep": s.sleeping = true; break;
      case "wake": s.sleeping = false; s.happiness = clamp(s.happiness - 2); break;
      case "boop":
        s.happiness = clamp(s.happiness + 4); s.affection = clamp(s.affection + 1); break;
      case "belly_rub":
        s.happiness = clamp(s.happiness + 6); s.affection = clamp(s.affection + 2); break;
      case "scoop":
        s.happiness = clamp(s.happiness + (s.waste > 0 ? 8 : 2));
        s.affection = clamp(s.affection + 2); s.waste = 0;
        s.toiletNeed = Math.min(s.toiletNeed, 15); break;
      case "doctor":
        if (s.sick) {
          s.sick = false; s.health = 85; s.fullness = Math.min(s.fullness, 55);
          s.happiness = clamp(s.happiness + 10); s.energy = clamp(s.energy + 10);
        } else { s.health = 100; s.happiness = clamp(s.happiness + 5); }
        s.affection = clamp(s.affection + 5); break;
      case "catch":
        s.escaped = false; s.sleeping = false;
        s.happiness = clamp(s.happiness + 8); s.affection = clamp(s.affection + 4);
        s.fullness = clamp(s.fullness - 10); s.energy = clamp(s.energy - 5); break;
      case "toilet":
        if (s.toiletNeed >= 35) {
          s.waste = Math.min(5, s.waste + 1); s.toiletNeed = 10;
          s.fullness = clamp(s.fullness - 4);
        } break;
      case "pet_fazai": // 花仔安靜討摸摸，合眼融化；金仔心情都好埋
        s.happiness = clamp(s.happiness + 4); s.affection = clamp(s.affection + 2); break;
      case "fazai_pat": // 金仔輕拍花仔個頭
        s.happiness = clamp(s.happiness + 3); s.affection = clamp(s.affection + 1); break;
      case "fazai_lick": // 金仔舔花仔個頭梳毛
        s.happiness = clamp(s.happiness + 5); s.affection = clamp(s.affection + 2); break;
      case "talk":
        if (!s.sleeping) {
          s.happiness = clamp(s.happiness + 4); s.affection = clamp(s.affection + 1);
        } break;
    }
    // 食太飽會病：肚仔 >=90 再餵即刻病，要睇醫生；80-89 警告區。
    if (kind === "feed_crab" || kind === "feed_pudding") {
      if (fullnessBefore >= SICK_FULLNESS || s.sick) {
        s.sick = true;
        s.health = Math.max(20, clamp(s.health - 30));
        s.happiness = Math.min(s.happiness, 40);
        s.energy = Math.min(s.energy, 35);
      } else if (fullnessBefore >= OVERFULL_FULLNESS) {
        s.health = clamp(s.health - 10);
      }
      if (s.toiletNeed >= 100 && !s.escaped) {
        s.waste = Math.min(5, s.waste + 1); s.toiletNeed = 15;
      }
    }
    s.interactions += 1;
    s.cooldowns[cdKey] = now;
    s.activity = [{ visitor, kind, label: LOG_LABELS[kind], at: now }]
      .concat(s.activity || []).slice(0, 300);
    s.lastInteractionAt = now;
    return { state: s, changed: true, cooldownSeconds: 0 };
  }

  /* ---- 密碼加密 token（PBKDF2 + AES-GCM，全部喺瀏覽器入面做） ---- */
  const PBKDF2_ITERATIONS = 600000; // 密碼估測成本拉高；解密用檔案入面記低嘅次數，舊 config 都開到
  const enc = new TextEncoder();
  const dec = new TextDecoder();
  function bytesToB64(bytes) {
    let bin = "";
    for (const b of bytes) bin += String.fromCharCode(b);
    return btoa(bin);
  }
  function b64ToBytes(b64) {
    const bin = atob(b64.replace(/\s/g, ""));
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  async function deriveKey(password, salt, iterations) {
    const base = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey(
      { name: "PBKDF2", hash: "SHA-256", salt, iterations },
      base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  }
  async function encryptToken(token, password) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await deriveKey(password, salt, PBKDF2_ITERATIONS);
    const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, enc.encode(token));
    return {
      v: 1, kdf: "PBKDF2-SHA256", iterations: PBKDF2_ITERATIONS,
      salt: bytesToB64(salt), iv: bytesToB64(iv),
      ciphertext: bytesToB64(new Uint8Array(ct)),
    };
  }
  async function decryptToken(encrypted, password) {
    const key = await deriveKey(password, b64ToBytes(encrypted.salt), encrypted.iterations || PBKDF2_ITERATIONS);
    // 密碼錯，AES-GCM 驗證會失敗，呢度會 throw。
    const pt = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: b64ToBytes(encrypted.iv) }, key, b64ToBytes(encrypted.ciphertext));
    return dec.decode(pt);
  }

  /* ---- GitHub API：讀寫 pet-state branch 嘅 state.json ---- */
  function createGitHubClient(opts) {
    const owner = opts.owner, repo = opts.repo;
    const branch = opts.branch || "pet-state";
    const path = opts.path || "state.json";
    const token = opts.token;
    const fetchFn = opts.fetchFn || ((...a) => fetch(...a));
    const apiBase = opts.apiBase || "https://api.github.com";
    const url = apiBase + "/repos/" + encodeURIComponent(owner) + "/" +
      encodeURIComponent(repo) + "/contents/" + path;
    const headers = {
      "Authorization": "Bearer " + token,
      "Accept": "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    };
    async function getState() {
      const res = await fetchFn(url + "?ref=" + encodeURIComponent(branch) + "&t=" + Date.now(),
        { headers, cache: "no-store" });
      if (res.status === 404) {
        const e = new Error("搵唔到 state.json（pet-state branch 未整好？）");
        e.code = "STATE_NOT_FOUND"; throw e;
      }
      if (!res.ok) {
        const e = new Error("GitHub 讀取失敗（HTTP " + res.status + "）");
        e.code = "HTTP_" + res.status; throw e;
      }
      const data = await res.json();
      const state = JSON.parse(dec.decode(b64ToBytes(data.content)));
      return { state, sha: data.sha };
    }
    async function putState(state, sha, message) {
      const body = {
        message: message || "金仔狀態更新",
        content: bytesToB64(enc.encode(JSON.stringify(state, null, 2) + "\n")),
        branch, sha,
      };
      const res = await fetchFn(url, {
        method: "PUT",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.status === 409 || res.status === 422) {
        const e = new Error("有人啱啱同時更新咗，重新讀取再試");
        e.code = "CONFLICT"; throw e;
      }
      if (!res.ok) {
        const e = new Error("GitHub 寫入失敗（HTTP " + res.status + "）");
        e.code = "HTTP_" + res.status; throw e;
      }
      return res.json();
    }
    /* 做動作：讀最新 → 套用 → commit；撞到人哋同時改就重新讀再套用，最多試 4 次。 */
    async function performAction(kind, visitor, nowFn) {
      const now = nowFn || (() => Date.now());
      let lastErr = null;
      for (let attempt = 0; attempt < 4; attempt++) {
        const { state, sha } = await getState();
        const result = applyAction(state, kind, visitor, now());
        if (!result.changed) {
          return { view: derive(result.state, now()), committed: false, result };
        }
        try {
          await putState(result.state, sha,
            visitor + " " + (LOG_LABELS[kind] || kind));
          return { view: derive(result.state, now()), committed: true, result };
        } catch (e) {
          if (e.code !== "CONFLICT") throw e;
          lastErr = e; // 有朋友同時玩緊，重新讀最新狀態再套用自己個動作
        }
      }
      throw lastErr || new Error("同步失敗，請再試");
    }
    return { getState, putState, performAction };
  }

  return {
    ESCAPE_HOURS, COOLDOWNS, LOG_LABELS, PBKDF2_ITERATIONS,
    initialState, applyDecay, derive, applyAction,
    encryptToken, decryptToken, createGitHubClient,
    bytesToB64, b64ToBytes,
  };
})();

if (typeof module !== "undefined" && module.exports) module.exports = PetCore;
