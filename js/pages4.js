/* About, Contact and Login pages. */
EC.pages4 = {};
(function () {
  var el = EC.ui.el;

  EC.pages4.about = function (root) {
    root.appendChild(el("section", { class: "section container" }, [
      el("h1", { text: "About EDUCORE" }),
      el("p", { class: "muted", text: "EDUCORE is a premium learning platform concept: a course marketplace, study materials library, online classroom, quiz system and study planner in one place, with dedicated dashboards for students, teachers and administrators." }),
      el("div", { class: "cards", style: "margin-top:1.4rem" }, [
        ["Our mission", "Make structured, high-quality learning accessible to every student, from school subjects to astronomy."],
        ["What we provide", "Courses across nine subject categories, chapter-based video lessons, notes, timed quizzes and a personal study planner."],
        ["Honest numbers", "This demo ships with sample courses and questions so you can try every feature. Nothing here is presented as real student data."],
        ["Get in touch", "Email afham467436@gmail.com or message us on WhatsApp at +92 348 8392260."]
      ].map(function (x) {
        return el("article", { class: "card reveal" }, [el("h3", { text: x[0] }), el("p", { class: "muted", text: x[1] })]);
      }))
    ]));
    EC.ui.reveal(root);
  };

  EC.pages4.contact = function (root) {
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
          if (!f.nm.value.trim() || f.em.value.indexOf("@") < 1 || !f.msg.value.trim()) {
            EC.ui.toast("Please fill in your name, a valid email and a message", "err");
            return;
          }
          var btn = f.querySelector("button");
          btn.disabled = true;
          btn.textContent = "Sending…";
          setTimeout(function () {
            var msgs = EC.db.msgs();
            msgs.push({ name: f.nm.value, email: f.em.value, msg: f.msg.value, at: new Date().toISOString() });
            EC.db.save("msgs", msgs);
            f.reset();
            btn.disabled = false;
            btn.textContent = "Send message";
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
          faqs.map(function (f) {
            return el("details", { style: "margin-bottom:.5rem" }, [
              el("summary", { text: f[0], style: "cursor:pointer" }),
              el("p", { class: "muted", text: f[1] })
            ]);
          })
        ])
      ])
    ]));
  };

  EC.pages4.login = function (root) {
    var mode = "login";
    function draw() {
      root.innerHTML = "";
      root.appendChild(el("section", { class: "section container" }, [
        el("div", { class: "card", style: "max-width:460px;margin:0 auto" }, [
          el("h1", { text: mode === "login" ? "Sign in to EDUCORE" : "Create your account" }),
          el("form", { onsubmit: function (e) {
            e.preventDefault();
            var form = this;
            var em = form.em.value.trim(), pw = form.pw.value;
            var btn = form.querySelector("button[type=submit]");
            if (em.indexOf("@") < 1 || pw.length < 6) {
              EC.ui.toast("Enter a valid email and a password of at least 6 characters", "err");
              return;
            }
            btn.disabled = true;
            btn.textContent = "Please wait…";
            setTimeout(function () {
              var users = EC.db.users();
              if (mode === "login") {
                var u = users.filter(function (x) { return x.email === em && x.pass === pw; })[0];
                if (!u) {
                  EC.ui.toast("Wrong email or password", "err");
                  btn.disabled = false;
                  btn.textContent = "Sign in";
                  return;
                }
                EC.app.login(u);
                EC.ui.toast("Welcome back, " + u.name);
                location.hash = u.role === "teacher" ? "#/teacher" : u.role === "admin" ? "#/admin" : "#/dashboard";
              } else {
                if (users.some(function (x) { return x.email === em; })) {
                  EC.ui.toast("That email is already registered", "err");
                  btn.disabled = false;
                  btn.textContent = "Create account";
                  return;
                }
                var nu = { name: form.nm.value.trim() || em, email: em, pass: pw, role: form.rl.value };
                users.push(nu);
                EC.db.save("users", users);
                EC.app.login(nu);
                EC.ui.toast("Account created — welcome!");
                location.hash = "#/dashboard";
              }
            }, 600);
          } }, [
            mode === "register" ? el("div", { class: "field" }, [el("label", { for: "ln", text: "Name" }), el("input", { id: "ln", name: "nm" })]) : null,
            el("div", { class: "field" }, [el("label", { for: "le", text: "Email" }), el("input", { id: "le", name: "em", type: "email", required: "required" })]),
            el("div", { class: "field" }, [el("label", { for: "lp", text: "Password" }), el("input", { id: "lp", name: "pw", type: "password", required: "required" })]),
            mode === "register" ? el("div", { class: "field" }, [el("label", { for: "lr", text: "I am a" }), el("select", { id: "lr", name: "rl" }, [
              el("option", { value: "student", text: "Student" }),
              el("option", { value: "teacher", text: "Teacher" }),
              el("option", { value: "admin", text: "Admin" })
            ])]) : null,
            el("button", { class: "btn btn-primary", type: "submit", text: mode === "login" ? "Sign in" : "Create account" })
          ].filter(Boolean)),
          el("p", { style: "margin-top:1rem" }, [el("button", { class: "btn btn-ghost btn-small", text: mode === "login" ? "New here? Create an account" : "Already have an account? Sign in", onclick: function () {
            mode = mode === "login" ? "register" : "login";
            draw();
          } })]),
          el("p", { class: "muted", text: "Demo accounts: student@educore.demo, teacher@educore.demo, admin@educore.demo — password 123456." })
        ])
      ]));
    }
    draw();
  };
})();