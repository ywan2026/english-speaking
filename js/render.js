/* 슬라이드 → HTML 변환 */
(function () {
  const ACCENTS = {
    0: "#0a84ff", 1: "#0a84ff", 2: "#5e5ce6", 3: "#ff9f0a", 4: "#30b158",
    5: "#ff375f", 6: "#00a6c7", 7: "#bf5af2", 8: "#ff6b35",
  };
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const rich = (s) => esc(s)
    .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
    .replace(/\*(.+?)\*/g, "<i>$1</i>")
    .replace(/==(.+?)==/g, "<mark>$1</mark>")
    .replace(/\{\{(.+?)\}\}/g, '<b class="hl-blue">$1</b>')
    .replace(/`(.+?)`/g, "<code>$1</code>")
    .replace(/([다요])\. (?=[^\s(])/g, "$1.\n")   // 문장(내용 단위)마다 줄바꿈
    .replace(/\n/g, "<br>");

  const flip = (front, back, cls = "") => `
    <div class="flip ${cls}" data-flip tabindex="0">
      <div class="flip-inner">
        <div class="flip-face flip-front">${front}<span class="flip-hint no-print">↻</span></div>
        <div class="flip-face flip-back"><div>${rich(back)}</div><span class="flip-hint no-print">↻</span></div>
      </div>
    </div>`;
  const cardTitle = (t, split) => {
    if (!split) return rich(t);
    const m = String(t).match(/^(.*?)\s*\(([A-Za-z][^)]*)\)$/);
    return m ? `${rich(m[1])}<span class="en">${esc(m[2])}</span>` : rich(t);
  };
  const kicker = (s, d) => (s.kicker ? `<div class="kicker">${d.secLabel ? `<span class="kicker-num">${esc(d.secLabel)}</span>` : ""}${rich(s.kicker)}</div>` : d.secLabel ? `<div class="kicker"><span class="kicker-num">${esc(d.secLabel)}</span>${esc(d.secTitle || "")}</div>` : "");
  const title = (s) => `<h1 class="s-title">${rich(s.title)}</h1>`;
  const note = (s) => (s.note ? `<div class="s-note">${rich(s.note)}</div>` : "");

  const L = {
    cover: (s) => `
      <div class="cover">
        <div class="cover-glow"></div>
        <div class="cover-badge">2026 · 중등 영어과 1급 정교사 자격연수</div>
        <h1 class="cover-title">${rich(s.title)}</h1>
        <p class="cover-sub">${rich(s.subtitle)}</p>
        <div class="cover-meta">${(s.meta || []).map((m) => `<span>${rich(m)}</span>`).join("")}</div>
        <div class="cover-dock">${["🎙️", "🤖", "🗣️", "📝", "💬"].map((e) => `<span>${e}</span>`).join("")}</div>
      </div>`,

    agenda: (s) => `
      <div class="pad">
        <h1 class="s-title">${rich(s.title)}</h1>
        <div class="agenda2">
          ${s.parts.map((p) => p.rest ? `
            <div class="ag-rest"><span>☕ ${esc(p.label)}</span><b>${p.mins}분</b></div>` : `
            <div class="ag-part2">
              <div class="ag-head"><span>${esc(p.label)}</span><b>${p.mins}분</b></div>
              <div class="ag-items">${p.items.map((r) => `
                <div class="ag-item"><span class="ag-num">${esc(r.num)}</span><span class="ag-title">${rich(r.title)}</span>${r.tag ? `<span class="role-chip">${esc(r.tag)}</span>` : ""}</div>`).join("")}
              </div>
            </div>`).join("")}
        </div>
      </div>`,

    section: (s) => `
      <div class="section">
        <div class="sec-left">
          <div class="sec-num">${esc(s.num)}</div>
          <div class="sec-part">${s.part ? `${s.part}부` : ""}</div>
        </div>
        <div class="sec-right">
          <h1 class="sec-title">${rich(s.title)}</h1>
          ${s.subtitle ? `<p class="sec-sub">${rich(s.subtitle)}</p>` : ""}
          ${s.items ? `<ul class="sec-items">${s.items.map((i) => `<li>${rich(i)}</li>`).join("")}</ul>` : ""}
        </div>
      </div>`,

    bullets: (s, d) => `
      <div class="pad">${kicker(s, d)}${title(s)}
        <ul class="bullets">${s.points.map((p) => `<li>${rich(p)}</li>`).join("")}</ul>${note(s)}
      </div>`,

    cards: (s, d) => `
      <div class="pad">${kicker(s, d)}${title(s)}
        <div class="cards cols-${s.cols || 3} n-${s.cards.length}">
          ${s.cards.map((c) => {
            const inner = `${c.icon ? `<div class="card-icon">${c.icon}</div>` : ""}
              <div class="card-title">${cardTitle(c.title, s.enSub)}${c.zoom ? `<button class="card-zoom no-print" data-zoom-src="${esc(c.zoom.src)}" data-zoom-label="${esc(c.zoom.label)}">🔍 ${esc(c.zoom.label)}</button>` : ""}</div>
              <div class="card-text">${rich(c.text)}</div>`;
            return c.back ? flip(`<div class="card in-flip">${inner}</div>`, c.back, "card-flip") : `<div class="card">${inner}</div>`;
          }).join("")}
        </div>
        ${s.callout ? `
          <div class="callout">
            <div class="co-title">${rich(s.callout.title)}</div>
            <div class="co-cols">
              ${["left", "right"].map((k) => `<div class="co-col co-${k}"><b>${rich(s.callout[k].label)}</b><span>${rich(s.callout[k].text)}</span></div>`).join("")}
            </div>
            ${s.callout.source ? `<div class="co-src">출처: ${rich(s.callout.source)}</div>` : ""}
          </div>` : ""}${note(s)}
      </div>`,

    table: (s, d) => `
      <div class="pad">${kicker(s, d)}${title(s)}
        <div class="tbl-wrap ${s.compact ? "compact" : ""}">
          <table class="tbl ${s.equalCols ? "eq" : ""}">
            ${s.equalCols ? `<colgroup><col style="width:16%">${s.head.slice(1).map(() => `<col style="width:${(84 / (s.head.length - 1)).toFixed(2)}%">`).join("")}</colgroup>` : ""}
            <thead><tr>${s.head.map((h) => `<th>${rich(h)}</th>`).join("")}</tr></thead>
            <tbody>${s.rows.map((r) => `<tr>${r.map((c, i) => typeof c === "object"
              ? `<td colspan="${c.span || 1}">${rich(c.text)}</td>`
              : `<td class="${i === 0 ? "first" : ""}">${rich(c)}</td>`).join("")}</tr>`).join("")}</tbody>
          </table>
        </div>${s.under ? `<div class="tbl-under">${s.under.map((u) => `<div>${rich(u)}</div>`).join("")}</div>` : ""}${note(s)}${s.footnote ? `<div class="footnote">${rich(s.footnote)}</div>` : ""}
      </div>`,

    steps: (s, d) => `
      <div class="pad">${kicker(s, d)}${title(s)}
        <div class="steps n-${s.steps.length}">
          ${s.steps.map((st, i) => `
            <div class="step">
              <div class="step-num">${i + 1}</div>
              <div class="step-title">${rich(st.title)}</div>
              <div class="step-text">${rich(st.text)}</div>
              ${st.ex ? `<div class="step-ex"><span>${esc(s.exLabel || "예시")}</span>${rich(st.ex)}</div>` : ""}
            </div>`).join('<div class="step-arrow">›</div>')}
        </div>${s.link ? `<a class="link-btn step-link" href="${esc(s.link.url)}" target="_blank" rel="noopener">${esc(s.link.label)} ↗<span>${esc(s.link.url)}</span></a>` : ""}${note(s)}
      </div>`,

    compare: (s, d) => `
      <div class="pad">${kicker(s, d)}${title(s)}
        ${s.chips ? `<div class="chips">${s.chips.map((c, i) => `<div class="fchip"><span class="fchip-n">${i + 1}</span><div><b>${rich(c.text)}</b><code>${esc(c.code)}</code></div></div>`).join("")}</div>` : ""}
        <div class="compare ${s.chips ? "with-chips" : ""}">
          ${["left", "right"].map((k) => `
            <div class="cmp cmp-${k}">
              <div class="cmp-label">${rich(s[k].label)}</div>
              <div class="cmp-title">${rich(s[k].title)}</div>
              <ul>${s[k].points.map((p) => typeof p === "string" ? `<li>${rich(p)}</li>`
                : `<li class="li-flip">${flip(`<div class="chip-front">${rich(p.text)} <em class="tap no-print">눌러서 보기</em></div>`, p.back, "chip-flip")}</li>`).join("")}</ul>
            </div>`).join('<div class="cmp-arrow">→</div>')}
        </div>${note(s)}
      </div>`,

    dualtable: (s, d) => `
      <div class="pad">${kicker(s, d)}${title(s)}
        <div class="dual">
          ${["left", "right"].map((k) => `
            <div class="dual-col">
              <div class="dual-label">${esc(s[k].label)}</div>
              <table class="tbl dual-tbl"><tbody>${s[k].rows.map((r) => `<tr><td class="code-cell">${esc(r[0])}</td><td>${rich(r[1])}</td></tr>`).join("")}</tbody></table>
            </div>`).join("")}
        </div>
        ${s.question ? flip(`<div class="dual-q">${rich(s.question)} <em class="tap no-print">눌러서 예시 답 보기</em></div>`, s.answer || "", "q-flip") : ""}
        ${s.footnote ? `<div class="footnote">${rich(s.footnote)}</div>` : ""}
      </div>`,

    access: (s, d) => `
      <div class="pad access${s.role ? " practice" : ""}">${s.role ? `
        <div class="pr-head">
          <div class="pr-badge">실습</div>
          <div class="role-chip big">${esc(s.role)} 입장</div>
          ${s.minutes ? `<div class="pr-min">⏱ ${s.minutes}분</div>` : ""}
        </div>` : kicker(s, d)}${title(s)}
        <div class="ac-body">
          <div class="ac-left">
            <ol class="checklist">${s.steps.map((t) => `<li><span class="chk"></span><span>${rich(t)}</span></li>`).join("")}</ol>
            <a class="link-btn ac-link" href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.urlLabel || "열기")} ↗</a>
            <div class="ac-url">${esc(s.url)}</div>
          </div>
          <div class="ac-right">
            <div class="ac-label">🔑 내 체험 계정 ${s.school ? `<span>학교: ${esc(s.school)}</span>` : ""}</div>
            <div class="acct-card ac-card" data-widget="account" data-service="${esc(s.service || "plang")}">
              <div class="acct-row"><span>아이디</span><b class="acct-id">배포 대기 중</b></div>
              <div class="acct-row"><span>비밀번호</span><b class="acct-pw">—</b></div>
            </div>
            ${s.tip ? `<div class="tip"><b>💡 Tip</b>${rich(s.tip)}</div>` : ""}
          </div>
        </div>
      </div>`,

    profile: (s, d) => `
      <div class="pad profile">
        <div class="kicker">${esc(s.kicker || "강사 소개")}</div>
        <div class="pf-body">
          <div class="pf-photo"><img src="${esc(s.photo || "")}" alt=""></div>
          <div class="pf-right">
            <div class="pf-name">${esc(s.name)}</div>
            <div class="pf-role">${rich(s.role)}</div>
            <div class="pf-groups">${(s.cvGroups || []).map((g) => `
              <div class="pf-g">
                <div class="pf-gt"><span>${g.icon || ""}</span>${esc(g.title)}</div>
                <ul class="pf-cv">${g.items.map(([y, t]) => `<li><span>${esc(y)}</span>${rich(t)}</li>`).join("")}</ul>
              </div>`).join("")}</div>
          </div>
        </div>
      </div>`,

    bridge: (s, d) => `
      <div class="bridge">
        <div class="kicker center">${esc(s.title)}</div>
        <h1 class="cs-q">${rich(s.question)}</h1>
        <p class="cs-hint">${rich(s.hint || "")}</p>
        <button class="cs-open no-print" data-action="open-chat">채팅창 열기</button>
        ${s.next ? `<div class="br-next"><span class="br-next-k">다음 이야기</span><span class="br-next-n">${esc(s.next.num)}</span><div><b>${rich(s.next.title)}</b><p>${rich(s.next.text || "")}</p></div><span class="br-arrow">→</span></div>` : ""}
      </div>`,

    worksheet: (s, d) => `
      <div class="pad worksheet" data-ws="${esc(s.unit)}">
        <div class="ws-head">
          <div>${kicker(s, d)}${title(s)}<div class="ws-unit">📘 ${esc(s.unit)}</div></div>
          <div class="ws-tools">
          ${s.timer ? `<div class="ws-timer" data-timer="${s.timer}"><span class="wt-ic">⏱</span><b data-t>${String(s.timer).padStart(2, "0")}:00</b>
            <span class="wt-btns no-print"><button type="button" data-tm="-1" title="1분 줄이기">−</button><button type="button" data-tm="1" title="1분 늘리기">+</button><button type="button" class="wt-go" data-tgo>시작</button></span></div>` : ""}
          ${s.pdf ? `<a class="ws-pdf no-print" href="${esc(s.pdf.url)}" download target="_blank" rel="noopener">⬇ ${esc(s.pdf.label)}</a>` : ""}
          </div>
        </div>
        <div class="ws-grid">
          <div class="ws-col">
            <div class="ws-field">
              <label>① 성취기준 <button type="button" class="ws-help no-print" data-ws-help>도움말 · 목록 보기</button></label>
              <div class="ws-std-picked" data-ws-picked><span class="ws-ph">도움말을 눌러 성취기준을 골라 주세요</span></div>
              <div class="ws-std-list hidden" data-ws-list>
                ${s.standards.map(([c, t]) => `<button type="button" class="ws-std" data-code="${esc(c)}" data-text="${esc(t)}"><code>${esc(c)}</code>${esc(t)}</button>`).join("")}
              </div>
            </div>
            <div class="ws-field"><label>② 주제</label><input data-ws-f="topic" placeholder="예: 우리 학교에서 내가 좋아하는 장소 소개하기"></div>
            <div class="ws-field"><label>③ 평가기준</label><textarea data-ws-f="criteria" rows="3" placeholder="예: 장소의 위치·특징·할 수 있는 일을 구체적으로 설명하고, 제안하는 표현을 정확하게 쓴다."></textarea></div>
          </div>
          <div class="ws-col">
            <div class="ws-field grow">
              <label>④ 평가 요소와 ⑤ 루브릭 <span class="ws-total" data-ws-total></span></label>
              <table class="ws-rub">
                <thead><tr><th>평가 요소</th><th>배점</th><th>상</th><th>중</th><th>하</th></tr></thead>
                <tbody data-ws-rows>
                  ${(s.rubricRows || []).map(([e, pt]) => `<tr><td><input data-ws-c value="${esc(e)}"></td><td><input data-ws-c class="pt" value="${esc(pt)}"></td><td><textarea data-ws-c rows="2"></textarea></td><td><textarea data-ws-c rows="2"></textarea></td><td><textarea data-ws-c rows="2"></textarea></td></tr>`).join("")}
                </tbody>
              </table>
              <button type="button" class="ws-add no-print" data-ws-add>+ 평가 요소 추가</button>
            </div>
          </div>
        </div>
        <div class="ws-foot no-print">
          <span class="ws-msg" data-ws-msg>작성 내용은 이 기기에 자동 저장돼요.</span>
          <button type="button" class="btn-primary" data-ws-done>✅ 완성 · 채팅에 공유</button>
        </div>
      </div>`,

    prompt: (s, d) => `
      <div class="pad">${kicker(s, d)}${title(s)}
        <div class="code-win ${String(s.code).split("\n").length > 13 ? "long" : ""}">
          <div class="code-bar"><i></i><i></i><i></i><span>prompt.txt</span>
            <button class="copy-btn no-print" data-copy="${esc(s.code)}">복사</button></div>
          <pre class="code">${esc(s.code)}</pre>
        </div>${s.example ? `<button class="ex-btn no-print" data-action="open-example">${esc(s.exampleLabel || "예시 보기")}</button>` : ""}${note(s)}
      </div>`,

    practice: (s, d) => `
      <div class="pad practice">
        <div class="pr-head">
          <div class="pr-badge">실습</div>
          <div class="role-chip big">${esc(s.role)} 입장</div>
          ${s.minutes ? `<div class="pr-min">⏱ ${s.minutes}분</div>` : ""}
        </div>
        ${title(s)}
        <div class="pr-body">
          <ol class="checklist">${s.steps.map((t, i) => `<li><span class="chk"></span><span class="ck-text">${rich(t)}</span>${((s.stepTips || {})[i] || []).map((tp, k) => `<button class="step-tip no-print" data-tip="${i}:${k}">💡 ${esc(tp.label)}</button>`).join("")}</li>`).join("")}</ol>
          <div class="pr-side">
            ${(s.links || []).map((l) => l.url
              ? `<a class="link-btn" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>`
              : `<div class="link-btn disabled">${esc(l.label)}</div>`).join("")}
            ${s.tip ? `<div class="tip"><b>💡 Tip</b>${rich(s.tip)}</div>` : ""}
          </div>
        </div>
      </div>`,

    chat: (s, d) => `
      <div class="chat-slide">
        <div class="cs-bubble">💬</div>
        <div class="kicker center">${esc(s.title)}</div>
        <h1 class="cs-q">${rich(s.question)}</h1>
        <p class="cs-hint">${rich(s.hint || "")}</p>
        <button class="cs-open no-print" data-action="open-chat">채팅창 열기</button>
      </div>`,

    case: (s, d) => `
      <div class="pad">${kicker(s, d)}${title(s)}
        ${s.caption ? `<p class="lead">${rich(s.caption)}</p>` : ""}
        <div class="case-boxes n-${(s.boxes || []).length}${s.hero ? " hero" : ""}${s.grid2 ? " grid2" : ""}"${s.cols ? ` style="grid-template-columns:${esc(s.cols)}"` : ""}>
          ${(s.boxes || []).map((b) => b.src
            ? `<figure class="case-box img"><div class="cb-img"><img src="${esc(b.src)}" alt="" data-zoom></div><figcaption>${rich(b.label)}</figcaption></figure>`
            : `<div class="case-box"><div class="cb-label">${rich(b.label)}</div><div class="cb-note">🖼 ${rich(b.note || "화면 추가 예정")}</div></div>`).join("")}
        </div>
      </div>`,

    image: (s, d) => `
      <div class="pad">${kicker(s, d)}${title(s)}
        <figure class="img-fig"><div class="cb-img"><img src="${esc(s.src)}" alt="" data-zoom></div><figcaption>${rich(s.caption || "")}</figcaption></figure>
      </div>`,

    statement: (s) => `
      <div class="statement">
        <div class="st-big">${rich(s.big)}</div>
        <div class="st-small">${rich(s.small)}</div>
      </div>`,

    account: (s, d) => `
      <div class="pad center-col">${kicker(s, d)}${title(s)}
        <p class="lead">${rich(s.text)}</p>
        <div class="acct-card" data-widget="account" data-service="${esc(s.service || "plang")}">
          <div class="acct-row"><span>아이디</span><b class="acct-id">배포 대기 중</b></div>
          <div class="acct-row"><span>비밀번호</span><b class="acct-pw">—</b></div>
        </div>
      </div>`,

    break: (s) => `
      <div class="break">
        <div class="br-cup">☕</div>
        <h1>쉬어 가기 · ${s.minutes}분</h1>
        <p>${rich(s.text || "")}</p>
      </div>`,

    end: (s) => `
      <div class="cover end">
        <div class="cover-glow"></div>
        <h1 class="cover-title">${rich(s.title)}</h1>
        <p class="cover-sub">${rich(s.subtitle)}</p>
      </div>`,
  };

  function decorate(slides) {
    let secTitle = "";
    slides.forEach((s) => {
      if (s.layout === "section") secTitle = String(s.title).replace(/\n/g, " ");
      s._secTitle = s.sec ? secTitle : "";
    });
  }

  function render(s, index, total) {
    const accent = ACCENTS[s.sec || 0] || ACCENTS[0];
    const d = { secLabel: s.sec ? String(s.sec).padStart(2, "0") : "", secTitle: s._secTitle };
    const fn = L[s.layout] || L.bullets;
    const foot = ["cover", "end", "section", "break", "statement"].includes(s.layout) ? "" :
      `<div class="s-foot"><span>${esc(s._secTitle || "")}</span><span>${index + 1} / ${total}</span></div>`;
    return `<div class="slide layout-${s.layout}" style="--accent:${accent}">${fn(s, d)}${foot}</div>`;
  }

  window.SlideRender = { render, decorate, esc, rich };
})();
