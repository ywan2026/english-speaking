(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const B = window.Backend;
  const { render, decorate, esc } = window.SlideRender;
  const cfg = window.APP_CONFIG || {};
  const SLIDES = window.SLIDES;
  decorate(SLIDES);
  const TOTAL = SLIDES.length;
  const W = 1280, H = 720;

  /* ───────── 상태 ───────── */
  const store = {
    get: (k, d) => { try { const v = localStorage.getItem("lec:" + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set: (k, v) => { try { localStorage.setItem("lec:" + k, JSON.stringify(v)); } catch {} },
  };
  let me = null;
  let cur = 0;
  let live = store.get("live", true);
  let appState = { slide: 0, pinned: null, board: false, distributed: false, dist_jarana: false, timer_end: null };
  const messages = new Map();
  const reactions = new Map(); // msgId -> Set(pid)
  let people = [];
  let chatOpen = store.get("chatOpen", window.innerWidth > 900);
  let unread = 0;
  let boardDismissed = false;

  /* ───────── 유틸 ───────── */
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() :
    "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => { const r = (Math.random() * 16) | 0; return (c === "x" ? r : (r & 0x3) | 0x8).toString(16); }));
  function toast(text, kind = "") {
    const el = document.createElement("div");
    el.className = "toast " + kind;
    el.textContent = text;
    $("#toasts").appendChild(el);
    setTimeout(() => el.classList.add("out"), 2800);
    setTimeout(() => el.remove(), 3300);
  }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); }
    catch {
      const t = document.createElement("textarea"); t.value = text; document.body.appendChild(t); t.select();
      document.execCommand("copy"); t.remove();
    }
    toast("복사했어요");
  }
  const fmtTime = (iso) => { const d = new Date(iso); return d.toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" }); };
  const errMsg = (e) => (e && (e.message || e.error_description)) || String(e);

  /* ───────── 시트(모달) ───────── */
  let openSheetEl = null;
  function openSheet(id, { lock = false } = {}) {
    closeSheet();
    openSheetEl = $("#" + id);
    openSheetEl.classList.add("open");
    $("#sheetBack").classList.remove("hidden");
    $("#sheetBack").dataset.lock = lock ? "1" : "";
  }
  function closeSheet() {
    if (!openSheetEl) return;
    openSheetEl.classList.remove("open");
    $("#sheetBack").classList.add("hidden");
    openSheetEl = null;
  }
  $("#sheetBack").addEventListener("click", () => { if (!$("#sheetBack").dataset.lock) closeSheet(); });
  $$("[data-close]").forEach((b) => b.addEventListener("click", closeSheet));

  /* ───────── 슬라이드 ───────── */
  function fit() {
    const wrap = $("#stageWrap");
    const scale = Math.min(wrap.clientWidth / W, wrap.clientHeight / H);
    const st = $("#stage");
    st.style.transform = `translate(-50%, -50%) scale(${scale})`;
  }
  window.addEventListener("resize", fit);
  new ResizeObserver(fit).observe($("#stageWrap"));

  function sectionOf(i) {
    for (let k = i; k >= 0; k--) if (SLIDES[k].layout === "section") return SLIDES[k];
    return null;
  }

  function renderStage() {
    const s = SLIDES[cur];
    $("#stage").innerHTML = render(s, cur, TOTAL);
    bindSlideWidgets($("#stage"));
    $("#pageNow").textContent = cur + 1;
    $("#pageTotal").textContent = TOTAL;
    const sec = sectionOf(cur);
    $("#toolSec").textContent = sec ? `${sec.num} ${String(sec.title).replace(/\n/g, " ")}` : "";
    $("#tbTitle").textContent = `강의자료 — ${cur + 1} / ${TOTAL}`;
    $("#btnPrev").disabled = cur === 0;
    $("#btnNext").disabled = cur === TOTAL - 1;
    updateHostTools();
    updateFollowHint();
    fit();
  }

  function openStepTip(key) {
    const [i, k] = key.split(":").map(Number);
    const tp = ((SLIDES[cur].stepTips || {})[i] || [])[k];
    if (!tp) return;
    const { esc, rich } = window.SlideRender;
    let h = `<h2>💡 ${esc(tp.title || tp.label)}</h2>`;
    if (tp.code) h += `<div class="tip-code"><button class="tip-copy">복사</button><pre>${esc(tp.code)}</pre></div>`;
    if (tp.steps) h += `<ol class="tip-steps">${tp.steps.map((st) => `<li><b>${esc(st.title)}</b> ${rich(st.text)}</li>`).join("")}</ol>`;
    if (tp.rows) h += `<table><thead><tr>${tp.head.map((x) => `<th>${rich(x)}</th>`).join("")}</tr></thead><tbody>${tp.rows.map((r) => `<tr>${r.map((c) => `<td>${rich(typeof c === "string" ? c : c.text)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    if (tp.note) h += `<p class="ex-note">${rich(tp.note)}</p>`;
    $("#exampleTitle").textContent = tp.label;
    const body = $("#exampleBody");
    body.innerHTML = h;
    const cb = $(".tip-copy", body);
    if (cb) cb.addEventListener("click", () => { copy(tp.code); cb.textContent = "복사됨 ✓"; setTimeout(() => (cb.textContent = "복사"), 1500); });
    $("#sheetExample").classList.remove("tall");
    openSheet("sheetExample");
  }

  function bindSlideWidgets(root) {
    $$(".copy-btn", root).forEach((b) => b.addEventListener("click", () => copy(b.dataset.copy)));
    $$("[data-flip]", root).forEach((el) => {
      const t = () => el.classList.toggle("flipped");
      el.addEventListener("click", t);
      el.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.stopPropagation(); t(); } });
    });
    $$("[data-action]", root).forEach((b) => b.addEventListener("click", () => doAction(b.dataset.action)));
    $$("img[data-zoom]", root).forEach((im) => im.addEventListener("click", () => {
      $("#exampleTitle").textContent = im.closest("figure")?.querySelector("figcaption")?.textContent || "크게 보기";
      $("#exampleBody").innerHTML = `<img class="zoom-img" src="${im.getAttribute("src")}" alt="">`;
      $("#sheetExample").classList.add("tall");
      openSheet("sheetExample");
    }));
    $$("[data-zoom-src]", root).forEach((bt) => bt.addEventListener("click", (e) => {
      e.stopPropagation();
      $("#exampleTitle").textContent = bt.dataset.zoomLabel || "크게 보기";
      $("#exampleBody").innerHTML = `<img class="zoom-img" src="${bt.dataset.zoomSrc}" alt="">`;
      $("#sheetExample").classList.add("tall");
      openSheet("sheetExample");
    }));
    $$("[data-tip]", root).forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); openStepTip(b.dataset.tip); }));
    fillAccountWidgets(root);
    fixPhotos(root);
    $$(".worksheet", root).forEach(bindWorksheet);
    $$(".ws-timer", root).forEach(bindSlideTimer);
    tidy(root);
    document.fonts?.ready.then(() => tidy(root));
  }

  /* ───────── 줄바꿈 다듬기: 마지막 줄이 짧게 넘어가면 자간을 조금 줄여 한 줄로 ───────── */
  const TIDY_SEL = [".card-text", ".card-title", ".s-note", ".footnote", ".step-text", ".step-ex", ".cmp li", ".checklist li > span:last-child",
    ".slide td", ".lead", ".tip", ".sec-sub", ".co-col span", ".bullets li", ".cs-hint", ".br-next p", ".pf-group li", ".flip-back > div",
    ".ag-title", ".st-small", ".cs-q", ".fchip b", ".dual-q", ".cb-note", ".s-title"].join(",");
  function tidy(root) {
    $$(TIDY_SEL, root).forEach((el) => {
      el.style.letterSpacing = "";
      const h = el.offsetHeight;
      if (!h) return;
      const cs = getComputedStyle(el);
      const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.45;
      if (h < lh * 1.6) return; // 한 줄
      for (const ls of [-0.01, -0.02, -0.03, -0.04]) {
        el.style.letterSpacing = ls + "em";
        if (el.offsetHeight <= h - lh * 0.6) return;
      }
      el.style.letterSpacing = "";
    });
  }
  function fixPhotos(root) {
    $$(".pf-photo img", root).forEach((img) => {
      const swap = () => { const d = document.createElement("div"); d.className = "pf-ph"; d.innerHTML = "👤<span>사진</span>"; img.replaceWith(d); };
      if (!img.getAttribute("src")) return swap();
      if (img.complete && !img.naturalWidth) swap(); else img.addEventListener("error", swap, { once: true });
    });
  }

  /* ───────── 슬라이드 속 타이머 (강의자가 시작하면 모두에게 동기화) ───────── */
  const timerRunning = () => appState.timer_end && new Date(appState.timer_end) > new Date();
  function bindSlideTimer(el) {
    let sel = Number(store.get("tsel:" + cur, el.dataset.timer)) || 5;
    const draw = () => {
      const t = $("[data-t]", el), go = $("[data-tgo]", el);
      if (timerRunning()) {
        const left = Math.max(0, Math.round((new Date(appState.timer_end) - Date.now()) / 1000));
        t.textContent = `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`;
        el.classList.add("run"); el.classList.toggle("low", left <= 60); go.textContent = "정지";
      } else if (appState.timer_end && new Date(appState.timer_end) <= new Date() && Date.now() - new Date(appState.timer_end) < 300000) {
        t.textContent = "시간 종료"; el.classList.remove("run"); el.classList.add("low"); go.textContent = "시작";
      } else {
        t.textContent = `${String(sel).padStart(2, "0")}:00`; el.classList.remove("run", "low"); go.textContent = "시작";
      }
    };
    el._draw = draw;
    $$("[data-tm]", el).forEach((b) => b.addEventListener("click", () => {
      const d = Number(b.dataset.tm);
      if (timerRunning() && me?.host) {
        const left = Math.ceil((new Date(appState.timer_end) - Date.now()) / 60000);
        B.setState(me.pw, { timerMinutes: Math.max(1, left + d) });
      } else {
        sel = Math.min(60, Math.max(1, sel + d)); store.set("tsel:" + cur, sel); draw();
      }
    }));
    $("[data-tgo]", el).addEventListener("click", () => {
      if (!me?.host) { toast("타이머는 강의자가 시작해요"); return; }
      if (timerRunning()) B.setState(me.pw, { clearTimer: true });
      else B.setState(me.pw, { timerMinutes: sel });
    });
    draw();
  }

  /* ───────── 설계 실습(워크시트) ───────── */
  function bindWorksheet(ws) {
    const key = "ws:" + ws.dataset.ws;
    const st = store.get(key, null) || {};
    const rowsBox = $("[data-ws-rows]", ws);
    const save = () => {
      const data = {
        stds: $$(".ws-std.on", ws).map((b) => b.dataset.code),
        topic: $('[data-ws-f="topic"]', ws).value,
        criteria: $('[data-ws-f="criteria"]', ws).value,
        rows: $$("tr", rowsBox).map((tr) => $$("[data-ws-c]", tr).map((i) => i.value)),
      };
      store.set(key, data);
      total();
      return data;
    };
    const total = () => {
      const sum = $$("tr", rowsBox).reduce((a, tr) => a + (parseFloat($(".pt", tr)?.value) || 0), 0);
      $("[data-ws-total]", ws).textContent = `총 ${sum}점`;
    };
    const renderPicked = () => {
      const on = $$(".ws-std.on", ws);
      $("[data-ws-picked]", ws).innerHTML = on.length
        ? on.map((b) => `<span class="ws-pick" data-code="${b.dataset.code}"><code>${b.dataset.code}</code>${esc(b.dataset.text)} <i>✕</i></span>`).join("")
        : '<span class="ws-ph">도움말을 눌러 성취기준을 골라 주세요</span>';
    };
    const addRow = (vals = ["", "", "", "", ""]) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td><input data-ws-c></td><td><input data-ws-c class="pt"></td><td><textarea data-ws-c rows="2"></textarea></td><td><textarea data-ws-c rows="2"></textarea></td><td><textarea data-ws-c rows="2"></textarea></td>`;
      $$("[data-ws-c]", tr).forEach((i, k) => (i.value = vals[k] || ""));
      rowsBox.appendChild(tr);
    };
    // 복원
    if (st.rows) { rowsBox.innerHTML = ""; st.rows.forEach(addRow); }
    (st.stds || []).forEach((c) => $(`.ws-std[data-code="${c}"]`, ws)?.classList.add("on"));
    if (st.topic) $('[data-ws-f="topic"]', ws).value = st.topic;
    if (st.criteria) $('[data-ws-f="criteria"]', ws).value = st.criteria;
    renderPicked(); total();

    ws.addEventListener("input", save);
    $("[data-ws-help]", ws).addEventListener("click", () => $("[data-ws-list]", ws).classList.toggle("hidden"));
    $$(".ws-std", ws).forEach((b) => b.addEventListener("click", () => { b.classList.toggle("on"); renderPicked(); save(); }));
    $("[data-ws-picked]", ws).addEventListener("click", (e) => {
      const p = e.target.closest(".ws-pick"); if (!p) return;
      $(`.ws-std[data-code="${p.dataset.code}"]`, ws)?.classList.remove("on"); renderPicked(); save();
    });
    $("[data-ws-add]", ws).addEventListener("click", () => { if ($$("tr", rowsBox).length < 6) { addRow(); save(); } });
    $("[data-ws-done]", ws).addEventListener("click", async () => {
      const d = save();
      const msg = $("[data-ws-msg]", ws);
      if (!d.stds.length || !d.topic.trim()) { msg.textContent = "성취기준과 주제를 먼저 정해 주세요."; msg.classList.add("err"); return; }
      const stdText = d.stds.map((c) => `[${c}] ${$(`.ws-std[data-code="${c}"]`, ws).dataset.text}`).join("\n");
      const rubric = d.rows.filter((r) => r[0].trim()).map((r) => `• ${r[0]} (${r[1] || "?"}점)\n  상: ${r[2] || "-"}\n  중: ${r[3] || "-"}\n  하: ${r[4] || "-"}`).join("\n");
      const sum = d.rows.reduce((a, r) => a + (parseFloat(r[1]) || 0), 0);
      let body = `📝 [설계 실습] ${ws.dataset.ws}\n\n① 성취기준\n${stdText}\n\n② 주제: ${d.topic.trim()}\n\n③ 평가기준\n${d.criteria.trim() || "-"}\n\n④⑤ 평가 요소와 루브릭 (총 ${sum}점)\n${rubric}`;
      if (body.length > 4000) body = body.slice(0, 3990) + "…";
      try { await B.sendMessage(body); msg.textContent = "채팅에 공유했어요!"; msg.classList.remove("err"); toast("설계 결과를 채팅에 공유했어요"); setChatOpen(true); }
      catch (err) { msg.textContent = "공유 실패: " + errMsg(err); msg.classList.add("err"); }
    });
  }

  let broadcastTimer = null;
  function go(n, { remote = false } = {}) {
    n = Math.max(0, Math.min(TOTAL - 1, n));
    if (!remote && !me?.host && live) {
      // 청중이 직접 이동하면 실시간 강의를 끔
      setLive(false);
      toast("실시간 강의를 껐어요. 자유롭게 이동할 수 있어요.");
    }
    if (n === cur && $("#stage").innerHTML) return;
    cur = n;
    renderStage();
    if (me?.host && live && !remote) {
      clearTimeout(broadcastTimer);
      broadcastTimer = setTimeout(() => B.setState(me.pw, { slide: cur }).catch((e) => toast("이동 전송 실패: " + errMsg(e), "err")), 120);
    }
  }

  function setLive(v) {
    live = v;
    store.set("live", v);
    $("#liveToggle").checked = v;
    $("#liveState").textContent = v ? "ON" : "OFF";
    document.body.classList.toggle("live-off", !v);
    if (v) {
      if (me?.host) B.setState(me.pw, { slide: cur }).catch(() => {});
      else go(appState.slide, { remote: true });
      boardDismissed = false;
      updateBoard();
    }
    updateFollowHint();
  }
  $("#liveToggle").addEventListener("change", (e) => setLive(e.target.checked));

  function updateFollowHint() {
    const show = !me?.host && !live;
    $("#followHint").classList.toggle("hidden", !show);
    $("#hostPos").textContent = (appState.slide || 0) + 1;
  }
  $("#btnGoHost").addEventListener("click", () => setLive(true));

  $("#btnPrev").addEventListener("click", () => go(cur - 1));
  $("#btnNext").addEventListener("click", () => go(cur + 1));
  document.addEventListener("keydown", (e) => {
    if (["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) return;
    if (openSheetEl) { if (e.key === "Escape" && !$("#sheetBack").dataset.lock) closeSheet(); return; }
    if (["ArrowRight", "PageDown", " "].includes(e.key)) { e.preventDefault(); go(cur + 1); }
    if (["ArrowLeft", "PageUp"].includes(e.key)) { e.preventDefault(); go(cur - 1); }
    if (e.key === "Home") go(0);
    if (e.key === "End") go(TOTAL - 1);
  });
  // 스와이프
  let tx0 = null;
  $("#stageWrap").addEventListener("touchstart", (e) => { tx0 = e.touches[0].clientX; }, { passive: true });
  $("#stageWrap").addEventListener("touchend", (e) => {
    if (tx0 == null) return;
    const dx = e.changedTouches[0].clientX - tx0; tx0 = null;
    if (Math.abs(dx) > 60) go(cur + (dx < 0 ? 1 : -1));
  });

  /* ───────── 강의자 도구 ───────── */
  function updateHostTools() {
    if (!me?.host) return;
    const s = SLIDES[cur];
    const pin = $("#btnPin");
    pin.classList.toggle("hidden", !s.chatPrompt);
    pin.classList.toggle("on", !!s.chatPrompt && appState.pinned === s.chatPrompt);
    pin.textContent = appState.pinned === s.chatPrompt ? "📌 고정됨" : "📌 질문 고정";
    const t = $("#btnTimer");
    const running = appState.timer_end && new Date(appState.timer_end) > new Date();
    t.classList.toggle("hidden", !(s.minutes || running));
    t.textContent = running ? "⏹ 타이머 끝내기" : `⏱ ${s.minutes}분 타이머`;
    t.classList.toggle("on", !!running);
    $("#btnBoard").classList.toggle("on", !!appState.board);
  }
  $("#btnPin").addEventListener("click", () => {
    const s = SLIDES[cur];
    if (appState.pinned === s.chatPrompt) B.setState(me.pw, { clearPin: true });
    else B.setState(me.pw, { pinned: s.chatPrompt });
  });
  $("#btnUnpin").addEventListener("click", () => B.setState(me.pw, { clearPin: true }));
  $("#btnTimer").addEventListener("click", () => {
    const running = appState.timer_end && new Date(appState.timer_end) > new Date();
    if (running) B.setState(me.pw, { clearTimer: true });
    else B.setState(me.pw, { timerMinutes: SLIDES[cur].minutes });
  });
  $("#btnBoard").addEventListener("click", () => B.setState(me.pw, { board: !appState.board }));
  $("#btnClearChat").addEventListener("click", async () => {
    if (!confirm("채팅을 모두 지울까요? 되돌릴 수 없어요.")) return;
    try { await B.clearChat(me.pw); toast("채팅을 비웠어요"); } catch (e) { toast(errMsg(e), "err"); }
  });

  /* ───────── 타이머 ───────── */
  setInterval(() => {
    const end = appState.timer_end ? new Date(appState.timer_end) : null;
    const badge = $("#timerBadge");
    if (!end) { badge.classList.add("hidden"); return; }
    const left = Math.round((end - Date.now()) / 1000);
    badge.classList.remove("hidden");
    if (left <= 0) {
      $("#timerText").textContent = "시간 종료";
      badge.classList.add("done");
      if (left < -300) badge.classList.add("hidden");
    } else {
      badge.classList.remove("done");
      $("#timerText").textContent = `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`;
    }
    if (me?.host) updateHostTools();
    $$("#stage .ws-timer").forEach((el) => el._draw && el._draw());
  }, 1000);

  /* ───────── 채팅 ───────── */
  function setChatOpen(v) {
    chatOpen = v;
    store.set("chatOpen", v);
    document.body.classList.toggle("chat-closed", !v);
    $("#chatTab").classList.toggle("hidden", v);
    if (v) { unread = 0; updateUnread(); scrollMsgs(true); }
    setTimeout(fit, 260);
  }
  function updateUnread() {
    $("#unread").textContent = unread;
    $("#unread").classList.toggle("hidden", unread === 0);
  }
  $("#btnCollapse").addEventListener("click", () => setChatOpen(false));
  $("#chatTab").addEventListener("click", () => setChatOpen(true));

  function scrollMsgs(force) {
    const box = $("#msgs");
    const near = box.scrollHeight - box.scrollTop - box.clientHeight < 120;
    if (force || near) requestAnimationFrame(() => (box.scrollTop = box.scrollHeight));
  }

  function msgHTML(m) {
    const mine = me && ((m.participant_id && m.participant_id === me.id) || (m.is_host && me.host));
    const set = reactions.get(m.id) || new Set();
    const liked = me && set.has(me.id);
    return `
      <div class="msg ${mine ? "mine" : ""} ${m.is_host ? "host" : ""}" data-id="${m.id}">
        <div class="msg-meta">${m.is_host ? '<span class="host-tag">강의자</span>' : ""}<b>${esc(m.name)}</b><span>${fmtTime(m.created_at)}</span></div>
        <div class="bubble">${esc(m.body).replace(/\n/g, "<br>")}</div>
        <div class="msg-act">
          <button class="like ${liked ? "on" : ""}" data-like="${m.id}">👍 <span>${set.size || ""}</span></button>
          ${me?.host ? `<button class="del" data-del="${m.id}" title="삭제">삭제</button>` : ""}
        </div>
      </div>`;
  }
  function renderChat(forceScroll) {
    const list = [...messages.values()].sort((a, b) => a.id - b.id);
    $("#msgs").innerHTML = list.length ? list.map(msgHTML).join("") : '<div class="empty">아직 메시지가 없어요.<br>첫 메시지를 남겨 주세요 👋</div>';
    $("#chatCount").textContent = list.length ? list.length : "";
    scrollMsgs(forceScroll);
    updateBoard();
  }
  $("#msgs").addEventListener("click", async (e) => {
    const like = e.target.closest("[data-like]");
    const del = e.target.closest("[data-del]");
    try {
      if (like) await B.toggleReaction(Number(like.dataset.like));
      if (del && confirm("이 메시지를 삭제할까요?")) await B.deleteMessage(me.pw, Number(del.dataset.del));
    } catch (err) { toast(errMsg(err), "err"); }
  });

  const input = $("#msgInput");
  input.addEventListener("input", () => { input.style.height = "auto"; input.style.height = Math.min(140, input.scrollHeight) + "px"; });
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); $("#composer").requestSubmit(); }
  });
  $("#composer").addEventListener("submit", async (e) => {
    e.preventDefault();
    const body = input.value.trim();
    if (!body) return;
    input.value = ""; input.style.height = "auto";
    try { await B.sendMessage(body); scrollMsgs(true); }
    catch (err) { input.value = body; toast("전송 실패: " + errMsg(err), "err"); }
  });

  function updatePinned() {
    const p = appState.pinned;
    $("#pinned").classList.toggle("hidden", !p);
    $("#pinText").textContent = p || "";
    $("#boardQ").textContent = p || "채팅";
  }

  /* ───────── 크게 보기 ───────── */
  function updateBoard() {
    const show = (me?.host && appState.board) || (!me?.host && appState.board && live && !boardDismissed);
    $("#board").classList.toggle("hidden", !show);
    if (!show) return;
    const list = [...messages.values()].filter((m) => !m.is_host).sort((a, b) => a.id - b.id);
    $("#boardGrid").innerHTML = list.length ? list.map((m) => {
      const n = (reactions.get(m.id) || new Set()).size;
      return `<div class="bcard"><div class="bcard-body">${esc(m.body).replace(/\n/g, "<br>")}</div>
        <div class="bcard-foot"><b>${esc(m.name)}</b>${n ? `<span>👍 ${n}</span>` : ""}</div></div>`;
    }).join("") : '<div class="empty big">채팅을 기다리는 중…</div>';
  }
  $("#boardClose").addEventListener("click", () => {
    if (me?.host) B.setState(me.pw, { board: false });
    else { boardDismissed = true; updateBoard(); }
  });

  /* ───────── 실습 계정 (플랭스쿨 · 자라나톡) ───────── */
  const SERVICES = { plang: "플랭스쿨", jarana: "자라나톡" };
  const distOn = (svc) => (svc === "jarana" ? !!appState.dist_jarana : !!appState.distributed);
  const myAccounts = { plang: null, jarana: null };
  let accService = "plang";
  function fillAccountWidgets(root = document) {
    $$('[data-widget="account"]', root).forEach((el) => {
      const svc = el.dataset.service || "plang";
      const acc = myAccounts[svc];
      const id = $(".acct-id", el), pw = $(".acct-pw", el);
      if (me?.host) { id.textContent = "강의자 화면"; pw.textContent = "‘계정 관리’에서 배포"; el.classList.remove("ready"); return; }
      if (acc?.status === "ok") {
        id.textContent = acc.login_id; pw.textContent = acc.login_pw; el.classList.add("ready");
      } else if (acc?.status === "empty") {
        id.textContent = "계정이 부족해요"; pw.textContent = "강의자에게 알려 주세요"; el.classList.remove("ready");
      } else {
        id.textContent = distOn(svc) ? "받는 중…" : "배포 대기 중"; pw.textContent = "—"; el.classList.remove("ready");
      }
    });
    $("#btnMyAccount").classList.toggle("hidden", !Object.values(myAccounts).some((a) => a?.status === "ok"));
  }
  const claiming = {};
  async function claimIfNeeded() {
    if (!me || me.host) return;
    for (const svc of Object.keys(SERVICES)) {
      if (claiming[svc]) continue;
      if (!distOn(svc)) { if (myAccounts[svc]) { myAccounts[svc] = null; fillAccountWidgets(); } continue; }
      if (myAccounts[svc]?.status === "ok") continue;
      claiming[svc] = true;
      try {
        const r = await B.claimAccount(svc);
        const first = myAccounts[svc]?.status !== "ok";
        myAccounts[svc] = r;
        fillAccountWidgets();
        if (r?.status === "ok" && first) toast(`🔑 ${SERVICES[svc]} 체험 계정이 배정됐어요`);
        if (r?.status === "empty") toast(`${SERVICES[svc]} 계정이 부족해요. 강의자에게 알려 주세요.`, "err");
      } catch (e) { toast("계정 받기 실패: " + errMsg(e), "err"); }
      finally { claiming[svc] = false; }
    }
  }
  $("#btnMyAccount").addEventListener("click", () => { fillAccountWidgets(); openSheet("sheetMyAccount"); });
  $$("[data-copy-from]").forEach((b) => b.addEventListener("click", () => copy($(b.dataset.copyFrom, b.closest(".acct-card")).textContent)));

  async function refreshAccountSheet() {
    $$("#accTabs .seg-btn").forEach((b) => b.classList.toggle("active", b.dataset.svc === accService));
    $("#accTitle").textContent = `${SERVICES[accService]} 체험 계정 관리`;
    $("#accText").placeholder = accService === "jarana"
      ? "엑셀에서 표를 그대로 복사해 붙여 넣으세요\n(이름 · 아이디 · 비밀번호 · 능숙도 순서, 제목 줄은 자동으로 건너뜀)"
      : "plang_t01,pass1234\nplang_t02,pass5678";
    try {
      const st = await B.accountStats(me.pw, accService);
      $("#stTotal").textContent = st.total;
      $("#stAssigned").textContent = st.assigned;
      $("#stPeople").textContent = people.filter((p) => !p.host).length;
      $("#distState").textContent = st.distributed ? "✅ 배포 중" : "배포 전";
      $("#distState").classList.toggle("on", !!st.distributed);
      const list = await B.accountList(me.pw, accService);
      $("#accList").innerHTML = list.length ? `<table class="tbl mini"><thead><tr><th>아이디</th><th>배정</th></tr></thead><tbody>${
        list.map((a) => `<tr><td>${esc(a.login_id)}</td><td>${a.name ? esc(a.name) : '<span class="muted">—</span>'}</td></tr>`).join("")}</tbody></table>` : "";
      const audience = people.filter((p) => !p.host).length;
      $("#accMsg").textContent = st.total && audience > st.total ? `⚠️ 접속자(${audience})가 계정 수(${st.total})보다 많아요` : "";
    } catch (e) { toast(errMsg(e), "err"); }
  }
  $$("#accTabs .seg-btn").forEach((b) => b.addEventListener("click", () => { accService = b.dataset.svc; $("#accText").value = ""; refreshAccountSheet(); }));
  $("#btnAccounts").addEventListener("click", () => { openSheet("sheetAccounts"); refreshAccountSheet(); });
  $("#btnAccUpload").addEventListener("click", async () => {
    const text = $("#accText").value;
    if (!text.trim()) return toast("계정 목록을 붙여 넣어 주세요", "err");
    if (!confirm(`${SERVICES[accService]}의 기존 계정 목록과 배정을 지우고 새로 올릴까요?`)) return;
    try { const n = await B.uploadAccounts(me.pw, text, accService); toast(`${n}개 업로드 완료`); $("#accText").value = ""; refreshAccountSheet(); }
    catch (e) { toast(errMsg(e), "err"); }
  });
  $("#btnDistribute").addEventListener("click", async () => {
    try { await B.distribute(me.pw, true, accService); toast(`${SERVICES[accService]} 계정 배포를 시작했어요`); setTimeout(refreshAccountSheet, 1500); } catch (e) { toast(errMsg(e), "err"); }
  });
  $("#btnUndistribute").addEventListener("click", async () => {
    if (!confirm("배포를 취소하고 모든 배정을 초기화할까요?")) return;
    try { await B.distribute(me.pw, false, accService); toast("배포를 취소했어요"); refreshAccountSheet(); } catch (e) { toast(errMsg(e), "err"); }
  });


  /* ───────── 목차 ───────── */
  const plain = (t) => String(t || "").replace(/\*\*|==|\{\{|\}\}|`/g, "").replace(/\*/g, "").replace(/\n/g, " ").trim();
  function slideLabel(s) {
    if (s.layout === "cover") return "표지";
    if (s.layout === "break") return `쉬어 가기 · ${s.minutes}분`;
    if (s.layout === "profile") return "강사 소개";
    return plain(s.title || s.question || s.big || s.name || "");
  }
  function chapters() {
    const groups = [];
    let g = { id: "ch-0", num: "", title: "시작하기", items: [] };
    groups.push(g);
    SLIDES.forEach((s, i) => {
      if (s.layout === "section") { g = { id: "ch-" + i, num: s.num, title: plain(s.title), part: s.part, items: [] }; groups.push(g); }
      g.items.push(i);
    });
    return groups;
  }
  function buildGrid() {
    const groups = chapters();
    const curG = groups.find((g) => g.items.includes(cur));
    $("#tocNav").innerHTML = groups.map((g) => `
      <button class="toc-ch ${g === curG ? "on" : ""}" data-ch="${g.id}">
        <span class="toc-n">${g.num || "00"}</span><span class="toc-t">${esc(g.title)}</span><span class="toc-c">${g.items.length}</span>
      </button>`).join("");
    $("#grid").innerHTML = groups.map((g) => `
      <section class="toc-group" id="${g.id}">
        <h3><span>${g.num || "00"}</span>${esc(g.title)}${g.part ? `<em>${g.part}부</em>` : ""}</h3>
        <div class="toc-items">${g.items.map((i) => `
          <div class="toc-item ${i === cur ? "cur" : ""}" data-go="${i}" role="button" tabindex="0">
            <div class="toc-thumb"><div class="toc-scale" inert>${render(SLIDES[i], i, TOTAL)}</div></div>
            <div class="toc-cap"><b>${i + 1}</b>${esc(slideLabel(SLIDES[i]))}</div>
          </div>`).join("")}</div>
      </section>`).join("");
  }
  $("#grid").addEventListener("click", (e) => {
    const t = e.target.closest("[data-go]");
    if (!t) return;
    closeSheet();
    go(Number(t.dataset.go));
  });
  $("#grid").addEventListener("keydown", (e) => {
    const t = e.target.closest("[data-go]");
    if (t && e.key === "Enter") { closeSheet(); go(Number(t.dataset.go)); }
  });
  $("#toolSec").addEventListener("click", () => doAction("open-grid"));
  $("#tocNav").addEventListener("click", (e) => {
    const b = e.target.closest("[data-ch]");
    if (!b) return;
    $$(".toc-ch").forEach((x) => x.classList.toggle("on", x === b));
    const el = document.getElementById(b.dataset.ch);
    $("#grid").scrollTo({ top: el.offsetTop - $("#grid").offsetTop - 4, behavior: "smooth" });
  });

  /* ───────── 공통 액션 ───────── */
  function doAction(a) {
    if (a === "toggle-chat") setChatOpen(!chatOpen);
    if (a === "open-chat") { setChatOpen(true); setTimeout(() => input.focus(), 300); }
    if (a === "open-grid") {
      buildGrid(); openSheet("sheetGrid");
      requestAnimationFrame(() => {
        const c = $(".toc-item.cur");
        if (c) $("#grid").scrollTop = c.closest(".toc-group").offsetTop - $("#grid").offsetTop - 4;
      });
    }
    if (a === "fullscreen") {
      if (document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen?.();
    }
    if (a === "open-example") {
      const s = SLIDES[cur];
      $("#exampleTitle").textContent = (s.exampleLabel || "예시").replace(/^\S+\s/, "");
      $("#exampleBody").innerHTML = s.example || "";
      $("#sheetExample").classList.add("tall");
      openSheet("sheetExample");
    }
  }
  $$("[data-action]").forEach((b) => b.addEventListener("click", () => doAction(b.dataset.action)));

  /* ───────── QR ───────── */
  const appUrl = () => location.origin + location.pathname;
  $("#btnQR").addEventListener("click", () => {
    const url = appUrl();
    const qr = qrcode(0, "M");
    qr.addData(url);
    qr.make();
    $("#qrBox").innerHTML = qr.createSvgTag({ cellSize: 8, margin: 2, scalable: true });
    $("#qrUrl").textContent = url;
    openSheet("sheetQR");
  });
  $("#btnCopyUrl").addEventListener("click", () => copy(appUrl()));

  /* ───────── PDF ───────── */
  $("#btnPDF").addEventListener("click", async () => {
    toast("PDF 준비 중… 인쇄 창에서 ‘PDF로 저장’을 선택하세요");
    const root = $("#print-root");
    root.innerHTML = SLIDES.map((s, i) => `<div class="print-page"><div class="print-frame">${render(s, i, TOTAL)}</div></div>`).join("");
    fillAccountWidgets(root);
    fixPhotos(root);
    await document.fonts?.ready;
    root.classList.add("measuring");
    tidy(root);
    root.classList.remove("measuring");
    await new Promise((r) => setTimeout(r, 300));
    document.body.classList.add("printing");
    window.print();
  });
  window.addEventListener("afterprint", () => {
    document.body.classList.remove("printing");
    $("#print-root").innerHTML = "";
  });

  /* ───────── 백엔드 이벤트 ───────── */
  B.on("state", (s) => {
    if (!s) return;
    const prev = appState;
    appState = { ...appState, ...s };
    updatePinned();
    if (prev.board !== appState.board) boardDismissed = false;
    updateBoard();
    if (!me?.host && live && appState.slide !== cur) go(appState.slide, { remote: true });
    if (prev.pinned !== appState.pinned && appState.pinned && !me?.host) {
      toast("📌 새 질문이 채팅에 고정됐어요");
      if (!chatOpen && window.innerWidth > 900) setChatOpen(true);
    }
    if (prev.timer_end !== appState.timer_end && appState.timer_end && !me?.host) toast("⏱ 실습 타이머가 시작됐어요");
    updateHostTools();
    updateFollowHint();
    claimIfNeeded();
    fillAccountWidgets();
  });
  B.on("messages", (ev) => {
    if (ev.type === "reset") { messages.clear(); ev.rows.forEach((r) => messages.set(r.id, r)); renderChat(true); return; }
    if (ev.type === "delete") { messages.delete(ev.id); renderChat(); return; }
    const isNew = !messages.has(ev.row.id);
    messages.set(ev.row.id, ev.row);
    if (isNew && !chatOpen && ev.row.participant_id !== me?.id) { unread++; updateUnread(); }
    renderChat(ev.row.participant_id === me?.id);
  });
  B.on("reactions", (ev) => {
    if (ev.type === "reset") { reactions.clear(); ev.rows.forEach((r) => add(r)); }
    else if (ev.type === "insert") add(ev.row);
    else if (ev.type === "delete" && ev.row) reactions.get(ev.row.message_id)?.delete(ev.row.participant_id);
    renderChat();
    function add(r) { if (!reactions.has(r.message_id)) reactions.set(r.message_id, new Set()); reactions.get(r.message_id).add(r.participant_id); }
  });
  B.on("presence", (list) => {
    if (!list) return;
    people = list;
    $("#peopleCount").textContent = list.filter((p) => !p.host).length;
  });

  /* ───────── 입장 ───────── */
  function applyMe() {
    document.body.classList.toggle("is-host", !!me.host);
    $("#meChip").innerHTML = `${me.host ? '<span class="host-tag">강의자</span>' : ""}${esc(me.name)}`;
    $("#modeChip").textContent = B.mode === "demo" ? "데모 모드" : "";
    $("#modeChip").classList.toggle("hidden", B.mode !== "demo");
    $(".mb-live-text").textContent = me.host ? "청중 함께 이동" : "실시간 강의";
    $("#msgInput").placeholder = me.host ? "강의자로 메시지 보내기" : "메시지 입력 · Enter로 전송";
  }

  async function enter(profile) {
    me = profile;
    applyMe();
    await B.join(me);
    await B.start();
    if (me.host) {
      // 강의자는 마지막 위치에서 시작
      const startAt = store.get("hostSlide", appState.slide || 0);
      cur = -1; go(startAt, { remote: true });
      if (live) B.setState(me.pw, { slide: cur }).catch(() => {});
    } else {
      go(live ? appState.slide || 0 : store.get("mySlide", 0), { remote: true });
    }
  }
  // 위치 기억
  setInterval(() => { if (me) store.set(me.host ? "hostSlide" : "mySlide", cur); }, 2000);

  let hostMode = false;
  $("#btnHostToggle").addEventListener("click", () => {
    hostMode = !hostMode;
    $("#hostField").classList.toggle("hidden", !hostMode);
    $("#btnHostToggle").textContent = hostMode ? "연수생으로 입장" : "강의자로 입장";
    $("#joinSub").textContent = hostMode ? "이름과 관리자 암호를 입력하세요." : "이름을 입력하고 입장해 주세요.";
    if (!$("#joinName").value && hostMode) $("#joinName").value = cfg.HOST_NAME || "강의자";
    (hostMode ? $("#joinPw") : $("#joinName")).focus();
  });
  $("#joinForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = $("#joinName").value.trim();
    $("#joinErr").textContent = "";
    if (!name) { $("#joinErr").textContent = "이름을 입력해 주세요."; return; }
    const profile = { id: store.get("pid", null) || uuid(), name, host: false };
    store.set("pid", profile.id);
    if (hostMode) {
      const pw = $("#joinPw").value;
      try {
        if (!(await B.adminCheck(pw))) { $("#joinErr").textContent = "관리자 암호가 맞지 않아요."; return; }
      } catch (err) { $("#joinErr").textContent = "확인 실패: " + errMsg(err); return; }
      profile.host = true; profile.pw = pw;
    }
    store.set("profile", { name: profile.name, host: profile.host, pw: profile.pw || null });
    closeSheet();
    try { await enter(profile); toast(`${name} 님, 환영해요!`); }
    catch (err) { toast("연결 실패: " + errMsg(err), "err"); }
  });

  // 초기화
  setLive(live);
  setChatOpen(chatOpen);
  updateUnread();
  cur = 0;
  renderStage();
  const saved = store.get("profile", null);
  const pid = store.get("pid", null);
  if (saved && pid && new URLSearchParams(location.search).get("relogin") == null) {
    enter({ id: pid, name: saved.name, host: !!saved.host, pw: saved.pw || undefined })
      .catch((err) => { toast("연결 실패: " + errMsg(err), "err"); openSheet("sheetJoin", { lock: true }); });
  } else {
    openSheet("sheetJoin", { lock: true });
    setTimeout(() => $("#joinName").focus(), 100);
  }
  // 이름 바꾸기: 이름 칩 클릭
  $("#meChip").addEventListener("click", () => {
    if (confirm("다시 입장할까요? (이름 변경 · 강의자 전환)")) { store.set("profile", null); location.reload(); }
  });
  window.__app = { go, get cur() { return cur; }, get state() { return appState; }, B };
})();
