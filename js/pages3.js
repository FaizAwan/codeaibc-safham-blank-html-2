/* Teacher and Admin dashboards. */
EC.pages3 = {};
(function () {
  var el = EC.ui.el;

  EC.pages3.teacher = function (root) {
    var user = EC.app.user();
    if (!user || user.role !== "teacher") {
      root.appendChild(el("section", { class: "section container" }, [
        el("h1", { text: "Teacher dashboard" }),
        EC.ui.empty("Sign in with the demo teacher account to manage courses, lessons, notes, quizzes and assignments."),
        el("a", { class: "btn btn-primary", href: "#/login", text: "Sign in as teacher" })
      ]));
      return;
    }
    EC.dashShell(root, [
      { id: "courses", label: "My courses" },
      { id: "lessons", label: "Lessons & notes" },
      { id: "quizzes", label: "Quizzes" },
      { id: "assign", label: "Assignments" }
    ], "courses", function (t, body) {
      if (t === "courses") {
        var mine = EC.db.courses().filter(function (c) { return c.teacher === user.name; });
        body.appendChild(el("h1", { text: "My courses" }));
        body.appendChild(el("button", { class: "btn btn-primary", text: "Create course", onclick: function () {
          EC.ui.modal("Create course", [
            el("div", { class: "field" }, [el("label", { for: "ct", text: "Title" }), el("input", { id: "ct", placeholder: "Course title" })]),
            el("div", { class: "field" }, [el("label", { for: "ccat", text: "Category" }), el("select", { id: "ccat" }, EC.CATS.map(function (c) { return el("option", { value: c, text: c }); }))]),
            el("div", { class: "field" }, [el("label", { for: "cd", text: "Description" }), el("textarea", { id: "cd" })])
          ]);
          var root2 = document.getElementById("modalRoot");
          root2.querySelector(".modal div[style]").appendChild(el("button", { class: "btn btn-primary", text: "Create", onclick: function () {
            var ti = root2.querySelector("#ct").value.trim();
            if (!ti) { EC.ui.toast("Title is required", "err"); return; }
            var all = EC.db.courses();
            all.push({
              id: "c" + Date.now(), title: ti,
              category: root2.querySelector("#ccat").value,
              desc: root2.querySelector("#cd").value.trim() || "New demo course.",
              teacher: user.name, price: 0, level: "Beginner", rating: 0, lessons: []
            });
            EC.db.save("courses", all);
            root2.innerHTML = "";
            EC.ui.toast("Course created");
            EC.app.render();
          } }));
        }));
        var cards = mine.length ? mine.map(function (c) {
          return el("article", { class: "card" }, [
            el("h3", { text: c.title }),
            el("p", { class: "muted", text: c.category + " · " + c.lessons.length + " lessons" }),
            el("button", { class: "btn btn-ghost btn-small", text: "Edit", onclick: function () {
              EC.ui.modal("Edit " + c.title, [
                el("div", { class: "field" }, [el("label", { for: "et", text: "Title" }), el("input", { id: "et", value: c.title })]),
                el("div", { class: "field" }, [el("label", { for: "ed", text: "Description" }), el("textarea", { id: "ed" })])
              ], function (m) { m.querySelector("#ed").value = c.desc; });
              var root2 = document.getElementById("modalRoot");
              root2.querySelector(".modal div[style]").appendChild(el("button", { class: "btn btn-primary", text: "Save", onclick: function () {
                var all = EC.db.courses();
                all.forEach(function (x) {
                  if (x.id === c.id) {
                    x.title = root2.querySelector("#et").value.trim() || x.title;
                    x.desc = root2.querySelector("#ed").value.trim();
                  }
                });
                EC.db.save("courses", all);
                root2.innerHTML = "";
                EC.ui.toast("Course updated");
                EC.app.render();
              } }));
            } }),
            el("button", { class: "btn btn-danger btn-small", text: "Delete", onclick: function () {
              EC.ui.confirm("Delete this course?", function () {
                EC.db.save("courses", EC.db.courses().filter(function (x) { return x.id !== c.id; }));
                EC.ui.toast("Course deleted");
                EC.app.render();
              });
            } })
          ]);
        }) : [EC.ui.empty("No courses yet — create your first one.")];
        body.appendChild(el("div", { class: "cards", style: "margin-top:1rem" }, cards));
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
              var form = this;
              var ti = form.lt.value.trim();
              if (!ti) { EC.ui.toast("Lesson title required", "err"); return; }
              var all = EC.db.courses();
              all.forEach(function (x) {
                if (x.id === c.id) {
                  x.lessons.push({ id: x.lessons.length, title: ti, video: "demo", summary: form.ls.value.trim() || "Sample lesson." });
                }
              });
              EC.db.save("courses", all);
              EC.ui.toast("Lesson added");
              EC.app.render();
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
          EC.db.save("quizzes", all);
          EC.ui.toast("Quiz created (add questions in the full product)");
          EC.app.render();
        } }, [
          el("div", { class: "field" }, [el("label", { text: "Quiz title" }), el("input", { name: "qt" })]),
          el("div", { class: "field" }, [el("label", { text: "Category" }), el("select", { name: "qcat" }, EC.CATS.map(function (c) { return el("option", { value: c, text: c }); }))]),
          el("button", { class: "btn btn-primary", text: "Create quiz" })
        ]));
        body.appendChild(el("h2", { text: "Existing quizzes", style: "margin-top:1.4rem" }));
        body.appendChild(el("div", { class: "cards" }, EC.db.quizzes().map(function (z) {
          return el("article", { class: "card" }, [
            el("h3", { text: z.title }),
            el("p", { class: "muted", text: z.category + " · " + z.questions.length + " questions" })
          ]);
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
          EC.db.save("assignments", all);
          EC.ui.toast("Assignment created");
          EC.app.render();
        } }, [
          el("div", { class: "field" }, [el("label", { text: "Title" }), el("input", { name: "at" })]),
          el("div", { class: "field" }, [el("label", { text: "Course" }), el("select", { name: "ac" }, EC.db.courses().map(function (c) { return el("option", { value: c.title, text: c.title }); }))]),
          el("div", { class: "field" }, [el("label", { text: "Due date" }), el("input", { name: "ad", type: "date" })]),
          el("button", { class: "btn btn-primary", text: "Create assignment" })
        ]));
        if (asg.length) {
          body.appendChild(el("div", { class: "table-wrap", style: "margin-top:1rem" }, [el("table", {}, [
            el("thead", {}, el("tr", {}, ["Title", "Course", "Due", ""].map(function (h) { return el("th", { text: h }); }))),
            el("tbody", {}, asg.map(function (a) {
              return el("tr", {}, [
                el("td", { text: a.title }),
                el("td", { text: a.course }),
                el("td", { text: a.due }),
                el("td", {}, [el("button", { class: "btn btn-ghost btn-small", text: "Delete", onclick: function () {
                  EC.ui.confirm("Delete assignment?", function () {
                    EC.db.save("assignments", EC.db.assignments().filter(function (x) { return x.id !== a.id; }));
                    EC.ui.toast("Deleted");
                    EC.app.render();
                  });
                } })])
              ]);
            }))
          ])]));
        } else {
          body.appendChild(EC.ui.empty("No assignments yet."));
        }
      }
    });
  };

  EC.pages3.admin = function (root) {
    var user = EC.app.user();
    if (!user || user.role !== "admin") {
      root.appendChild(el("section", { class: "section container" }, [
        el("h1", { text: "Admin dashboard" }),
        EC.ui.empty("Sign in with the demo admin account to view platform statistics and management tools."),
        el("a", { class: "btn btn-primary", href: "#/login", text: "Sign in as admin" })
      ]));
      return;
    }
    var tabs = ["overview", "students", "teachers", "courses", "subjects", "materials", "videos", "quizzes", "assignments", "certificates", "payments", "reports", "settings"];
    EC.dashShell(root, tabs.map(function (t) { return { id: t, label: t[0].toUpperCase() + t.slice(1) }; }), "overview", function (t, body) {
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
      if (t === "students" || t === "teachers") {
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
          EC.db.save("users", all);
          EC.ui.toast("Account created");
          EC.app.render();
        } }, [
          el("div", [el("label", { text: "Name" }), el("input", { name: "nm" })]),
          el("div", [el("label", { text: "Email" }), el("input", { name: "em", type: "email" })]),
          el("div", [el("label", { text: "Password" }), el("input", { name: "pw", type: "password" })]),
          el("button", { class: "btn btn-primary", text: "Add " + role })
        ]));
        body.appendChild(el("div", { class: "table-wrap", style: "margin-top:1rem" }, [el("table", {}, [
          el("thead", {}, el("tr", {}, ["Name", "Email", "Role", ""].map(function (h) { return el("th", { text: h }); }))),
          el("tbody", {}, list.map(function (u) {
            return el("tr", {}, [
              el("td", { text: u.name }),
              el("td", { text: u.email }),
              el("td", { text: u.role }),
              el("td", {}, [el("button", { class: "btn btn-ghost btn-small", text: "Delete", onclick: function () {
                EC.ui.confirm("Delete " + u.name + "?", function () {
                  EC.db.save("users", EC.db.users().filter(function (x) { return x.email !== u.email; }));
                  EC.ui.toast("Deleted");
                  EC.app.render();
                });
              } })])
            ]);
          }))
        ])]));
      }
      if (t === "courses" || t === "videos") {
        var cs = EC.db.courses();
        body.appendChild(el("h1", { text: t === "courses" ? "Courses" : "Videos & lessons" }));
        body.appendChild(el("div", { class: "table-wrap" }, [el("table", {}, [
          el("thead", {}, el("tr", {}, ["Title", "Category", "Teacher", t === "videos" ? "Lessons" : "Price (PKR)", ""].map(function (h) { return el("th", { text: h }); }))),
          el("tbody", {}, cs.map(function (c) {
            return el("tr", {}, [
              el("td", { text: c.title }),
              el("td", { text: c.category }),
              el("td", { text: c.teacher }),
              el("td", { text: String(t === "videos" ? c.lessons.length : c.price) }),
              el("td", {}, [el("button", { class: "btn btn-danger btn-small", text: "Delete", onclick: function () {
                EC.ui.confirm("Delete course " + c.title + "?", function () {
                  EC.db.save("courses", EC.db.courses().filter(function (x) { return x.id !== c.id; }));
                  EC.ui.toast("Deleted");
                  EC.app.render();
                });
              } })])
            ]);
          }))
        ])]));
      }
      if (t === "subjects") {
        body.appendChild(el("div", {}, [
          el("h1", { text: "Subjects" }),
          el("div", { class: "cards" }, EC.CATS.map(function (c) {
            return el("article", { class: "card" }, [
              el("h3", { text: c }),
              el("p", { class: "muted", text: EC.db.courses().filter(function (x) { return x.category === c; }).length + " courses · demo subject" })
            ]);
          }))
        ]));
      }
      if (t === "materials") {
        body.appendChild(el("div", {}, [
          el("h1", { text: "Study materials" }),
          el("div", { class: "table-wrap" }, [el("table", {}, [
            el("thead", {}, el("tr", {}, ["Title", "Class", "Type", ""].map(function (h) { return el("th", { text: h }); }))),
            el("tbody", {}, EC.db.materials().map(function (m) {
              return el("tr", {}, [
                el("td", { text: m.title }),
                el("td", { text: m.cls }),
                el("td", { text: m.type }),
                el("td", {}, [el("button", { class: "btn btn-danger btn-small", text: "Delete", onclick: function () {
                  EC.ui.confirm("Delete material?", function () {
                    EC.db.save("materials", EC.db.materials().filter(function (x) { return x.id !== m.id; }));
                    EC.ui.toast("Deleted");
                    EC.app.render();
                  });
                } })])
              ]);
            }))
          ])])
        ]));
      }
      if (t === "quizzes") {
        body.appendChild(el("div", {}, [
          el("h1", { text: "Quizzes" }),
          el("div", { class: "cards" }, EC.db.quizzes().map(function (z) {
            return el("article", { class: "card" }, [
              el("h3", { text: z.title }),
              el("p", { class: "muted", text: z.category + " · " + z.questions.length + " questions" }),
              el("button", { class: "btn btn-danger btn-small", text: "Delete", onclick: function () {
                EC.ui.confirm("Delete quiz?", function () {
                  EC.db.save("quizzes", EC.db.quizzes().filter(function (x) { return x.id !== z.id; }));
                  EC.ui.toast("Deleted");
                  EC.app.render();
                });
              } })
            ]);
          }))
        ]));
      }
      if (t === "assignments" || t === "certificates") {
        var list2 = t === "assignments" ? EC.db.assignments() : EC.db.certs();
        body.appendChild(el("h1", { text: t === "assignments" ? "Assignments" : "Certificates" }));
        if (list2.length) {
          body.appendChild(el("div", { class: "table-wrap" }, [el("table", {}, [
            el("thead", {}, el("tr", {}, ["Title", "Detail", "Date"].map(function (h) { return el("th", { text: h }); }))),
            el("tbody", {}, list2.map(function (x) {
              return el("tr", {}, [
                el("td", { text: x.title }),
                el("td", { text: x.course || x.cid || "—" }),
                el("td", { text: x.due || x.at || "—" })
              ]);
            }))
          ])]));
        } else {
          body.appendChild(EC.ui.empty("Nothing here yet."));
        }
      }
      if (t === "payments") {
        body.appendChild(el("div", {}, [
          el("h1", { text: "Payments" }),
          el("p", { class: "muted", text: "Demo mode: no real payments are processed. Course prices are sample values only." }),
          el("div", { class: "table-wrap" }, [el("table", {}, [
            el("thead", {}, el("tr", {}, ["Course", "Teacher", "Price (PKR, demo)"].map(function (h) { return el("th", { text: h }); }))),
            el("tbody", {}, EC.db.courses().map(function (c) {
              return el("tr", {}, [
                el("td", { text: c.title }),
                el("td", { text: c.teacher }),
                el("td", { text: String(c.price) })
              ]);
            }))
          ])])
        ]));
      }
      if (t === "reports") {
        body.appendChild(el("div", {}, [
          el("h1", { text: "Reports" }),
          el("p", { class: "muted", text: "Generated from demo data in this browser." }),
          el("div", { class: "stats" }, [
            el("div", { class: "stat" }, [el("b", { text: String(EC.db.enrolled().length) }), el("span", { text: "Total enrollments" })]),
            el("div", { class: "stat" }, [el("b", { text: String(EC.db.history().length) }), el("span", { text: "Quiz attempts" })]),
            el("div", { class: "stat" }, [el("b", { text: String(EC.db.tasks().filter(function (x) { return x.done; }).length) }), el("span", { text: "Completed tasks" })])
          ]),
          el("button", { class: "btn btn-primary", style: "margin-top:1rem", text: "Export report (CSV)", onclick: function () {
            var rows = [["Metric", "Value"], ["Courses", EC.db.courses().length], ["Users", EC.db.users().length], ["Enrollments", EC.db.enrolled().length], ["Quiz attempts", EC.db.history().length]];
            var csv = rows.map(function (r) { return r.join(","); }).join("\n");
            var a = el("a", { href: "data:text/csv;charset=utf-8," + encodeURIComponent(csv), download: "educore-report.csv", text: "download" });
            document.body.appendChild(a);
            a.click();
            a.remove();
            EC.ui.toast("Report exported");
          } })
        ]));
      }
      if (t === "settings") {
        body.appendChild(el("div", {}, [
          el("h1", { text: "Settings" }),
          el("div", { class: "card", style: "max-width:480px" }, [
            el("p", { class: "muted", text: "Platform settings are demo-only in this front-end build." }),
            el("button", { class: "btn btn-danger", text: "Reset all demo data", onclick: function () {
              EC.ui.confirm("This clears all locally saved demo data and restores the samples. Continue?", function () {
                Object.keys(localStorage).filter(function (k) { return k.indexOf("ec_") === 0; }).forEach(function (k) { localStorage.removeItem(k); });
                EC.initData();
                EC.ui.toast("Demo data reset");
                EC.app.render();
              });
            } })
          ])
        ]));
      }
    });
  };
})();