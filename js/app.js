/* Router, auth state, theme, navigation. */
(function () {
  "use strict";
  EC.app = {
    user: function () { return EC.store.get("session", null); },
    login: function (u) { EC.store.set("session", { name: u.name, email: u.email, role: u.role }); drawAuth(); },
    logout: function () { localStorage.removeItem("ec_session"); drawAuth(); EC.ui.toast("Signed out"); location.hash = "#/home"; },
    render: function (extra) {
      var main = document.getElementById("main");
      main.innerHTML = "";
      main.appendChild(EC.ui.loading("Loading EDUCORE"));
      var hash = location.hash || "#/home";
      var parts = hash.replace(/^#\/?/, "").split("?");
      var route = parts[0] || "home";
      var q = {};
      if (parts[1]) parts[1].split("&").forEach(function (kv) { var p = kv.split("="); q[p[0]] = decodeURIComponent(p[1] || ""); });
      if (extra) Object.keys(extra).forEach(function (k) { q[k] = extra[k]; });
      var map = {
        home: EC.pages.home, courses: EC.pages.courses, materials: EC.pages.materials,
        classroom: EC.pages.classroom, quiz: EC.pages.quiz, planner: EC.pages.planner,
        dashboard: EC.pages2.dashboard, teacher: EC.pages2.teacher, admin: EC.pages2.admin,
        about: EC.pages2.about, contact: EC.pages2.contact, login: EC.pages2.login
      };
      setTimeout(function () {
        main.innerHTML = "";
        var fn = map[route] || EC.pages.home;
        fn(main, q);
        document.querySelectorAll("[data-nav]").forEach(function (a) {
          a.classList.toggle("active", a.getAttribute("data-nav") === route);
        });
        window.scrollTo(0, 0);
      }, 120);
    }
  };

  function drawAuth() {
    var area = document.getElementById("authArea");
    area.innerHTML = "";
    var u = EC.app.user();
    if (u) {
      area.appendChild(EC.ui.el("a", { class: "btn btn-ghost btn-small", href: u.role === "teacher" ? "#/teacher" : u.role === "admin" ? "#/admin" : "#/dashboard", text: u.name + " (" + u.role + ")" }));
      area.appendChild(EC.ui.el("button", { class: "btn btn-primary btn-small", text: "Sign out", onclick: EC.app.logout }));
    } else {
      area.appendChild(EC.ui.el("a", { class: "btn btn-primary btn-small", href: "#/login", text: "Sign in" }));
    }
  }

  function setTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    EC.store.set("theme", t);
    document.getElementById("themeToggle").textContent = t === "dark" ? "☀" : "🌙";
  }

  document.getElementById("yr").textContent = new Date().getFullYear();
  EC.initData();
  setTheme(EC.store.get("theme", "light"));

  document.getElementById("themeToggle").addEventListener("click", function () {
    setTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark");
  });

  var nav = document.getElementById("mainNav"), tog = document.getElementById("navToggle");
  tog.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    tog.setAttribute("aria-expanded", String(open));
  });
  nav.addEventListener("click", function (e) {
    if (e.target.tagName === "A") { nav.classList.remove("open"); tog.setAttribute("aria-expanded", "false"); }
  });

  drawAuth();
  window.addEventListener("hashchange", function () { EC.app.render(); });
  if (!location.hash) location.hash = "#/home";
  EC.app.render();
})();