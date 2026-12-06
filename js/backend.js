/*
 * 백엔드 어댑터
 *  - Supabase 모드: js/config.js 에 URL·키가 있으면 사용
 *  - 데모 모드: 키가 없으면 이 브라우저 안(localStorage + BroadcastChannel)에서만 동작
 *    → 같은 브라우저의 여러 탭끼리 동기화되므로 강의자/청중 흐름을 미리 확인할 수 있어요.
 *  두 모드 모두 같은 함수 이름을 제공합니다.
 */
(function () {
  const cfg = window.APP_CONFIG || {};
  const listeners = { state: [], messages: [], reactions: [], submissions: [], presence: [] };
  const emit = (k, v) => listeners[k].forEach((fn) => { try { fn(v); } catch (e) { console.error(e); } });
  const on = (k, fn) => { listeners[k].push(fn); };

  /* ═════════════════ Supabase ═════════════════ */
  function makeSupabase() {
    const sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, {
      realtime: { params: { eventsPerSecond: 20 } },
    });
    let me = null;
    let presenceChannel = null;

    async function rpc(name, args) {
      const { data, error } = await sb.rpc(name, args);
      if (error) throw error;
      return data;
    }
    async function sel(table, q = (x) => x) {
      const { data, error } = await q(sb.from(table).select("*"));
      if (error) throw error;
      return data;
    }

    return {
      mode: "supabase",
      on,
      async join(participant) {
        me = participant;
        const { error } = await sb.from("participants")
          .upsert({ id: me.id, name: me.name }, { onConflict: "id", ignoreDuplicates: true });
        if (error) throw error;
      },
      async start() {
        // 초기 데이터
        const [state] = await sel("app_state", (q) => q.eq("id", 1));
        emit("state", state);
        emit("messages", { type: "reset", rows: await sel("messages", (q) => q.order("id", { ascending: true }).limit(500)) });
        emit("reactions", { type: "reset", rows: await sel("reactions") });

        // 실시간 구독
        sb.channel("db")
          .on("postgres_changes", { event: "*", schema: "public", table: "app_state" }, (p) => emit("state", p.new))
          .on("postgres_changes", { event: "*", schema: "public", table: "messages" }, (p) =>
            emit("messages", p.eventType === "DELETE" ? { type: "delete", id: p.old.id } : { type: "upsert", row: p.new }))
          .on("postgres_changes", { event: "*", schema: "public", table: "reactions" }, (p) =>
            emit("reactions", p.eventType === "DELETE" ? { type: "delete", row: p.old } : { type: "insert", row: p.new }))
          .subscribe((status) => { if (status === "SUBSCRIBED") emit("presence", null); });

        // 접속자(presence)
        presenceChannel = sb.channel("room", { config: { presence: { key: me.id } } });
        presenceChannel
          .on("presence", { event: "sync" }, () => {
            const st = presenceChannel.presenceState();
            emit("presence", Object.values(st).map((arr) => arr[0]));
          })
          .subscribe(async (status) => {
            if (status === "SUBSCRIBED") await presenceChannel.track({ id: me.id, name: me.name, host: !!me.host });
          });

        // 탭이 다시 보이면 상태 새로고침(모바일 절전 대비)
        document.addEventListener("visibilitychange", async () => {
          if (document.visibilityState === "visible") {
            const [s] = await sel("app_state", (q) => q.eq("id", 1));
            emit("state", s);
          }
        });
      },
      async refreshAll() {
        emit("messages", { type: "reset", rows: await sel("messages", (q) => q.order("id", { ascending: true }).limit(500)) });
        emit("reactions", { type: "reset", rows: await sel("reactions") });
      },
      adminCheck: (pw) => rpc("admin_check", { p_pw: pw }),
      setState: (pw, patch) =>
        rpc("admin_set_state", {
          p_pw: pw,
          p_slide: patch.slide ?? null,
          p_pinned: patch.pinned ?? null,
          p_clear_pin: !!patch.clearPin,
          p_board: patch.board ?? null,
          p_timer_minutes: patch.timerMinutes ?? null,
          p_clear_timer: !!patch.clearTimer,
        }),
      async sendMessage(body) {
        if (me.host) return rpc("admin_post", { p_pw: me.pw, p_name: me.name, p_body: body });
        const { error } = await sb.from("messages").insert({ participant_id: me.id, name: me.name, body });
        if (error) throw error;
      },
      deleteMessage: (pw, id) => rpc("admin_delete_message", { p_pw: pw, p_id: id }),
      clearChat: (pw) => rpc("admin_clear_chat", { p_pw: pw }),
      toggleReaction: (msgId) => rpc("toggle_reaction", { p_message: msgId, p_participant: me.id }),
      uploadAccounts: (pw, lines, svc = "plang") => rpc("admin_upload_accounts", { p_pw: pw, p_lines: lines, p_replace: true, p_service: svc }),
      async accountStats(pw, svc = "plang") {
        const rows = await rpc("admin_account_stats", { p_pw: pw, p_service: svc });
        return rows[0];
      },
      accountList: (pw, svc = "plang") => rpc("admin_account_list", { p_pw: pw, p_service: svc }),
      distribute: (pw, onOff, svc = "plang") => rpc("admin_distribute", { p_pw: pw, p_on: onOff, p_service: svc }),
      async claimAccount(svc = "plang") {
        const rows = await rpc("claim_account", { p_participant: me.id, p_service: svc });
        return rows[0];
      },
    };
  }

  /* ═════════════════ 데모 (브라우저 내부) ═════════════════ */
  function makeDemo() {
    const KEY = "lecture-demo-db-v1";
    const DEMO_PW = cfg.DEMO_ADMIN_PASSWORD || "demo";
    const bc = "BroadcastChannel" in window ? new BroadcastChannel("lecture-demo") : null;
    let me = null;
    const peers = new Map();

    const blank = () => ({
      state: { id: 1, slide: 0, pinned: null, board: false, distributed: false, dist_jarana: false, timer_end: null },
      participants: {}, messages: [], reactions: [], submissions: [], accounts: [], seq: 1,
    });
    const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || blank(); } catch { return blank(); } };
    const save = (db) => localStorage.setItem(KEY, JSON.stringify(db));
    const tx = (fn) => { const db = load(); const r = fn(db); save(db); return r; };
    const send = (msg) => { bc && bc.postMessage(msg); handle(msg); };
    const guard = (pw) => { if (pw !== DEMO_PW) throw new Error("not admin"); };

    function handle(msg) {
      if (msg.k === "presence") {
        if (msg.leave) peers.delete(msg.p.id); else peers.set(msg.p.id, msg.p);
        emit("presence", [...peers.values()]);
        if (msg.ask && me && msg.p.id !== me.id) bc && bc.postMessage({ k: "presence", p: { id: me.id, name: me.name, host: !!me.host } });
        return;
      }
      emit(msg.k, msg.v);
    }
    bc && (bc.onmessage = (e) => handle(e.data));

    return {
      mode: "demo",
      on,
      async join(participant) {
        me = participant;
        tx((db) => { db.participants[me.id] = { id: me.id, name: me.name }; });
      },
      async start() {
        const db = load();
        emit("state", db.state);
        emit("messages", { type: "reset", rows: db.messages });
        emit("reactions", { type: "reset", rows: db.reactions });
        const p = { id: me.id, name: me.name, host: !!me.host };
        peers.set(me.id, p);
        emit("presence", [...peers.values()]);
        bc && bc.postMessage({ k: "presence", p, ask: true });
        window.addEventListener("beforeunload", () => bc && bc.postMessage({ k: "presence", p, leave: true }));
      },
      async refreshAll() { await this.start(); },
      adminCheck: async (pw) => pw === DEMO_PW,
      async setState(pw, patch) {
        guard(pw);
        const s = tx((db) => {
          const st = db.state;
          if (patch.slide != null) st.slide = patch.slide;
          if (patch.pinned != null) st.pinned = patch.pinned;
          if (patch.clearPin) st.pinned = null;
          if (patch.board != null) st.board = patch.board;
          if (patch.timerMinutes != null) st.timer_end = new Date(Date.now() + patch.timerMinutes * 60000).toISOString();
          if (patch.clearTimer) st.timer_end = null;
          return { ...st };
        });
        send({ k: "state", v: s });
      },
      async sendMessage(body) {
        const row = tx((db) => {
          const r = { id: db.seq++, participant_id: me.host ? null : me.id, name: me.name, body, is_host: !!me.host, created_at: new Date().toISOString() };
          db.messages.push(r); return r;
        });
        send({ k: "messages", v: { type: "upsert", row } });
      },
      async deleteMessage(pw, id) {
        guard(pw);
        tx((db) => { db.messages = db.messages.filter((m) => m.id !== id); db.reactions = db.reactions.filter((r) => r.message_id !== id); });
        send({ k: "messages", v: { type: "delete", id } });
      },
      async clearChat(pw) {
        guard(pw);
        tx((db) => { db.messages = []; db.reactions = []; });
        send({ k: "messages", v: { type: "reset", rows: [] } });
        send({ k: "reactions", v: { type: "reset", rows: [] } });
      },
      async toggleReaction(msgId) {
        const res = tx((db) => {
          const i = db.reactions.findIndex((r) => r.message_id === msgId && r.participant_id === me.id);
          if (i >= 0) { const [row] = db.reactions.splice(i, 1); return { type: "delete", row }; }
          const row = { message_id: msgId, participant_id: me.id }; db.reactions.push(row); return { type: "insert", row };
        });
        send({ k: "reactions", v: res });
      },
      async uploadAccounts(pw, lines, svc = "plang") {
        guard(pw);
        const list = String(lines || "").split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.includes("아이디"))
          .map((l) => l.split(/\s*[,\t]\s*/)).filter((p) => p.length >= 2)
          .map((p) => (p.length >= 3 ? [p[1], p[2]] : [p[0], p[1]])).filter((p) => p[0] && p[1]);
        const s = tx((db) => {
          db.accounts = (db.accounts || []).filter((a) => (a.service || "plang") !== svc)
            .concat(list.map((p, i) => ({ id: Date.now() + i, service: svc, login_id: p[0], login_pw: p[1], assigned_to: null })));
          if (svc === "jarana") db.state.dist_jarana = false; else db.state.distributed = false;
          return { ...db.state };
        });
        send({ k: "state", v: s });
        return list.length;
      },
      async accountStats(pw, svc = "plang") {
        guard(pw);
        const db = load();
        const acc = (db.accounts || []).filter((a) => (a.service || "plang") === svc);
        return { total: acc.length, assigned: acc.filter((a) => a.assigned_to).length, distributed: svc === "jarana" ? !!db.state.dist_jarana : !!db.state.distributed };
      },
      async accountList(pw, svc = "plang") {
        guard(pw);
        const db = load();
        return (db.accounts || []).filter((a) => (a.service || "plang") === svc)
          .map((a) => ({ login_id: a.login_id, name: a.assigned_to ? (db.participants[a.assigned_to] || {}).name : null }));
      },
      async distribute(pw, onOff, svc = "plang") {
        guard(pw);
        const s = tx((db) => {
          if (!onOff) (db.accounts || []).forEach((a) => { if ((a.service || "plang") === svc) a.assigned_to = null; });
          if (svc === "jarana") db.state.dist_jarana = onOff; else db.state.distributed = onOff;
          return { ...db.state };
        });
        send({ k: "state", v: s });
      },
      async claimAccount(svc = "plang") {
        return tx((db) => {
          const acc = (db.accounts || []).filter((a) => (a.service || "plang") === svc);
          const mine = acc.find((a) => a.assigned_to === me.id);
          if (mine) return { status: "ok", login_id: mine.login_id, login_pw: mine.login_pw };
          if (!(svc === "jarana" ? db.state.dist_jarana : db.state.distributed)) return { status: "waiting" };
          const free = acc.filter((a) => !a.assigned_to);
          if (!free.length) return { status: "empty" };
          const pick = free[Math.floor(Math.random() * free.length)];
          pick.assigned_to = me.id;
          return { status: "ok", login_id: pick.login_id, login_pw: pick.login_pw };
        });
      },
      resetDemo() { localStorage.removeItem(KEY); },
    };
  }

  const useSupabase = cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY && window.supabase;
  window.Backend = useSupabase ? makeSupabase() : makeDemo();
})();
