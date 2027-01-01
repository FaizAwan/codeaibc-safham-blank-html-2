/* Student dashboard + shared dashboard shell. */
EC.pages2 = {};
EC.dashShell = function (root, tabs, active, renderTab) {
  var el = EC.ui.el;
  var body = el("div", {});
  function go(t) { body.innerHTML = ""; renderTab(t, body); }
  root.appendChild(el("section", { class: "section container" }, [
    el("div", { class: "dash-layout" }, [
      el("aside", { class: "dash-nav" }, tabs.map(function (t) {
        return el("button", { class: t.id === active ? "active" : "", text: t.label, onclick: function () { go(t.id); } });
      })),
      body
    ])
  ]));
  go(active);
};

(function () {
  var el = EC.ui.el;

  EC.pages2.dashboard = function (root) {
    var user = EC.app.user();
    if (!user) {
      root.appendChild(el("section", { class: "section container" }, [
        el("h1", { text: "Student dashboard" }),
        EC.ui.empty("Please sign in to view your dashboard."),
        el("a", { class: "btn btn-primary", href: "#/login", text: "Sign in" })
      ]));
      return;
    }
    EC.dashShell(root, [
      { id: "overview", label: "Overview" },
      { id: "courses", label: "My courses" },
      { id: "notes", label: "Notes" },
      { id: "quizzes", label: "Quizzes" },
      { id: "planner", label: "Planner" },
      { id: "bookmarks", label: "Bookmarks" },
      { id: "certs", label: "Certificates" },
      { id: "profile", label: "Profile" }
    ], "overview", function (t, body) {
      if (t === "overview") {
        var enr = EC.db.enrolled().map(EC.courseById).filter(Boolean);
        var hist = EC.db.history();
        var avg = hist.length ? Math.round(hist.reduce(function (a, r) { return a + r.pct; }, 0) / hist.length) : 0;
        body.appendChild(el("h1", { text: "Welcome back, " + user.name }));
        body.appendChild(el("p", { class: "muted", text: "All figures below come from your demo data in this browser." }));
        body.appendChild(el("div", { class: "stats", style: "margin-bottom:1.4rem" }, [
          el("div", { class: "stat" }, [el("b", { text: String(enr.length) }), el("span", { text: "Enrolled courses" })]),
          el("div", { class: "stat" }, [el("b", { text: String(hist.length) }), el("span", { text: "Quiz attempts" })]),
          el("div", { class: "stat" }, [el("b", { text: avg + "%" }), el("span", { text: "Average quiz score" })]),
          el("div", { class: "stat" }, [el("b", { text: String(EC.db.certs().length) }), el("span", { text: "Certificates" })])
        ]));
        body.appendChild(el("h2", { text: "Continue learning" }));
        if (!enr.length) {
          body.appendChild(EC.ui.empty("No enrollments yet."));
        } else {
          body.appendChild(el("div", { class: "cards" }, enr.slice(0, 3).map(function (c) {
            var p = EC.getProgress(c.id);
            return el("article", { class: "card" }, [
              el("h3", { text: c.title }),
              el("div", { class: "progress" }, [el("span", { style: "width:" + p.pct + "%" })]),
              el("p", { class: "muted", text: p.pct + "% complete" }),
              el("a", { class: "btn btn-primary btn-small", href: "#/classroom?course=" + c.id, text: "Continue" })
            ]);
          })));
        }
      }
      if (t === "courses") {
        var list = EC.db.enrolled().map(EC.courseById).filter(Boolean);
        body.appendChild(el("h2", { text: "My courses" }));
        if (list.length) {
          body.appendChild(el("div", { class: "cards" }, list.map(EC.ui.courseCard)));
        } else {
          body.appendChild(EC.ui.empty("Not enrolled in any course yet."));
        }
      }
      if (t === "notes") {
        var notes = EC.db.notes();
        body.appendChild(el("h2", { text: "My notes" }));
        if (notes.length) {
          body.appendChild(el("div", { class: "cards" }, notes.map(function (n) {
            return el("article", { class: "card" }, [
              el("h3", { text: n.title }),
              el("p", { text: n.body }),
              el("p", { class: "muted", text: n.at }),
              el("button", { class: "btn btn-ghost btn-small", text: "Delete", onclick: function () {
                EC.ui.confirm("Delete this note?", function () {
                  EC.db.save("notes", EC.db.notes().filter(function (x) { return x.id !== n.id; }));
                  EC.ui.toast("Note deleted");
                  EC.app.render();
                });
              } })
            ]);
          })));
        } else {
          body.appendChild(EC.ui.empty("No notes yet — write them in the classroom or materials library."));
        }
      }
      if (t === "quizzes") {
        body.appendChild(el("h2", { text: "Quiz results" }));
        var h = EC.db.history();
        if (h.length) {
          body.appendChild(el("div", { class: "table-wrap" }, [el("table", {}, [
            el("thead", {}, el("tr", {}, ["Quiz", "Score", "Percent", "Date"].map(function (x) { return el("th", { text: x }); }))),
            el("tbody", {}, h.slice().reverse().map(function (r) {
              return el("tr", {}, [
                el("td", { text: r.title }),
                el("td", { text: r.score + "/" + r.total }),
                el("td", { text: r.pct + "%" }),
                el("td", { text: r.at })
              ]);
            }))
          ])]));
        } else {
          body.appendChild(EC.ui.empty("No quiz attempts yet."));
        }
        body.appendChild(el("a", { class: "btn btn-primary btn-small", href: "#/quiz", text: "Take a quiz" }));
      }
      if (t === "planner") {
        body.appendChild(el("h2", { text: "Study planner" }));
        EC.pages.planner(body);
        var oldH1 = body.querySelector("h1");
        if (oldH1) oldH1.remove();
      }
      if (t === "bookmarks") {
        var b = EC.db.bookmarks();
        body.appendChild(el("h2", { text: "Bookmarks" }));
        if (b.length) {
          body.appendChild(el("div", { class: "cards" }, b.map(function (x) {
            var c = EC.courseById(x.cid);
            return el("article", { class: "card" }, [
              el("h3", { text: x.title }),
              el("p", { class: "muted", text: c ? c.title : "" }),
              el("a", { class: "btn btn-primary btn-small", href: "#/classroom?course=" + x.cid + "&lesson=" + x.lesson, text: "Open lesson" })
            ]);
          })));
        } else {
          body.appendChild(EC.ui.empty("No bookmarks yet."));
        }
      }
      if (t === "certs") {
        var certs = EC.db.certs();
        body.appendChild(el("h2", { text: "Certificates" }));
        if (certs.length) {
          body.appendChild(el("div", { class: "cards" }, certs.map(function (c) {
            return el("article", { class: "card", style: "border:2px solid var(--primary)" }, [
              el("h3", { text: "Certificate of completion" }),
              el("p", { text: c.title }),
              el("p", { class: "muted", text: "Awarded to " + user.name + " on " + c.at + " (demo certificate)" })
            ]);
          })));
        } else {
          body.appendChild(EC.ui.empty("Complete all chapters of a course to earn a certificate."));
        }
      }
      if (t === "profile") {
        body.appendChild(el("h2", { text: "Profile" }));
        body.appendChild(el("form", { class: "card", style: "max-width:440px", onsubmit: function (e) {
          e.preventDefault();
          var form = this;
          var users = EC.db.users();
          users.forEach(function (u) {
            if (u.email === user.email) u.name = form.nm.value.trim() || u.name;
          });
          EC.db.save("users", users);
          EC.app.login(users.filter(function (u) { return u.email === user.email; })[0]);
          EC.ui.toast("Profile updated");
          EC.app.render();
        } }, [
          el("div", { class: "field" }, [el("label", { for: "nm", text: "Name" }), el("input", { id: "nm", value: user.name })]),
          el("div", { class: "field" }, [el("label", { text: "Email" }), el("input", { value: user.email, disabled: "disabled" })]),
          el("div", { class: "field" }, [el("label", { text: "Role" }), el("input", { value: user.role, disabled: "disabled" })]),
          el("button", { class: "btn btn-primary", text: "Save changes" })
        ]));
      }
    });
  };
})();