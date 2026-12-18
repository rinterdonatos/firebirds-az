/* Firebirds AZ — admin dashboard (admin.html).
   Talks to Supabase using js/config.js. Open admin.html?demo to try it without Supabase. */
(function () {
  "use strict";
  var TZ = "America/Phoenix";
  var CFG = window.FIREBIRDS_CONFIG || {};
  var DEMO = /[?&]demo\b/.test(location.search);
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function fmt(iso, opts) {
    return new Intl.DateTimeFormat("en-US", Object.assign({ timeZone: TZ }, opts)).format(new Date(iso));
  }
  // Arizona is UTC-7 all year, so conversions are fixed.
  function toInput(iso) {
    var d = new Date(new Date(iso).getTime() - 7 * 3600e3);
    return d.toISOString().slice(0, 16);
  }
  function fromInput(v) { return v + ":00-07:00"; }

  var toastTimer;
  function toast(msg, bad) {
    var t = $("#toast");
    t.textContent = msg;
    t.className = "toast" + (bad ? " bad" : "");
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 3200);
  }
  function fail(err) { toast((err && err.message) || "Something went wrong.", true); }

  /* ================= Data layer ================= */
  function supabaseApi() {
    var sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey);
    function out(r) { if (r.error) throw r.error; return r.data; }
    return {
      session: function () { return sb.auth.getSession().then(function (r) { return r.data.session && { email: r.data.session.user.email }; }); },
      onRecovery: function (cb) { sb.auth.onAuthStateChange(function (ev) { if (ev === "PASSWORD_RECOVERY") cb(); }); },
      signIn: function (email, pw) { return sb.auth.signInWithPassword({ email: email, password: pw }).then(out); },
      signUp: function (email, pw) {
        return sb.auth.signUp({ email: email, password: pw, options: { emailRedirectTo: location.href.split("#")[0] } }).then(out);
      },
      signOut: function () { return sb.auth.signOut(); },
      resetPassword: function (email) { return sb.auth.resetPasswordForEmail(email, { redirectTo: location.href.split("#")[0] }).then(out); },
      updatePassword: function (pw) { return sb.auth.updateUser({ password: pw }).then(out); },
      isAdmin: function () { return sb.rpc("is_admin").then(out); },
      list: function (table, order, asc) { return sb.from(table).select("*").order(order, { ascending: asc !== false }).then(out); },
      insert: function (table, row) { return sb.from(table).insert(row).then(out); },
      update: function (table, key, val, row) { return sb.from(table).update(row).eq(key, val).then(out); },
      remove: function (table, key, val) { return sb.from(table).delete().eq(key, val).then(out); },
      upsert: function (table, row) { return sb.from(table).upsert(row).then(out); }
    };
  }

  function demoApi() {
    var KEY = "firebirds-admin-demo";
    var now = Date.now(), day = 864e5;
    var db = JSON.parse(localStorage.getItem(KEY) || "null") || {
      seq: 100,
      user: null,
      admins: [{ email: "coach@example.com", added_at: new Date(now - 30 * day).toISOString() }],
      submissions: [
        { id: 1, kind: "contact", name: "Jordan Smith", email: "jordan@example.com", phone: "(480) 555-0101", message: "Hi! My son is 12 and interested in joining. When is the next tryout?", details: {}, is_read: false, created_at: new Date(now - 2 * 3600e3).toISOString() },
        { id: 2, kind: "tryout", name: "Alex Rivera", email: "alex@example.com", phone: "(602) 555-0144", message: "He plays shortstop and pitches.", details: { player: "Sam Rivera", age_group: "13U", position: "SS / P", current_team: "Desert Mountain LL" }, is_read: false, created_at: new Date(now - day).toISOString() },
        { id: 3, kind: "subscribe", name: null, email: "fan@example.com", phone: null, message: null, details: {}, is_read: true, created_at: new Date(now - 3 * day).toISOString() }
      ],
      events: [
        { id: 4, start_at: new Date(now + 9 * day).toISOString(), title: "10U–14U Tryouts", kind: "Tryout", team: "Youth", location: "Scottsdale" },
        { id: 5, start_at: new Date(now + 16 * day).toISOString(), title: "Winter Hitting Clinic", kind: "Clinic", team: "All", location: "Scottsdale Airpark" }
      ],
      coaches: [],
      settings: [{ key: "announcement", value: { show: true, text: "Firebirds are having tryouts! 10U-18U. New dates coming soon.", linkText: "Click to Tryout", link: "tryouts.html" } }]
    };
    var KEYS = { admins: "email", settings: "key" };
    function save() { localStorage.setItem(KEY, JSON.stringify(db)); }
    function later(v) { return new Promise(function (res) { setTimeout(function () { res(v); }, 120); }); }
    return {
      session: function () { return later(db.user && { email: db.user }); },
      onRecovery: function () {},
      signIn: function (email) { db.user = email; save(); return later({}); },
      signUp: function (email) { db.user = email; save(); return later({ session: {} }); },
      signOut: function () { db.user = null; save(); return later(); },
      resetPassword: function () { return later(); },
      updatePassword: function () { return later(); },
      isAdmin: function () { return later(true); },
      list: function (table, order, asc) {
        var rows = db[table].slice().sort(function (a, b) {
          var x = a[order], y = b[order];
          return (x > y ? 1 : x < y ? -1 : 0) * (asc === false ? -1 : 1);
        });
        return later(JSON.parse(JSON.stringify(rows)));
      },
      insert: function (table, row) {
        row = Object.assign({}, row);
        if (!KEYS[table]) row.id = ++db.seq;
        if (table === "admins") row.added_at = new Date().toISOString();
        db[table].push(row); save(); return later();
      },
      update: function (table, key, val, row) {
        db[table].forEach(function (r) { if (r[key] === val) Object.assign(r, row); }); save(); return later();
      },
      remove: function (table, key, val) {
        db[table] = db[table].filter(function (r) { return r[key] !== val; }); save(); return later();
      },
      upsert: function (table, row) {
        var k = KEYS[table] || "id";
        var hit = db[table].filter(function (r) { return r[k] === row[k]; })[0];
        if (hit) Object.assign(hit, row); else db[table].push(row);
        save(); return later();
      }
    };
  }

  /* ================= Views ================= */
  function showView(name) {
    ["loading", "offline", "setup", "login", "newpass", "denied", "app"].forEach(function (v) { $("#view-" + v).hidden = v !== name; });
  }
  function status(form, html, bad) {
    var s = $(".form-status", form);
    s.classList.remove("hidden");
    s.classList.toggle("bad", !!bad);
    s.innerHTML = html;
  }

  var api, me = null;

  // If Supabase doesn't answer (for example the free project was paused), say so instead of a blank page.
  function withTimeout(p, ms) {
    return Promise.race([p, new Promise(function (_, no) { setTimeout(function () { no(new Error("timeout")); }, ms); })]);
  }
  function offline() { showView("offline"); }

  function start() {
    if (DEMO) { api = demoApi(); $("#demo-note").hidden = false; }
    else if (CFG.supabaseUrl && CFG.supabaseAnonKey && window.supabase) api = supabaseApi();
    else { showView("setup"); return; }
    api.onRecovery(function () { showView("newpass"); });
    if (/type=recovery/.test(location.hash)) { showView("newpass"); return; }
    showView("loading");
    withTimeout(api.session(), 12000).then(enter).catch(offline);
  }

  function enter(session) {
    me = session && session.email;
    $("#who").hidden = !me;
    $("#who-email").textContent = me || "";
    if (!me) { showView("login"); return; }
    showView("loading");
    withTimeout(api.isAdmin(), 12000).then(function (ok) {
      if (!ok) { showView("denied"); return; }
      showView("app");
      loadAll();
    }).catch(offline);
  }

  /* ---------- Sign in / account ---------- */
  var loginMode = "in";
  $$("#login-form [type=submit]").forEach(function (b) { b.addEventListener("click", function () { loginMode = b.dataset.mode; }); });
  $("#login-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var form = e.target, email = $("#l-email").value.trim(), pw = $("#l-pass").value;
    if (loginMode === "up") {
      api.signUp(email, pw).then(function (data) {
        if (data && data.session) return api.session().then(enter);
        status(form, "Account created. Check your email for a confirmation link, then sign in here.");
      }).catch(function (err) { status(form, esc(err.message), true); });
    } else {
      api.signIn(email, pw).then(function () { return api.session(); }).then(enter)
        .catch(function (err) { status(form, esc(err.message), true); });
    }
  });
  $("#forgot").addEventListener("click", function () {
    var form = $("#login-form"), email = $("#l-email").value.trim();
    if (!email) { status(form, "Type your email above first, then click “Forgot password?”.", true); return; }
    api.resetPassword(email).then(function () { status(form, "If that email has an account, a reset link is on its way."); })
      .catch(function (err) { status(form, esc(err.message), true); });
  });
  $("#newpass-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var form = e.target;
    api.updatePassword($("#np-pass").value).then(function () {
      history.replaceState(null, "", location.pathname + location.search);
      toast("Password saved.");
      return api.session().then(enter);
    }).catch(function (err) { status(form, esc(err.message), true); });
  });
  $("#sign-out").addEventListener("click", function () { api.signOut().then(function () { enter(null); }); });

  /* ---------- Tabs ---------- */
  $$(".tabs [data-tab]").forEach(function (b) {
    b.addEventListener("click", function () {
      $$(".tabs [data-tab]").forEach(function (x) { x.setAttribute("aria-selected", x === b); });
      $$(".tab").forEach(function (t) { t.hidden = t.id !== "tab-" + b.dataset.tab; });
    });
  });

  function loadAll() { loadMessages(); loadEvents(); loadCoaches(); loadBanner(); loadAdmins(); }

  /* ---------- Messages ---------- */
  var messages = [], msgFilter = "all";
  var KIND_LABEL = { contact: "Contact", tryout: "Tryout sign-up", subscribe: "Subscriber" };
  var DETAIL_LABEL = { player: "Player", age_group: "Age group", position: "Position", current_team: "School / team" };

  function loadMessages() {
    api.list("submissions", "created_at", false).then(function (rows) { messages = rows; drawMessages(); }).catch(fail);
  }
  function filteredMessages() {
    return messages.filter(function (m) {
      return msgFilter === "all" || (msgFilter === "unread" ? !m.is_read : m.kind === msgFilter);
    });
  }
  function drawMessages() {
    var unread = messages.filter(function (m) { return !m.is_read; }).length;
    $("#unread-count").hidden = !unread;
    $("#unread-count").textContent = unread;
    var list = filteredMessages();
    $("#msg-list").innerHTML = list.length ? list.map(function (m) {
      var d = m.details || {};
      var extra = Object.keys(d).filter(function (k) { return d[k]; }).map(function (k) {
        return "<div><dt>" + esc(DETAIL_LABEL[k] || k) + "</dt><dd>" + esc(d[k]) + "</dd></div>";
      }).join("");
      return '<article class="card' + (m.is_read ? "" : " unread") + '">' +
        '<header><span class="tag tag-' + esc(m.kind) + '">' + esc(KIND_LABEL[m.kind] || m.kind) + "</span>" +
        '<time>' + fmt(m.created_at, { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }) + "</time></header>" +
        "<h4>" + esc(m.name || m.email || "(no name)") + "</h4>" +
        '<p class="contact-line">' + (m.email ? '<a href="mailto:' + esc(m.email) + '">' + esc(m.email) + "</a>" : "") +
        (m.phone ? ' · <a href="tel:' + esc(m.phone.replace(/[^\d+]/g, "")) + '">' + esc(m.phone) + "</a>" : "") + "</p>" +
        (extra ? '<dl class="details">' + extra + "</dl>" : "") +
        (m.message ? '<p class="msg">' + esc(m.message) + "</p>" : "") +
        '<div class="card-actions"><button class="btn btn-sm btn-gray" data-act="read" data-id="' + m.id + '">' + (m.is_read ? "Mark unread" : "Mark read") + "</button>" +
        '<button class="btn btn-sm btn-danger" data-act="del" data-id="' + m.id + '">Delete</button></div></article>';
    }).join("") : '<div class="empty">No messages here yet.</div>';
  }
  $("#msg-filter").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    msgFilter = b.dataset.f;
    $$("#msg-filter button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
    drawMessages();
  });
  $("#msg-list").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-act]"); if (!b) return;
    var id = Number(b.dataset.id);
    var m = messages.filter(function (x) { return x.id === id; })[0];
    if (b.dataset.act === "read") {
      api.update("submissions", "id", id, { is_read: !m.is_read }).then(loadMessages).catch(fail);
    } else if (confirm("Delete this message? This can’t be undone.")) {
      api.remove("submissions", "id", id).then(function () { toast("Message deleted."); loadMessages(); }).catch(fail);
    }
  });
  $("#msg-csv").addEventListener("click", function () {
    var list = filteredMessages();
    var cols = ["created_at", "kind", "name", "email", "phone", "message", "player", "age_group", "position", "current_team"];
    var q = function (v) { v = v == null ? "" : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var csv = [cols.join(",")].concat(list.map(function (m) {
      var d = m.details || {};
      return cols.map(function (c) { return q(c in m ? (c === "created_at" ? fmt(m.created_at, { dateStyle: "short", timeStyle: "short" }) : m[c]) : d[c]); }).join(",");
    })).join("\n");
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "firebirds-" + msgFilter + "-messages.csv";
    a.click();
  });

  /* ---------- Generic list + edit form helper ---------- */
  function formData(form) {
    var o = {};
    $$("input, select, textarea", form).forEach(function (el) {
      if (!el.name) return;
      o[el.name] = el.type === "checkbox" ? el.checked : el.value.trim();
    });
    return o;
  }
  function editor(opts) {
    var form = $(opts.form), cancel = $(opts.cancel), title = $(opts.title);
    function reset() {
      form.reset(); form.elements.id.value = ""; cancel.hidden = true; title.textContent = opts.addTitle;
    }
    cancel.addEventListener("click", reset);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var d = formData(form), id = d.id; delete d.id;
      var row = opts.toRow(d);
      var p = id ? api.update(opts.table, "id", Number(id), row) : api.insert(opts.table, row);
      p.then(function () { toast(id ? "Saved." : "Added."); reset(); opts.reload(); }).catch(fail);
    });
    return {
      edit: function (r) {
        opts.fill(form, r); form.elements.id.value = r.id; cancel.hidden = false; title.textContent = opts.editTitle;
        form.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };
  }

  /* ---------- Events ---------- */
  var events = [];
  var eventEditor = editor({
    form: "#event-form", cancel: "#event-cancel", title: "#event-form-title", table: "events",
    addTitle: "Add an event", editTitle: "Edit event",
    toRow: function (d) { return { start_at: fromInput(d.when), title: d.title, kind: d.kind, team: d.team, location: d.location || null }; },
    fill: function (f, r) {
      f.elements.when.value = toInput(r.start_at); f.elements.title.value = r.title; f.elements.kind.value = r.kind;
      f.elements.team.value = r.team; f.elements.location.value = r.location || "";
    },
    reload: function () { loadEvents(); }
  });
  function eventRow(r) {
    return '<div class="row"><div class="when">' + fmt(r.start_at, { weekday: "short", month: "short", day: "numeric" }) +
      "<small>" + fmt(r.start_at, { hour: "numeric", minute: "2-digit" }) + "</small></div>" +
      '<div class="what"><strong>' + esc(r.title) + '</strong><small>' + esc(r.kind) + " · " + esc(r.team === "Youth" ? "10U–14U" : r.team) + (r.location ? " · " + esc(r.location) : "") + "</small></div>" +
      '<div class="row-actions"><button class="btn btn-sm btn-gray" data-act="edit" data-id="' + r.id + '">Edit</button>' +
      '<button class="btn btn-sm btn-danger" data-act="del" data-id="' + r.id + '">Delete</button></div></div>';
  }
  function loadEvents() {
    api.list("events", "start_at", true).then(function (rows) {
      events = rows;
      var cut = Date.now() - 6 * 3600e3;
      var up = rows.filter(function (r) { return new Date(r.start_at) >= cut; });
      var past = rows.filter(function (r) { return new Date(r.start_at) < cut; }).reverse();
      $("#event-list").innerHTML = up.length ? up.map(eventRow).join("") : '<div class="empty">No upcoming events. Add one above.</div>';
      $("#event-past").innerHTML = past.length ? past.map(eventRow).join("") : '<div class="empty">No past events.</div>';
    }).catch(fail);
  }
  $("#tab-events").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-act]"); if (!b) return;
    var id = Number(b.dataset.id);
    var r = events.filter(function (x) { return x.id === id; })[0];
    if (b.dataset.act === "edit") eventEditor.edit(r);
    else if (confirm("Delete “" + r.title + "”?")) api.remove("events", "id", id).then(function () { toast("Event deleted."); loadEvents(); }).catch(fail);
  });

  /* ---------- Coaches ---------- */
  var coaches = [];
  var coachEditor = editor({
    form: "#coach-form", cancel: "#coach-cancel", title: "#coach-form-title", table: "coaches",
    addTitle: "Add a coach", editTitle: "Edit coach",
    toRow: function (d) {
      var groups = [];
      if (d.g_youth) groups.push("Youth");
      if (d.g_hs) groups.push("High School");
      if (d.g_dev) groups.push("Development");
      return {
        name: d.name, role: d.role || null, bio: d.bio || null, photo_url: d.photo_url || null,
        sort_order: Number(d.sort_order) || 0, groups: groups, offers_lessons: !!d.offers_lessons, specialties: d.specialties || null
      };
    },
    fill: function (f, r) {
      var g = r.groups || [];
      f.elements.name.value = r.name; f.elements.role.value = r.role || ""; f.elements.bio.value = r.bio || "";
      f.elements.photo_url.value = r.photo_url || ""; f.elements.sort_order.value = r.sort_order || 0;
      f.elements.g_youth.checked = g.indexOf("Youth") >= 0;
      f.elements.g_hs.checked = g.indexOf("High School") >= 0;
      f.elements.g_dev.checked = g.indexOf("Development") >= 0;
      f.elements.offers_lessons.checked = !!r.offers_lessons;
      f.elements.specialties.value = r.specialties || "";
    },
    reload: function () { loadCoaches(); }
  });
  function loadCoaches() {
    api.list("coaches", "sort_order", true).then(function (rows) {
      coaches = rows;
      $("#coach-list").innerHTML = rows.length ? rows.map(function (r) {
        var label = { "Youth": "10U–14U", "High School": "High School", "Development": "Development" };
        var bits = [r.role].concat((r.groups || []).map(function (g) { return label[g] || g; }));
        if (r.offers_lessons) bits.push("Lessons" + (r.specialties ? ": " + r.specialties : ""));
        return '<div class="row"><div class="what"><strong>' + esc(r.name) + "</strong><small>" + esc(bits.filter(Boolean).join(" · ")) + "</small></div>" +
          '<div class="row-actions"><button class="btn btn-sm btn-gray" data-act="edit" data-id="' + r.id + '">Edit</button>' +
          '<button class="btn btn-sm btn-danger" data-act="del" data-id="' + r.id + '">Delete</button></div></div>';
      }).join("") : '<div class="empty">No coaches added yet.</div>';
    }).catch(fail);
  }
  $("#coach-list").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-act]"); if (!b) return;
    var id = Number(b.dataset.id);
    var r = coaches.filter(function (x) { return x.id === id; })[0];
    if (b.dataset.act === "edit") coachEditor.edit(r);
    else if (confirm("Remove " + r.name + "?")) api.remove("coaches", "id", id).then(function () { toast("Coach removed."); loadCoaches(); }).catch(fail);
  });

  /* ---------- Banner ---------- */
  function loadBanner() {
    api.list("settings", "key", true).then(function (rows) {
      var a = (rows.filter(function (r) { return r.key === "announcement"; })[0] || {}).value || {};
      var f = $("#banner-form").elements;
      f.show.checked = !!a.show; f.text.value = a.text || ""; f.linkText.value = a.linkText || ""; f.link.value = a.link || "";
    }).catch(fail);
  }
  $("#banner-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var d = formData(e.target);
    api.upsert("settings", { key: "announcement", value: d }).then(function () { toast("Banner saved."); }).catch(fail);
  });

  /* ---------- Admins ---------- */
  function loadAdmins() {
    api.list("admins", "email", true).then(function (rows) {
      $("#admin-list").innerHTML = rows.map(function (r) {
        var self = me && r.email.toLowerCase() === me.toLowerCase();
        return '<div class="row"><div class="what"><strong>' + esc(r.email) + "</strong><small>" +
          (self ? "You" : "Added " + fmt(r.added_at, { month: "short", day: "numeric", year: "numeric" })) + "</small></div>" +
          '<div class="row-actions">' + (self ? "" : '<button class="btn btn-sm btn-danger" data-email="' + esc(r.email) + '">Remove</button>') + "</div></div>";
      }).join("");
    }).catch(fail);
  }
  $("#admin-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var email = $("#a-email").value.trim().toLowerCase();
    api.insert("admins", { email: email }).then(function () { e.target.reset(); toast(email + " added."); loadAdmins(); }).catch(fail);
  });
  $("#admin-list").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-email]"); if (!b) return;
    if (confirm("Remove " + b.dataset.email + " from admins? They won’t be able to use this page.")) {
      api.remove("admins", "email", b.dataset.email).then(function () { toast("Admin removed."); loadAdmins(); }).catch(fail);
    }
  });

  start();
})();
