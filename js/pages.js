/* Pages: landing, marketplace, materials, classroom, quiz, planner. */
EC.pages = {};
(function () {
  var el = EC.ui.el;

  EC.pages.home = function (root) {
    var feat = EC.db.courses().slice(0, 6);
    root.appendChild(el("section", { class: "hero" }, [el("div", { class: "container hero-inner" }, [
      el("h1", { text: "Your Future Starts With Better Learning." }),
      el("p", { class: "sub", text: "EDUCORE brings courses, study materials, an online classroom and quizzes into one premium platform for students, teachers and administrators." }),
      el("form", { class: "search-bar", onsubmit: function (e) {
        e.preventDefault();
        location.hash = "#/courses?q=" + encodeURIComponent(this.q.value.trim());
      } }, [
        el("label", { class: "skip", for: "hq", text: "Search courses" }),
        el("input", { id: "hq", name: "q", placeholder: "Search courses, subjects, topics…" }),
        el("button", { class: "btn btn-primary", text: "Search" })
      ]),
      el("div", { class: "hero-badges" }, EC.CATS.slice(0, 6).map(function (c) { return el("a", { class: "tag", href: "#/courses?cat=" + encodeURIComponent(c), text: c }); }))
    ])]));

    var cats = el("section", { class: "section container" }, [
      el("h2", { text: "Browse by category" }),
      el("div", { class: "cards" }, EC.CATS.map(function (c) {
        return el("a", { class: "card reveal", href: "#/courses?cat=" + encodeURIComponent(c) }, [
          el("h3", { text: c }),
          el("p", { class: "muted", text: EC.db.courses().filter(function (x) { return x.category === c; }).length + " demo courses" })
        ]);
      }))
    ]);
    root.appendChild(cats);

    root.appendChild(el("section", { class: "section container" }, [
      el("h2", { text: "Featured courses" }),
      el("p", { class: "muted", text: "Sample courses included with the demo." }),
      el("div", { class: "cards" }, feat.map(EC.ui.courseCard))
    ]));

    root.appendChild(el("section", { class: "section container" }, [
      el("h2", { text: "Study materials library" }),
      el("div", { class: "cards" }, EC.db.materials().slice(0, 3).map(function (m) {
        return el("article", { class: "card reveal" }, [
          el("span", { class: "tag", text: m.type }), el("h3", { text: m.title }),
          el("p", { class: "muted", text: m.cls + " · " + m.pages + " pages (demo)" }),
          el("a", { class: "btn btn-ghost btn-small", href: "#/materials", text: "Open library" })
        ]);
      }))
    ]));

    root.appendChild(el("section", { class: "section container" }, [
      el("h2", { text: "Why choose EDUCORE" }),
      el("div", { class: "cards" }, [
        ["Structured learning", "Chapters, bookmarks and progress tracking keep you on course."],
        ["Practice that counts", "Timed quizzes with instant scoring, explanations and history."],
        ["Plan your study", "A built-in planner for tasks, subjects and goals."],
        ["For everyone", "Separate dashboards for students, teachers and admins."]
      ].map(function (f) { return el("article", { class: "card reveal" }, [el("h3", { text: f[0] }), el("p", { class: "muted", text: f[1] })]); }))
    ]));

    root.appendChild(el("section", { class: "section container" }, [
      el("div", { class: "card", style: "text-align:center;padding:2.4rem" }, [
        el("h2", { text: "Ready to learn smarter?" }),
        el("p", { class: "muted", text: "Create a free demo account or explore the marketplace right away." }),
        el("a", { class: "btn btn-primary", href: "#/courses", text: "Explore courses" }), " ",
        el("a", { class: "btn btn-ghost", href: "#/login", text: "Create account" })
      ])
    ]));
    EC.ui.reveal(root);
  };

  EC.pages.courses = function (root, q) {
    var cat = q.cat || "", term = (q.q || "").toLowerCase();
    root.appendChild(el("section", { class: "section container" }, [
      el("h1", { text: "Course marketplace" }),
      el("form", { class: "search-bar", onsubmit: function (e) { e.preventDefault(); EC.app.render({ cat: this.cat.value, q: this.q.value }); } }, [
        el("select", { name: "cat" }, [el("option", { value: "", text: "All categories" })].concat(EC.CATS.map(function (c) {
          return el("option", { value: c, text: c, selected: cat === c ? "selected" : null });
        }))),
        el("input", { name: "q", placeholder: "Search courses…", value: term }),
        el("button", { class: "btn btn-primary", text: "Filter" })
      ]),
      el("div", { id: "courseGrid", class: "cards", style: "margin-top:1.4rem" })
    ]));
    var grid = root.querySelector("#courseGrid");
    grid.appendChild(EC.ui.loading("Finding courses"));
    setTimeout(function () {
      grid.innerHTML = "";
      var list = EC.db.courses().filter(function (c) {
        return (!cat || c.category === cat) && (!term || (c.title + c.desc + c.teacher).toLowerCase().indexOf(term) > -1);
      });
      if (!list.length) { grid.appendChild(EC.ui.empty("No courses match your search. Try another subject.")); return; }
      list.forEach(function (c) { grid.appendChild(EC.ui.courseCard(c)); });
      EC.ui.reveal(grid);
    }, 350);
  };

  EC.pages.materials = function (root, q) {
    var f = { cls: q.cls || "", subject: q.subject || "", type: q.type || "", q: (q.q || "").toLowerCase() };
    root.appendChild(el("section", { class: "section container" }, [
      el("h1", { text: "Study materials library" }),
      el("p", { class: "muted", text: "Notes, past papers, worksheets and slides — sample content." }),
      el("form", { class: "form-grid", onsubmit: function (e) { e.preventDefault(); EC.app.render({ cls: this.cls.value, subject: this.sub.value, type: this.typ.value, q: this.q.value }); } }, [
        el("div", [el("label", { text: "Class" }), el("select", { name: "cls" }, [el("option", { value: "", text: "All classes" })].concat(["Class 9","Class 10","Class 11","Class 12"].map(function (c) { return el("option", { value: c, text: c, selected: f.cls === c ? "selected" : null }); })))]),
        el("div", [el("label", { text: "Subject" }), el("select", { name: "sub" }, [el("option", { value: "", text: "All subjects" })].concat(EC.CATS.map(function (c) { return el("option", { value: c, text: c, selected: f.subject === c ? "selected" : null }); })))]),
        el("div", [el("label", { text: "Type" }), el("select", { name: "typ" }, [el("option", { value: "", text: "All types" })].concat(["Notes","Past paper","Worksheet","Slides"].map(function (c) { return el("option", { value: c, text: c, selected: f.type === c ? "selected" : null }); })))]),
        el("div", [el("label", { text: "Search" }), el("input", { name: "q", placeholder: "Title, chapter…", value: f.q })])
      ]),
      el("button", { class: "btn btn-primary", text: "Apply filters", style: "margin:.4rem 0 1.4rem", onclick: function () { root.querySelector("form").requestSubmit(); } }),
      el("div", { id: "matGrid", class: "cards" })
    ]));
    var grid = root.querySelector("#matGrid");
    grid.appendChild(EC.ui.loading("Loading materials"));
    setTimeout(function () {
      grid.innerHTML = "";
      var list = EC.db.materials().filter(function (m) {
        return (!f.cls || m.cls === f.cls) && (!f.subject || m.subject === f.subject) && (!f.type || m.type === f.type) &&
          (!f.q || m.title.toLowerCase().indexOf(f.q) > -1);
      });
      if (!list.length) { grid.appendChild(EC.ui.empty("No materials found for these filters.")); return; }
      list.forEach(function (m) {
        grid.appendChild(el("article", { class: "card reveal" }, [
          el("span", { class: "tag", text: m.type }), el("h3", { text: m.title }),
          el("p", { class: "muted", text: m.cls + " · " + m.subject + " · " + m.chapter + " · " + m.pages + " pages (demo)" }),
          el("button", { class: "btn btn-ghost btn-small", text: "Open", onclick: function () {
            EC.ui.modal(m.title, [
              el("p", { class: "muted", text: m.cls + " · " + m.subject + " · " + m.type + " (sample)" }),
              el("p", { text: "This is a sample material entry. In the full product a PDF viewer would open here. You can save a personal note about it below." }),
              el("textarea", { id: "matNote", placeholder: "Write a note about this material…" })
            ], function () {});
            var root2 = document.getElementById("modalRoot");
            var save = el("button", { class: "btn btn-primary btn-small", text: "Save note", onclick: function () {
              var v = root2.querySelector("#matNote").value.trim();
              if (!v) { EC.ui.toast("Write something first", "err"); return; }
              var n = EC.db.notes(); n.push({ id: "n" + Date.now(), title: m.title, body: v, at: new Date().toLocaleDateString() });
              EC.db.save("notes", n); root2.innerHTML = ""; EC.ui.toast("Note saved to your dashboard");
            } });
            root2.querySelector(".modal div[style]").appendChild(save);
          } })
        ]));
      });
      EC.ui.reveal(grid);
    }, 350);
  };

  EC.pages.classroom = function (root, q) {
    var enrolled = EC.db.enrolled().map(EC.courseById).filter(Boolean);
    if (!enrolled.length) {
      root.appendChild(el("section", { class: "section container" }, [
        el("h1", { text: "Online classroom" }),
        EC.ui.empty("You are not enrolled in any course yet. Enroll from the course marketplace to open the classroom."),
        el("a", { class: "btn btn-primary", href: "#/courses", text: "Browse courses" })
      ]));
      return;
    }
    var cid = q.course && EC.courseById(q.course) ? q.course : enrolled[0].id;
    var course = EC.courseById(cid);
    var prog = EC.getProgress(cid);
    var li = q.lesson !== undefined ? Number(q.lesson) : (prog.done.length ? Math.min(prog.done.length, course.lessons.length - 1) : 0);
    var lesson = course.lessons[li];

    var title = el("h1", { text: "" });
    var video = el("div", { class: "video-box" });
    var summary = el("p", { class: "muted" });
    var pctText = el("p", { class: "muted" });
    var bar = el("div", { class: "progress" }, [el("span", { style: "width:" + prog.pct + "%" })]);
    var list = el("div", { class: "lesson-list" });

    function draw() {
      title.textContent = course.title;
      video.textContent = "Sample video player — “" + lesson.title + "” (demo)";
      summary.textContent = lesson.summary;
      var doneCount = prog.done.length;
      var pct = EC.ui.pct(doneCount, course.lessons.length);
      pctText.textContent = pct + "% complete · " + doneCount + " of " + course.lessons.length + " chapters finished";
      bar.firstChild.style.width = pct + "%";
      list.innerHTML = "";
      course.lessons.forEach(function (l, i) {
        list.appendChild(el("button", { class: "lesson-item" + (i === li ? " active" : ""), onclick: function () { li = i; lesson = course.lessons[i]; draw(); } }, [
          el("span", { text: (prog.done.indexOf(i) > -1 ? "✓ " : "") + l.title })
        ]));
      });
    }

    var isBook = EC.db.bookmarks().some(function (b) { return b.cid === cid && b.lesson === li; });
    root.appendChild(el("section", { class: "section container" }, [
      el("div", { class: "search-bar", style: "margin-bottom:1rem" }, [
        el("label", { class: "skip", for: "cc", text: "Choose course" }),
        el("select", { id: "cc", onchange: function () { location.hash = "#/classroom?course=" + this.value; } },
          enrolled.map(function (c) { return el("option", { value: c.id, text: c.title, selected: c.id === cid ? "selected" : null }); }))
      ]),
      title, bar, pctText,
      el("div", { class: "classroom" }, [
        el("div", { class: "card" }, [video, summary,
          el("textarea", { id: "lessonNote", placeholder: "Your notes for this lesson (saved locally)…" }),
          el("div", { style: "display:flex;gap:.6rem;flex-wrap:wrap;margin-top:.6rem" }, [
            el("button", { class: "btn btn-primary btn-small", text: "Save note", onclick: function () {
              var v = root.querySelector("#lessonNote").value.trim();
              if (!v) { EC.ui.toast("Note is empty", "err"); return; }
              var n = EC.db.notes();
              n.push({ id: "n" + Date.now(), title: lesson.title, body: v, at: new Date().toLocaleDateString() });
              EC.db.save("notes", n); root.querySelector("#lessonNote").value = "";
              EC.ui.toast("Note saved");
            } }),
            el("button", { class: "btn btn-ghost btn-small", id: "bmBtn", text: isBook ? "Remove bookmark" : "Bookmark", onclick: function () {
              var b = EC.db.bookmarks();
              var ex = b.filter(function (x) { return x.cid === cid && x.lesson === li; });
              if (ex.length) { EC.db.save("bookmarks", b.filter(function (x) { return !(x.cid === cid && x.lesson === li); })); EC.ui.toast("Bookmark removed"); }
              else { b.push({ cid: cid, lesson: li, title: lesson.title }); EC.db.save("bookmarks", b); EC.ui.toast("Bookmarked"); }
              EC.app.render({ course: cid, lesson: li });
            } }),
            el("button", { class: "btn btn-ghost btn-small", text: "Mark complete", onclick: function () {
              if (prog.done.indexOf(li) === -1) prog.done.push(li);
              prog.pct = EC.ui.pct(prog.done.length, course.lessons.length);
              EC.setProgress(prog);
              if (prog.pct === 100 && !EC.db.certs().some(function (c) { return c.cid === cid; })) {
                var certs = EC.db.certs();
                certs.push({ cid: cid, title: course.title, at: new Date().toLocaleDateString(), id: "ct" + Date.now() });
                EC.db.save("certs", certs); EC.ui.toast("Course complete — certificate earned!");
              } else EC.ui.toast("Progress updated");
              draw();
            } }),
            el("button", { class: "btn btn-ghost btn-small", text: "← Previous", onclick: function () { if (li > 0) { li--; lesson = course.lessons[li]; draw(); } } }),
            el("button", { class: "btn btn-ghost btn-small", text: "Next →", onclick: function () { if (li < course.lessons.length - 1) { li++; lesson = course.lessons[li]; draw(); } } })
          ])]),
        el("div", { class: "card" }, [el("h3", { text: "Chapters" }), list])
      ])
    ]));
    draw();
  };

  /* Quiz system */
  var qz = null;
  EC.pages.quiz = function (root) {
    if (qz) return quizRun(root);
    var quizzes = EC.db.quizzes();
    root.appendChild(el("section", { class: "section container" }, [
      el("h1", { text: "Quiz system" }),
      el("p", { class: "muted", text: "MCQ and true/false quizzes with a timer, auto scoring, explanations and history. Sample questions." }),
      el("div", { class: "cards" }, quizzes.map(function (z) {
        return el("article", { class: "card reveal" }, [
          el("span", { class: "tag", text: z.category }),
          el("h3", { text: z.title }),
          el("p", { class: "muted", text: z.questions.length + " questions · " + z.minutes + " min (demo)" }),
          el("button", { class: "btn btn-primary btn-small", text: "Start quiz", onclick: function () {
            qz = { quiz: z, i: 0, answers: [], sel: -1, start: Date.now(), left: z.minutes * 60 };
            EC.app.render();
          } })
        ]);
      })),
      el("h2", { text: "Your quiz history", style: "margin-top:2rem" }),
      historyTable()
    ]));
    EC.ui.reveal(root);
  };
  function historyTable() {
    var h = EC.db.history();
    if (!h.length) return EC.ui.empty("No attempts yet. Finish a quiz to see your results here.");
    return el("div", { class: "table-wrap" }, [el("table", {}, [
      el("thead", {}, el("tr", {}, [el("th", { text: "Quiz" }), el("th", { text: "Score" }), el("th", { text: "Percent" }), el("th", { text: "Date" })])),
      el("tbody", {}, h.slice().reverse().map(function (r) {
        return el("tr", {}, [el("td", { text: r.title }), el("td", { text: r.score + "/" + r.total }), el("td", { text: r.pct + "%" }), el("td", { text: r.at })]);
      }))
    ])]);
  }
  function quizRun(root) {
    var z = qz.quiz, total = z.questions.length;
    var timer = el("p", { class: "muted", role: "status" });
    var body = el("div", { class: "quiz-box card" });
    var tick = setInterval(function () {
      qz.left--;
      if (qz.left <= 0) { clearInterval(tick); finish(); return; }
      timer.textContent = "Time left: " + Math.floor(qz.left / 60) + ":" + ("0" + qz.left % 60).slice(-2);
    }, 1000);
    function finish() {
      clearInterval(tick);
      var score = 0;
      z.questions.forEach(function (q, i) { if (qz.answers[i] === q.answer) score++; });
      var pct = EC.ui.pct(score, total);
      var h = EC.db.history();
      h.push({ title: z.title, score: score, total: total, pct: pct, at: new Date().toLocaleDateString() });
      EC.db.save("history", h);
      qz = null;
      root.innerHTML = "";
      root.appendChild(el("section", { class: "section container" }, [
        el("h1", { text: "Quiz result" }),
        el("div", { class: "card", style: "max-width:680px" }, [
          el("p", { class: "muted", text: z.title + " (demo quiz)" }),
          el("h2", { text: score + " / " + total + " — " + pct + "%" }),
          el("div", { class: "progress" }, [el("span", { style: "width:" + pct + "%" })]),
          el("h3", { text: "Review", style: "margin-top:1.2rem" }),
          z.questions.map(function (q, i) {
            return el("div", { style: "margin-bottom:1rem" }, [
              el("p", { text: "Q" + (i + 1) + ". " + q.text }),
              el("p", { class: "muted", text: "Correct: " + q.options[q.answer] + (qz && qz.answers[i] !== undefined ? "" : "") }),
              el("p", { class: "muted", text: "Why: " + q.explain })
            ]);
          }),
          el("a", { class: "btn btn-primary", href: "#/quiz", text: "Back to quizzes" })
        ])
      ]));
    }
    function draw() {
      if (qz.i >= total) { finish(); return; }
      var q = z.questions[qz.i];
      body.innerHTML = "";
      timer.textContent = "Time left: " + Math.floor(qz.left / 60) + ":" + ("0" + qz.left % 60).slice(-2);
      body.appendChild(el("p", { class: "muted", text: "Question " + (qz.i + 1) + " of " + total + " · " + (q.tf ? "True/false" : "MCQ") }));
      body.appendChild(el("h3", { text: q.text }));
      q.options.forEach(function (o, oi) {
        body.appendChild(el("button", { class: "option" + (qz.sel === oi ? " sel" : ""), text: o, onclick: function () { qz.sel = oi; draw(); } }));
      });
      body.appendChild(el("div", { style: "display:flex;gap:.6rem;flex-wrap:wrap;margin-top:1rem" }, [
        el("button", { class: "btn btn-primary btn-small", text: qz.i === total - 1 ? "Submit quiz" : "Next question", onclick: function () {
          if (qz.sel === -1) { EC.ui.toast("Select an answer first", "err"); return; }
          qz.answers[qz.i] = qz.sel; qz.sel = -1; qz.i++; draw();
        } }),
        el("button", { class: "btn btn-ghost btn-small", text: "Quit quiz", onclick: function () { clearInterval(tick); qz = null; EC.app.render(); } })
      ]));
    }
    root.appendChild(el("section", { class: "section container" }, [
      el("h1", { text: "Quiz in progress" }), timer, body
    ]));
    draw();
  }

  /* Study planner */
  EC.pages.planner = function (root) {
    function draw() {
      root.innerHTML = "";
      var tasks = EC.db.tasks();
      var open = tasks.filter(function (t) { return !t.done; });
      var doneN = tasks.length - open.length;
      root.appendChild(el("section", { class: "section container" }, [
        el("h1", { text: "Study planner" }),
        el("div", { class: "stats", style: "margin:1rem 0" }, [
          el("div", { class: "stat" }, [el("b", { text: String(open.length) }), el("span", { text: "Open tasks (demo data)" })]),
          el("div", { class: "stat" }, [el("b", { text: String(doneN) }), el("span", { text: "Completed" })]),
          el("div", { class: "stat" }, [el("b", { text: EC.ui.pct(doneN, tasks.length) + "%" }), el("span", { text: "Completion" })])
        ]),
        el("form", { class: "form-grid", onsubmit: function (e) {
          e.preventDefault();
          var t = this.title.value.trim(), s = this.subject.value, d = this.due.value;
          if (!t) { EC.ui.toast("Task needs a title", "err"); return; }
          var all = EC.db.tasks();
          all.push({ id: "t" + Date.now(), title: t, subject: s, due: d || "no date", goal: this.goal.value.trim() || "—", done: false });
          EC.db.save("tasks", all); EC.ui.toast("Task added"); draw();
        } }, [
          el("div", [el("label", { text: "Task" }), el("input", { name: "title", placeholder: "e.g. Revise chapter 3" })]),
          el("div", [el("label", { text: "Subject" }), el("select", { name: "subject" }, EC.CATS.map(function (c) { return el("option", { value: c, text: c }); }))]),
          el("div", [el("label", { text: "Due date" }), el("input", { name: "due", type: "date" })]),
          el("div", [el("label", { text: "Goal" }), el("input", { name: "goal", placeholder: "e.g. Score 90% in test" })])
        ]),
        el("button", { class: "btn btn-primary", text: "Add task", style: "margin:.4rem 0 1.6rem", type: "submit", form: "none", onclick: function () { root.querySelector("form").requestSubmit(); } }),
        tasks.length ? el("div", { class: "table-wrap" }, [el("table", {}, [
          el("thead", {}, el("tr", {}, ["Task","Subject","Due","Goal","Status","Actions"].map(function (h) { return el("th", { text: h }); }))),
          el("tbody", {}, tasks.map(function (t) {
            return el("tr", {}, [
              el("td", { text: t.title }), el("td", { text: t.subject }), el("td", { text: t.due }), el("td", { text: t.goal }),
              el("td", { text: t.done ? "Done" : "Open" }),
              el("td", {}, [
                el("button", { class: "btn btn-ghost btn-small", text: t.done ? "Undo" : "Complete", onclick: function () {
                  var all = EC.db.tasks();
                  all.forEach(function (x) { if (x.id === t.id) x.done = !x.done; });
                  EC.db.save("tasks", all); draw();
                } }),
                el("button", { class: "btn btn-ghost btn-small", text: "Delete", onclick: function () {
                  EC.ui.confirm("Delete this task?", function () { EC.db.save("tasks", EC.db.tasks().filter(function (x) { return x.id !== t.id; })); EC.ui.toast("Task deleted"); draw(); });
                } })
              ])
            ]);
          }))
        ])]) : EC.ui.empty("No tasks yet — add your first study task above.")
      ]));
    }
    draw();
  };
})();