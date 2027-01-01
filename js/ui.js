/* UI helpers: DOM builder, toasts, modals, states. */
EC.ui = {};
EC.ui.el = function (tag, attrs, kids) {
  var n = document.createElement(tag);
  attrs = attrs || {};
  Object.keys(attrs).forEach(function (k) {
    if (k === "class") n.className = attrs[k];
    else if (k === "text") n.textContent = attrs[k];
    else if (k.slice(0, 2) === "on") n.addEventListener(k.slice(2), attrs[k]);
    else n.setAttribute(k, attrs[k]);
  });
  (kids || []).forEach(function (k) { n.appendChild(k); });
  return n;
};
EC.ui.toast = function (msg, type) {
  var w = document.getElementById("toastWrap");
  var t = EC.ui.el("div", { class: "toast" + (type === "err" ? " err" : ""), text: msg });
  w.appendChild(t);
  setTimeout(function () { t.remove(); }, 3200);
};
EC.ui.modal = function (title, bodyNodes, onMount) {
  var root = document.getElementById("modalRoot");
  root.innerHTML = "";
  var close = EC.ui.el("button", { class: "btn btn-ghost btn-small", text: "Close", onclick: function () { root.innerHTML = ""; } });
  var m = EC.ui.el("div", { class: "modal", role: "dialog", "aria-modal": "true", "aria-label": title }, [
    EC.ui.el("h3", { text: title }), bodyNodes,
    EC.ui.el("div", { style: "margin-top:1rem;text-align:right" }, [close])
  ]);
  var back = EC.ui.el("div", { class: "modal-back", onclick: function (e) { if (e.target === back) root.innerHTML = ""; } }, [m]);
  root.appendChild(back);
  if (onMount) onMount(m);
  close.focus();
};
EC.ui.confirm = function (msg, onYes) {
  EC.ui.modal("Please confirm", [EC.ui.el("p", { text: msg })]);
  var root = document.getElementById("modalRoot");
  var btn = EC.ui.el("button", { class: "btn btn-danger", text: "Yes, continue", onclick: function () { root.innerHTML = ""; onYes(); } });
  root.querySelector(".modal div[style]").appendChild(btn);
};
EC.ui.state = function (msg, spin) {
  return EC.ui.el("div", { class: "state" }, spin ? [EC.ui.el("span", { class: "spinner", role: "status" }), EC.ui.el("span", { text: " " + msg })] : [EC.ui.el("p", { text: msg })]);
};
EC.ui.empty = function (msg) { return EC.ui.state(msg, false); };
EC.ui.loading = function (msg) { return EC.ui.state(msg || "Loading…", true); };
EC.ui.esc = function (s) { return String(s); };
EC.ui.pct = function (done, total) { return total ? Math.round(done / total * 100) : 0; };
EC.ui.reveal = function (root) {
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: .12 });
  root.querySelectorAll(".reveal").forEach(function (n) { io.observe(n); });
};
EC.ui.courseCard = function (c) {
  var enrolled = EC.isEnrolled(c.id);
  var p = EC.getProgress(c.id);
  var card = EC.ui.el("article", { class: "card reveal" }, [
    EC.ui.el("span", { class: "tag", text: c.category }),
    EC.ui.el("h3", { text: c.title }),
    EC.ui.el("p", { class: "muted", text: c.desc }),
    EC.ui.el("p", { class: "muted", text: "By " + c.teacher + " · " + c.level + " · " + c.lessons.length + " chapters · demo rating " + c.rating + "/5" }),
    EC.ui.el("div", { class: "progress" }, [EC.ui.el("span", { style: "width:" + p.pct + "%" })]),
    EC.ui.el("p", { class: "muted", text: (enrolled ? p.pct + "% complete" : "PKR " + c.price + " (demo price)") }),
    EC.ui.el("button", { class: "btn " + (enrolled ? "btn-ghost" : "btn-primary"), text: enrolled ? "Continue learning" : "Enroll",
      onclick: function () {
        if (!enrolled) { EC.toggleEnroll(c.id); EC.ui.toast("Enrolled in " + c.title + " (demo)"); EC.app.render(); }
        else location.hash = "#/classroom?course=" + c.id;
      } })
  ]);
  return card;
};