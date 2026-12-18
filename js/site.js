/* Firebirds AZ — shared header/footer, content rendering and forms.
   Content comes from Supabase (edited at admin.html) once js/config.js is filled in.
   Until then, and as a backup if Supabase can't be reached, it uses data/site-data.js. */
(function () {
  "use strict";
  var D = window.FIREBIRDS || {};
  var C = D.club || {};
  var TZ = "America/Phoenix"; // Arizona: MST all year
  var CFG = window.FIREBIRDS_CONFIG || {};
  var LIVE = !!(CFG.supabaseUrl && CFG.supabaseAnonKey);
  var API = LIVE ? CFG.supabaseUrl.replace(/\/+$/, "") + "/rest/v1/" : "";
  function apiHeaders(extra) {
    return Object.assign({ apikey: CFG.supabaseAnonKey, Authorization: "Bearer " + CFG.supabaseAnonKey }, extra || {});
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function fmt(iso, opts) {
    try { return new Intl.DateTimeFormat("en-US", Object.assign({ timeZone: TZ }, opts)).format(new Date(iso)); }
    catch (e) { return iso; }
  }
  var SAMPLE = ' <span class="kind" title="Placeholder — replace in data/site-data.js">Sample</span>';

  var ICON = {
    ig: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2c3.2 0 3.6 0 4.8.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1 .4 2.2.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 1.2-.2 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1 .4-2.2.4-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-1.2-.1-1.8-.2-2.2-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.8-.9-1.4-.2-.4-.4-1-.4-2.2C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8c.1-1.2.2-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1-.4 2.2-.4C8.4 2.2 8.8 2.2 12 2.2zm0 4.7a5.1 5.1 0 1 0 0 10.2 5.1 5.1 0 0 0 0-10.2zm0 8.4a3.3 3.3 0 1 1 0-6.6 3.3 3.3 0 0 1 0 6.6zm5.3-9.8a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4z"/></svg>',
    fb: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8.1v3h2.5V21h2.9z"/></svg>'
  };

  /* ---------- Header (static HTML; this only wires the mobile menu) ---------- */
  function wireNav() {
    var btn = document.querySelector(".nav-toggle");
    var nav = document.getElementById("main-nav");
    if (!btn || !nav) return;
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open);
      btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
  }

  /* ---------- Content blocks (elements with data-render="...") ---------- */
  var R = {};

  R.announcement = function (el) {
    var a = D.announcement;
    if (!a || !a.show) { el.hidden = true; return; }
    el.hidden = false;
    el.innerHTML = esc(a.text) + (a.link ? ' <a href="' + esc(a.link) + '">' + esc(a.linkText || "Learn more") + "</a>" : "");
  };

  function eventHTML(ev) {
    return '<article class="event" data-team="' + esc(ev.team || "") + '">' +
      '<div class="event-date"><div class="m">' + fmt(ev.start, { month: "short" }) + '</div><div class="d">' + fmt(ev.start, { day: "numeric" }) + "</div></div>" +
      "<div><h3>" + esc(ev.title) + (ev.sample ? SAMPLE : "") + "</h3>" +
      '<p class="meta">' + fmt(ev.start, { weekday: "long", hour: "numeric", minute: "2-digit" }) + " · " + esc(ev.location || "TBA") +
      (ev.team && ev.team !== "All" ? " · " + esc(ev.team) : "") + "</p></div>" +
      '<span class="kind">' + esc(ev.kind || "Event") + "</span></article>";
  }

  function upcoming() {
    var now = Date.now();
    return (D.schedule || []).filter(function (e) { return new Date(e.start).getTime() >= now - 6 * 3600e3; })
      .sort(function (a, b) { return new Date(a.start) - new Date(b.start); });
  }

  // data-team="Youth" shows that group's events plus club-wide ("All") ones.
  R.upcoming = function (el) {
    var team = el.dataset.team;
    var list = upcoming().filter(function (e) { return !team || e.team === team || e.team === "All"; })
      .slice(0, Number(el.dataset.limit) || 3);
    el.className = "event-list";
    el.innerHTML = list.length ? list.map(eventHTML).join("") : '<div class="empty">' + esc(el.dataset.empty || "New dates are on the way. Follow us on Instagram for updates.") + "</div>";
  };

  R.schedule = function (el) {
    var all = upcoming();
    var teams = ["All"].concat(all.map(function (e) { return e.team; }).filter(function (t, i, a) { return t && t !== "All" && a.indexOf(t) === i; }));
    var filters = document.createElement("div");
    filters.className = "filters";
    filters.setAttribute("role", "group");
    filters.setAttribute("aria-label", "Filter by team");
    filters.innerHTML = teams.map(function (t, i) { return '<button type="button" aria-pressed="' + (i === 0) + '" data-team="' + esc(t) + '">' + esc(t) + "</button>"; }).join("");
    var list = document.createElement("div");
    list.className = "event-list";
    function draw(team) {
      var items = all.filter(function (e) { return team === "All" || e.team === team || e.team === "All"; });
      list.innerHTML = items.length ? items.map(eventHTML).join("") : '<div class="empty">No upcoming events yet — check back soon.</div>';
    }
    filters.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      filters.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
      draw(b.dataset.team);
    });
    el.innerHTML = "";
    if (teams.length > 2) el.appendChild(filters);
    el.appendChild(list);
    draw("All");
  };

  R.tryouts = function (el) {
    var t = D.tryouts || {};
    var now = Date.now();
    var s = (t.sessions || []).filter(function (x) { return new Date(x.start).getTime() >= now; });
    el.className = "event-list";
    el.innerHTML = s.length ? s.map(function (x) {
      return eventHTML({ start: x.start, title: x.title || x.ages + " Tryout", kind: "Tryout", location: x.location, team: x.team, sample: x.sample });
    }).join("") : '<div class="empty"><strong>Tryout dates coming soon.</strong><br>Register your interest below and we’ll contact you as soon as dates are set.</div>';
  };

  R.flyers = function (el) {
    var f = (D.tryouts || {}).flyers || [];
    var section = el.closest("[data-hide-empty]");
    if (section) section.hidden = !f.length;
    el.innerHTML = f.map(function (x) {
      var pic = x.image
        ? '<a href="' + esc(x.image) + '" target="_blank" rel="noopener"><img src="' + esc(x.image) + '" alt="' + esc(x.title) + ' flyer" loading="lazy"></a>'
        : '<div class="flyer-soon"><img src="img/firebirds-logo.svg" alt=""><span>Flyer coming soon</span></div>';
      return '<article class="flyer">' + pic + "<h3>" + esc(x.title) + "</h3>" + (x.when ? '<p class="meta">' + esc(x.when) + "</p>" : "") + "</article>";
    }).join("");
  };

  R.bring = function (el) {
    el.innerHTML = ((D.tryouts || {}).bring || []).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("");
  };

  var GROUP_LABEL = { "Youth": "10U–14U", "High School": "High School", "Development": "Development" };
  var GROUP_PAGE = { "Youth": "youth.html", "High School": "high-school.html", "Development": "development.html" };

  // data-group="Youth" → coaches assigned to that group; data-lessons → coaches who give private lessons.
  R.coaches = function (el) {
    var group = el.dataset.group, lessons = "lessons" in el.dataset;
    var list = (D.coaches || []).filter(function (c) {
      if (lessons) return c.lessons;
      if (group) return (c.groups || []).indexOf(group) >= 0;
      return true;
    });
    var section = el.closest("[data-hide-empty]");
    if (section) section.hidden = !list.length;
    if (!list.length) {
      el.innerHTML = '<div class="empty">' + esc(el.dataset.empty || "Coaches will be listed soon.") + "</div>";
      return;
    }
    el.innerHTML = list.map(function (c) {
      var pic = c.photo ? '<img src="' + esc(c.photo) + '" alt="' + esc(c.name) + '">'
                        : '<img class="placeholder" src="img/firebirds-logo.svg" alt="">';
      var tags = (c.groups || []).filter(function (g) { return g !== group; }).map(function (g) {
        return GROUP_PAGE[g] ? '<a href="' + GROUP_PAGE[g] + '">' + esc(GROUP_LABEL[g] || g) + "</a>" : "";
      }).join("");
      if (c.lessons && !lessons) tags += '<a class="lesson-tag" href="development.html#lessons">Private lessons</a>';
      return '<article class="coach"><div class="avatar">' + pic + "</div>" +
        "<h3>" + esc(c.name) + (c.sample ? SAMPLE : "") + '</h3><div class="role">' + esc(c.role) + "</div>" +
        (c.specialties ? '<p class="specialties"><strong>Specialties:</strong> ' + esc(c.specialties) + "</p>" : "") +
        (c.bio ? "<p>" + esc(c.bio) + "</p>" : "") +
        (c.email || c.phone ? '<p class="coach-contact">' +
          (c.email ? '<a href="mailto:' + esc(c.email) + '">' + esc(c.email) + "</a>" : "") +
          (c.email && c.phone ? "<br>" : "") +
          (c.phone ? '<a href="tel:+1' + esc(String(c.phone).replace(/\D/g, "").slice(-10)) + '">' + esc(c.phone) + "</a>" : "") +
          "</p>" : "") +
        (tags ? '<div class="coach-tags">' + tags + "</div>" : "") +
        (lessons ? '<a class="btn" href="contact.html?lesson=' + encodeURIComponent(c.name) + '#contact-form">Ask about lessons</a>' : "") +
        "</article>";
    }).join("");
  };

  R.store = function (el) {
    if (C.teamStoreUrl) el.innerHTML = '<a class="btn" href="' + esc(C.teamStoreUrl) + '" target="_blank" rel="noopener">Team Store</a>';
    else el.remove();
  };

  R.socials = function (el) {
    var h = "";
    if (C.facebook) h += '<a href="' + esc(C.facebook) + '" aria-label="Facebook" rel="noopener" target="_blank">' + ICON.fb + "</a>";
    if (C.instagram) h += '<a href="' + esc(C.instagram) + '" aria-label="Instagram" rel="noopener" target="_blank">' + ICON.ig + "</a>";
    el.innerHTML = h;
  };

  R.year = function (el) { el.textContent = fmt(new Date().toISOString(), { year: "numeric" }); };

  R.phone = function (el) { el.textContent = C.phone; el.href = "tel:" + C.phoneHref; };

  function renderBlocks(only) {
    document.querySelectorAll("[data-render]").forEach(function (el) {
      var name = el.dataset.render;
      if (only && only.indexOf(name) < 0) return;
      var fn = R[name];
      if (fn) fn(el);
    });
  }

  /* ---------- Live content from Supabase (falls back to site-data.js) ---------- */
  function loadLive() {
    if (!LIVE) return;
    function get(path) {
      return fetch(API + path, { headers: apiHeaders() }).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        return r.json();
      });
    }
    Promise.all([
      get("events?select=start_at,title,kind,team,location&order=start_at.asc"),
      get("coaches?select=name,role,bio,photo_url,groups,offers_lessons,specialties&order=sort_order.asc,id.asc"),
      get("settings?select=key,value")
    ]).then(function (res) {
      var events = res[0].map(function (e) {
        return { start: e.start_at, title: e.title, kind: e.kind, team: e.team, location: e.location };
      });
      D.schedule = events;
      D.tryouts = Object.assign({}, D.tryouts, {
        sessions: events.filter(function (e) { return e.kind === "Tryout"; })
      });
      if (res[1].length) {
        D.coaches = res[1].map(function (c) {
          return { name: c.name, role: c.role, bio: c.bio, photo: c.photo_url, groups: c.groups || [], lessons: c.offers_lessons, specialties: c.specialties };
        });
      }
      res[2].forEach(function (row) { if (row.key === "announcement") D.announcement = row.value; });
      renderBlocks(["announcement", "upcoming", "schedule", "tryouts", "coaches"]);
    }).catch(function () { /* keep the built-in content */ });
  }

  /* ---------- Forms: saved to Supabase, read at admin.html ---------- */
  var FIELD_MAP = {
    contact: { name: "name", email: "email", phone: "phone", message: "message" },
    tryout: { name: "parent", email: "email", phone: "phone", message: "notes" },
    subscribe: { email: "email" }
  };

  function wireForms() {
    document.querySelectorAll("form[data-form]").forEach(function (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var kind = form.dataset.form;
        var status = form.querySelector(".form-status");
        var btn = form.querySelector("[type=submit]");
        var data = {};
        new FormData(form).forEach(function (v, k) { data[k] = String(v).trim(); });
        var show = function (html) { status.classList.remove("hidden"); status.innerHTML = html; };
        var callUs = "please call us at <a href=\"tel:" + esc(C.phoneHref) + "\">" + esc(C.phone) + "</a>.";
        if (data.company) { form.reset(); show("<strong>Thanks!</strong>"); return; } // spam trap
        if (!LIVE) { show("Online forms aren’t connected yet, " + callUs); return; }
        var map = FIELD_MAP[kind] || {};
        var row = { kind: kind, details: {} };
        Object.keys(map).forEach(function (col) { row[col] = data[map[col]] || null; });
        Object.keys(data).forEach(function (k) {
          var used = Object.keys(map).some(function (col) { return map[col] === k; });
          if (!used && k !== "company") row.details[k] = data[k];
        });
        btn.disabled = true;
        fetch(API + "submissions", {
          method: "POST",
          headers: apiHeaders({ "Content-Type": "application/json", Prefer: "return=minimal" }),
          body: JSON.stringify(row)
        }).then(function (r) {
          if (!r.ok) throw new Error(r.status);
          form.reset();
          show(kind === "subscribe" ? "<strong>You’re signed up!</strong>" : "<strong>Thanks!</strong> We got your message and will be in touch soon.");
        }).catch(function () {
          show("Sorry, that didn’t send. " + callUs.charAt(0).toUpperCase() + callUs.slice(1));
        }).then(function () { btn.disabled = false; });
      });
    });
  }

  function prefillLesson() {
    var m = /[?&]lesson=([^&#]*)/.exec(location.search);
    var box = document.getElementById("c-msg");
    if (m && box && !box.value) box.value = "Hi, I'd like to ask about private lessons with " + decodeURIComponent(m[1].replace(/\+/g, " ")) + ".";
  }

  wireNav();
  renderBlocks();
  prefillLesson();
  loadLive();
  wireForms();
})();
