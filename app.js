(function () {
  "use strict";

  const DATA = window.SIBERLINGO_DATA;
  const EXTRAS = window.SIBERLINGO_EXTRAS || { scenarios: {}, analogies: {} };
  const STAGE_DATA = window.SIBERLINGO_STAGE_DATA || { items: {} };
  const CAREER = window.SIBERLINGO_CAREER || { defaultPlayerName: "Naimenur", ranks: [], missions: [] };

  if (!DATA || !Array.isArray(DATA.terms)) {
    document.body.innerHTML = "<h2 style='padding:24px;color:white'>Veri dosyası (data/terms.js) yüklenemedi.</h2>";
    return;
  }

  const STORAGE_KEY = "siberlingo_state_v1";
  const LESSON_SIZE = 10;
  const DAILY_GOAL_XP = 50;
  const DAY_MS = 86400000;
  const LEECH_THRESHOLD = 3;

  // Days to wait AFTER completing stage N (1..7) before next stage is due:
  // Stage 1 (Day 0) -> +1d -> Stage 2 (Day 1) -> +1d -> Stage 3 (Day 2) -> +2d -> Stage 4 (Day 4)
  // -> +3d -> Stage 5 (Day 7) -> +4d -> Stage 6 (Day 11) -> +4d -> Stage 7 (Day 15)
  const STAGE_WAIT_DAYS = { 1: 1, 2: 1, 3: 2, 4: 3, 5: 4, 6: 4, 7: 7 };
  const STAGE_NAMES = {
    1: "Tanışma",
    2: "Anlam",
    3: "Tersine",
    4: "Boşluk",
    5: "Dinleme",
    6: "Konuşma",
    7: "Olay Raporu",
  };

  const UNITS_BY_ID = Object.fromEntries(DATA.units.map((u) => [u.id, u]));
  const TERMS_BY_ID = Object.fromEntries(DATA.terms.map((t) => [t.id, t]));
  const TERMS_BY_LOWER = Object.fromEntries(DATA.terms.map((t) => [t.term.toLowerCase(), t]));

  const defaultState = () => ({
    xp: 0,
    dailyXp: 0,
    lastActiveDate: todayStr(),
    streak: 0,
    hearts: 5,
    infiniteHearts: false,
    sound: true,
    theme: "dark",
    mastered: {},
    learning: {},
    srs: {},
    memoryHooks: {},
    weak: {},
    favorites: [],
    completedLessons: {},
    completedMissions: {},
    playerName: CAREER.defaultPlayerName || "Naimenur",
    totalAnswered: 0,
    totalCorrect: 0,
  });

  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const st = { ...defaultState(), ...parsed };
      if (!st.srs || typeof st.srs !== "object") st.srs = {};
      if (!st.learning || typeof st.learning !== "object") st.learning = {};
      if (!st.memoryHooks || typeof st.memoryHooks !== "object") st.memoryHooks = {};
      if (!st.completedMissions || typeof st.completedMissions !== "object") st.completedMissions = {};
      if (!st.playerName) st.playerName = CAREER.defaultPlayerName || "Naimenur";
      const today = todayStr();
      if (st.lastActiveDate !== today) {
        const last = new Date(st.lastActiveDate + "T00:00:00");
        const now = new Date(today + "T00:00:00");
        const diffDays = Math.round((now - last) / DAY_MS);
        if (diffDays > 1) st.streak = 0;
        st.dailyXp = 0;
        st.hearts = Math.max(st.hearts, 5);
        st.lastActiveDate = today;
      }
      return st;
    } catch {
      return defaultState();
    }
  }

  let state = loadState();
  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function getSrs(termId) {
    if (!state.srs[termId]) {
      state.srs[termId] = {
        stage: 0,
        intervalDays: 0,
        nextReviewAt: 0,
        journeyStage: 1,
        nextStageAt: 0,
        consecutiveFails: 0,
        totalFails: 0,
        leech: false,
        casePassed: Boolean(state.mastered[termId]),
      };
    }
    if (!state.srs[termId].journeyStage) state.srs[termId].journeyStage = 1;
    return state.srs[termId];
  }

  function isDueForSrs(termId) {
    const rec = state.srs[termId];
    if (!rec || !rec.nextReviewAt) return false;
    return rec.nextReviewAt <= Date.now();
  }

  function isDueForJourney(termId) {
    const rec = state.srs[termId];
    if (!rec || !rec.journeyStage || rec.journeyStage > 7) return false;
    if (!rec.nextStageAt) return false;
    return rec.nextStageAt <= Date.now();
  }

  function getNextEasyDays(termId) {
    const rec = state.srs[termId];
    const stage = rec ? rec.stage : 0;
    if (stage < 2) return 3;
    if (stage === 2) return 7;
    return 21;
  }

  /* ---------------- Linguistic & Stage 1..7 Asset Builder ---------------- */
  function cleanCoreTerm(termStr) {
    return termStr.replace(/\([^)]*\)/g, "").split("/")[0].trim();
  }

  function getStageAssets(term) {
    const key = term.term.toLowerCase();
    const core = cleanCoreTerm(term.term);
    const custom = STAGE_DATA.items[key] || STAGE_DATA.items[core.toLowerCase()];
    if (custom) {
      return {
        ...custom,
        core,
        modelReport: `Incident Summary: The security team identified an event involving ${core} (${term.tr}). Immediate triage and containment actions were initiated to protect affected systems and prevent further exposure.`,
      };
    }

    const u = UNITS_BY_ID[term.unit];
    const enEx = `During the security review, the analyst documented ${core} as a key factor in the incident.`;
    const trEx = `Güvenlik incelemesi sırasında analist, olayda kritik bir etken olarak "${term.tr}" kavramını raporladı.`;
    const cloze = `The security engineer flagged ______ during the ${u ? u.id.replace(/-/g, " ") : "security"} assessment.`;
    const reportPrompt = `You observed an operational event related to "${term.tr}" (${term.desc}) during your SOC/Pentest shift. Write a short English incident report (2-3 sentences) using the target term.`;
    const modelReport = `Incident Note: During routine monitoring, the team detected activity related to ${core}. We verified the affected asset, applied containment controls, and documented remediation steps.`;

    return {
      core,
      ipa: `/${core.toLowerCase()}/`,
      enEx,
      trEx,
      cloze,
      reportPrompt,
      modelReport,
    };
  }

  /* ---------------- Contextual 2-Sentence Case Builder ---------------- */
  function escapeRegex(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function maskTermLeak(text, term) {
    let out = text;
    const rawNames = [term.term, cleanCoreTerm(term.term), term.tr];
    const inside = term.term.match(/\(([^)]+)\)/);
    if (inside) rawNames.push(inside[1]);
    rawNames
      .filter((n) => n && n.length >= 3)
      .sort((a, b) => b.length - a.length)
      .forEach((n) => {
        try {
          out = out.replace(new RegExp(escapeRegex(n), "gi"), "___");
        } catch {}
      });
    return out;
  }

  function getCaseScenario(term) {
    const custom = EXTRAS.scenarios[term.term.toLowerCase()];
    if (custom) return custom;

    const cleanDesc = maskTermLeak(term.desc, term);
    const descLower = cleanDesc.charAt(0).toLowerCase() + cleanDesc.slice(1);
    const frames = {
      "soc-siem": `7/24 SOC vardiyasında SIEM paneline düşen bir olay kaydını incelerken ekibin karşısına şu durum çıktı: ${cleanDesc} Bu operasyonel vakada hangi kavram devrede?`,
      "ag-telekom": `Türk Telekom benzeri büyük bir kurumsal ağın Wireshark/router kayıtlarını incelerken şu durum tespit edildi: ${cleanDesc} Bu ağ senaryosunda hangi kavram söz konusudur?`,
      "pentest-saldiri": `Yetkili bir sızma testi (pentest) sırasında hedef sistem üzerinde şu bulguya ulaşıldı: ${cleanDesc} Test raporuna yazılacak bu teknik kavram hangisidir?`,
      "web-api-guvenligi": `Burp Suite ile bir web uygulamasının HTTP/API trafiğini test ederken şu davranış gözlendi: ${cleanDesc} Bu web güvenliği vakasında hangi kavram devrede?`,
      "windows-ad": `Kurumsal Windows Server / Active Directory ortamında güvenlik denetimi yapılırken şu yapı/olay incelendi: ${cleanDesc} Bu senaryoda hangi kavram söz konusudur?`,
      "linux-bulut": `Canlı bir Linux sunucusu ve bulut altyapısında sorun giderilirken şu mekanizma devreye girdi: ${cleanDesc} Bu altyapı vakasında hangi kavram kullanılıyor?`,
      "malware-adli": `Şüpheli bir dosyayı izole laboratuvarda ve adli bilişim araçlarıyla incelerken şu durumla karşılaşıldı: ${cleanDesc} Bu analiz vakasında hangi kavram devrede?`,
      "kriptografi-uyumluluk": `Kurumun bilgi güvenliği denetimi ve veri koruma mimarisi incelenirken şu gereksinim öne çıktı: ${cleanDesc} Bu senaryoda hangi kavram uygulanmaktadır?`,
      "arac-mesleki-ingilizce": `Nmap, Burp veya terminal çıktısını okurken ekranda şu duruma karşılık gelen bir ifade belirdi: ${cleanDesc} Burada hangi teknik İngilizce terim/mesaj söz konusudur?`,
      "rapor-cve-ingilizce": `İngilizce bir sızma testi veya CVE zafiyet raporunu okurken şu anlamı taşıyan bir başlık/ifade ile karşılaştın: ${cleanDesc} Rapordaki bu İngilizce ifade hangisidir?`,
      "uygulama-arayuz-fiiller": `Bir güvenlik yazılımının (SIEM, Firewall veya konsol) arayüzünde şu işlemi/durumu ifade eden bir seçenek gördün: ${cleanDesc} Arayüzdeki bu İngilizce terim hangisidir?`,
      "temel-bilisim": `Bir sistemin donanım ve işletim sistemi katmanında düşük seviyeli inceleme yapılırken şu kavramla karşılaşıldı: ${cleanDesc} Bu teknik durumda hangi kavram devrede?`,
      "yazilim-veritabani": `Bir uygulamanın kaynak kod ve veritabanı güvenliği gözden geçirilirken şu yapı tespit edildi: ${cleanDesc} Bu geliştirme senaryosunda hangi kavram geçerlidir?`,
      "ai-yonetisim": `Kurumsal yapay zeka veya BT yönetişim projesinde şu süreç/risk gündeme geldi: ${cleanDesc} Bu vakada hangi kavram söz konusudur?`,
    };
    return frames[term.unit] || `Gerçek bir siber güvenlik senaryosunda şu durumla karşılaşıldı: ${descLower} Burada hangi kavram devrede?`;
  }

  /* ---------------- Leech Analogy & Comparison Builder ---------------- */
  function getLeechCardData(term) {
    const custom = EXTRAS.analogies[term.term.toLowerCase()];
    if (custom) {
      const sibling = TERMS_BY_LOWER[custom.compareWith.toLowerCase()];
      return {
        analogy: custom.analogy,
        compareName: sibling ? sibling.term : custom.compareWith,
        compareTr: sibling ? sibling.tr : "Yakın / Karıştırılan Kavram",
        diff: custom.diff,
      };
    }

    const sameUnit = DATA.terms.filter((t) => t.unit === term.unit && t.id !== term.id);
    const sameLevel = sameUnit.filter((t) => t.level === term.level);
    const pool = sameLevel.length > 0 ? sameLevel : sameUnit;
    const sibling = pool[Math.floor(Math.random() * pool.length)] || DATA.terms[0];
    const u = UNITS_BY_ID[term.unit];

    return {
      analogy: `"${term.term}" kavramını aklında tutmak için ${u.title} alanında "${term.tr}" görevini yapan özel bir kontrol noktası gibi düşün: ${term.desc}`,
      compareName: sibling.term,
      compareTr: sibling.tr,
      diff: `${term.term} (${term.tr}) → ${term.desc} Buna karşılık ${sibling.term} (${sibling.tr}) → ${sibling.desc}`,
    };
  }

  let currentLeechTerm = null;
  function openLeechModal(term, isAutoTrigger = false) {
    currentLeechTerm = term;
    const rec = getSrs(term.id);
    const card = getLeechCardData(term);
    const userHook = state.memoryHooks[term.id];

    document.getElementById("leechModalBadge").textContent = isAutoTrigger
      ? `🩸 Üst Üste ${rec.consecutiveFails} Hata — Sık Takılınanlara Eklendi!`
      : `💡 Benzetme & Karşılaştırma Kartı${rec.leech ? " (Leech)" : ""}`;
    document.getElementById("leechTermTitle").textContent = term.term;
    document.getElementById("leechTermTr").textContent = term.tr;
    document.getElementById("leechTermDesc").textContent = term.desc;
    document.getElementById("leechAnalogyText").textContent = userHook
      ? `${card.analogy} | 🧠 Senin Hafıza Kancan: "${userHook}"`
      : card.analogy;
    document.getElementById("cmpLeftName").textContent = term.term;
    document.getElementById("cmpLeftTr").textContent = term.tr;
    document.getElementById("cmpRightName").textContent = card.compareName;
    document.getElementById("cmpRightTr").textContent = card.compareTr;
    document.getElementById("leechDiffText").textContent = card.diff;

    document.getElementById("leechModal").classList.remove("hidden");
  }

  function closeLeechModal() {
    document.getElementById("leechModal").classList.add("hidden");
  }

  function registerFailure(term) {
    const rec = getSrs(term.id);
    rec.consecutiveFails = (rec.consecutiveFails || 0) + 1;
    rec.totalFails = (rec.totalFails || 0) + 1;
    rec.stage = 0;
    rec.intervalDays = 0;
    rec.nextReviewAt = Date.now();
    state.weak[term.id] = (state.weak[term.id] || 0) + 2;

    let triggeredLeech = false;
    if (rec.consecutiveFails >= LEECH_THRESHOLD) {
      rec.leech = true;
      triggeredLeech = true;
    }
    saveState();
    return triggeredLeech;
  }

  function registerSuccess(term, { passedCase = false, completedStage = null } = {}) {
    const rec = getSrs(term.id);
    rec.consecutiveFails = 0;
    if (state.weak[term.id]) {
      state.weak[term.id] -= 1;
      if (state.weak[term.id] <= 0) delete state.weak[term.id];
    }

    if (completedStage) {
      const waitDays = STAGE_WAIT_DAYS[completedStage] || 1;
      if (rec.journeyStage <= completedStage) {
        rec.journeyStage = Math.min(8, completedStage + 1);
      }
      rec.nextStageAt = Date.now() + waitDays * DAY_MS;
      if (completedStage === 7) passedCase = true;
    }

    if (passedCase) {
      rec.casePassed = true;
      rec.leech = false;
      state.mastered[term.id] = (state.mastered[term.id] || 0) + 1;
      delete state.learning[term.id];
      if (rec.stage < 2) {
        rec.stage = 2;
        rec.intervalDays = 3;
        rec.nextReviewAt = Date.now() + 3 * DAY_MS;
      }
    } else if (!state.mastered[term.id]) {
      state.learning[term.id] = true;
      if (!rec.nextReviewAt) {
        rec.stage = 1;
        rec.intervalDays = 1;
        rec.nextReviewAt = Date.now() + 1 * DAY_MS;
      }
    }
    saveState();
  }

  /* ---------------- Audio, Speech Synthesis & Speech Recognition ---------------- */
  let audioCtx = null;
  function playTone(type) {
    if (!state.sound) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (type === "correct") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.08);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.start(now);
        osc.stop(now + 0.28);
      } else if (type === "wrong") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.setValueAtTime(175, now + 0.1);
        gain.gain.setValueAtTime(0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);
      } else if (type === "win") {
        osc.type = "sine";
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
          osc.frequency.setValueAtTime(freq, now + i * 0.09);
        });
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
        osc.start(now);
        osc.stop(now + 0.5);
      }
    } catch {}
  }

  function speakEnglish(text, rate = 0.92) {
    if (!("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const clean = text.replace(/\([^)]*\)/g, "").replace(/\//g, " or ").trim();
      const utter = new SpeechSynthesisUtterance(clean || text);
      utter.lang = "en-US";
      utter.rate = rate;
      window.speechSynthesis.speak(utter);
    } catch {}
  }

  function levenshtein(a, b) {
    const m = a.length;
    const n = b.length;
    const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      }
    }
    return dp[m][n];
  }

  function similarityPct(spoken, target) {
    const a = normalizeAnswer(spoken);
    const b = normalizeAnswer(target);
    if (!a || !b) return 0;
    if (a.includes(b) || b.includes(a)) return 96;
    const dist = levenshtein(a, b);
    const maxLen = Math.max(a.length, b.length);
    return Math.max(0, Math.round((1 - dist / maxLen) * 100));
  }

  /* ---------------- Helpers ---------------- */
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getLevelLabel(lvl) {
    return lvl === 1 ? "Temel" : lvl === 2 ? "Orta" : "İleri";
  }

  function addXp(amount) {
    const prevDaily = state.dailyXp;
    state.xp += amount;
    state.dailyXp += amount;
    state.lastActiveDate = todayStr();
    if (prevDaily === 0 && state.streak === 0) state.streak = 1;
    else if (prevDaily === 0) state.streak += 1;
    saveState();
    renderStats();
  }

  function toggleFavorite(termId) {
    const idx = state.favorites.indexOf(termId);
    if (idx >= 0) state.favorites.splice(idx, 1);
    else state.favorites.push(termId);
    saveState();
    renderPracticeCounts();
  }

  function normalizeAnswer(str) {
    return str.toLowerCase().replace(/[^a-z0-9]/g, "");
  }

  function isTypeAnswerCorrect(input, termStr) {
    const normInput = normalizeAnswer(input);
    if (!normInput || normInput.length < 2) return false;
    const candidates = [termStr];
    const withoutParen = termStr.replace(/\([^)]*\)/g, "").trim();
    if (withoutParen) candidates.push(withoutParen);
    const insideParen = termStr.match(/\(([^)]+)\)/);
    if (insideParen) candidates.push(insideParen[1]);
    termStr.split("/").forEach((p) => candidates.push(p.trim()));
    return candidates.some((c) => normalizeAnswer(c) === normInput);
  }

  function renderStageStepper(activeStage) {
    return `
      <div class="stage-stepper">
        ${[1, 2, 3, 4, 5, 6, 7]
          .map((n) => {
            const cls = n < activeStage ? "done" : n === activeStage ? "active" : "";
            return `<span class="stage-dot ${cls}">${n}. ${STAGE_NAMES[n]}</span>`;
          })
          .join("")}
      </div>
    `;
  }

  /* ---------------- Navigation & Theme ---------------- */
  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    const icon = document.getElementById("themeIcon");
    const text = document.getElementById("themeText");
    if (state.theme === "dark") {
      icon.textContent = "☀️";
      text.textContent = "Açık Tema";
    } else {
      icon.textContent = "🌙";
      text.textContent = "Koyu Tema";
    }
  }

  function switchView(viewName) {
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
    const target = document.getElementById(`view-${viewName}`);
    if (target) target.classList.add("active");
    const btn = document.querySelector(`.nav-btn[data-view="${viewName}"]`);
    if (btn) btn.classList.add("active");

    if (viewName === "learn") renderLearnView();
    if (viewName === "career") renderCareerView();
    if (viewName === "practice") renderPracticeCounts();
    if (viewName === "flashcards") initFlashcards();
    if (viewName === "dictionary") renderDictionary();
    if (viewName === "profile") renderProfile();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function getCurrentRank() {
    const doneCount = Object.keys(state.completedMissions || {}).length;
    let current = CAREER.ranks[0] || { level: 1, title: "Intern", badge: "🌱", minMissions: 0 };
    CAREER.ranks.forEach((r) => {
      if (doneCount >= r.minMissions) current = r;
    });
    return current;
  }

  function renderStats() {
    const masteredCount = Object.keys(state.mastered).length;
    const rank = getCurrentRank();
    const rankIconEl = document.getElementById("statRankIcon");
    const rankTitleEl = document.getElementById("statRankTitle");
    if (rankIconEl) rankIconEl.textContent = rank.badge;
    if (rankTitleEl) rankTitleEl.textContent = rank.title;

    document.getElementById("statStreak").textContent = state.streak;
    document.getElementById("statXp").textContent = state.xp;
    document.getElementById("statMastered").textContent = `${masteredCount}/${DATA.totalTerms}`;
    document.getElementById("statHearts").textContent = state.infiniteHearts ? "∞" : state.hearts;

    const pct = Math.min(100, Math.round((state.dailyXp / DAILY_GOAL_XP) * 100));
    document.getElementById("dailyGoalText").textContent = `${state.dailyXp} / ${DAILY_GOAL_XP} XP tamamlandı`;
    document.getElementById("dailyGoalPercent").textContent = `${pct}%`;
    document.getElementById("dailyGoalBar").style.width = `${pct}%`;
  }

  /* ---------------- VIEW 1: LEARN PATH ---------------- */
  let learnLevelFilter = "all";

  function populateUnitSelects() {
    const jump = document.getElementById("unitJumpSelect");
    const fcSel = document.getElementById("fcUnitSelect");
    const dictSel = document.getElementById("dictUnitSelect");

    jump.innerHTML = `<option value="all">📍 Tüm Üniteler (${DATA.units.length})</option>`;
    fcSel.innerHTML = `<option value="all">Tüm Üniteler (${DATA.totalTerms})</option>`;
    dictSel.innerHTML = `<option value="all">Tüm Üniteler</option>`;

    DATA.units.forEach((u) => {
      const count = DATA.terms.filter((t) => t.unit === u.id).length;
      const opt = `<option value="${u.id}">${u.icon} ${u.order}. ${u.title} (${count})</option>`;
      jump.insertAdjacentHTML("beforeend", opt);
      fcSel.insertAdjacentHTML("beforeend", opt);
      dictSel.insertAdjacentHTML("beforeend", opt);
    });
  }

  function renderLearnView() {
    const container = document.getElementById("unitsContainer");
    const selectedUnit = document.getElementById("unitJumpSelect").value;
    container.innerHTML = "";

    const unitsToShow = selectedUnit === "all" ? DATA.units : DATA.units.filter((u) => u.id === selectedUnit);

    unitsToShow.forEach((u) => {
      let terms = DATA.terms.filter((t) => t.unit === u.id);
      if (learnLevelFilter !== "all") {
        terms = terms.filter((t) => String(t.level) === learnLevelFilter);
      }
      if (terms.length === 0) return;

      const masteredInUnit = terms.filter((t) => state.mastered[t.id]).length;
      const lessons = [];
      for (let i = 0; i < terms.length; i += LESSON_SIZE) {
        lessons.push(terms.slice(i, i + LESSON_SIZE));
      }

      let foundNext = false;
      const nodesHtml = lessons
        .map((chunk, idx) => {
          const key = `${u.id}:${learnLevelFilter}:${idx}`;
          const chunkMastered = chunk.filter((t) => state.mastered[t.id]).length;
          const isDone = Boolean(state.completedLessons[key]) || chunkMastered === chunk.length;
          let cls = "lesson-node";
          let circleIcon = idx + 1;
          if (isDone) {
            cls += " done";
            circleIcon = "★";
          } else if (!foundNext) {
            cls += " next";
            foundNext = true;
          }
          return `
            <button class="${cls}" data-unit="${u.id}" data-idx="${idx}">
              <div class="node-circle">${circleIcon}</div>
              <span class="node-title">Ders ${idx + 1}</span>
              <span class="node-meta">${chunkMastered}/${chunk.length} onaylı</span>
            </button>
          `;
        })
        .join("");

      const card = document.createElement("div");
      card.className = "unit-card";
      card.innerHTML = `
        <div class="unit-banner" style="background: linear-gradient(135deg, ${u.color}, #1e293b)">
          <div class="unit-banner-left">
            <div class="unit-icon">${u.icon}</div>
            <div>
              <div class="unit-title">${u.order}. ${escapeHtml(u.title)}</div>
              <div class="unit-sub">${escapeHtml(u.subtitle)}</div>
            </div>
          </div>
          <div class="unit-badge-wrap">
            <span class="unit-priority">${escapeHtml(u.priority)}</span>
            <span class="unit-progress-label">${masteredInUnit}/${terms.length}</span>
          </div>
        </div>
        <div class="lesson-path">${nodesHtml}</div>
      `;

      card.querySelectorAll(".lesson-node").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.idx);
          const chunk = lessons[idx];
          startLesson({
            title: `${u.title} — Ders ${idx + 1}`,
            terms: chunk,
            lessonKey: `${u.id}:${learnLevelFilter}:${idx}`,
            mode: "lesson",
          });
        });
      });

      container.appendChild(card);
    });
  }

  /* ---------------- LESSON / EXAM / 7-STAGE ENGINE ---------------- */
  let session = null;

  function pickDistractors(targetTerm, count) {
    const sameUnit = DATA.terms.filter((t) => t.unit === targetTerm.unit && t.id !== targetTerm.id);
    const pool = sameUnit.length >= count ? sameUnit : DATA.terms.filter((t) => t.id !== targetTerm.id);
    return shuffle(pool).slice(0, count);
  }

  function stageNumToType(stageNum) {
    const map = {
      1: "stage1_intro",
      2: "stage2_meaning",
      3: "stage3_reverse",
      4: "stage4_cloze",
      5: "stage5_listen",
      6: "stage6_speak",
      7: "stage7_report",
    };
    return map[stageNum] || "stage1_intro";
  }

  function buildQuestions(terms, mode, forcedStage = null) {
    const questions = [];
    const shuffled = shuffle(terms);

    if (mode === "journey") {
      shuffled.forEach((t) => {
        const rec = getSrs(t.id);
        const sNum = forcedStage || Math.min(7, rec.journeyStage || 1);
        questions.push({ type: stageNumToType(sNum), term: t, stageNum: sNum });
      });
      return questions;
    }

    if (mode === "match") {
      for (let i = 0; i < shuffled.length; i += 5) {
        const group = shuffled.slice(i, i + 5);
        if (group.length >= 3) questions.push({ type: "match", group });
      }
      return questions;
    }

    if (mode === "case") {
      shuffled.forEach((t) => questions.push({ type: "case", term: t }));
      return questions;
    }

    if (mode === "exam") {
      shuffled.forEach((t, idx) => {
        const mod = idx % 3;
        if (mod === 0) questions.push({ type: "case", term: t });
        else if (mod === 1) questions.push({ type: "en2tr", term: t });
        else questions.push({ type: "desc2en", term: t });
      });
      return questions;
    }

    // Standard Lesson: includes varied recall + cloze/listen + match + final mini case gate!
    shuffled.forEach((t, idx) => {
      const mod = idx % 4;
      if (mod === 0) questions.push({ type: "en2tr", term: t });
      else if (mod === 1) questions.push({ type: "desc2en", term: t });
      else if (mod === 2) questions.push({ type: "stage4_cloze", term: t, stageNum: 4 });
      else questions.push({ type: "stage3_reverse", term: t, stageNum: 3 });
    });

    if (shuffled.length >= 5) {
      questions.splice(Math.min(4, questions.length), 0, {
        type: "match",
        group: shuffled.slice(0, 5),
      });
    }

    const caseCandidates = shuffled.filter((t) => !state.mastered[t.id]).slice(0, 4);
    const finalCases = caseCandidates.length > 0 ? caseCandidates : shuffled.slice(0, 2);
    finalCases.forEach((t) => questions.push({ type: "case", term: t }));

    return questions;
  }

  function startLesson({ title, terms, lessonKey = null, mode = "lesson", forcedStage = null }) {
    if (!terms || terms.length === 0) {
      alert("Bu mod için henüz yeterli kelime bulunmuyor.");
      return;
    }
    if (!state.infiniteHearts && state.hearts <= 0 && mode !== "refill") {
      if (confirm("Canın bitti! 5 soruluk hızlı tekrar ile can yenilemek ister misin?")) {
        startHeartRefill();
      }
      return;
    }

    session = {
      title,
      lessonKey,
      mode,
      questions: buildQuestions(terms, mode, forcedStage),
      index: 0,
      correctCount: 0,
      xpEarned: 0,
      combo: 0,
      hintsUsedOnCurrent: 0,
      answeredCurrent: false,
      wrongTerms: [],
      graduatedCount: 0,
    };

    document.getElementById("lessonOverlay").classList.remove("hidden");
    document.getElementById("lessonFeedback").classList.add("hidden");
    renderCurrentQuestion();
  }

  function updateLessonTop() {
    const pct = Math.round((session.index / Math.max(1, session.questions.length)) * 100);
    document.getElementById("lessonProgressBar").style.width = `${pct}%`;
    document.getElementById("lessonHeartsDisplay").textContent = state.infiniteHearts
      ? "❤️ ∞"
      : `❤️ ${state.hearts}`;
    const comboEl = document.getElementById("lessonComboBadge");
    if (session.combo >= 2) {
      comboEl.textContent = `🔥 ${session.combo}x`;
      comboEl.classList.remove("hidden");
    } else {
      comboEl.classList.add("hidden");
    }
  }

  function renderCurrentQuestion() {
    updateLessonTop();
    document.getElementById("lessonFeedback").classList.add("hidden");
    session.answeredCurrent = false;
    session.hintsUsedOnCurrent = 0;

    if (session.index >= session.questions.length) {
      renderLessonSummary();
      return;
    }

    const q = session.questions[session.index];
    const body = document.getElementById("lessonBody");
    body.innerHTML = "";

    switch (q.type) {
      case "stage1_intro":
        renderStage1Intro(q.term, body);
        break;
      case "stage2_meaning":
        renderMcq(q.term, body, { mode: "stage2_meaning", stageNum: 2 });
        break;
      case "stage3_reverse":
        renderTypingStage(q.term, body, { stageNum: 3 });
        break;
      case "stage4_cloze":
        renderClozeStage(q.term, body, { stageNum: 4 });
        break;
      case "stage5_listen":
        renderListenStage(q.term, body, { stageNum: 5 });
        break;
      case "stage6_speak":
        renderSpeakStage(q.term, body, { stageNum: 6 });
        break;
      case "stage7_report":
        renderReportStage(q.term, body, { stageNum: 7 });
        break;
      case "case":
        renderMcq(q.term, body, { mode: "case" });
        break;
      case "en2tr":
        renderMcq(q.term, body, { mode: "en2tr" });
        break;
      case "desc2en":
        renderMcq(q.term, body, { mode: "desc2en" });
        break;
      case "match":
        renderMatchQuestion(q.group, body);
        break;
      case "sim_message":
        renderSimMessage(q.mission, body);
        break;
      case "sim_vocab":
        renderSimVocab(q.mission, body);
        break;
      case "sim_log_q":
        renderSimLogQuestion(q.mission, q.logQ, q.logIdx, body);
        break;
      case "sim_reply":
        renderSimReply(q.mission, body);
        break;
      case "sim_report":
        renderSimReport(q.mission, body);
        break;
      default:
        renderMcq(q.term, body, { mode: "en2tr" });
    }
  }

  /* ---------------- STAGE 1: TANIŞMA + ELABORATIVE ENCODING ---------------- */
  function renderStage1Intro(term, body) {
    const assets = getStageAssets(term);
    const analogy = getLeechCardData(term).analogy;
    const savedHook = state.memoryHooks[term.id] || "";

    body.innerHTML = `
      ${renderStageStepper(1)}
      <div class="q-type-label">Aşama 1 — Tanışma & Elaborative Encoding (Gün 0)</div>
      <div class="intro-card">
        <div class="intro-word-row">
          <div>
            <div class="intro-word">${escapeHtml(term.term.toUpperCase())}</div>
            <span class="intro-ipa">${escapeHtml(assets.ipa)}</span>
          </div>
          <button class="speak-btn" id="s1SpeakBtn">🔊 Dinle</button>
        </div>

        <div class="intro-tr">${escapeHtml(term.tr)}</div>
        <p style="font-size:0.94rem;color:var(--text-muted)">${escapeHtml(term.desc)}</p>

        <div class="example-box">
          <div class="example-en">🇬🇧 ${escapeHtml(assets.enEx)}</div>
          <div class="example-tr">🇹🇷 ${escapeHtml(assets.trEx)}</div>
        </div>

        <div class="elaborative-box">
          <label>🧠 Elaborative Encoding — Zihinde Canlandır & Kendi Hafıza Kancanı Yaz (+5 XP)</label>
          <p style="font-size:0.86rem;color:var(--text)">${escapeHtml(analogy)}</p>
          <input type="text" id="s1HookInput" class="memory-input" value="${escapeHtml(savedHook)}" placeholder="Örn: Breach = bariyer kırıldı, veri dışarı taştı..." />
        </div>

        <button class="btn btn-primary" id="s1DoneBtn">Tanıştım → 2. Aşamayı Yarın İçin Planla</button>
      </div>
    `;

    document.getElementById("s1SpeakBtn").addEventListener("click", () => speakEnglish(term.term));
    speakEnglish(term.term);

    document.getElementById("s1DoneBtn").addEventListener("click", () => {
      if (session.answeredCurrent) return;
      session.answeredCurrent = true;
      const hookVal = document.getElementById("s1HookInput").value.trim();
      let bonus = 0;
      if (hookVal && hookVal !== savedHook) {
        state.memoryHooks[term.id] = hookVal;
        bonus = 5;
      }
      session.correctCount += 1;
      session.combo += 1;
      session.xpEarned += 10 + bonus;
      registerSuccess(term, { completedStage: 1 });
      playTone("correct");
      showFeedback(
        true,
        bonus > 0 ? "Harika! Hafıza Kancası Bonusu (+5 XP)" : "Aşama 1 Tamamlandı!",
        `${term.term} için Aşama 2 (Anlamını Hatırlama) yarın için planlandı.`
      );
    });
  }

  /* ---------------- MCQ (STAGE 2, EN2TR, DESC2EN, CASE) + PROGRESSIVE HINTS ---------------- */
  function renderMcq(term, body, { mode, stageNum = null }) {
    const distractors = pickDistractors(term, 3);
    const options = shuffle([term, ...distractors]);
    const isCase = mode === "case";
    const isStage2 = mode === "stage2_meaning";
    const isEn2Tr = mode === "en2tr" || isStage2;
    const assets = getStageAssets(term);
    const letters = ["A", "B", "C", "D"];

    let headerHtml = "";
    if (isStage2) {
      headerHtml = `
        ${renderStageStepper(2)}
        <div class="q-type-label">Aşama 2 — Anlamını Hatırlama (Gün 1)</div>
        <div class="q-prompt">What does <span style="color:var(--blue)">${escapeHtml(term.term)}</span> mean?</div>
        <div><button class="speak-btn" id="qSpeakBtn">🔊 Telaffuzu Dinle</button></div>
      `;
    } else if (isCase) {
      headerHtml = `
        <div class="q-type-label" style="color:var(--purple)">🔍 Son Aşama — Bağlamsal Vaka Onayı</div>
        <div class="case-box">
          <span class="case-tag">MİNİ VAKA • ÖĞRENİLDİ KAPISI</span>
          <div>${escapeHtml(getCaseScenario(term))}</div>
        </div>
      `;
    } else if (isEn2Tr) {
      headerHtml = `
        <div class="q-type-label">İngilizce → Türkçe Seç</div>
        <div class="q-prompt">${escapeHtml(term.term)}</div>
        <div><button class="speak-btn" id="qSpeakBtn">🔊 Telaffuzu Dinle</button></div>
      `;
    } else {
      headerHtml = `
        <div class="q-type-label">Açıklamadan İngilizce Terimi Bul</div>
        <div class="q-prompt">Bu açıklama hangi terime aittir?</div>
        <div class="q-sub">${escapeHtml(term.desc)}</div>
      `;
    }

    body.innerHTML = `
      ${headerHtml}
      <div class="hint-bar">
        <button type="button" class="btn btn-ghost" id="btnHintMcq">💡 İpucu Al (0/2)</button>
      </div>
      <div id="mcqHintBox" class="hint-box hidden"></div>
      <div class="options-grid" id="optionsGrid">
        ${options
          .map(
            (opt, i) => `
          <button class="option-btn" data-id="${opt.id}" data-key="${i + 1}">
            <span class="option-key">${isStage2 ? letters[i] : i + 1}</span>
            <span>${
              isCase
                ? `<strong>${escapeHtml(opt.term)}</strong> <small style="color:var(--text-muted);font-weight:600">(${escapeHtml(opt.tr)})</small>`
                : escapeHtml(isEn2Tr ? opt.tr : opt.term)
            }</span>
          </button>
        `
          )
          .join("")}
      </div>
    `;

    const speakBtn = document.getElementById("qSpeakBtn");
    if (speakBtn) speakBtn.addEventListener("click", () => speakEnglish(term.term));

    const hintBtn = document.getElementById("btnHintMcq");
    const hintBox = document.getElementById("mcqHintBox");
    hintBtn.addEventListener("click", () => {
      if (session.answeredCurrent) return;
      session.hintsUsedOnCurrent += 1;
      if (session.hintsUsedOnCurrent === 1) {
        // 50/50 elimination
        const wrongBtns = Array.from(body.querySelectorAll(".option-btn")).filter((b) => b.dataset.id !== term.id);
        shuffle(wrongBtns)
          .slice(0, 2)
          .forEach((b) => {
            b.classList.add("eliminated");
            b.disabled = true;
          });
        hintBox.textContent = "💡 İpucu 1/2: İki yanlış seçenek elendi (50/50)!";
        hintBox.classList.remove("hidden");
        hintBtn.textContent = "💡 2. İpucu (Benzetme / Bağlam)";
      } else {
        const hook = state.memoryHooks[term.id];
        const clue = hook
          ? `🧠 Senin Hafıza Kancan: "${hook}"`
          : `💡 Bağlam İpucu: ${maskTermLeak(assets.enEx, term)} (${UNITS_BY_ID[term.unit]?.title || ""})`;
        hintBox.textContent = clue;
        hintBox.classList.remove("hidden");
        hintBtn.disabled = true;
        hintBtn.textContent = "💡 İpuçları Kullanıldı (2/2)";
      }
    });

    body.querySelectorAll(".option-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (session.answeredCurrent) return;
        session.answeredCurrent = true;
        const isCorrect = btn.dataset.id === term.id;
        body.querySelectorAll(".option-btn").forEach((b) => {
          b.disabled = true;
          if (b.dataset.id === term.id) b.classList.add("correct");
          else if (b === btn && !isCorrect) b.classList.add("wrong");
        });

        const triggeredLeech = recordAnswer(term, isCorrect, { isCaseQuestion: isCase, completedStage: stageNum });
        const title = isCorrect
          ? isCase
            ? "🏆 Vaka Onaylandı — Kalıcı Öğrenildi!"
            : stageNum
              ? `Harika! Aşama ${stageNum} Tamamlandı`
              : "Harika!"
          : `Doğru cevap: ${term.term} — ${term.tr}`;

        showFeedback(isCorrect, title, term.desc);
        if (triggeredLeech) setTimeout(() => openLeechModal(term, true), 350);
      });
    });
  }

  /* ---------------- STAGE 3: TERSİNE HATIRLAMA (TYPING) ---------------- */
  function renderTypingStage(term, body, { stageNum = 3 }) {
    const clean = cleanCoreTerm(term.term);
    let hintStep = 0;

    body.innerHTML = `
      ${renderStageStepper(stageNum)}
      <div class="q-type-label">Aşama 3 — Tersine Hatırlama (Gün 2)</div>
      <div class="q-prompt">"${escapeHtml(term.tr)}" İngilizcede nasıl ifade edilir?</div>
      <div class="q-sub">${escapeHtml(term.desc)}</div>
      <div id="typeHintBox" class="hint-box hidden"></div>
      <div class="type-box">
        <input type="text" id="typeInput" class="type-input" placeholder="İngilizce terimi kendin yaz..." autocomplete="off" spellcheck="false" />
        <div class="type-hint-row">
          <button type="button" class="btn btn-ghost" id="btnTypeHint">💡 İpucu Al (0/2)</button>
          <button type="button" class="btn btn-primary" id="btnTypeCheck">KONTROL ET</button>
        </div>
      </div>
    `;

    const input = document.getElementById("typeInput");
    const hintBox = document.getElementById("typeHintBox");
    const hintBtn = document.getElementById("btnTypeHint");
    setTimeout(() => input.focus(), 50);

    hintBtn.addEventListener("click", () => {
      hintStep += 1;
      session.hintsUsedOnCurrent = hintStep;
      if (hintStep === 1) {
        const masked = clean.slice(0, Math.min(2, clean.length)) + "_".repeat(Math.max(1, clean.length - 2));
        hintBox.textContent = `💡 İpucu 1/2: ${clean.length} karakter → ${masked}`;
        hintBox.classList.remove("hidden");
        hintBtn.textContent = "💡 2. İpucu (Hafıza Kancası / Daha Fazla Harf)";
      } else {
        const half = Math.ceil(clean.length / 2);
        const hook = state.memoryHooks[term.id];
        hintBox.textContent = `💡 İpucu 2/2: "${clean.slice(0, half)}..." ${hook ? `| 🧠 ${hook}` : `| Benzetme: ${getLeechCardData(term).analogy}`}`;
        hintBox.classList.remove("hidden");
        hintBtn.disabled = true;
        hintBtn.textContent = "💡 İpuçları Kullanıldı (2/2)";
      }
      input.focus();
    });

    function check() {
      if (session.answeredCurrent) return;
      session.answeredCurrent = true;
      const ok = isTypeAnswerCorrect(input.value, term.term);
      input.disabled = true;
      const triggeredLeech = recordAnswer(term, ok, { completedStage: stageNum });
      showFeedback(
        ok,
        ok ? "Mükemmel Tersine Hatırlama!" : `Doğru yazılış: ${term.term}`,
        `${term.tr} — ${term.desc}`
      );
      if (triggeredLeech) setTimeout(() => openLeechModal(term, true), 350);
    }

    document.getElementById("btnTypeCheck").addEventListener("click", check);
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        check();
      }
    });
  }

  /* ---------------- STAGE 4: BOŞLUK DOLDURMA (CLOZE) ---------------- */
  function renderClozeStage(term, body, { stageNum = 4 }) {
    const assets = getStageAssets(term);
    const clean = assets.core;
    const htmlSentence = escapeHtml(assets.cloze).replace("______", `<span class="cloze-blank" id="clozeSlot">______</span>`);
    let hintStep = 0;

    body.innerHTML = `
      ${renderStageStepper(stageNum)}
      <div class="q-type-label">Aşama 4 — Boşluk Doldurma / Bağlam (Gün 4)</div>
      <div class="q-prompt">Cümledeki boşluğu doğru İngilizce terimle tamamla:</div>
      <div class="cloze-sentence">${htmlSentence}</div>
      <div id="clozeHintBox" class="hint-box hidden"></div>
      <div class="type-box">
        <input type="text" id="clozeInput" class="type-input" placeholder="Boşluğa gelecek kelimeyi yaz..." autocomplete="off" spellcheck="false" />
        <div class="type-hint-row">
          <button type="button" class="btn btn-ghost" id="btnClozeHint">💡 İpucu Al (0/2)</button>
          <button type="button" class="btn btn-primary" id="btnClozeCheck">KONTROL ET</button>
        </div>
      </div>
    `;

    const input = document.getElementById("clozeInput");
    const slot = document.getElementById("clozeSlot");
    const hintBox = document.getElementById("clozeHintBox");
    const hintBtn = document.getElementById("btnClozeHint");
    setTimeout(() => input.focus(), 50);

    input.addEventListener("input", () => {
      slot.textContent = input.value.trim() || "______";
    });

    hintBtn.addEventListener("click", () => {
      hintStep += 1;
      session.hintsUsedOnCurrent = hintStep;
      if (hintStep === 1) {
        hintBox.textContent = `💡 İpucu 1/2 (Türkçe Anlamı): "${term.tr}" — ${clean.slice(0, 2)}... (${clean.length} harf)`;
        hintBox.classList.remove("hidden");
        hintBtn.textContent = "💡 2. İpucu (Daha Fazla Harf)";
      } else {
        hintBox.textContent = `💡 İpucu 2/2: "${clean.slice(0, Math.ceil(clean.length / 2))}..." — ${term.desc}`;
        hintBox.classList.remove("hidden");
        hintBtn.disabled = true;
        hintBtn.textContent = "💡 İpuçları Kullanıldı (2/2)";
      }
      input.focus();
    });

    function check() {
      if (session.answeredCurrent) return;
      session.answeredCurrent = true;
      const ok = isTypeAnswerCorrect(input.value, term.term);
      input.disabled = true;
      slot.textContent = clean;
      const triggeredLeech = recordAnswer(term, ok, { completedStage: stageNum });
      showFeedback(
        ok,
        ok ? "Harika! Bağlamı Doğru Tamamladın!" : `Doğru kelime: ${clean}`,
        `${assets.trEx}`
      );
      if (triggeredLeech) setTimeout(() => openLeechModal(term, true), 350);
    }

    document.getElementById("btnClozeCheck").addEventListener("click", check);
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        check();
      }
    });
  }

  /* ---------------- STAGE 5: DİNLEME (LISTENING) ---------------- */
  function renderListenStage(term, body, { stageNum = 5 }) {
    const clean = cleanCoreTerm(term.term);
    let hintStep = 0;

    body.innerHTML = `
      ${renderStageStepper(stageNum)}
      <div class="q-type-label">Aşama 5 — Dinleme & Yazma (Gün 7)</div>
      <div class="q-prompt">Kelimeyi görmeden dinle ve duyduğunu yaz:</div>
      <div class="audio-panel">
        <button type="button" class="btn btn-blue" id="btnListenNormal">🔊 Normal Dinle</button>
        <button type="button" class="btn btn-ghost" id="btnListenSlow">🐢 Yavaş Dinle (0.65x)</button>
      </div>
      <div id="listenHintBox" class="hint-box hidden"></div>
      <div class="type-box">
        <input type="text" id="listenInput" class="type-input" placeholder="Duyduğun İngilizce terimi yaz..." autocomplete="off" spellcheck="false" />
        <div class="type-hint-row">
          <button type="button" class="btn btn-ghost" id="btnListenHint">💡 İpucu Al (0/2)</button>
          <button type="button" class="btn btn-primary" id="btnListenCheck">KONTROL ET</button>
        </div>
      </div>
    `;

    const input = document.getElementById("listenInput");
    const hintBox = document.getElementById("listenHintBox");
    const hintBtn = document.getElementById("btnListenHint");

    document.getElementById("btnListenNormal").addEventListener("click", () => speakEnglish(clean, 0.92));
    document.getElementById("btnListenSlow").addEventListener("click", () => speakEnglish(clean, 0.65));
    setTimeout(() => {
      speakEnglish(clean, 0.9);
      input.focus();
    }, 150);

    hintBtn.addEventListener("click", () => {
      hintStep += 1;
      session.hintsUsedOnCurrent = hintStep;
      if (hintStep === 1) {
        hintBox.textContent = `💡 İpucu 1/2: Türkçe karşılığı "${term.tr}" (${clean.length} harf).`;
        hintBox.classList.remove("hidden");
        hintBtn.textContent = "💡 2. İpucu (İlk Harfler)";
      } else {
        hintBox.textContent = `💡 İpucu 2/2: "${clean.slice(0, Math.ceil(clean.length / 2))}..."`;
        hintBox.classList.remove("hidden");
        hintBtn.disabled = true;
        hintBtn.textContent = "💡 İpuçları Kullanıldı (2/2)";
      }
      input.focus();
    });

    function check() {
      if (session.answeredCurrent) return;
      session.answeredCurrent = true;
      const ok = isTypeAnswerCorrect(input.value, term.term);
      input.disabled = true;
      const triggeredLeech = recordAnswer(term, ok, { completedStage: stageNum });
      showFeedback(
        ok,
        ok ? "Kulağın Çok Keskin! Doğru Yazdın!" : `Duyulan terim: ${term.term}`,
        `${term.tr} — ${term.desc}`
      );
      if (triggeredLeech) setTimeout(() => openLeechModal(term, true), 350);
    }

    document.getElementById("btnListenCheck").addEventListener("click", check);
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        check();
      }
    });
  }

  /* ---------------- STAGE 6: KONUŞMA (SPEAKING + PRONUNCIATION FEEDBACK) ---------------- */
  function renderSpeakStage(term, body, { stageNum = 6 }) {
    const assets = getStageAssets(term);
    const clean = assets.core;
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;

    body.innerHTML = `
      ${renderStageStepper(stageNum)}
      <div class="q-type-label">Aşama 6 — Konuşma & Telaffuz Geri Bildirimi (Gün 11)</div>
      <div class="q-prompt">Aşağıdaki terimi sesli olarak İngilizce söyle:</div>
      <div class="mic-panel">
        <div class="intro-word">${escapeHtml(clean)}</div>
        <span class="intro-ipa">${escapeHtml(assets.ipa)}</span>
        <div style="color:var(--text-muted);font-size:0.9rem">${escapeHtml(term.tr)}</div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center">
          <button type="button" class="speak-btn" id="s6ListenBtn">🔊 Örnek Telaffuzu Dinle</button>
        </div>
        <button type="button" class="mic-btn" id="s6MicBtn" title="Konuşmaya Başla">🎤</button>
        <div id="s6Status" style="font-weight:700;color:var(--text-muted)">
          ${SpeechRec ? "Mikrofona bas ve kelimeyi İngilizce söyle" : "Tarayıcın ses tanımayı desteklemiyor (Chrome/Edge önerilir). Örneği dinleyip aşağıdan onaylayabilirsin."}
        </div>
        <div id="s6Result" class="speech-result hidden"></div>
        <button type="button" class="btn btn-ghost" id="s6FallbackBtn">Sesli Tekrar Ettim (Mikrofonsuz Geç)</button>
      </div>
    `;

    document.getElementById("s6ListenBtn").addEventListener("click", () => speakEnglish(clean, 0.85));

    const micBtn = document.getElementById("s6MicBtn");
    const statusEl = document.getElementById("s6Status");
    const resultEl = document.getElementById("s6Result");

    if (!SpeechRec) {
      micBtn.disabled = true;
      micBtn.style.opacity = "0.45";
    } else {
      micBtn.addEventListener("click", () => {
        if (session.answeredCurrent) return;
        const recognition = new SpeechRec();
        recognition.lang = "en-US";
        recognition.interimResults = false;
        recognition.maxAlternatives = 3;

        micBtn.classList.add("recording");
        statusEl.textContent = "🎙️ Dinliyorum... Şimdi söyle!";

        recognition.onresult = (event) => {
          micBtn.classList.remove("recording");
          const alts = Array.from(event.results[0]).map((r) => r.transcript);
          const bestAlt = alts.reduce((best, cur) =>
            similarityPct(cur, clean) > similarityPct(best, clean) ? cur : best
          , alts[0]);
          const score = similarityPct(bestAlt, clean);

          resultEl.classList.remove("hidden");
          if (score >= 70) {
            resultEl.innerHTML = `🎯 <strong>Eşleşme: %${score}</strong> — Duyulan: <em>"${escapeHtml(bestAlt)}"</em><br>Harika telaffuz! Net ve anlaşılır.`;
            session.answeredCurrent = true;
            recordAnswer(term, true, { completedStage: stageNum });
            showFeedback(true, `Harika Telaffuz (%${score})!`, `"${clean}" (${assets.ipa}) telaffuzunu başarıyla geçtin.`);
          } else {
            playTone("wrong");
            resultEl.innerHTML = `🔄 <strong>Eşleşme: %${score}</strong> — Duyulan: <em>"${escapeHtml(bestAlt)}"</em><br>Örnek telaffuzu (🔊) bir kez daha dinleyip <strong>${escapeHtml(assets.ipa)}</strong> şeklinde tekrar dene!`;
            statusEl.textContent = "Tekrar denemek için mikrofona basabilirsin.";
          }
        };

        recognition.onerror = (ev) => {
          micBtn.classList.remove("recording");
          statusEl.textContent = `Mikrofon hatası (${ev.error}). İzin verdiğinden emin ol veya alttaki butonla devam et.`;
        };

        recognition.onend = () => {
          micBtn.classList.remove("recording");
        };

        try {
          recognition.start();
        } catch {
          micBtn.classList.remove("recording");
        }
      });
    }

    document.getElementById("s6FallbackBtn").addEventListener("click", () => {
      if (session.answeredCurrent) return;
      session.answeredCurrent = true;
      recordAnswer(term, true, { completedStage: stageNum });
      showFeedback(true, "Aşama 6 Tamamlandı!", `"${clean}" (${assets.ipa}) telaffuz pratiği kaydedildi.`);
    });
  }

  /* ---------------- STAGE 7: MESLEKİ KULLANIM (INCIDENT REPORT) ---------------- */
  function renderReportStage(term, body, { stageNum = 7 }) {
    const assets = getStageAssets(term);
    const core = assets.core;
    const bonusTerms = shuffle(DATA.terms.filter((t) => t.unit === term.unit && t.id !== term.id))
      .slice(0, 2)
      .map((t) => cleanCoreTerm(t.term));
    const chips = [core, ...bonusTerms];

    body.innerHTML = `
      ${renderStageStepper(stageNum)}
      <div class="q-type-label" style="color:var(--green)">Aşama 7 — Mesleki Kullanım / Olay Raporu (Gün 15)</div>
      <div class="case-box">
        <span class="case-tag">INCIDENT REPORT GÖREVİ</span>
        <div>${escapeHtml(assets.reportPrompt)}</div>
      </div>
      <div>
        <div style="font-size:0.84rem;color:var(--text-muted);margin-bottom:6px;font-weight:700">
          Raporunda özellikle <strong style="color:var(--blue)">${escapeHtml(core)}</strong> terimini kullan (bonus kelimeler isteğe bağlı):
        </div>
        <div class="report-chips" id="reportChips">
          ${chips.map((c, idx) => `<span class="report-chip" data-word="${escapeHtml(c.toLowerCase())}">${idx === 0 ? "🎯 " : "+ "}${escapeHtml(c)}</span>`).join("")}
        </div>
      </div>
      <div id="reportHintBox" class="hint-box hidden"></div>
      <textarea id="reportTextarea" class="report-textarea" placeholder="Örn: The security team detected a ${escapeHtml(core)} incident affecting customer records. Immediate containment was applied..."></textarea>
      <div class="type-hint-row">
        <button type="button" class="btn btn-ghost" id="btnReportHint">💡 Rapor İpucu (Başlangıç Şablonu)</button>
        <span id="reportWordCount" style="font-size:0.85rem;color:var(--text-muted);font-weight:700">0 kelime (en az 10 kelime)</span>
        <button type="button" class="btn btn-primary" id="btnReportSubmit">RAPORU GÖNDER</button>
      </div>
    `;

    const textarea = document.getElementById("reportTextarea");
    const countEl = document.getElementById("reportWordCount");
    const hintBox = document.getElementById("reportHintBox");

    textarea.addEventListener("input", () => {
      const val = textarea.value.toLowerCase();
      const words = val.trim() ? val.trim().split(/\s+/).length : 0;
      countEl.textContent = `${words} kelime (en az 10 kelime)`;
      body.querySelectorAll(".report-chip").forEach((chip) => {
        chip.classList.toggle("used", val.includes(chip.dataset.word));
      });
    });

    document.getElementById("btnReportHint").addEventListener("click", () => {
      hintBox.innerHTML = `💡 <strong>İngilizce Rapor Kalıbı:</strong> "During monitoring, our team identified a <b>${escapeHtml(core)}</b> issue. We isolated the affected system and started remediation."`;
      hintBox.classList.remove("hidden");
    });

    document.getElementById("btnReportSubmit").addEventListener("click", () => {
      if (session.answeredCurrent) return;
      const text = textarea.value.trim();
      const words = text ? text.split(/\s+/).length : 0;
      const usedMain = text.toLowerCase().includes(core.toLowerCase());

      if (words < 10) {
        alert("Lütfen en az 10 kelimelik kısa bir İngilizce olay raporu yaz (1-2 cümle).");
        return;
      }
      if (!usedMain) {
        alert(`Raporunun içinde hedef terim olan "${core}" kelimesini mutlaka kullanmalısın!`);
        return;
      }

      session.answeredCurrent = true;
      textarea.disabled = true;
      recordAnswer(term, true, { isCaseQuestion: true, completedStage: stageNum });
      showFeedback(
        true,
        "🏆 7/7 Tam Ustalık! Profesyonel Rapor Tamamlandı!",
        `Örnek Model Rapor: ${assets.modelReport}`
      );
    });
  }

  /* ---------------- MATCH QUESTION ---------------- */
  function renderMatchQuestion(group, body) {
    const left = shuffle(group);
    const right = shuffle(group);
    let selectedLeft = null;
    let selectedRight = null;
    let matchedCount = 0;

    body.innerHTML = `
      <div class="q-type-label">Çiftleri Eşleştir (İngilizce ↔ Türkçe)</div>
      <div class="q-prompt">Eşleşen terimlere sırayla tıkla</div>
      <div class="match-grid">
        <div class="match-col" id="matchLeft">
          ${left.map((t) => `<button class="match-btn" data-side="L" data-id="${t.id}">${escapeHtml(t.term)}</button>`).join("")}
        </div>
        <div class="match-col" id="matchRight">
          ${right.map((t) => `<button class="match-btn" data-side="R" data-id="${t.id}">${escapeHtml(t.tr)}</button>`).join("")}
        </div>
      </div>
    `;

    function checkPair() {
      if (!selectedLeft || !selectedRight) return;
      const lBtn = selectedLeft;
      const rBtn = selectedRight;
      selectedLeft = null;
      selectedRight = null;

      if (lBtn.dataset.id === rBtn.dataset.id) {
        lBtn.classList.remove("selected");
        rBtn.classList.remove("selected");
        lBtn.classList.add("matched");
        rBtn.classList.add("matched");
        matchedCount++;
        playTone("correct");
        const term = TERMS_BY_ID[lBtn.dataset.id];
        if (term) registerSuccess(term, { passedCase: false });

        if (matchedCount === group.length) {
          session.answeredCurrent = true;
          session.correctCount++;
          session.combo++;
          session.xpEarned += 15;
          saveState();
          showFeedback(true, "Süper Eşleştirme!", "Tüm terimleri hatasız eşleştirdin (+15 XP).");
        }
      } else {
        playTone("wrong");
        session.combo = 0;
        lBtn.classList.add("shake");
        rBtn.classList.add("shake");
        setTimeout(() => {
          lBtn.classList.remove("selected", "shake");
          rBtn.classList.remove("selected", "shake");
        }, 420);
      }
    }

    body.querySelectorAll(".match-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.classList.contains("matched")) return;
        const side = btn.dataset.side;
        if (side === "L") {
          body.querySelectorAll("#matchLeft .match-btn").forEach((b) => b.classList.remove("selected"));
          btn.classList.add("selected");
          selectedLeft = btn;
        } else {
          body.querySelectorAll("#matchRight .match-btn").forEach((b) => b.classList.remove("selected"));
          btn.classList.add("selected");
          selectedRight = btn;
        }
        checkPair();
      });
    });
  }

  /* ---------------- ANSWER RECORDING & FEEDBACK ---------------- */
  function recordAnswer(term, isCorrect, { isCaseQuestion = false, completedStage = null } = {}) {
    state.totalAnswered += 1;
    let triggeredLeech = false;

    if (isCorrect) {
      state.totalCorrect += 1;
      session.correctCount += 1;
      session.combo += 1;
      const baseXp = isCaseQuestion || completedStage === 7 ? 15 : 10;
      const hintPenalty = Math.min(4, session.hintsUsedOnCurrent * 2);
      const comboBonus = session.combo >= 3 ? 3 : 0;
      session.xpEarned += Math.max(5, baseXp - hintPenalty + comboBonus);

      const wasMastered = Boolean(state.mastered[term.id]);
      registerSuccess(term, { passedCase: isCaseQuestion, completedStage });
      if ((isCaseQuestion || completedStage === 7) && !wasMastered) session.graduatedCount += 1;
      playTone("correct");
    } else {
      session.combo = 0;
      triggeredLeech = registerFailure(term);
      session.wrongTerms.push(term);
      if (!state.infiniteHearts && session.mode !== "refill") {
        state.hearts = Math.max(0, state.hearts - 1);
      }
      if ((session.mode === "lesson" || session.mode === "case") && session.questions.length < 22) {
        session.questions.push({ type: isCaseQuestion ? "case" : "en2tr", term });
      }
      playTone("wrong");
    }
    saveState();
    updateLessonTop();
    return triggeredLeech;
  }

  function showFeedback(isCorrect, title, detail) {
    const bar = document.getElementById("lessonFeedback");
    bar.classList.remove("hidden", "is-correct", "is-wrong");
    bar.classList.add(isCorrect ? "is-correct" : "is-wrong");
    document.getElementById("feedbackTitle").textContent = title;
    document.getElementById("feedbackDetail").textContent = detail;
    const nextBtn = document.getElementById("feedbackNextBtn");
    nextBtn.className = isCorrect ? "btn btn-primary" : "btn btn-red";
  }

  function nextQuestion() {
    if (!session) return;
    if (!state.infiniteHearts && state.hearts <= 0 && session.mode !== "refill") {
      renderOutOfHearts();
      return;
    }
    session.index += 1;
    renderCurrentQuestion();
  }

  function renderOutOfHearts() {
    document.getElementById("lessonFeedback").classList.add("hidden");
    const body = document.getElementById("lessonBody");
    body.innerHTML = `
      <div class="summary-card">
        <div class="summary-emoji">💔</div>
        <h2>Canların Bitti!</h2>
        <p>5 soruluk hızlı temel pratik yaparak canlarını hemen yenileyebilir veya İlerleme sekmesinden Sınırsız Can modunu açabilirsin.</p>
        <div class="fc-actions">
          <button class="btn btn-red" id="btnSummaryRefill">❤️ Can Yenile</button>
          <button class="btn btn-ghost" id="btnSummaryClose">Ana Sayfaya Dön</button>
        </div>
      </div>
    `;
    document.getElementById("btnSummaryRefill").addEventListener("click", startHeartRefill);
    document.getElementById("btnSummaryClose").addEventListener("click", closeLesson);
  }

  function renderLessonSummary() {
    document.getElementById("lessonFeedback").classList.add("hidden");
    document.getElementById("lessonProgressBar").style.width = "100%";

    if (session.lessonKey) {
      state.completedLessons[session.lessonKey] = true;
    }
    if (session.mode === "refill") {
      state.hearts = 5;
    }

    let promoHtml = "";
    if (session.mode === "career" && session.mission) {
      const prevRank = getCurrentRank();
      const firstTime = !state.completedMissions[session.mission.id];
      state.completedMissions[session.mission.id] = true;
      saveState();
      const newRank = getCurrentRank();
      if (firstTime && newRank.level > prevRank.level) {
        promoHtml = `
          <div class="promo-banner">
            <div style="font-size:0.8rem;font-weight:900;color:var(--gold);letter-spacing:0.05em">🎉 TEBRİKLER! TERFİ ETTİN!</div>
            <div style="font-size:1.2rem;font-weight:900;margin-top:4px">${prevRank.badge} ${escapeHtml(prevRank.title)} → ${newRank.badge} ${escapeHtml(newRank.title)}</div>
            <div style="font-size:0.86rem;color:var(--text-muted);margin-top:4px">Seviye ${newRank.level}/8 unvanın profiline ve üst bara eklendi!</div>
          </div>
        `;
      } else if (session.mission.day === 8) {
        promoHtml = `
          <div class="promo-banner">
            <div style="font-size:0.8rem;font-weight:900;color:var(--gold)">👑 ZİRVE TAMAMLANDI!</div>
            <div style="font-size:1.15rem;font-weight:900;margin-top:4px">${escapeHtml(state.playerName)}, artık NovaTelecom SOC'un CISO'susun!</div>
          </div>
        `;
      }
    }

    const bonusXp = session.mode === "career" && session.mission ? session.mission.xpReward : session.wrongTerms.length === 0 ? 15 : 5;
    const totalXp = session.xpEarned + bonusXp;
    addXp(totalXp);
    playTone("win");

    const acc = Math.round((session.correctCount / Math.max(1, session.questions.length)) * 100);
    const body = document.getElementById("lessonBody");
    const wrongHtml =
      session.wrongTerms.length > 0
        ? `<div style="text-align:left;width:100%;max-width:520px;margin-top:8px;">
            <strong style="color:var(--red)">Tekrar Edilmesi Gerekenler (SRS kuyruğuna alındı):</strong>
            <ul style="margin:8px 0 0 18px;font-size:0.9rem;color:var(--text-muted)">
              ${session.wrongTerms
                .slice(0, 8)
                .map((t) => `<li><b>${escapeHtml(t.term)}</b> — ${escapeHtml(t.tr)}</li>`)
                .join("")}
            </ul>
          </div>`
        : `<p style="color:var(--green);font-weight:800">Hatasız tamamladın! Kusursuz seri bonusun eklendi.</p>`;

    body.innerHTML = `
      <div class="summary-card">
        <div class="summary-emoji">${session.mode === "career" ? "🎖️" : acc >= 80 ? "🏆" : "💪"}</div>
        <h2>${escapeHtml(session.title)} Tamamlandı!</h2>
        ${promoHtml}
        <div class="summary-stats">
          <div class="summary-pill"><strong>+${totalXp} XP</strong><span>Kazanılan</span></div>
          <div class="summary-pill"><strong>%${acc}</strong><span>Doğruluk</span></div>
          <div class="summary-pill"><strong>${getCurrentRank().badge} ${escapeHtml(getCurrentRank().title)}</strong><span>Unvan</span></div>
        </div>
        ${wrongHtml}
        <button class="btn btn-primary" id="btnFinishLesson">DEVAM ET</button>
      </div>
    `;
    document.getElementById("btnFinishLesson").addEventListener("click", closeLesson);
  }

  function closeLesson() {
    session = null;
    document.getElementById("lessonOverlay").classList.add("hidden");
    renderStats();
    renderLearnView();
    renderCareerView();
    renderPracticeCounts();
  }

  /* ---------------- CAREER SIMULATION VIEW & 5-STEP MISSION ENGINE ---------------- */
  function renderCareerView() {
    const welcome = document.getElementById("careerWelcomeTitle");
    if (!welcome) return;
    const rank = getCurrentRank();
    const doneMap = state.completedMissions || {};

    welcome.textContent = `Hoş geldin, ${state.playerName}!`;
    document.getElementById("careerRankEmoji").textContent = rank.badge;
    document.getElementById("careerRankName").textContent = `Seviye ${rank.level} — ${rank.title}`;

    const ladderEl = document.getElementById("careerLadder");
    ladderEl.innerHTML = CAREER.ranks
      .map((r) => {
        const cls = r.level === rank.level ? "current" : r.level < rank.level ? "reached" : "";
        return `
          <div class="ladder-step ${cls}">
            <span>${r.badge}</span>
            <strong>${r.level}. ${escapeHtml(r.title)}</strong>
          </div>
        `;
      })
      .join("");

    const grid = document.getElementById("careerMissionsGrid");
    let foundNext = false;
    grid.innerHTML = CAREER.missions
      .map((m) => {
        const isDone = Boolean(doneMap[m.id]);
        const isNext = !isDone && !foundNext;
        if (isNext) foundNext = true;
        const cardCls = isDone ? "done" : isNext ? "active-mission" : "";
        const statusText = isDone ? "✅ Tamamlandı" : isNext ? "🚀 Aktif Görev" : "🔓 Serbest Erişim";
        return `
          <div class="mission-card ${cardCls}">
            <div class="mission-head">
              <span class="mission-day">Gün ${m.day} • ${escapeHtml(m.requiredRank)}</span>
              <span class="mission-status">${statusText}</span>
            </div>
            <h3>${escapeHtml(m.title)}</h3>
            <p>${escapeHtml(m.subtitle)}</p>
            <div class="mission-promo">🎖️ Ödül: +${m.xpReward} XP • Hedef: ${escapeHtml(m.nextRank)}</div>
            <button class="btn ${isNext ? "btn-primary" : isDone ? "btn-ghost" : "btn-blue"}" data-mission="${m.id}">
              ${isDone ? "Tekrar Oyna" : isNext ? "Göreve Başla" : "Görevi Aç"}
            </button>
          </div>
        `;
      })
      .join("");

    grid.querySelectorAll("[data-mission]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const mission = CAREER.missions.find((m) => m.id === btn.dataset.mission);
        if (mission) startCareerMission(mission);
      });
    });
  }

  function startCareerMission(mission) {
    const questions = [
      { type: "sim_message", mission },
      { type: "sim_vocab", mission },
      ...mission.logQuestions.map((logQ, idx) => ({ type: "sim_log_q", mission, logQ, logIdx: idx })),
      { type: "sim_reply", mission },
      { type: "sim_report", mission },
    ];

    session = {
      title: `Gün ${mission.day}: ${mission.title}`,
      lessonKey: null,
      mode: "career",
      mission,
      questions,
      index: 0,
      correctCount: 0,
      xpEarned: 0,
      combo: 0,
      hintsUsedOnCurrent: 0,
      answeredCurrent: false,
      wrongTerms: [],
      graduatedCount: 0,
    };

    document.getElementById("lessonOverlay").classList.remove("hidden");
    document.getElementById("lessonFeedback").classList.add("hidden");
    renderCurrentQuestion();
  }

  function renderSimStepper(stepNum) {
    const labels = ["1. Mesaj", "2. Kelimeler", "3. Güvenlik Logları", "4. İngilizce Cevap", "5. Olay Raporu"];
    return `
      <div class="stage-stepper">
        ${labels
          .map((lbl, i) => {
            const n = i + 1;
            const cls = n < stepNum ? "done" : n === stepNum ? "active" : "";
            return `<span class="stage-dot ${cls}">${lbl}</span>`;
          })
          .join("")}
      </div>
    `;
  }

  function renderSimMessage(mission, body) {
    const msgEn = mission.managerMessage.replace(/\{NAME\}/g, state.playerName);
    const msgTr = mission.managerMessageTr.replace(/\{NAME\}/g, state.playerName);

    body.innerHTML = `
      ${renderSimStepper(1)}
      <div class="q-type-label">📩 Adım 1/5 — Yöneticinin Mesajını Anla (Gün ${mission.day})</div>
      <div class="manager-bubble">
        <div class="manager-meta">
          <div class="manager-avatar">
            <span>👨‍💼</span>
            <div>
              <strong>${escapeHtml(mission.managerName)}</strong>
              <div style="font-size:0.8rem;color:var(--text-muted)">${escapeHtml(mission.managerRole)} • ${escapeHtml(CAREER.companyName)}</div>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="speak-btn" id="simMsgSpeak">🔊 Mesajı Dinle</button>
            <button type="button" class="btn btn-ghost" style="padding:6px 12px;font-size:0.82rem" id="simMsgHint">💡 Türkçesini Göster</button>
          </div>
        </div>
        <div class="manager-text">${escapeHtml(msgEn)}</div>
        <div id="simMsgTrBox" class="hint-box hidden">🇹🇷 ${escapeHtml(msgTr)}</div>
      </div>

      <div class="q-prompt" style="font-size:1.15rem">${escapeHtml(mission.comprehensionQ.question)}</div>
      <div class="options-grid">
        ${mission.comprehensionQ.options
          .map(
            (opt, idx) => `
          <button class="option-btn" data-idx="${idx}" data-key="${idx + 1}">
            <span class="option-key">${idx + 1}</span>
            <span>${escapeHtml(opt)}</span>
          </button>
        `
          )
          .join("")}
      </div>
    `;

    document.getElementById("simMsgSpeak").addEventListener("click", () => speakEnglish(msgEn, 0.9));
    document.getElementById("simMsgHint").addEventListener("click", () => {
      document.getElementById("simMsgTrBox").classList.remove("hidden");
    });

    body.querySelectorAll(".option-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (session.answeredCurrent) return;
        session.answeredCurrent = true;
        const chosen = Number(btn.dataset.idx);
        const ok = chosen === mission.comprehensionQ.correctIdx;
        body.querySelectorAll(".option-btn").forEach((b) => {
          b.disabled = true;
          const bIdx = Number(b.dataset.idx);
          if (bIdx === mission.comprehensionQ.correctIdx) b.classList.add("correct");
          else if (b === btn && !ok) b.classList.add("wrong");
        });
        if (ok) {
          session.correctCount++;
          session.combo++;
          session.xpEarned += 10;
          playTone("correct");
        } else {
          session.combo = 0;
          playTone("wrong");
        }
        updateLessonTop();
        showFeedback(ok, ok ? "Mesajı Doğru Anladın!" : "Mesajın Türkçesini İncele", msgTr);
      });
    });
  }

  function renderSimVocab(mission, body) {
    body.innerHTML = `
      ${renderSimStepper(2)}
      <div class="q-type-label">📚 Adım 2/5 — Görevde Karşına Çıkacak Kelimeler</div>
      <div class="q-prompt" style="font-size:1.2rem">Loglara geçmeden önce bu görevdeki kritik İngilizce ifadeleri dinle ve pekiştir:</div>
      <div class="sim-vocab-list">
        ${mission.vocab
          .map(
            (v) => `
          <div class="sim-vocab-card">
            <div class="sim-vocab-top">
              <span class="sim-vocab-en">${escapeHtml(v.en)}</span>
              <button type="button" class="icon-btn" style="width:32px;height:32px;font-size:0.85rem" data-v-speak="${escapeHtml(v.en)}">🔊</button>
            </div>
            <div class="sim-vocab-tr">${escapeHtml(v.tr)}</div>
            <div class="sim-vocab-note">${escapeHtml(v.note)}</div>
          </div>
        `
          )
          .join("")}
      </div>
      <button type="button" class="btn btn-primary" id="simVocabDone">Kelimeleri Öğrendim → Güvenlik Loglarını Aç</button>
    `;

    body.querySelectorAll("[data-v-speak]").forEach((b) => {
      b.addEventListener("click", () => speakEnglish(b.dataset.vSpeak));
    });

    document.getElementById("simVocabDone").addEventListener("click", () => {
      if (session.answeredCurrent) return;
      session.answeredCurrent = true;
      session.correctCount++;
      session.xpEarned += 10;
      playTone("correct");
      showFeedback(true, "Harika! Şimdi SIEM Loglarını İnceleyelim", "Gerçek güvenlik kayıtlarını okuyup saldırıyı tespit edeceksin.");
    });
  }

  function classifyLogLine(line) {
    if (/FAIL|BLOCKED|C2_MATCH|delete shadows|9\.8|4625|locked/i.test(line)) return "alert";
    if (/SUCCESS_LOGIN|200|RC4|4769|duplicate/i.test(line)) return "warn";
    if (/Contained: YES|PASS/i.test(line)) return "ok";
    return "";
  }

  function renderSimLogQuestion(mission, logQ, logIdx, body) {
    body.innerHTML = `
      ${renderSimStepper(3)}
      <div class="q-type-label">🖥️ Adım 3/5 — Örnek Güvenlik Kayıtlarını Oku (Soru ${logIdx + 1}/${mission.logQuestions.length})</div>
      <div class="siem-terminal">
        <div class="siem-term-bar">
          <span>● ${escapeHtml(mission.logsTitle)}</span>
          <span>LIVE TELEMETRY</span>
        </div>
        <div class="siem-term-body">
          ${mission.logs.map((ln) => `<div class="siem-line ${classifyLogLine(ln)}">${escapeHtml(ln)}</div>`).join("")}
        </div>
      </div>

      <div class="q-prompt" style="font-size:1.15rem">${escapeHtml(logQ.q)}</div>
      <div class="hint-bar">
        <button type="button" class="btn btn-ghost" id="simLogHintBtn">💡 Log İpucu Göster</button>
      </div>
      <div id="simLogHintBox" class="hint-box hidden">💡 ${escapeHtml(logQ.hint)}</div>
      <div class="options-grid">
        ${logQ.options
          .map(
            (opt, idx) => `
          <button class="option-btn" data-idx="${idx}" data-key="${idx + 1}">
            <span class="option-key">${idx + 1}</span>
            <span>${escapeHtml(opt)}</span>
          </button>
        `
          )
          .join("")}
      </div>
    `;

    document.getElementById("simLogHintBtn").addEventListener("click", () => {
      document.getElementById("simLogHintBox").classList.remove("hidden");
    });

    body.querySelectorAll(".option-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (session.answeredCurrent) return;
        session.answeredCurrent = true;
        const ok = Number(btn.dataset.idx) === logQ.correctIdx;
        body.querySelectorAll(".option-btn").forEach((b) => {
          b.disabled = true;
          if (Number(b.dataset.idx) === logQ.correctIdx) b.classList.add("correct");
          else if (b === btn && !ok) b.classList.add("wrong");
        });
        if (ok) {
          session.correctCount++;
          session.combo++;
          session.xpEarned += 15;
          playTone("correct");
        } else {
          session.combo = 0;
          playTone("wrong");
        }
        updateLessonTop();
        showFeedback(ok, ok ? "Keskin SOC Gözü! Logu Doğru Okudun!" : "Log Satırlarına Dikkat!", logQ.hint);
      });
    });
  }

  function renderSimReply(mission, body) {
    body.innerHTML = `
      ${renderSimStepper(4)}
      <div class="q-type-label">💬 Adım 4/5 — Yöneticiye İngilizce Cevap Ver</div>
      <div class="case-box">
        <span class="case-tag">SLACK / TEAMS YANITI → ${escapeHtml(mission.managerName.toUpperCase())}</span>
        <div>${escapeHtml(mission.replyPrompt)}</div>
      </div>
      <div>
        <div style="font-size:0.84rem;color:var(--text-muted);margin-bottom:6px;font-weight:700">
          Cevabında şu kelimelerden en az 2 tanesini kullan (yazdıkça yeşile döner):
        </div>
        <div class="report-chips">
          ${mission.replyKeywords
            .map((k) => `<span class="report-chip" data-word="${escapeHtml(k.toLowerCase())}">🎯 ${escapeHtml(k)}</span>`)
            .join("")}
        </div>
      </div>
      <div id="simReplyHintBox" class="hint-box hidden">💡 <strong>Hazır Kalıp İpucu:</strong> ${escapeHtml(mission.replyTemplate)}</div>
      <textarea id="simReplyTextarea" class="report-textarea" placeholder="Hi ${escapeHtml(mission.managerName.split(" ")[0])}, I reviewed the security logs..."></textarea>
      <div class="type-hint-row">
        <button type="button" class="btn btn-ghost" id="simReplyHintBtn">💡 Hazır Kalıp İpucu</button>
        <button type="button" class="btn btn-primary" id="simReplySubmit">MESAJI GÖNDER</button>
      </div>
    `;

    const ta = document.getElementById("simReplyTextarea");
    ta.addEventListener("input", () => {
      const val = ta.value.toLowerCase();
      body.querySelectorAll(".report-chip").forEach((c) => {
        c.classList.toggle("used", val.includes(c.dataset.word));
      });
    });

    document.getElementById("simReplyHintBtn").addEventListener("click", () => {
      document.getElementById("simReplyHintBox").classList.remove("hidden");
    });

    document.getElementById("simReplySubmit").addEventListener("click", () => {
      if (session.answeredCurrent) return;
      const val = ta.value.trim();
      const words = val ? val.split(/\s+/).length : 0;
      const matched = mission.replyKeywords.filter((k) => val.toLowerCase().includes(k.toLowerCase())).length;
      if (words < 7 || matched < 1) {
        alert("Lütfen en az 7 kelimelik kısa bir İngilizce yanıt yaz ve hedef kelimelerden en az birini kullan!");
        return;
      }
      session.answeredCurrent = true;
      ta.disabled = true;
      session.correctCount++;
      session.combo++;
      session.xpEarned += 15;
      playTone("correct");
      updateLessonTop();
      showFeedback(true, "Yöneticin Cevabını Beğendi!", `Örnek Profesyonel Yanıt: ${mission.replyTemplate}`);
    });
  }

  function renderSimReport(mission, body) {
    body.innerHTML = `
      ${renderSimStepper(5)}
      <div class="q-type-label" style="color:var(--green)">📝 Adım 5/5 — Kısa Olay Raporu Hazırla (Son Adım!)</div>
      <div class="case-box">
        <span class="case-tag">SOC INCIDENT REPORT • GÜN ${mission.day}</span>
        <div>${escapeHtml(mission.reportPrompt)}</div>
      </div>
      <div>
        <div style="font-size:0.84rem;color:var(--text-muted);margin-bottom:6px;font-weight:700">
          Raporunda bu terimleri kullan (yazdıkça yeşile döner):
        </div>
        <div class="report-chips">
          ${mission.reportKeywords
            .map((k) => `<span class="report-chip" data-word="${escapeHtml(k.toLowerCase())}">🎯 ${escapeHtml(k)}</span>`)
            .join("")}
        </div>
      </div>
      <div id="simRepHintBox" class="hint-box hidden">💡 <strong>Örnek Rapor Başlangıcı:</strong> "Incident Report: We detected ${escapeHtml(mission.reportKeywords[0])} activity in the logs and recommended immediate ${escapeHtml(mission.reportKeywords[mission.reportKeywords.length - 1])}..."</div>
      <textarea id="simRepTextarea" class="report-textarea" placeholder="Incident Report: ..."></textarea>
      <div class="type-hint-row">
        <button type="button" class="btn btn-ghost" id="simRepHintBtn">💡 Rapor İpucu</button>
        <button type="button" class="btn btn-primary" id="simRepSubmit">RAPORU TESLİM ET & GÖREVİ BİTİR</button>
      </div>
    `;

    const ta = document.getElementById("simRepTextarea");
    ta.addEventListener("input", () => {
      const val = ta.value.toLowerCase();
      body.querySelectorAll(".report-chip").forEach((c) => {
        c.classList.toggle("used", val.includes(c.dataset.word));
      });
    });

    document.getElementById("simRepHintBtn").addEventListener("click", () => {
      document.getElementById("simRepHintBox").classList.remove("hidden");
    });

    document.getElementById("simRepSubmit").addEventListener("click", () => {
      if (session.answeredCurrent) return;
      const val = ta.value.trim();
      const words = val ? val.split(/\s+/).length : 0;
      const matched = mission.reportKeywords.filter((k) => val.toLowerCase().includes(k.toLowerCase())).length;
      if (words < 10 || matched < 1) {
        alert("Lütfen en az 10 kelimelik kısa bir İngilizce olay raporu yaz ve hedef terimlerden en az birini kullan!");
        return;
      }
      session.answeredCurrent = true;
      ta.disabled = true;
      session.correctCount++;
      session.combo++;
      session.xpEarned += 20;
      playTone("correct");
      updateLessonTop();
      showFeedback(true, "🏆 Olay Raporu Onaylandı!", `Örnek Model Rapor: ${mission.modelReport}`);
    });
  }

  /* ---------------- VIEW 2: PRACTICE HUB ---------------- */
  function getDueTermIds() {
    return Object.keys(state.srs).filter((id) => TERMS_BY_ID[id] && isDueForSrs(id));
  }

  function getJourneyDueTermIds() {
    return Object.keys(state.srs).filter((id) => TERMS_BY_ID[id] && isDueForJourney(id));
  }

  function getLeechTermIds() {
    return Object.keys(state.srs).filter((id) => TERMS_BY_ID[id] && state.srs[id].leech);
  }

  function getCasePendingTermIds() {
    return Object.keys(state.learning).filter((id) => TERMS_BY_ID[id] && !state.mastered[id]);
  }

  function renderPracticeCounts() {
    const journeyDue = getJourneyDueTermIds().length;
    const dueCount = getDueTermIds().length;
    const caseCount = getCasePendingTermIds().length;
    const leechCount = getLeechTermIds().length;
    const favCount = state.favorites.length;

    document.getElementById("journeyDueDesc").textContent =
      journeyDue > 0
        ? `Bugün sıradaki aşamaya geçmeye hazır ${journeyDue} kelimen var! Farklı soru tipleriyle hafızanı güçlendir.`
        : "Her kelimeyi farklı günlerde 7 aşamayla (Tanışma → Anlam → Tersine → Boşluk → Dinleme → Konuşma → Olay Raporu) kalıcı öğren. Aşağıdan istediğin aşamayı hemen test edebilirsin!";

    document.getElementById("srsDueDesc").textContent =
      dueCount > 0
        ? `Şu an unutma eğrisine göre tekrar zamanı gelen ${dueCount} terim hazır!`
        : "Bugün zamanı gelen tekrar kartın yok; istersen yeni kartlarla SRS oturumu açabilirsin.";

    document.getElementById("casePendingDesc").textContent =
      caseCount > 0
        ? `Vaka onayı bekleyen ${caseCount} terim var. 2 cümlelik vakaları çözüp kalıcı "Öğrenildi" yap!`
        : "2 cümlelik gerçek SOC/Pentest vakalarıyla terimleri kalıcı olarak doğrula.";

    document.getElementById("leechCountDesc").textContent =
      leechCount > 0
        ? `Üst üste 3+ kez yanlış yaptığın ${leechCount} sık takılınan (Leech) terim var.`
        : "Harika! Şu an üst üste 3 kez takıldığın bir terim yok.";

    document.getElementById("favCountDesc").textContent =
      favCount > 0
        ? `Sözlükten yıldızladığın ${favCount} favori kelime hazır.`
        : "Sözlük veya Kartlar bölümünden yıldızladığın kelimeler burada toplanır.";
  }

  function startHeartRefill() {
    const pool = shuffle(DATA.terms.filter((t) => t.level === 1)).slice(0, 5);
    startLesson({ title: "Can Yenileme Pratiği", terms: pool, mode: "refill" });
  }

  function pickJourneySampleTerms(count = 5) {
    // Prefer high-impact terms with rich hand-crafted IPA & examples first!
    const featured = DATA.terms.filter((t) => STAGE_DATA.items[t.term.toLowerCase()] || STAGE_DATA.items[cleanCoreTerm(t.term).toLowerCase()]);
    const unmasteredFeatured = featured.filter((t) => !state.mastered[t.id]);
    const pool = unmasteredFeatured.length >= count ? unmasteredFeatured : DATA.terms.filter((t) => !state.mastered[t.id]);
    return shuffle(pool.length > 0 ? pool : DATA.terms).slice(0, count);
  }

  /* ---------------- VIEW 3: FLASHCARDS (3-BUTTON SRS) ---------------- */
  let fcDeck = [];
  let fcIndex = 0;

  function initFlashcards() {
    const unitId = document.getElementById("fcUnitSelect").value;
    const mode = document.getElementById("fcModeSelect").value;

    let pool = unitId === "all" ? DATA.terms.slice() : DATA.terms.filter((t) => t.unit === unitId);
    if (mode === "due") {
      const duePool = pool.filter((t) => isDueForSrs(t.id));
      pool = duePool.length > 0 ? duePool : pool.filter((t) => !state.mastered[t.id]).slice(0, 25);
    } else if (mode === "unmastered") {
      pool = pool.filter((t) => !state.mastered[t.id]);
    } else if (mode === "leech") {
      pool = pool.filter((t) => state.srs[t.id] && state.srs[t.id].leech);
    } else if (mode === "weak") {
      pool = pool.filter((t) => state.weak[t.id]);
    } else if (mode === "favorites") {
      pool = pool.filter((t) => state.favorites.includes(t.id));
    }

    fcDeck = pool;
    fcIndex = 0;
    renderFlashcard();
  }

  function renderFlashcard() {
    const card = document.getElementById("flashcard");
    card.classList.remove("flipped");
    const counter = document.getElementById("fcCounter");
    const srsPill = document.getElementById("fcSrsPill");

    if (fcDeck.length === 0) {
      counter.textContent = "0 / 0";
      srsPill.textContent = "Tamamlandı";
      document.getElementById("fcUnitBadge").textContent = "Tebrikler";
      document.getElementById("fcTerm").textContent = "Bu filtrede kart kalmadı!";
      document.getElementById("fcTr").textContent = "Başka bir ünite veya SRS filtresi seçebilirsin.";
      document.getElementById("fcDesc").textContent = "";
      document.getElementById("fcSource").textContent = "";
      return;
    }

    if (fcIndex >= fcDeck.length) fcIndex = 0;
    const t = fcDeck[fcIndex];
    const u = UNITS_BY_ID[t.unit];
    const rec = state.srs[t.id];

    counter.textContent = `${fcIndex + 1} / ${fcDeck.length}`;
    if (rec && rec.leech) srsPill.textContent = `🩸 Sık Takılınan (${rec.consecutiveFails}x hata)`;
    else if (state.mastered[t.id]) srsPill.textContent = `✅ Öğrenildi (${rec?.intervalDays || 3}g aralık)`;
    else if (rec && rec.intervalDays > 0) srsPill.textContent = `⏰ SRS Aralık: ${rec.intervalDays} gün`;
    else srsPill.textContent = `🎯 Aşama ${rec?.journeyStage || 1}/7`;

    document.getElementById("fcUnitBadge").textContent = `${u.icon} ${u.title}`;
    document.getElementById("fcTerm").textContent = t.term;
    document.getElementById("fcLevelBadge").textContent = `Seviye ${t.level} (${getLevelLabel(t.level)})`;
    document.getElementById("fcTr").textContent = t.tr;
    document.getElementById("fcDesc").textContent = state.memoryHooks[t.id]
      ? `${t.desc} (🧠 Notun: ${state.memoryHooks[t.id]})`
      : t.desc;
    document.getElementById("fcSource").textContent = `Kaynak: ${t.source}`;

    const nextEasyDays = getNextEasyDays(t.id);
    document.getElementById("fcEasyNextLabel").textContent = `${nextEasyDays} gün sonra (3)`;

    const isFav = state.favorites.includes(t.id);
    document.getElementById("fcFavBtn").textContent = isFav ? "⭐ Favoride" : "☆ Favori";
  }

  function handleSrsChoice(choice) {
    if (!fcDeck[fcIndex]) return;
    const t = fcDeck[fcIndex];
    const rec = getSrs(t.id);

    if (choice === "forgot") {
      const triggeredLeech = registerFailure(t);
      playTone("wrong");
      const insertPos = Math.min(fcDeck.length, fcIndex + 4);
      fcDeck.splice(insertPos, 0, t);
      fcIndex += 1;
      renderFlashcard();
      if (triggeredLeech) openLeechModal(t, true);
      return;
    }

    if (choice === "hard") {
      rec.consecutiveFails = 0;
      rec.stage = 1;
      rec.intervalDays = 1;
      rec.nextReviewAt = Date.now() + 1 * DAY_MS;
      if (!state.mastered[t.id]) state.learning[t.id] = true;
      saveState();
      addXp(2);
      playTone("correct");
      fcIndex += 1;
      renderFlashcard();
      return;
    }

    if (choice === "easy") {
      const days = getNextEasyDays(t.id);
      rec.consecutiveFails = 0;
      rec.stage = days === 3 ? 2 : days === 7 ? 3 : 4;
      rec.intervalDays = days;
      rec.nextReviewAt = Date.now() + days * DAY_MS;
      delete state.weak[t.id];
      if (!state.mastered[t.id]) state.learning[t.id] = true;
      saveState();
      addXp(3);
      playTone("correct");
      fcIndex += 1;
      renderFlashcard();
    }
  }

  /* ---------------- VIEW 4: DICTIONARY ---------------- */
  let dictPage = 1;
  const DICT_PER_PAGE = 40;

  function renderDictionary() {
    const q = document.getElementById("dictSearch").value.trim().toLowerCase();
    const unitId = document.getElementById("dictUnitSelect").value;
    const status = document.getElementById("dictStatusSelect").value;

    let filtered = DATA.terms;
    if (unitId !== "all") filtered = filtered.filter((t) => t.unit === unitId);
    if (status === "mastered") filtered = filtered.filter((t) => state.mastered[t.id]);
    else if (status === "learning") filtered = filtered.filter((t) => state.learning[t.id] && !state.mastered[t.id]);
    else if (status === "unmastered") filtered = filtered.filter((t) => !state.mastered[t.id] && !state.learning[t.id]);
    else if (status === "leech") filtered = filtered.filter((t) => state.srs[t.id] && state.srs[t.id].leech);
    else if (status === "weak") filtered = filtered.filter((t) => state.weak[t.id]);
    else if (status === "favorites") filtered = filtered.filter((t) => state.favorites.includes(t.id));

    if (q) {
      filtered = filtered.filter(
        (t) =>
          t.term.toLowerCase().includes(q) ||
          t.tr.toLowerCase().includes(q) ||
          t.desc.toLowerCase().includes(q)
      );
    }

    const totalPages = Math.max(1, Math.ceil(filtered.length / DICT_PER_PAGE));
    if (dictPage > totalPages) dictPage = 1;
    const slice = filtered.slice((dictPage - 1) * DICT_PER_PAGE, dictPage * DICT_PER_PAGE);

    document.getElementById("dictMeta").textContent = `${filtered.length} terim bulundu (Sayfa ${dictPage}/${totalPages})`;

    const list = document.getElementById("dictList");
    list.innerHTML = slice
      .map((t) => {
        const u = UNITS_BY_ID[t.unit];
        const rec = state.srs[t.id];
        const isMastered = Boolean(state.mastered[t.id]);
        const isLearning = Boolean(state.learning[t.id] && !isMastered);
        const isLeech = Boolean(rec && rec.leech);
        const isFav = state.favorites.includes(t.id);
        const rowClass = isLeech ? "leech" : isMastered ? "mastered" : isLearning ? "learning" : "";
        const badge = isLeech ? "🩸" : isMastered ? "✅" : isLearning ? "🔍" : "";
        const stageLabel = rec && rec.journeyStage ? `Aşama ${Math.min(7, rec.journeyStage)}/7` : "Aşama 1/7";
        return `
          <div class="dict-item ${rowClass}">
            <div class="dict-item-main">
              <h4>${escapeHtml(t.term)} ${badge ? `<span>${badge}</span>` : ""}</h4>
              <div class="dict-tr">${escapeHtml(t.tr)}</div>
              <div class="dict-desc">${escapeHtml(t.desc)}</div>
              <div class="dict-tags">
                <span class="mini-tag">${u.icon} ${escapeHtml(u.title)}</span>
                <span class="mini-tag">${getLevelLabel(t.level)}</span>
                <span class="mini-tag">🎯 ${stageLabel}</span>
                <span class="mini-tag">${escapeHtml(t.source)}</span>
              </div>
            </div>
            <div class="dict-item-actions">
              <button class="icon-btn" data-analogy="${t.id}" title="Benzetme & Karşılaştırma">💡</button>
              <button class="icon-btn" data-speak="${escapeHtml(t.term)}" title="Telaffuz">🔊</button>
              <button class="icon-btn ${isFav ? "active" : ""}" data-fav="${t.id}" title="Favori">${isFav ? "⭐" : "☆"}</button>
            </div>
          </div>
        `;
      })
      .join("");

    list.querySelectorAll("[data-analogy]").forEach((b) => {
      b.addEventListener("click", () => {
        const term = TERMS_BY_ID[b.dataset.analogy];
        if (term) openLeechModal(term, false);
      });
    });
    list.querySelectorAll("[data-speak]").forEach((b) => {
      b.addEventListener("click", () => speakEnglish(b.dataset.speak));
    });
    list.querySelectorAll("[data-fav]").forEach((b) => {
      b.addEventListener("click", () => {
        toggleFavorite(b.dataset.fav);
        renderDictionary();
      });
    });

    const pag = document.getElementById("dictPagination");
    pag.innerHTML = "";
    if (totalPages > 1) {
      const prev = document.createElement("button");
      prev.className = "btn btn-ghost";
      prev.textContent = "← Önceki";
      prev.disabled = dictPage <= 1;
      prev.onclick = () => {
        dictPage--;
        renderDictionary();
        window.scrollTo({ top: 0, behavior: "smooth" });
      };

      const next = document.createElement("button");
      next.className = "btn btn-ghost";
      next.textContent = "Sonraki →";
      next.disabled = dictPage >= totalPages;
      next.onclick = () => {
        dictPage++;
        renderDictionary();
        window.scrollTo({ top: 0, behavior: "smooth" });
      };

      pag.appendChild(prev);
      pag.appendChild(next);
    }
  }

  /* ---------------- VIEW 5: PROFILE ---------------- */
  function renderProfile() {
    const masteredCount = Object.keys(state.mastered).length;
    const acc = state.totalAnswered > 0 ? Math.round((state.totalCorrect / state.totalAnswered) * 100) : 0;

    document.getElementById("profMastered").textContent = `${masteredCount} / ${DATA.totalTerms}`;
    document.getElementById("profXp").textContent = state.xp;
    document.getElementById("profStreak").textContent = state.streak;
    document.getElementById("profAccuracy").textContent = `%${acc}`;

    document.getElementById("toggleInfiniteHearts").checked = state.infiniteHearts;
    document.getElementById("toggleSound").checked = state.sound;

    const list = document.getElementById("unitStatsList");
    list.innerHTML = DATA.units
      .map((u) => {
        const terms = DATA.terms.filter((t) => t.unit === u.id);
        const done = terms.filter((t) => state.mastered[t.id]).length;
        const pct = Math.round((done / Math.max(1, terms.length)) * 100);
        return `
          <div class="unit-stat-row">
            <div class="unit-stat-head">
              <span>${u.icon} ${escapeHtml(u.title)}</span>
              <span>${done}/${terms.length} (%${pct})</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width:${pct}%;background:${u.color}"></div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  /* ---------------- EVENT BINDINGS ---------------- */
  function initEvents() {
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.view));
    });

    const rankPill = document.getElementById("statRankPill");
    if (rankPill) {
      rankPill.style.cursor = "pointer";
      rankPill.addEventListener("click", () => switchView("career"));
    }

    const renameBtn = document.getElementById("btnRenamePlayer");
    if (renameBtn) {
      renameBtn.addEventListener("click", () => {
        const nextName = prompt("Simülasyonda yöneticilerinin sana nasıl hitap etmesini istersin?", state.playerName);
        if (nextName && nextName.trim()) {
          state.playerName = nextName.trim();
          saveState();
          renderCareerView();
        }
      });
    }

    document.getElementById("themeToggle").addEventListener("click", () => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      saveState();
      applyTheme();
    });

    document.getElementById("unitJumpSelect").addEventListener("change", renderLearnView);

    document.querySelectorAll("#levelFilterGroup .pill").forEach((p) => {
      p.addEventListener("click", () => {
        document.querySelectorAll("#levelFilterGroup .pill").forEach((x) => x.classList.remove("active"));
        p.classList.add("active");
        learnLevelFilter = p.dataset.level;
        renderLearnView();
      });
    });

    // Lesson modal controls
    document.getElementById("lessonCloseBtn").addEventListener("click", () => {
      if (confirm("Dersten çıkmak istediğine emin misin? Bu dersteki kalan sorular kaybolacak.")) {
        closeLesson();
      }
    });
    document.getElementById("feedbackNextBtn").addEventListener("click", nextQuestion);

    // Leech Modal controls
    document.getElementById("leechCloseBtn").addEventListener("click", closeLeechModal);
    document.getElementById("leechOkBtn").addEventListener("click", closeLeechModal);
    document.getElementById("leechTestCaseBtn").addEventListener("click", () => {
      const t = currentLeechTerm;
      closeLeechModal();
      if (t) {
        startLesson({
          title: `Vaka Testi: ${t.term}`,
          terms: [t],
          mode: "case",
        });
      }
    });

    // 7-Stage Journey controls
    document.getElementById("btnStartJourney").addEventListener("click", () => {
      const dueIds = getJourneyDueTermIds();
      const terms =
        dueIds.length > 0
          ? shuffle(dueIds.map((id) => TERMS_BY_ID[id])).slice(0, 6)
          : pickJourneySampleTerms(5);
      startLesson({
        title: dueIds.length > 0 ? "Bugünkü 7 Aşamalı Görevler" : "7 Aşamalı Yolculuk — Aşama 1 (Tanışma)",
        terms,
        mode: "journey",
      });
    });

    document.querySelectorAll("#stageDirectPills .stage-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        const sNum = Number(pill.dataset.stage);
        const terms = pickJourneySampleTerms(sNum === 7 ? 2 : 5);
        startLesson({
          title: `Aşama ${sNum} — ${STAGE_NAMES[sNum]} Pratiği`,
          terms,
          mode: "journey",
          forcedStage: sNum,
        });
      });
    });

    // Practice Hub buttons
    document.getElementById("btnSrsReview").addEventListener("click", () => {
      document.getElementById("fcModeSelect").value = "due";
      switchView("flashcards");
    });

    document.getElementById("btnCaseGate").addEventListener("click", () => {
      const pendingIds = getCasePendingTermIds();
      const pool =
        pendingIds.length > 0
          ? shuffle(pendingIds.map((id) => TERMS_BY_ID[id])).slice(0, 10)
          : shuffle(DATA.terms.filter((t) => !state.mastered[t.id])).slice(0, 10);
      startLesson({ title: "Bağlamsal Vaka Onayı (Öğrenildi Kapısı)", terms: pool, mode: "case" });
    });

    document.getElementById("btnLeechPractice").addEventListener("click", () => {
      const leechIds = getLeechTermIds();
      if (leechIds.length === 0) {
        alert("Harika! Şu an üst üste 3 kez takıldığın (Leech) bir kelime yok.");
        return;
      }
      openLeechModal(TERMS_BY_ID[leechIds[0]], false);
    });

    document.getElementById("btnExamMode").addEventListener("click", () => {
      const coreUnits = new Set([
        "soc-siem",
        "ag-telekom",
        "pentest-saldiri",
        "web-api-guvenligi",
        "windows-ad",
        "arac-mesleki-ingilizce",
        "rapor-cve-ingilizce",
      ]);
      const pool = shuffle(DATA.terms.filter((t) => coreUnits.has(t.unit))).slice(0, 20);
      startLesson({ title: "Türk Telekom & SOC Karma Sınavı (20 Soru)", terms: pool, mode: "exam" });
    });

    document.getElementById("btnReportDrill").addEventListener("click", () => {
      const drillUnits = new Set(["rapor-cve-ingilizce", "uygulama-arayuz-fiiller", "arac-mesleki-ingilizce"]);
      const pool = shuffle(DATA.terms.filter((t) => drillUnits.has(t.unit))).slice(0, 15);
      startLesson({ title: "Rapor & Uygulama İngilizcesi Hızlı Tur", terms: pool, mode: "lesson" });
    });

    document.getElementById("btnQuickMatch").addEventListener("click", () => {
      const pool = shuffle(DATA.terms).slice(0, 15);
      startLesson({ title: "Hızlı Eşleştirme (3 Tur)", terms: pool, mode: "match" });
    });

    document.getElementById("btnFavPractice").addEventListener("click", () => {
      const pool = state.favorites.map((id) => TERMS_BY_ID[id]).filter(Boolean);
      if (pool.length === 0) {
        alert("Henüz favori kelimen yok. Sözlükten veya Kartlar'dan yıldızlayarak ekleyebilirsin!");
        return;
      }
      startLesson({ title: "Favori Kelimelerim", terms: shuffle(pool).slice(0, 15), mode: "lesson" });
    });

    document.getElementById("btnRefillHearts").addEventListener("click", startHeartRefill);

    // Flashcards (3-button SRS)
    document.getElementById("fcUnitSelect").addEventListener("change", initFlashcards);
    document.getElementById("fcModeSelect").addEventListener("change", initFlashcards);
    document.getElementById("fcShuffleBtn").addEventListener("click", () => {
      fcDeck = shuffle(fcDeck);
      fcIndex = 0;
      renderFlashcard();
    });
    document.getElementById("flashcard").addEventListener("click", (e) => {
      if (e.target.closest("#fcSpeakBtn")) return;
      document.getElementById("flashcard").classList.toggle("flipped");
    });
    document.getElementById("fcSpeakBtn").addEventListener("click", (e) => {
      e.stopPropagation();
      if (fcDeck[fcIndex]) speakEnglish(fcDeck[fcIndex].term);
    });
    document.getElementById("fcForgotBtn").addEventListener("click", () => handleSrsChoice("forgot"));
    document.getElementById("fcHardBtn").addEventListener("click", () => handleSrsChoice("hard"));
    document.getElementById("fcEasyBtn").addEventListener("click", () => handleSrsChoice("easy"));
    document.getElementById("fcFavBtn").addEventListener("click", () => {
      if (!fcDeck[fcIndex]) return;
      toggleFavorite(fcDeck[fcIndex].id);
      renderFlashcard();
    });
    document.getElementById("fcAnalogyBtn").addEventListener("click", () => {
      if (!fcDeck[fcIndex]) return;
      openLeechModal(fcDeck[fcIndex], false);
    });

    // Dictionary
    document.getElementById("dictSearch").addEventListener("input", () => {
      dictPage = 1;
      renderDictionary();
    });
    document.getElementById("dictUnitSelect").addEventListener("change", () => {
      dictPage = 1;
      renderDictionary();
    });
    document.getElementById("dictStatusSelect").addEventListener("change", () => {
      dictPage = 1;
      renderDictionary();
    });

    // Profile settings & backup
    document.getElementById("toggleInfiniteHearts").addEventListener("change", (e) => {
      state.infiniteHearts = e.target.checked;
      saveState();
      renderStats();
    });
    document.getElementById("toggleSound").addEventListener("change", (e) => {
      state.sound = e.target.checked;
      saveState();
    });
    document.getElementById("btnExportProgress").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `siberlingo-yedek-${todayStr()}.json`;
      a.click();
      URL.revokeObjectURL(url);
    });
    document.getElementById("inputImportProgress").addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const imported = JSON.parse(reader.result);
          state = { ...defaultState(), ...imported };
          saveState();
          applyTheme();
          renderStats();
          renderProfile();
          alert("Yedek başarıyla yüklendi!");
        } catch {
          alert("Geçersiz yedek dosyası.");
        }
      };
      reader.readAsText(file);
    });
    document.getElementById("btnResetProgress").addEventListener("click", () => {
      if (confirm("Tüm XP, seri ve öğrenme ilerlemen sıfırlanacak. Emin misin?")) {
        state = defaultState();
        saveState();
        applyTheme();
        renderStats();
        renderProfile();
        renderLearnView();
      }
    });

    // Keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      if (!document.getElementById("leechModal").classList.contains("hidden")) {
        if (e.key === "Escape") closeLeechModal();
        return;
      }

      if (session) {
        if (session.answeredCurrent && e.key === "Enter" && document.activeElement.tagName !== "TEXTAREA") {
          e.preventDefault();
          nextQuestion();
          return;
        }
        if (!session.answeredCurrent && ["1", "2", "3", "4"].includes(e.key)) {
          if (document.activeElement.tagName !== "INPUT" && document.activeElement.tagName !== "TEXTAREA") {
            const btn = document.querySelector(`.option-btn[data-key="${e.key}"]`);
            if (btn) btn.click();
          }
        }
        return;
      }

      const fcActive = document.getElementById("view-flashcards").classList.contains("active");
      if (fcActive && document.activeElement.tagName !== "INPUT" && document.activeElement.tagName !== "TEXTAREA") {
        if (e.code === "Space") {
          e.preventDefault();
          document.getElementById("flashcard").classList.toggle("flipped");
        } else if (e.key === "1") {
          handleSrsChoice("forgot");
        } else if (e.key === "2") {
          handleSrsChoice("hard");
        } else if (e.key === "3") {
          handleSrsChoice("easy");
        }
      }
    });
  }

  /* ---------------- BOOT ---------------- */
  applyTheme();
  populateUnitSelects();
  renderStats();
  renderLearnView();
  renderCareerView();
  renderPracticeCounts();
  initEvents();
})();
