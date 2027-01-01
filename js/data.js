/* EDUCORE demo data + localStorage layer. All content here is sample/demo data. */
var EC = window.EC = {};

EC.CATS = ["Mathematics","Physics","Chemistry","Biology","Computer Science","English","Urdu","General Knowledge","Astronomy"];

EC.seedCourses = function () {
  var cs = [
    ["Algebra Foundations","Mathematics","Master equations, functions and graphs.","Ayesha Khan",12,"Beginner"],
    ["Calculus Made Simple","Mathematics","Limits, derivatives and integrals step by step.","Ayesha Khan",18,"Advanced"],
    ["Mechanics Essentials","Physics","Motion, forces, energy and momentum.","Bilal Ahmed",14,"Intermediate"],
    ["Electricity & Magnetism","Physics","Circuits, fields and electromagnetic induction.","Bilal Ahmed",16,"Advanced"],
    ["Organic Chemistry Basics","Chemistry","Carbon compounds, reactions and mechanisms.","Sara Malik",10,"Intermediate"],
    ["Human Biology","Biology","Cells, systems and genetics explained.","Sara Malik",15,"Beginner"],
    ["Intro to Programming","Computer Science","Variables, loops, functions and problem solving.","Hamza Riaz",20,"Beginner"],
    ["Web Development Basics","Computer Science","HTML, CSS and JavaScript for beginners.","Hamza Riaz",22,"Beginner"],
    ["English Grammar & Writing","English","Tenses, structure and clear writing.","Nadia Farooq",12,"Beginner"],
    ["Urdu Adab","Urdu","Classical poetry and prose with analysis.","Nadia Farooq",10,"Intermediate"],
    ["World General Knowledge","General Knowledge","Geography, history and current affairs.","Guest Faculty",8,"Beginner"],
    ["Exploring the Solar System","Astronomy","Planets, moons and space missions.","Guest Faculty",9,"Beginner"]
  ];
  return cs.map(function (c, i) {
    var lessons = [];
    for (var l = 0; l < 5; l++) {
      lessons.push({ id: l, title: "Chapter " + (l + 1) + ": " + c[0] + " — Part " + (l + 1),
        video: "demo-video", summary: "Sample lesson summary for chapter " + (l + 1) + " of " + c[0] + "." });
    }
    return { id: "c" + (i + 1), title: c[0], category: c[1], desc: c[2], teacher: c[3],
      price: c[4], level: c[5], lessons: lessons, rating: 4 + (i % 2) * 0.5 };
  });
};

EC.seedMaterials = function () {
  var types = ["Notes","Past paper","Worksheet","Slides"];
  var out = [];
  for (var i = 0; i < 16; i++) {
    var course = EC.CATS[i % EC.CATS.length];
    out.push({ id: "m" + (i + 1), title: course + " — Chapter " + ((i % 6) + 1) + " " + types[i % types.length],
      subject: course, cls: ["Class 9","Class 10","Class 11","Class 12"][i % 4],
      chapter: "Chapter " + ((i % 6) + 1), type: types[i % types.length], pages: 4 + (i % 9) });
  }
  return out;
};

EC.seedQuizzes = function () {
  function q(cat, qs) {
    return { title: cat + " quiz", category: cat, minutes: 5 + qs.length,
      questions: qs.map(function (x) {
        return { text: x[0], options: x[1], answer: x[2], explain: x[3], tf: false };
      }) };
  }
  return [
    q("Mathematics", [
      ["Solve: 2x + 6 = 14", ["x = 3","x = 4","x = 5","x = 6"], 1, "2x = 8 so x = 4."],
      ["Derivative of x² is:", ["x","2x","x²/2","2"], 1, "Power rule: d/dx xⁿ = n·xⁿ⁻¹."]
    ]),
    q("Physics", [
      ["Unit of force is:", ["Joule","Newton","Watt","Pascal"], 1, "Force is measured in newtons (N)."],
      ["True or false: energy is always conserved.", ["True","False"], 0, "Energy changes form but total energy is conserved."]
    ]),
    q("Computer Science", [
      ["Which language runs in a browser?", ["Python","C++","JavaScript","SQL"], 2, "JavaScript is the browser's native language."],
      ["A loop repeats:", ["Once","Never","Until a condition ends","Only twice"], 2, "Loops repeat while their condition holds."]
    ]),
    q("Biology", [
      ["Powerhouse of the cell is the:", ["Nucleus","Mitochondrion","Ribosome","Vacuole"], 1, "Mitochondria produce ATP energy."],
      ["DNA carries:", ["Lipids","Genetic information","Oxygen","Sugar"], 1, "DNA stores hereditary information."]
    ]),
    q("General Knowledge", [
      ["The largest ocean is the:", ["Atlantic","Indian","Arctic","Pacific"], 3, "The Pacific is the largest ocean."],
      ["Capital of Pakistan is:", ["Lahore","Karachi","Islamabad","Peshawar"], 2, "Islamabad is the capital."]
    ])
  ].map(function (z, i) { z.id = "qz" + (i + 1); return z; });
};

EC.store = {
  get: function (k, fb) { try { var v = localStorage.getItem("ec_" + k); return v ? JSON.parse(v) : fb; } catch (e) { return fb; } },
  set: function (k, v) { try { localStorage.setItem("ec_" + k, JSON.stringify(v)); } catch (e) { EC.ui && EC.ui.toast("Storage unavailable", "err"); } }
};

EC.db = null;
EC.initData = function () {
  if (!EC.store.get("users")) {
    EC.store.set("users", [
      { name: "Demo Student", email: "student@educore.demo", pass: "123456", role: "student" },
      { name: "Demo Teacher", email: "teacher@educore.demo", pass: "123456", role: "teacher" },
      { name: "Demo Admin", email: "admin@educore.demo", pass: "123456", role: "admin" }
    ]);
  }
  if (!EC.store.get("courses")) EC.store.set("courses", EC.seedCourses());
  if (!EC.store.get("materials")) EC.store.set("materials", EC.seedMaterials());
  if (!EC.store.get("quizzes")) EC.store.set("quizzes", EC.seedQuizzes());
  ["enrolled","progress","bookmarks","notes","history","tasks","certs","msgs","assignments"].forEach(function (k) {
    if (!EC.store.get(k)) EC.store.set(k, []);
  });
  EC.db = {
    users: function () { return EC.store.get("users", []); },
    courses: function () { return EC.store.get("courses", []); },
    quizzes: function () { return EC.store.get("quizzes", []); },
    materials: function () { return EC.store.get("materials", []); },
    enrolled: function () { return EC.store.get("enrolled", []); },
    progress: function () { return EC.store.get("progress", []); },
    bookmarks: function () { return EC.store.get("bookmarks", []); },
    notes: function () { return EC.store.get("notes", []); },
    history: function () { return EC.store.get("history", []); },
    tasks: function () { return EC.store.get("tasks", []); },
    certs: function () { return EC.store.get("certs", []); },
    msgs: function () { return EC.store.get("msgs", []); },
    assignments: function () { return EC.store.get("assignments", []); },
    save: function (k, v) { EC.store.set(k, v); }
  };
};

EC.courseById = function (id) { return EC.db.courses().filter(function (c) { return c.id === id; })[0]; };
EC.isEnrolled = function (id) { return EC.db.enrolled().indexOf(id) > -1; };
EC.toggleEnroll = function (id) {
  var e = EC.db.enrolled();
  if (e.indexOf(id) > -1) { e = e.filter(function (x) { return x !== id; }); EC.db.save("enrolled", e); return false; }
  e.push(id); EC.db.save("enrolled", e); return true;
};
EC.getProgress = function (cid) {
  var p = EC.db.progress().filter(function (x) { return x.cid === cid; });
  return p.length ? p[0] : { cid: cid, done: [], pct: 0 };
};
EC.setProgress = function (p) {
  var all = EC.db.progress().filter(function (x) { return x.cid !== p.cid; });
  all.push(p); EC.db.save("progress", all);
};