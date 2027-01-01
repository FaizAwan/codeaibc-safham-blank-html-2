/* Pages: dashboard, teacher, admin, about, contact, login. */
EC.pages2 = {};
(function () {
  var el = EC.ui.el;

  function dashShell(root, tabs, active, renderTab) {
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
  }

  EC.pages.dashboard = function (root) {
    var user = EC.app.user();
    if (!user) { root.appendChild(EC.ui.empty("Please sign in to view your dashboard.")); root.appendChild(el("div", { class: "container" }, el("a", { class: "btn btn-primary", href: "#/login", text: "Sign in" }))); return; }
    dashShell(root, [
      { id: "overview", label: "Overview" }, { id: "courses", label: "My courses" }, { id: "notes", label: "Notes" },
      { id: "quizzes", label: "Quizzes" }, { id: "planner", label: "Planner" }, { id: "bookmarks", label: "Bookmarks" },
      { id: "certs", label: "Certificates" }, { id: "profile", label: "Profile" }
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
        if (!enr.length) body.appendChild(EC.ui.empty("No enrollments yet."));
        else body.appendChild(el("div", { class: "cards" }, enr.slice(0, 3).map(function (c) {
          var p = EC.getProgress(c.id);
          return el("article", { class: "card" }, [
            el("h3", { text: c.title }), el("div", { class: "progress" }, [el("span", { style: "width:" + p.pct + "%" })]),
            el("p", { class: "muted", text: p.pct + "% complete" }),
            el("a", { class: "btn btn-primary btn-small", href: "#/classroom?course=" + c.id, text: "Continue" })
          ]);
        })));
      }
      if (t === "courses") {
        var list = EC.db.enrolled().map(EC.courseById).filter(Boolean);
        body.appendChild(el("h2", { text: "My courses" }));
        body.appendChild(list.length ? el("div", { class: "cards" }, list.map(EC.ui.courseCard)) : EC.ui.empty("Not enrolled in any course yet."));
      }
      if (t === "notes") {
        var notes = EC.db.notes();
        body.appendChild(el("h2", { text: "My notes" }));
        body.appendChild(notes.length ? el("div", { class: "cards" }, notes.map(function (n) {
          return el("article", { class: "card" }, [el("h3", { text: n.title }), el("p", { text: n.body }), el("p", { class: "muted", text: n.at }),
            el("button", { class: "btn btn-ghost btn-small", text: "Delete", onclick: function () {
              EC.ui.confirm("Delete this note?", function () { EC.db.save("notes", EC.db.notes().filter(function (x) { return x.id !== n.id; })); EC.ui.toast("Note deleted"); EC.app.render(); });
            } })]);
        })) : EC.ui.empty("No notes yet — write them in the classroom or materials library."));
      }
      if (t === "quizzes") {
        body.appendChild(el("h2", { text: "Quiz results" }));
        var h = EC.db.history();
        body.appendChild(h.length ? el("div", { class: "table-wrap" }, [el("table", {}, [
          el("thead", {}, el("tr", {}, ["Quiz","Score","Percent","Date"].map(function (x) { return el("th", { text: x }); }))),
          el("tbody", {}, h.slice().reverse().map(function (r) { return el("tr", {}, [el("td", { text: r.title }), el("td", { text: r.score + "/" + r.total }), el("td", { text: r.pct + "%" }), el("td", { text: r.at })]); }))
        ])]) : EC.ui.empty("No quiz attempts yet."));
        body.appendChild(el("a", { class: "btn btn-primary btn-small", href: "#/quiz", text: "Take a quiz" }));
      }
      if (t === "planner") { body.appendChild(el("h2", { text: "Study planner" })); EC.pages.planner(body); body.querySelector("h1").remove(); }
      if (t === "bookmarks") {
        var b = EC.db.bookmarks();
        body.appendChild(el("h2", { text: "Bookmarks" }));
        body.appendChild(b.length ? el("div", { class: "cards" }, b.map(function (x) {
          var c = EC.courseById(x.cid);
          return el("article", { class: "card" }, [el("h3", { text: x.title }), el("p", { class: "muted", text: c ? c.title : "" }),
            el("a", { class: "btn btn-primary btn-small", href: "#/classroom?course=" + x.cid + "&lesson=" + x.lesson, text: "Open lesson" })]);
        })) : EC.ui.empty("No bookmarks yet."));
      }
      if (t === "certs") {
        var certs = EC.db.certs();
        body.appendChild(el("h2", { text: "Certificates" }));
        body.appendChild(certs.length ? el("div", { class: "cards" }, certs.map(function (c) {
          return el("article", { class: "card", style: "border:2px solid var(--primary)" }, [
            el("h3", { text: "Certificate of completion" }), el("p", { text: c.title }),
            el("p", { class: "muted", text: "Awarded to " + user.name + " on " + c.at + " (demo certificate)" })
          ]);
        })) : EC.ui.empty("Complete all chapters of a course to earn a certificate."));
      }
      if (t === "profile") {
        body.appendChild(el("h2", { text: "Profile" }));
        body.appendChild(el("form", { class: "card", style: "max-width:440px", onsubmit: function (e) {
          e.preventDefault();
          var users = EC.db.users();
          users.forEach(function (u) { if (u.email === user.email) u.name = this.nm.value.trim() || u.name; }.bind(this));
          EC.db.save("users", users); EC.ui.toast("Profile updated"); EC.app.render();
        } }, [
          el("div", { class: "field" }, [el("label", { for: "nm", text: "Name" }), el("input", { id: "nm", value: user.name })]),
          el("div", { class: "field" }, [el("label", { text: "Email" }), el("input", { value: user.email, disabled: "disabled" })]),
          el("div", { class: "field" }, [el("label", { text: "Role" }), el("input", { value: user.role, disabled: "disabled" })]),
          el("button", { class: "btn btn-primary", text: "Save changes" })
        ]));
      }
    });
  };

  EC.pages.teacher = function (root) {
    var user = EC.app.user();
    if (!user || user.role !== "teacher") {
      root.appendChild(el("section", { class: "section container" }, [
        el("h1", { text: "Teacher dashboard" }),
        EC.ui.empty("Sign in with the demo teacher account to manage courses, lessons, notes, quizzes and assignments."),
        el("a", { class: "btn btn-primary", href: "#/login", text: "Sign in as teacher" })
      ]));
      return;
    }
    dashShell(root, [
      { id: "courses", label: "My courses" }, { id: "lessons", label: "Lessons & notes" },
      { id: "quizzes", label: "Quizzes" }, { id: "assign", label: "Assignments" }
    ], "courses", function (t, body) {
      if (t === "courses") {
        var mine = EC.db.courses().filter(function (c) { return c.teacher === user.name; });
        body.appendChild(el("h1", { text: "My courses" }));
        body.appendChild(el("button", { class: "btn btn-primary", text: "Create course", onclick: function () {
          EC.ui.modal("Create course", [
            el("div", { class: "field" }, [el("label", { text: "Title" }), el("input", { id: "ct", placeholder: "Course title" })]),
            el("div", { class: "field" }, [el("label", { text: "Category" }), el("select", { id: "ccat" }, EC.CATS.map(function (c) { return el("option", { value: c, text: c }); }))]),
            el("div", { class: "field" }, [el("label", { text: "Description" }), el("textarea", { id: "cd" })])
          ]);
          var root2 = document.getElementById("modalRoot");
          root2.querySelector(".modal div[style]").appendChild(el("button", { class: "btn btn-primary", text: "Create", onclick: function () {
            var ti = root2.querySelector("#ct").value.trim();
            if (!ti) { EC.ui.toast("Title is required", "err"); return; }
            var all = EC.db.courses();
            all.push({ id: "c" + Date.now(), title: ti, category: root2.querySelector("#ccat").value, desc: root2.querySelector("#cd").value.trim() || "New demo course.", teacher: user.name, price: 0, level: "Beginner", rating: 0, lessons: [] });
            EC.db.save("courses", all); root2.innerHTML = ""; EC.ui.toast("Course created"); EC.app.render();
          } });
        }));
        body.appendChild(el("div", { class: "cards", style: "margin-top:1rem" }, mine.length ? mine.map(function (c) {
          return el("article", { class: "card" }, [el("h3", { text: c.title }), el("p", { class: "muted", text: c.category + " · " + c.lessons.length + " lessons" }),
            el("button", { class: "btn btn-ghost btn-small", text: "Edit", onclick: function () {
              EC.ui.modal("Edit " + c.title, [
                el("div", { class: "field" }, [el("label", { text: "Title" }), el("input", { id: "et", value: c.title })]),
                el("div", { class: "field" }, [el("label", { text: "Description" }), el("textarea", { id: "ed" }, [])])
              ], function (m) { m.querySelector("#ed").value = c.desc; });
              var root2 = document.getElementById("modalRoot");
              root2.querySelector(".modal div[style]").appendChild(el("button", { class: "btn btn-primary", text: "Save", onclick: function () {
                var all = EC.db.courses();
                all.forEach(function (x) { if (x.id === c.id) { x.title = root2.querySelector("#et").value.trim() || x.title; x.desc = root2.querySelector("#ed").value.trim(); } });
                EC.db.save("courses", all); root2.innerHTML = ""; EC.ui.toast("Course updated"); EC.app.render();
              } });
            } }),
            el("button", { class: "btn btn-danger btn-small", text: "Delete", onclick: function () {
              EC.ui.confirm("Delete this course?", function () { EC.db.save("courses", EC.db.courses().filter(function (x) { return x.id !== c.id; })); EC.ui.toast("Course deleted"); EC.app.render(); });
            } })]);
        }) : [EC.ui.empty("No courses yet — create your first one.")]));
      }
      if (t === "lessons") {
        var mine2 = EC.db.courses().filter(function (c) { return c.teacher === user.name; });
        body.appendChild(el("h1", { text: "Lessons & notes upload" }));
        if (!mine2.length) { body.appendChild(EC.ui.empty("Create a course first.")); return; }
        mine2.forEach(function (c) {
          body.appendChild(el("div", { class: "card", style: "margin-bottom:1rem" }, [
            el("h3", { text: c.title }),
            el("form", { onsubmit: function (e) {
              e.preventDefault();
              var ti = this.lt.value.trim();
              if (!ti) { EC.ui.toast("Lesson title required", "err"); return; }
              var all = EC.db.courses();
              all.forEach(function (x) { if (x.id === c.id) x.lessons.push({ id: x.lessons.length, title: ti, video: "demo", summary: this.ls.value.trim() || "Sample lesson." }); }.bind(this));
              EC.db.save("courses", all); EC.ui.toast("Lesson added"); EC.app.render();
            } }, [
              el("div", { class: "form-grid" }, [
                el("div", [el("label", { text: "Lesson title" }), el("input", { name: "lt", placeholder: "Chapter title" })]),
                el("div", [el("label", { text: "Summary / notes" }), el("input", { name: "ls", placeholder: "Short summary (demo upload UI)" })])
              ]),
              el("button", { class: "btn btn-primary btn-small", text: "Add lesson", style: "margin-top:.6rem" })
            ])
          ]));
        });
      }
      if (t === "quizzes") {
        body.appendChild(el("h1", { text: "Create quiz" }));
        body.appendChild(el("form", { class: "card", style: "max-width:560px", onsubmit: function (e) {
          e.preventDefault();
          var ti = this.qt.value.trim();
          if (!ti) { EC.ui.toast("Quiz title required", "err"); return; }
          var all = EC.db.quizzes();
          all.push({ id: "qz" + Date.now(), title: ti, category: this.qcat.value, minutes: 5, questions: [] });
          EC.db.save("quizzes", all); EC.ui.toast("Quiz created (add questions in the full product)"); EC.app.render();
        } }, [
          el("div", { class: "field" }, [el("label", { text: "Quiz title" }), el("input", { name: "qt" })]),
          el("div", { class: "field" }, [el("label", { text: "Category" }), el("select", { name: "qcat" }, EC.CATS.map(function (c) { return el("option", { value: c, text: c }); }))]),
          el("button", { class: "btn btn-primary", text: "Create quiz" })
        ]));
        body.appendChild(el("h2", { text: "Existing quizzes", style: "margin-top:1.4rem" }));
        body.appendChild(el("div", { class: "cards" }, EC.db.quizzes().map(function (z) {
          return el("article", { class: "card" }, [el("h3", { text: z.title }), el("p", { class: "muted", text: z.category + " · " + z.questions.length + " questions" })]);
        })));
      }
      if (t === "assign") {
        var asg = EC.db.assignments();
        body.appendChild(el("h1", { text: "Assignments" }));
        body.appendChild(el("form", { class: "card", style: "max-width:560px", onsubmit: function (e) {
          e.preventDefault();
          var ti = this.at.value.trim();
          if (!ti) { EC.ui.toast("Assignment title required", "err"); return; }
          var all = EC.db.assignments();
          all.push({ id: "a" + Date.now(), title: ti, course: this.ac.value, due: this.ad.value || "no date" });
          EC.db.save("assignments", all); EC.ui.toast("Assignment created"); EC.app.render();
        } }, [
          el("div", { class: "field" }, [el("label", { text: "Title" }), el("input", { name: "at" })]),
          el("div", { class: "field" }, [el("label", { text: "Course" }), el("select", { name: "ac" }, EC.db.courses().map(function (c) { return el("option", { value: c.title, text: c.title }); }))]),
          el("div", { class: "field" }, [el("label", { text: "Due date" }), el("input", { name: "ad", type: "date" })]),
          el("button", { class: "btn btn-primary", text: "Create assignment" })
        ]));
        body.appendChild(asg.length ? el("div", { class: "table-wrap", style: "margin-top:1rem" }, [el("table", {}, [
          el("thead", {}, el("tr", {}, ["Title","Course","Due",""].map(function (h) { return el("th", { text: h }); }))),
          el("tbody", {}, asg.map(function (a) { return el("tr", {}, [
            el("td", { text: a.title }), el("td", { text: a.course }), el("td", { text: a.due }),
            el("td", {}, [el("button", { class: "btn btn-ghost btn-small", text: "Delete", onclick: function () {
              EC.ui.confirm("Delete assignment?", function () { EC.db.save("assignments", EC.db.assignments().filter(function (x) { return x.id !== a.id; })); EC.ui.toast("Deleted"); EC.app.render(); });
            } })])]); }))
        ])]) : EC.ui.empty("No assignments yet."));
      }
    });
  };

  EC.pages.admin = function (root) {
    var user = EC.app.user();
    if (!user || user.role !== "admin") {
      root.appendChild(el("section", { class: "section container" }, [
        el("h1", { text: "Admin dashboard" }),
        EC.ui.empty("Sign in with the demo admin account to view platform statistics and management tools."),
        el("a", { class: "btn btn-primary", href: "#/login", text: "Sign in as admin" })
      ]));
      return;
    }
    var tabs = ["overview","students","teachers","courses","subjects","materials","videos","quizzes","assignments","certificates","payments","reports","settings"];
    dashShell(root, tabs.map(function (t) { return { id: t, label: t[0].toUpperCase() + t.slice(1) }; }), "overview", function (t, body) {
      if (t === "overview") {
        var users = EC.db.users();
        body.appendChild(el("h1", { text: "Platform overview" }));
        body.appendChild(el("p", { class: "muted", text: "Statistics computed live from the demo data stored in this browser." }));
        body.appendChild(el("div", { class: "stats" }, [
          el("div", { class: "stat" }, [el("b", { text: String(users.filter(function (u) { return u.role === "student"; }).length) }), el("span", { text: "Students" })]),
          el("div", { class: "stat" }, [el("b", { text: String(users.filter(function (u) { return u.role === "teacher"; }).length) }), el("span", { text: "Teachers" })]),
          el("div", { class: "stat" }, [el("b", { text: String(EC.db.courses().length) }), el("span", { text: "Courses" })]),
          el("div", { class: "stat" }, [el("b", { text: String(EC.db.materials().length) }), el("span", { text: "Materials" })]),
          el("div", { class: "stat" }, [el("b", { text: String(EC.db.quizzes().length) }), el("span", { text: "Quizzes" })]),
          el("div", { class: "stat" }, [el("b", { text: String(EC.db.assignments().length) }), el("span", { text: "Assignments" })]),
          el("div", { class: "stat" }, [el("b", { text: String(EC.db.certs().length) }), el("span", { text: "Certificates" })])
        ]));
      }
      if (["students","teachers"].indexOf(t) > -1) {
        var role = t === "students" ? "student" : "teacher";
        var list = EC.db.users().filter(function (u) { return u.role === role; });
        body.appendChild(el("h1", { text: t === "students" ? "Students" : "Teachers" }));
        body.appendChild(el("form", { class: "form-grid", style: "max-width:640px", onsubmit: function (e) {
          e.preventDefault();
          var em = this.em.value.trim(), pw = this.pw.value;
          if (!em || em.indexOf("@") < 1 || pw.length < 6) { EC.ui.toast("Valid email and 6+ char password required", "err"); return; }
          var all = EC.db.users();
          if (all.some(function (u) { return u.email === em; })) { EC.ui.toast("Email already registered", "err"); return; }
          all.push({ name: this.nm.value.trim() || em, email: em, pass: pw, role: role });
          EC.db.save("users", all); EC.ui.toast("Account created"); EC.app.render();
        } }, [
          el("div", [el("label", { text: "Name" }), el("input", { name: "nm" })]),
          el("div", [el("label", { text: "Email" }), el("input", { name: "em", type: "email" })]),
          el("div", [el("label", { text: "Password" }), el("input", { name: "pw", type: "password" })]),
          el("button", { class: "btn btn-primary", text: "Add " + role })
        ]));
        body.appendChild(el("div", { class: "table-wrap", style: "margin-top:1rem" }, [el("table", {}, [
          el("thead", {}, el("tr", {}, ["Name","Email","Role",""].map(function (h) { return el("th", { text: h }); }))),
          el("tbody", {}, list.map(function (u) { return el("tr", {}, [
            el("td", { text: u.name }), el("td", { text: u.email }), el("td", { text: u.role }),
            el("td", {}, [el("button", { class: "btn btn-ghost btn-small", text: "Delete", onclick: function () {
              EC.ui.confirm("Delete " + u.name + "?", function () { EC.db.save("users", EC.db.users().filter(function (x) { return x.email !== u.email; })); EC.ui.toast("Deleted"); EC.app.render(); });
            } })])]); }))
        ])]));
      }
      if (t === "courses" || t === "videos") {
        var cs = EC.db.courses();
        body.appendChild(el("h1", { text: t === "courses" ? "Courses" : "Videos & lessons" }));
        var rows = cs.map(function (c) { return el("tr", {}, [
          el("td", { text: c.title }), el("td", { text: c.category }), el("td", { text: c.teacher }),
          el("td", { text: String(t === "videos" ? c.lessons.length : c.price) }),
          el("td", {}, [el("button", { class: "btn btn-danger btn-small", text: "Delete", onclick: function () {
            EC.ui.confirm("Delete course " + c.title + "?", function () { EC.db.save("courses", EC.db.courses().filter(function (x) { return x.id !== c.id; })); EC.ui.toast("Deleted"); EC.app.render(); });
          } })])]); });
        body.appendChild(el("div", { class: "table-wrap" }, [el("table", {}, [
          el("thead", {}, el("tr", {}, ["Title","Category","Teacher", t === "videos" ? "Lessons" : "Price (PKR)",""].map(function (h) { return el("th", { text: h }); }))),
          el("tbody", {}, rows)]))]));
      }
      if (t === "subjects") body.appendChild(el("div", {}, [el("h1", { text: "Subjects" }), el("div", { class: "cards" }, EC.CATS.map(function (c) {
        return el("article", { class: "card" }, [el("h3", { text: c }), el("p", { class: "muted", text: EC.db.courses().filter(function (x) { return x.category === c; }).length + " courses · demo subject" })]);
      }))]));
      if (t === "materials") body.appendChild(el("div", {}, [el("h1", { text: "Study materials" }), el("div", { class: "table-wrap" }, [el("table", {}, [
        el("thead", {}, el("tr", {}, ["Title","Class","Type",""].map(function (h) { return el("th", { text: h }); }))),
        el("tbody", {}, EC.db.materials().map(function (m) { return el("tr", {}, [el("td", { text: m.title }), el("td", { text: m.cls }), el("td", { text: m.type }),
          el("td", {}, [el("button", { class: "btn btn-danger btn-small", text: "Delete", onclick: function () {
            EC.ui.confirm("Delete material?", function () { EC.db.save("materials", EC.db.materials().filter(function (x) { return x.id !== m.id; })); EC.ui.toast("Deleted"); EC.app.render(); });
          } })])]); }))])])]));
      if (t === "quizzes") body.appendChild(el("div", {}, [el("h1", { text: "Quizzes" }), el("div", { class: "cards" }, EC.db.quizzes().map(function (z) {
        return el("article", { class: "card" }, [el("h3", { text: z.title }), el("p", { class: "muted", text: z.category + " · " + z.questions.length + " questions" }),
          el("button", { class: "btn btn-danger btn-small", text: "Delete", onclick: function () {
            EC.ui.confirm("Delete quiz?", function () { EC.db.save("quizzes", EC.db.quizzes().filter(function (x) { return x.id !== z.id; })); EC.ui.toast("Deleted"); EC.app.render(); });
          } })]);
      }))]));
      if (t === "assignments" || t === "certificates") {
        var list2 = t === "assignments" ? EC.db.assignments() : EC.db.certs();
        body.appendChild(el("h1", { text: t === "assignments" ? "Assignments" : "Certificates" }));
        body.appendChild(list2.length ? el("div", { class: "table-wrap" }, [el("table", {}, [
          el("thead", {}, el("tr", {}, ["Title","Detail","Date"].map(function (h) { return el("th", { text: h }); }))),
          el("tbody", {}, list2.map(function (x) { return el("tr", {}, [el("td", { text: x.title }), el("td", { text: x.course || x.cid || "—" }), el("td", { text: x.due || x.at || "—" })]); }))
        ])]) : EC.ui.empty("Nothing here yet."));
      }
      if (t === "payments") body.appendChild(el("div", {}, [
        el("h1", { text: "Payments" }),
        el("p", { class: "muted", text: "Demo mode: no real payments are processed. Course prices are sample values only." }),
        el("div", { class: "table-wrap" }, [el("table", {}, [
          el("thead", {}, el("tr", {}, ["Course","Teacher","Price (PKR, demo)"].map(function (h) { return el("th", { text: h }); }))),
          el("tbody", {}, EC.db.courses().map(function (c) { return el("tr", {}, [el("td", { text: c.title }), el("td", { text: c.teacher }), el("td", { text: String(c.price) })]); }))
        ])])
      ]));
      if (t === "reports") body.appendChild(el("div", {}, [
        el("h1", { text: "Reports" }),
        el("p", { class: "muted", text: "Generated from demo data in this browser." }),
        el("div", { class: "stats" }, [
          el("div", { class: "stat" }, [el("b", { text: String(EC.db.enrolled().length) }), el("span", { text: "Total enrollments" })]),
          el("div", { class: "stat" }, [el("b", { text: String(EC.db.history().length) }), el("span", { text: "Quiz attempts" })]),
          el("div", { class: "stat" }, [el("b", { text: String(EC.db.tasks().filter(function (x) { return x.done; }).length) }), el("span", { text: "Completed tasks" })])
        ]),
        el("button", { class: "btn btn-primary", style: "margin-top:1rem", text: "Export report (CSV)", onclick: function () {
          var rows = [["Metric","Value"],["Courses",EC.db.courses().length],["Users",EC.db.users().length],["Enrollments",EC.db.enrolled().length],["Quiz attempts",EC.db.history().length]];
          var csv = rows.map(function (r) { return r.join(","); }).join("\n");
          var a = el("a", { href: "data:text/csv;charset=utf-8," + encodeURIComponent(csv), download: "educore-report.csv", text: "download" });
          document.body.appendChild(a); a.click(); a.remove(); EC.ui.toast("Report exported");
        } })
      ]));
      if (t === "settings") body.appendChild(el("div", {}, [
        el("h1", { text: "Settings" }),
        el("div", { class: "card", style: "max-width:480px" }, [
          el("p", { class: "muted", text: "Platform settings are demo-only in this front-end build." }),
          el("button", { class: "btn btn-danger", text: "Reset all demo data", onclick: function () {
            EC.ui.confirm("This clears all locally saved demo data and restores the samples. Continue?", function () {
              Object.keys(localStorage).filter(function (k) { return k.indexOf("ec_") === 0; }).forEach(function (k) { localStorage.removeItem(k); });
              EC.initData(); EC.ui.toast("Demo data reset"); EC.app.render();
            });
          } })
        ])
      ]));
    });
  };

  EC.pages.about = function (root) {
    root.appendChild(el("section", { class: "section container" }, [
      el("h1", { text: "About EDUCORE" }),
      el("p", { class: "muted", text: "EDUCORE is a premium learning platform concept: a course marketplace, study materials library, online classroom, quiz system and study planner in one place, with dedicated dashboards for students, teachers and administrators." }),
      el("div", { class: "cards", style: "margin-top:1.4rem" }, [
        ["Our mission", "Make structured, high-quality learning accessible to every student, from school subjects to astronomy."],
        ["What we provide", "Courses across nine subject categories, chapter-based video lessons, notes, timed quizzes and a personal study planner."],
        ["Honest numbers", "This demo ships with sample courses and questions so you can try every feature. Nothing here is presented as real student data."],
        ["Get in touch", "Email afham467436@gmail.com or message us on WhatsApp at +92 348 8392260."]
      ].map(function (x) { return el("article", { class: "card reveal" }, [el("h3", { text: x[0] }), el("p", { class: "muted", text: x[1] })]); }))
    ]));
    EC.ui.reveal(root);
  };

  EC.pages.contact = function (root) {
    var faqs = [
      ["Is EDUCORE free?", "This is a front-end demo. All sample content is free and stored only in your browser."],
      ["How do I earn a certificate?", "Enroll in a course and mark every chapter complete in the online classroom."],
      ["Can teachers add content?", "Yes — sign in with the demo teacher account to create courses, lessons, quizzes and assignments."],
      ["How do I reset the demo?", "Admin dashboard → Settings → Reset all demo data."]
    ];
    root.appendChild(el("section", { class: "section container" }, [
      el("h1", { text: "Contact us" }),
      el("div", { class: "cards" }, [
        el("form", { class: "card", onsubmit: function (e) {
          e.preventDefault();
          var f = this;
          if (!f.nm.value.trim() || f.em.value.indexOf("@") < 1 || !f.msg.value.trim()) { EC.ui.toast("Please fill in your name, a valid email and a message", "err"); return; }
          var btn = f.querySelector("button"); btn.disabled = true; btn.textContent = "Sending…";
          setTimeout(function () {
            var msgs = EC.db.msgs();
            msgs.push({ name: f.nm.value, email: f.em.value, msg: f.msg.value, at: new Date().toISOString() });
            EC.db.save("msgs", msgs);
            f.reset(); btn.disabled = false; btn.textContent = "Send message";
            EC.ui.toast("Message saved — we will reply to " + msgs[msgs.length - 1].email);
          }, 700);
        } }, [
          el("h2", { text: "Send a message" }),
          el("div", { class: "field" }, [el("label", { for: "cn", text: "Your name" }), el("input", { id: "cn", name: "nm" })]),
          el("div", { class: "field" }, [el("label", { for: "ce", text: "Email" }), el("input", { id: "ce", name: "em", type: "email" })]),
          el("div", { class: "field" }, [el("label", { for: "cm", text: "Message" }), el("textarea", { id: "cm", name: "msg" })]),
          el("button", { class: "btn btn-primary", text: "Send message" })
        ]),
        el("div", { class: "card" }, [
          el("h2", { text: "Other ways to reach us" }),
          el("p", {}, [el("a", { href: "mailto:afham467436@gmail.com", text: "afham467436@gmail.com" })]),
          el("p", {}, [el("a", { href: "https://wa.me/923488392260", target: "_blank", rel: "noopener", text: "WhatsApp: +92 348 8392260" })]),
          el("h3", { text: "FAQ", style: "margin-top:1.2rem" }),
          faqs.map(function (f) { return el("details", { style: "margin-bottom:.5rem" }, [el("summary", { text: f[0], style: "cursor:pointer" }), el("p", { class: "muted", text: f[1] })]); })
        ])
      ])
    ]));
  };

  EC.pages.login = function (root) {
    var mode = "login";
    function draw() {
      root.innerHTML = "";
      root.appendChild(el("section", { class: "section container" }, [
        el("div", { class: "card", style: "max-width:460px;margin:0 auto" }, [
          el("h1", { text: mode === "login" ? "Sign in to EDUCORE" : "Create your account" }),
          el("form", { onsubmit: function (e) {
            e.preventDefault();
            var em = this.em.value.trim(), pw = this.pw.value, btn = this.querySelector("button[type=submit]");
            if (em.indexOf("@") < 1 || pw.length < 6) { EC.ui.toast("Enter a valid email and a password of at least 6 characters", "err"); return; }
            btn.disabled = true; btn.textContent = "Please wait…";
            setTimeout(function () {
              var users = EC.db.users();
              if (mode === "login") {
                var u = users.filter(function (x) { return x.email === em && x.pass === pw; })[0];
                if (!u) { EC.ui.toast("Wrong email or password", "err"); btn.disabled = false; btn.textContent = "Sign in"; return; }
                EC.app.login(u); EC.ui.toast("Welcome back, " + u.name);
                location.hash = u.role === "teacher" ? "#/teacher" : u.role === "admin" ? "#/admin" : "#/dashboard";
              } else {
                if (users.some(function (x) { return x.email === em; })) { EC.ui.toast("That email is already registered", "err"); btn.disabled = false; btn.textContent = "Create account"; return; }
                var nu = { name: this.nm.value.trim() || em, email: em, pass: pw, role: this.rl.value };
                users.push(nu); EC.db.save("users", users);
                EC.app.login(nu); EC.ui.toast("Account created — welcome!");
                location.hash = "#/dashboard";
              }
            }.bind(this), 600);
          } }, [
            mode === "register" ? el("div", { class: "field" }, [el("label", { for: "ln", text: "Name" }), el("input", { id: "ln", name: "nm" })]) : null,
            el("div", { class: "field" }, [el("label", { for: "le", text: "Email" }), el("input", { id: "le", name: "em", type: "email", required: "required" })]),
            el("div", { class: "field" }, [el("label", { for: "lp", text: "Password" }), el("input", { id: "lp", name: "pw", type: "password", required: "required" })]),
            mode === "register" ? el("div", { class: "field" }, [el("label", { for: "lr", text: "I am a" }), el("select", { id: "lr", name: "rl" }, [
              el("option", { value: "student", text: "Student" }), el("option", { value: "teacher", text: "Teacher" }), el("option", { value: "admin", text: "Admin" })
            ])]) : null,
            el("button", { class: "btn btn-primary", type: "submit", text: mode === "login" ? "Sign in" : "Create account" })
          ].filter(Boolean)),
          el("p", { style: "margin-top:1rem" }, [el("button", { class: "btn btn-ghost btn-small", text: mode === "login" ? "New here? Create an account" : "Already have an account? Sign in", onclick: function () { mode = mode === "login" ? "register" : "login"; draw(); } })]),
          el("p", { class: "muted", text: "Demo accounts: student@educore.demo, teacher@educore.demo, admin@educore.demo — password 123456." })
        ])
      ]));
    }
    draw();
  };
})();