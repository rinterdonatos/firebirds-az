/* Firebirds AZ — shared header/footer, content rendering and forms.
   Content lives in data/site-data.js; you shouldn't need to edit this file for updates. */
(function () {
  "use strict";
  var D = window.FIREBIRDS || {};
  var C = D.club || {};
  var TZ = "America/Phoenix"; // Arizona: MST all year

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
    if (!a || !a.show) { el.remove(); return; }
    el.innerHTML = "<strong>" + esc(a.label) + "</strong><span>" + esc(a.text) + "</span>" +
      (a.link ? ' <a href="' + esc(a.link) + '">' + esc(a.linkText || "Learn more") + " →</a>" : "");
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

  R.upcoming = function (el) {
    var list = upcoming().slice(0, Number(el.dataset.limit) || 3);
    el.className = "event-list";
    el.innerHTML = list.length ? list.map(eventHTML).join("") : '<div class="empty">New dates are on the way. Follow us on Instagram for updates.</div>';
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
      return eventHTML({ start: x.start, title: x.ages + " Tryout", kind: "Tryout", location: x.location, sample: x.sample });
    }).join("") : '<div class="empty"><strong>Tryout dates coming soon.</strong><br>Register your interest below and we’ll contact you as soon as dates are set.</div>';
  };

  R.bring = function (el) {
    el.innerHTML = ((D.tryouts || {}).bring || []).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("");
  };

  R.coaches = function (el) {
    el.innerHTML = (D.coaches || []).map(function (c) {
      var initials = c.sample ? "FB" : c.name.split(/\s+/).map(function (w) { return w[0]; }).join("").slice(0, 2);
      return '<article class="card coach"><div class="avatar">' +
        (c.photo ? '<img src="' + esc(c.photo) + '" alt="' + esc(c.name) + '">' : esc(initials)) + "</div>" +
        "<h3>" + esc(c.name) + (c.sample ? SAMPLE : "") + '</h3><div class="role">' + esc(c.role) + "</div><p>" + esc(c.bio) + "</p></article>";
    }).join("");
  };

  R.contact = function (el) {
    var rows = [
      ["☎", "Phone", '<a href="tel:' + esc(C.phoneHref) + '">' + esc(C.phone) + "</a>"],
      C.email ? ["✉", "Email", '<a href="mailto:' + esc(C.email) + '">' + esc(C.email) + "</a>"] : null,
      ["⌖", "Location", '<a href="' + esc(C.mapsUrl) + '" target="_blank" rel="noopener">' + esc(C.address) + "</a>"],
      C.instagram ? ["◎", "Instagram", '<a href="' + esc(C.instagram) + '" target="_blank" rel="noopener">@scottsdalefirebirds</a>'] : null
    ].filter(Boolean);
    el.innerHTML = rows.map(function (r) {
      return '<li><span class="ico" aria-hidden="true">' + r[0] + "</span><div><b>" + r[1] + "</b>" + r[2] + "</div></li>";
    }).join("");
  };

  R.store = function (el) {
    if (C.teamStoreUrl) el.innerHTML = '<a class="btn btn-ghost" href="' + esc(C.teamStoreUrl) + '" target="_blank" rel="noopener">Team Store</a>';
    else el.remove();
  };

  R.socials = function (el) {
    var h = "";
    if (C.instagram) h += '<a href="' + esc(C.instagram) + '" aria-label="Instagram" rel="noopener" target="_blank">' + ICON.ig + "</a>";
    if (C.facebook) h += '<a href="' + esc(C.facebook) + '" aria-label="Facebook" rel="noopener" target="_blank">' + ICON.fb + "</a>";
    el.innerHTML = h;
  };

  R.year = function (el) { el.textContent = fmt(new Date().toISOString(), { year: "numeric" }); };

  R.phone = function (el) { el.textContent = C.phone; el.href = "tel:" + C.phoneHref; };

  function renderBlocks() {
    document.querySelectorAll("[data-render]").forEach(function (el) {
      var fn = R[el.dataset.render];
      if (fn) fn(el);
    });
  }

  /* ---------- Forms (Netlify Forms when deployed; friendly fallback otherwise) ---------- */
  function wireForms() {
    document.querySelectorAll("form[data-netlify]").forEach(function (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var status = form.querySelector(".form-status");
        var btn = form.querySelector("[type=submit]");
        btn.disabled = true;
        var body = new URLSearchParams(new FormData(form)).toString();
        var local = location.protocol === "file:" || /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
        var done = function (ok) {
          btn.disabled = false;
          status.classList.remove("hidden");
          if (ok) {
            form.reset();
            status.innerHTML = "<strong>Thanks!</strong> We got your message and will be in touch soon.";
          } else {
            status.innerHTML = "Sorry, that didn’t send. Please call us at <a href=\"tel:" + esc(C.phoneHref) + "\">" + esc(C.phone) + "</a>.";
          }
        };
        if (local) { status.classList.remove("hidden"); status.textContent = "Preview mode: forms send once the site is deployed."; btn.disabled = false; return; }
        fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: body })
          .then(function (r) { done(r.ok); })
          .catch(function () { done(false); });
      });
    });
  }

  wireNav();
  renderBlocks();
  wireForms();
})();
