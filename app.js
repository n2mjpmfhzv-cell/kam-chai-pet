/* 電子寵物金仔同花仔 — GitHub 版主程式
   同一隻金仔：狀態存喺 GitHub pet-state branch 嘅 state.json，
   人人入名 + 共同密碼，密碼喺瀏覽器入面解密 token，token 只留喺記憶體，
   密碼唔儲存，唔載入任何外部 script。 */
"use strict";

const CLIPS = {
  door: ["assets/kamzai-clip-door.mp4", "assets/kamzai-pose-idle.webp", "叉開腳坐門口，伸手拍你"],
  belly: ["assets/kamzai-clip-belly.mp4", "assets/kamzai-pose-belly.webp", "碌嚟碌去反肚討食"],
  bowl: ["assets/kamzai-clip-bowl.mp4", "assets/kamzai-pose-bowl.webp", "攤入玻璃兜，伸腳露肉球"],
  mice: ["assets/kamzai-clip-mice.mp4", "assets/kamzai-pose-mice.webp", "擔住兩隻老鼠行嚟行去叫你"],
  eating: ["assets/kamzai-clip-eating.mp4", "assets/kamzai-poster-eating.webp", "低頭咬蟹，慢慢咀嚼"],
  play: ["assets/kamzai-clip-play.mp4", "assets/kamzai-poster-play.webp", "盯住紙球，撲過去拍走再追"],
  mouse: ["assets/kamzai-clip-mouse.mp4", "assets/kamzai-poster-mouse.webp", "跑去追老鼠，擔返嚟"],
  pudding: ["assets/kamzai-clip-pudding.mp4", "assets/kamzai-poster-pudding.webp", "舐布甸，咬到越食越細"],
  toilet: ["assets/kamzai-clip-toilet.mp4", "assets/kamzai-poster-toilet.webp", "去砂盤大小便，埋好再拍你剷"],
  scoop: ["assets/kamzai-clip-scoop.mp4", "assets/kamzai-poster-scoop.webp", "剷走屎尿，檢查乾淨先滿意"],
  sick: ["assets/kamzai-clip-sick.mp4", "assets/kamzai-poster-sick.webp", "食太飽，面青肚痛抱住肚"],
  vet: ["assets/kamzai-clip-vet.mp4", "assets/kamzai-poster-vet.webp", "醫生聽肚，食藥慢慢好返"],
  escape: ["assets/kamzai-clip-escape.mp4", "assets/kamzai-poster-escape.webp", "擔住老鼠開門走佬，剩低腳印"],
  catch: ["assets/kamzai-clip-catch.mp4", "assets/kamzai-poster-catch.webp", "用蟹引返入屋，扭計完黐實你"],
  fazaiTogether: ["assets/kamzai-clip-fazai-together.mp4", "assets/kamzai-poster-fazai-together.webp", "花仔安靜陪住，鼻仔郁郁討摸摸"],
  fazaiStroke: ["assets/kamzai-clip-fazai-stroke.mp4", "assets/kamzai-poster-fazai-stroke.webp", "摸花仔個頭，合眼融化"],
  fazaiPat: ["assets/kamzai-clip-fazai-pat.mp4", "assets/kamzai-poster-fazai-pat.webp", "金仔輕拍花仔個頭，花仔縮一縮"],
  fazaiLick: ["assets/kamzai-clip-fazai-lick.mp4", "assets/kamzai-poster-fazai-lick.webp", "金仔舔花仔個頭，花仔融化晒"],
  fazaiFollow: ["assets/kamzai-clip-fazai-follow.mp4", "assets/kamzai-poster-fazai-follow.webp", "花仔靜靜黐住金仔，挨埋討摸摸"],
  fazaiCuddle: ["assets/kamzai-clip-fazai-cuddle.mp4", "assets/kamzai-poster-fazai-cuddle.webp", "花仔攬住金仔一齊瞓"],
  stretch: ["assets/kamzai-clip-stretch.mp4", "assets/kamzai-poster-stretch.webp", "伸個大懶腰，打個喊露"],
  groom: ["assets/kamzai-clip-groom.mp4", "assets/kamzai-poster-groom.webp", "舔手洗面，洗到瞇眼"],
  knead: ["assets/kamzai-clip-knead.mp4", "assets/kamzai-poster-knead.webp", "踩住咕𠱸，舒服到瞌眼瞓"],
  fazaiBinky: ["assets/kamzai-clip-fazai-binky.mp4", "assets/kamzai-poster-fazai-binky.webp", "花仔開心跳，金仔歪頭望住"],
  fazaiNose: ["assets/kamzai-clip-fazai-nose.mp4", "assets/kamzai-poster-fazai-nose.webp", "兩個鼻貼鼻，聞吓對方"],
  butterfly: ["assets/kamzai-clip-butterfly.mp4", "assets/kamzai-poster-butterfly.webp", "一齊望住蝴蝶飛"],
};
const REACTION_CLIP = {
  feed_crab: "eating", feed_pudding: "pudding", pet: "groom", boop: "door",
  belly_rub: "belly", paw: "door", talk: "fazaiTogether",
  play_paper: "play", play_mouse: "mouse", sleep: "fazaiCuddle", wake: "stretch",
  scoop: "scoop", doctor: "vet", catch: "catch", toilet: "toilet",
  pet_fazai: "fazaiStroke", fazai_pat: "fazaiPat", fazai_lick: "fazaiLick",
};
const LINES = {
  feed_crab: ["蟹！！！係蟹呀！！！我最鍾意食蟹㗎，唔該晒唔該晒！", "蟹肉蟹肉蟹肉……慢慢食，要歎晒每一啖。", "有蟹食嘅貓，係全世界最幸福嘅貓。"],
  feed_pudding: ["布甸都好食，不過……下次有冇蟹呀？", "嗯，甜甜哋，唔錯唔錯。多謝你。"],
  pet: ["摸多兩吓……就係嗰度，耳仔後面。唔好停呀。", "呼嚕呼嚕……你隻手好暖，唔准走開。"],
  boop: ["篤！你篤我個鼻呀？……再篤多吓啦，輕輕哋呀。"],
  belly_rub: ["摸肚仔呀？好啦，畀你摸……呼嚕呼嚕。"],
  paw: ["俾手！叻唔叻呀？……咁有冇蟹做獎勵呀？", "握實啦，以後你就係我嘅人啦。"],
  talk: ["你唔好走住，陪我多陣啦，講咩都得㗎。", "今日有冇掛住我呀？我有掛住你㗎。"],
  play_paper: ["紙球！碌呀碌呀，捉到你啦！", "再掟過！再掟過！唔好停呀！"],
  play_mouse: ["老鼠！我最鍾意嘅玩具老鼠，撲！", "擔住老鼠周圍走，呢隻係我嘅，唔畀你。"],
  sleep: ["好啦，我瞓陣先。花仔，過嚟攬住瞓啦。"],
  wake: ["嗯……瞓醒啦，邊個叫我呀？係你呀，咁就唔嬲啦。"],
  scoop: ["剷乾淨啦！砂盤香返晒，唔該你呀，慢慢眨眼畀你睇。"],
  doctor: ["食咗藥啦，苦苦哋……不過個肚無咁痛啦，唔該你帶我睇醫生。"],
  catch: ["捉到我啦……哼，邊個叫你咁耐唔嚟探我。唔准再唔理我啦，黐實你。"],
  toilet: ["去完砂盤啦，埋好晒啦……不過要麻煩你剷呀，唔該。"],
  pet_fazai: ["花仔：……（鼻仔郁郁，個頭壓低壓埋嚟，合眼融化）", "花仔好安靜，摸佢個頭，佢成隻攤軟晒，直耳仔放鬆咁微微向後挨。", "金仔：喂，摸花仔好啦，記得摸埋我呀。花仔：……（融化中）"],
  fazai_pat: ["金仔輕輕拍咗花仔個頭一下。花仔縮一縮，望吓佢，又黐返埋去。"],
  fazai_lick: ["金仔舔緊花仔個頭幫佢梳毛。花仔合晒眼，融化到成攤嘢咁。"],
  playSleepy: ["眼皮好重呀……追兩步就想攤低啦。畀我瞓陣，瞓醒先再玩啦。"],
  playExhausted: ["唔玩啦……攰到企都企唔穩啦，畀我瞓啦，唔該你啦。", "扭計呀……我真係好攰啦，再玩我會唔舒服㗎。畀我瞓陣先啦。"],
  sleepHungry: ["好啦，我瞓陣先……肚仔仲餓㗎，瞓醒記得餵我食蟹呀，唔該。"],
};
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

const $ = (id) => document.getElementById(id);
const config = window.PET_CONFIG || {};
let client = null;      // GitHub client（token 只喺記憶體）
let visitor = "";
let view = null;        // 最新同步返嚟嘅顯示狀態
let currentClip = "";
let reactionUntil = 0;
let actionInFlight = false;
let pollTimer = null;

function configReady() {
  return Boolean(config.owner && config.repo && config.encryptedToken &&
    config.encryptedToken.ciphertext);
}
function setSync(text, cls) {
  const el = $("sync-pill");
  el.textContent = text;
  el.className = "pill sync" + (cls ? " " + cls : "");
}
function say(line) { $("speech").textContent = line; }

function playClip(id, restart) {
  const clip = CLIPS[id];
  if (!clip) return;
  const video = $("stage");
  $("stage-still").hidden = true;
  video.hidden = false;
  if (currentClip !== id) {
    currentClip = id;
    video.poster = clip[1];
    video.src = clip[0];
    video.load();
  } else if (restart) {
    video.currentTime = 0;
  }
  $("caption").textContent = clip[2];
  video.play().catch(() => undefined);
}
function showWaitingStill() {
  const video = $("stage");
  video.pause();
  video.hidden = true;
  const still = $("stage-still");
  still.src = "assets/kamzai-poster-fazai-waiting.webp";
  still.hidden = false;
  currentClip = "";
  $("caption").textContent = "花仔靜靜等金仔返嚟";
}

function moodOf(p) {
  if (p.escaped) return ["走佬咗", "金仔走佬咗！花仔靜靜等緊佢。跟住腳印捉返佢返入屋啦。"];
  if (p.sick) return ["病咗", "食太飽啦，面青肚痛……帶我睇醫生啦。"];
  if (p.waste > 0) return ["有屎要剷", "砂盤臭臭呀，幫我剷咗佢啦，唔該。"];
  if (p.toiletNeed >= 75) return ["急屎", "急屎呀，要去砂盤啦，去完要麻煩你剷呀。"];
  if (p.sleeping) return ["瞓緊覺", "噓……金仔同花仔攬住瞓緊，唔好嘈醒佢哋。"];
  if (p.begging && p.energy < 40) return ["又餓又眼瞓", "肚仔餓呀……眼皮又好重，餵我食啲蟹，食飽我即刻瞓陣。"];
  if (p.begging) return ["反肚討食", "反晒肚啦，有冇蟹呀？"];
  if (p.lonely) return ["好寂寞", "擔住兩隻老鼠等咗你好耐啦……"];
  if (p.hoursSinceVisit >= 6) return ["就嚟走佬", "8 個鐘無人探我，我就走佬㗎啦……陪吓我啦。"];
  if (p.energy < 40 && p.overfull) return ["食飽眼瞓", "食飽眼瞓啦……肚仔脹脹哋，唔好再餵啦，畀我瞓陣先。"];
  if (p.energy < 40) return ["好眼瞓", "眼皮好重……想瞓陣先，瞓醒再玩過啦。"];
  if (p.overfull) return ["肚好脹", "肚仔脹到圓碌碌，唔好再餵啦，再餵會病㗎。"];
  if (p.happiness < 75) return ["想玩", "悶悶哋……陪我玩陣啦，紙球定老鼠都得，唔好走住。"];
  if (p.happiness >= 80) return ["好開心", "今日心情靚到爆，成身毛都鬆晒。"];
  return ["靜靜陪你", "（慢慢眨吓眼，挨住花仔，靜靜陪你。）"];
}
function ambientClip(p) {
  // 平時靜靜眨眼，有需要先轉畫面，唔會自己輪住播唔同情景。
  if (p.sick) return "sick";
  if (p.waste > 0 || p.toiletNeed >= 75) return "toilet";
  if (p.sleeping) return "fazaiCuddle";
  if (p.begging) return "belly";
  if (p.lonely) return "mice";
  if (p.energy < 40) return "knead";
  if (p.overfull) return "belly";
  if (p.happiness < 75) return "door";
  return "fazaiTogether";
}
function relativeTime(at) {
  const mins = Math.floor((Date.now() - at) / 60000);
  if (mins < 1) return "啱啱";
  if (mins < 60) return mins + " 分鐘前";
  const hours = Math.floor(mins / 60);
  if (hours < 24) return hours + " 小時前";
  return Math.floor(hours / 24) + " 日前";
}

function render(p, keepSpeech) {
  view = p;
  const [mood, line] = moodOf(p);
  $("mood-pill").textContent = mood;
  if (!keepSpeech) say(line);
  if (Date.now() >= reactionUntil) {
    if (p.escaped) showWaitingStill();
    else playClip(ambientClip(p));
  }
  const alerts = [];
  if (p.escaped) alerts.push(["urgent", "金仔走佬咗！花仔靜靜等緊。撳「捉返金仔入屋」，或者拖隻蟹引佢返嚟。"]);
  else if (p.hoursSinceVisit >= 6) alerts.push(["urgent", "警告：已經 " + p.hoursSinceVisit + " 小時無人探佢，仲有約 " + p.escapeInHours + " 小時佢就走佬。"]);
  if (p.sick) alerts.push(["urgent", "金仔食太飽病咗，要帶佢睇醫生食藥先好得返。"]);
  else if (p.overfull) alerts.push(["", "肚仔好脹（飽肚 " + p.fullness + "），唔好再餵啦，再餵會病。"]);
  if (p.waste > 0) alerts.push(["", "砂盤有 " + p.waste + " 舊屎尿等緊剷，唔剷衛生同心情會跌。"]);
  $("alerts").innerHTML = alerts.map(([cls, text]) =>
    '<div class="alert ' + cls + '">' + text + "</div>").join("");

  const stats = [
    ["肚仔", p.fullness], ["心情", p.happiness], ["精力", p.energy],
    ["親密度", p.affection], ["健康", p.health], ["衛生", p.hygiene],
  ];
  $("stats").innerHTML = stats.map(([label, value]) =>
    '<div class="stat">' + label + " <b>" + value + '</b><div class="bar' +
    (value < 30 ? " low" : "") + '"><i style="transform:scaleX(' + value / 100 + ')"></i></div></div>'
  ).join("");

  $("catch-btn").className = p.escaped ? "urgent" : "";
  $("sleep-btn").textContent = p.sleeping ? "叫醒佢哋" : "哄瞓覺";
  $("sleep-btn").dataset.kind = p.sleeping ? "wake" : "sleep";
  document.querySelectorAll("#actions button").forEach((b) => {
    if (b.id === "catch-btn") return;
    const k = b.dataset.kind;
    b.classList.toggle("highlight",
      (k === "doctor" && p.sick) || (k === "scoop" && p.waste > 0));
  });

  $("carers").textContent = p.carers.length
    ? "最錫佢哋：" + p.carers.map((c) => c.visitor + "（" + c.count + " 次）").join("、")
    : "仲未有人嚟探過佢哋，你係第一個。";
  $("activity").innerHTML = p.activity.map((a) =>
    "<li><strong>" + escapeHtml(a.visitor) + "</strong> " + escapeHtml(a.label) +
    ' <time>' + relativeTime(a.at) + "</time></li>").join("");
  $("meta").textContent = "一齊生活第 " + p.daysTogether + " 日 · 總共互動 " + p.interactions +
    " 次 · 上次有人探佢係 " + p.hoursSinceVisit + " 小時前" +
    (p.escaped ? "" : " · 距離走佬仲有約 " + p.escapeInHours + " 小時（8 小時無人探就會走）");
}
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

async function refresh(keepSpeech) {
  if (!client || actionInFlight) return;
  try {
    const { state } = await client.getState();
    render(PetCore.derive(state, Date.now()), keepSpeech);
    setSync("已同步", "ok");
  } catch (e) {
    setSync("同步失敗，撳「即刻同步」再試", "bad");
  }
}

async function doAction(kind) {
  if (!client) return;
  // 樂觀反應：畫面同說話即刻出，唔等 GitHub 回覆。
  reactionUntil = Date.now() + 9800;
  if (view && view.escaped && kind !== "catch" && kind !== "pet_fazai") {
    say("金仔唔喺屋企呀……花仔靜靜等緊。先捉返佢返入屋啦。");
    showWaitingStill();
    return;
  }
  playClip(REACTION_CLIP[kind] || "door", true);
  if ((kind === "play_paper" || kind === "play_mouse") && view && view.energy < 20) say(pick(LINES.playExhausted));
  else if ((kind === "play_paper" || kind === "play_mouse") && view && view.energy < 40) say(pick(LINES.playSleepy));
  else if (kind === "sleep" && view && view.begging) say(pick(LINES.sleepHungry));
  else say(pick(LINES[kind] || ["……"]));
  setSync("同步緊…");
  actionInFlight = true;
  try {
    const { view: next, committed } = await client.performAction(kind, visitor);
    render(next, true);
    setSync(committed ? "已同步，大家都睇到" : "已同步", "ok");
    if (next.sick && (kind === "feed_crab" || kind === "feed_pudding")) {
      reactionUntil = Date.now() + 9800;
      playClip("sick", true);
      say("唔舒服呀……肚仔痛，面都青晒，帶我睇醫生啦，唔該。");
    }
  } catch (e) {
    setSync("同步失敗再試：" + e.message, "bad");
    say("同步唔到去 GitHub 呀，檢查吓網絡，再撳多次啦。金仔仲喺度等你。");
  } finally {
    actionInFlight = false;
  }
}

/* 撳舞台：撳花仔嗰邊摸花仔，撳金仔個頭摸頭，其他位置傾偈 */
$("stage").addEventListener("click", (ev) => {
  const rect = ev.currentTarget.getBoundingClientRect();
  const x = (ev.clientX - rect.left) / rect.width;
  const y = (ev.clientY - rect.top) / rect.height;
  const fazaiClips = ["fazaiTogether", "fazaiPat", "fazaiLick", "fazaiFollow", "fazaiCuddle"];
  if (currentClip === "fazaiStroke" && x < 0.62) return doAction("pet_fazai");
  if (fazaiClips.includes(currentClip) && x > 0.55 && y > 0.35) return doAction("pet_fazai");
  if (y > 0.25 && y < 0.62 && x > 0.2 && x < 0.8) return doAction("pet");
  return doAction("talk");
});
$("stage-still").addEventListener("click", () => doAction("pet_fazai"));

document.querySelectorAll("[data-kind]").forEach((btn) => {
  btn.addEventListener("click", () => doAction(btn.dataset.kind));
});
/* 拖道具去舞台都得；撳一下都得。俾親佢都會真係食、真係玩。 */
document.querySelectorAll(".prop").forEach((btn) => {
  let ghost = null, startX = 0, startY = 0, dragging = false;
  btn.addEventListener("pointerdown", (ev) => {
    startX = ev.clientX; startY = ev.clientY; dragging = false;
    btn.setPointerCapture(ev.pointerId);
  });
  btn.addEventListener("pointermove", (ev) => {
    if (!ev.buttons) return;
    if (!dragging && Math.hypot(ev.clientX - startX, ev.clientY - startY) > 14) {
      dragging = true;
      ghost = document.createElement("img");
      ghost.src = btn.querySelector("img").src;
      ghost.className = "drag-ghost";
      document.body.appendChild(ghost);
    }
    if (ghost) {
      ghost.style.left = ev.clientX - 42 + "px";
      ghost.style.top = ev.clientY - 42 + "px";
    }
  });
  btn.addEventListener("pointerup", (ev) => {
    if (ghost) { ghost.remove(); ghost = null; }
    if (dragging) {
      dragging = false;
      const rect = document.querySelector(".stage-wrap").getBoundingClientRect();
      if (ev.clientX >= rect.left && ev.clientX <= rect.right &&
          ev.clientY >= rect.top && ev.clientY <= rect.bottom) {
        doAction(btn.dataset.kind);
      }
      ev.preventDefault();
    }
  });
});

$("refresh-btn").addEventListener("click", () => refresh(false));
$("logout-btn").addEventListener("click", () => location.reload());
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) refresh(true);
});
window.addEventListener("focus", () => refresh(true));
setInterval(() => {
  if (!client || document.hidden || Date.now() < reactionUntil || !view) return;
  if (!view.escaped) playClip(ambientClip(view));
}, 3000);

/* 入口 */
const savedName = localStorage.getItem("kamzai-visitor-name") || "";
if (savedName) $("visitor-name").value = savedName;
if (!configReady()) {
  $("setup-needed").hidden = false;
  $("gate-submit").disabled = true;
  $("gate-submit").textContent = "未設定好，未入得";
}
$("gate-form").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const name = $("visitor-name").value.trim().slice(0, 24);
  const password = $("visitor-password").value;
  const err = $("gate-error");
  err.hidden = true;
  if (!name) { err.textContent = "入你個名先啦，朋友先知邊個嚟探過佢哋。"; err.hidden = false; return; }
  if (!password) { err.textContent = "入共同密碼先入到嚟。"; err.hidden = false; return; }
  const submit = $("gate-submit");
  submit.disabled = true;
  submit.textContent = "開緊門…";
  try {
    let token;
    try {
      token = await PetCore.decryptToken(config.encryptedToken, password);
    } catch {
      throw new Error("密碼唔啱，開唔到門。問吓主人攞返正確嘅共同密碼啦。");
    }
    // 密碼即刻唔再保留；token 只留喺記憶體，唔寫入 localStorage。
    $("visitor-password").value = "";
    client = PetCore.createGitHubClient({
      owner: config.owner, repo: config.repo,
      branch: config.branch || "pet-state",
      path: config.statePath || "state.json",
      token,
    });
    const { state } = await client.getState();
    visitor = name;
    localStorage.setItem("kamzai-visitor-name", name); // 只記暱稱，唔記密碼/token
    $("gate").hidden = true;
    $("pet-ui").hidden = false;
    render(PetCore.derive(state, Date.now()), false);
    setSync("已同步", "ok");
    if (pollTimer) clearInterval(pollTimer);
    pollTimer = setInterval(() => refresh(true), 20000);
  } catch (e) {
    client = null;
    err.textContent = e.message;
    err.hidden = false;
    submit.disabled = false;
    submit.textContent = "入去探金仔同花仔";
  }
});
