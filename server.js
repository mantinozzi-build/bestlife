"use strict";
const http = require("http"), fs = require("fs"), path = require("path");
const PORT = process.env.PORT || 3000;

/* ---------- assignments: Joy earned each service year ---------- */
const JOBS = {
  stu:  { n: "Bible student", v: 0 },
  unb:  { n: "Unbaptized publisher", v: 1 },
  pub:  { n: "Baptized publisher", v: 2 },
  aux:  { n: "Auxiliary pioneer", v: 3 },
  reg:  { n: "Regular pioneer", v: 5 },
  need: { n: "Serving where the need is greater", v: 6 },
  beth: { n: "Bethel service", v: 7 },
  sp:   { n: "Special pioneer", v: 8 },
  miss: { n: "Missionary", v: 9 }
};

/* ---------- the board: one line per square ---------- */
const E  = (i, n, d, j) => ({ t: "ev", i, n, d, j });
const Y  = () => ({ t: "year", i: "📅", n: "Service year" });
const ST = () => ({ t: "study", i: "📖", n: "New Bible study" });
const BP = () => ({ t: "bapt", i: "💧", n: "A baptism!" });
const EN = () => ({ t: "enc", i: "🤗", n: "Encourage someone" });
const TK = () => ({ t: "talk", i: "🎤", n: "On the platform" });
const PR = () => ({ t: "priv", i: "⭐", n: "Reaching out" });
const TR = (i, n, d) => ({ t: "trial", i, n, d });
const XP = (i, n, d) => ({ t: "exp", i, n, d });
const CV = (n, d, j) => ({ t: "conv", i: "🏟️", n, d, j });
const CH = (id, i, n) => ({ t: "choice", id, i, n, stop: true });
const SK = () => ({ t: "ske", i: "🏫", n: "School for Kingdom Evangelizers" });

const SPACES = [
  /* 0 */ { t: "start", i: "🚩", n: "Start" },
  /* 1 */ E("📘", "First Bible study", "You accept a free home Bible study and love what you are learning.", 2),
  /* 2 */ E("🏛️", "First meeting", "You attend your first meeting at the Kingdom Hall and feel the warm welcome. (Heb. 10:24, 25)", 2),
  /* 3 */ E("🙏", "Prayer", "You make prayer part of every day. (Phil. 4:6, 7)", 2),
  /* 4 */ E("🙋", "First comment", "You raise your hand and give your first comment at the Watchtower Study.", 2),
  /* 5 */ { t: "unb", i: "📣", n: "Unbaptized publisher" },
  /* 6 */ E("🎒", "Student assignment", "You give your first student assignment at the midweek meeting.", 3),
  /* 7 */ Y(),
  /* 8 */ E("👨‍👩‍👧", "Family worship", "Family worship evening becomes a highlight of your week.", 3),
  /* 9 */ E("🚪", "House to house", "Your first morning in the house-to-house ministry. Nervous, but you loved it! (Acts 20:20)", 3),
  /* 10 */ { t: "bapt0", i: "💧", n: "Baptism", stop: true, d: "You dedicate your life to Jehovah and are baptized at an assembly. (Matt. 28:19, 20)" },
  /* 11 */ E("🤝", "True friends", "You make close friends in the congregation. (Prov. 17:17)", 2),
  /* 12 */ ST(),
  /* 13 */ E("🛒", "Cart witnessing", "You share in public witnessing with the literature cart.", 3),
  /* 14 */ TR("🤒", "Sickness", "You are sick and miss a week of meetings and ministry."),
  /* 15 */ Y(),
  /* 16 */ E("💌", "Memorial campaign", "You share in the campaign and invite a coworker or fellow student to the Memorial. (Luke 22:19)", 3),
  /* 17 */ EN(),
  /* 18 */ CH("path", "🧭", "Choose your path"),
  /* 19 */ { t: "aux", i: "🌱", n: "Auxiliary pioneer" },
  /* 20 */ ST(),
  /* 21 */ CV("Circuit assembly", "A circuit assembly builds everyone up.", 2),
  /* 22 */ E("📱", "Well prepared", "You prepare for every meeting this month.", 2),
  /* 23 */ Y(),
  /* 24 */ PR(),
  /* 25 */ XP("🔧", "Unexpected expense", "The car needs a big repair."),
  /* 26 */ E("🔁", "Return visit", "You progress the discussion and share a scripture with a return visit.", 3),
  /* 27 */ BP(),
  /* 28 */ TK(),
  /* 29 */ E("🍲", "Hospitality", "You invite brothers and/or sisters for a meal. (Rom. 12:13)", 3),
  /* 30 */ TR("💼", "Pressure at work", "Your employer pushes overtime on meeting nights. You put the Kingdom first. (Matt. 6:33)"),
  /* 31 */ Y(),
  /* 32 */ E("🧹", "Kingdom Hall cleaning", "You help clean and care for the Kingdom Hall.", 2),
  /* 33 */ ST(),
  /* 34 */ CH("marry", "💍", "Marriage?"),
  /* 35 */ E("🌍", "New language", "You start learning another language to help more people in your territory.", 4),
  /* 36 */ EN(),
  /* 37 */ E("🏗️", "LDC", "You volunteer for LDC projects. (Ps. 110:3)", 4),
  /* 38 */ CV("Regional convention", "Three days of spiritual food at the regional convention.", 3),
  /* 39 */ Y(),
  /* 40 */ E("✉️", "Letter writing", "You write letters to people you cannot reach at home.", 2),
  /* 41 */ BP(),
  /* 42 */ PR(),
  /* 43 */ TR("🥀", "Loss", "A loved one falls asleep in death. The resurrection hope sustains you. (John 5:28, 29)"),
  /* 44 */ E("🧓", "Older ones", "You visit older ones in the congregation and come home encouraged.", 3),
  /* 45 */ ST(),
  /* 46 */ TK(),
  /* 47 */ Y(),
  /* 48 */ E("🆘", "Disaster relief", "You help brothers and sisters after a storm. (Prov. 3:27)", 4),
  /* 49 */ XP("🏚️", "Unexpected expense", "The roof starts leaking."),
  /* 50 */ CH("reach", "🚀", "Reach out"),
  /* 51 */ E("📚", "Personal study", "A deep personal study project strengthens your faith.", 3),
  /* 52 */ EN(),
  /* 53 */ E("🎶", "Kingdom songs", "You learn the new songs and sing out with joy.", 2),
  /* 54 */ ST(),
  /* 55 */ Y(),
  /* 56 */ CV("Circuit assembly", "A circuit assembly with the branch representative refreshes everyone.", 2),
  /* 57 */ SK(),
  /* 58 */ E("🏠", "Open home", "You offer your home for a field service group.", 3),
  /* 59 */ BP(),
  /* 60 */ TR("🌧️", "Opposition", "A relative opposes your worship. You stay mild and respectful. (1 Pet. 3:15)"),
  /* 61 */ PR(),
  /* 62 */ E("🚤", "Remote territory", "You join a campaign to preach in seldom-worked territory.", 4),
  /* 63 */ Y(),
  /* 64 */ TK(),
  /* 65 */ E("🧒", "Young ones", "You help a young one prepare a first comment.", 3),
  /* 66 */ ST(),
  /* 67 */ XP("🦷", "Unexpected expense", "A big dental bill arrives."),
  /* 68 */ E("🌄", "Creation", "A walk in creation draws you closer to Jehovah. (Ps. 19:1)", 2),
  /* 69 */ EN(),
  /* 70 */ CV("Special convention", "Delegates from many lands gather for a special convention.", 4),
  /* 71 */ Y(),
  /* 72 */ BP(),
  /* 73 */ E("🕊️", "Peacemaker", "You settle a misunderstanding quickly. (Matt. 5:23, 24)", 3),
  /* 74 */ CH("doors", "🚪", "New doors"),
  /* 75 */ E("💐", "Kind note", "You send an encouraging card to someone who is ill.", 2),
  /* 76 */ ST(),
  /* 77 */ TR("🩺", "Health limits", "Poor health slows you down for a while. Jehovah values what you can give. (Mark 12:41-44)"),
  /* 78 */ PR(),
  /* 79 */ Y(),
  /* 80 */ E("🎙️", "Interview", "You are interviewed on the circuit assembly program.", 4),
  /* 81 */ SK(),
  /* 82 */ TK(),
  /* 83 */ E("🧳", "Helping out", "You support a nearby congregation that needs help.", 3),
  /* 84 */ BP(),
  /* 85 */ EN(),
  /* 86 */ E("📖", "Bible reading", "You finish reading the whole Bible again.", 3),
  /* 87 */ Y(),
  /* 88 */ CV("Regional convention", "Another regional convention, and the best one yet.", 3),
  /* 89 */ ST(),
  /* 90 */ XP("🧾", "Unexpected expense", "A surprise bill arrives."),
  /* 91 */ E("🌟", "Training others", "You train a new pioneer in the ministry.", 4),
  /* 92 */ TR("⏳", "Waiting", "Something you hoped for takes longer than expected. You wait patiently on Jehovah. (Mic. 7:7)"),
  /* 93 */ PR(),
  /* 94 */ E("🌅", "Looking ahead", "You meditate on the Paradise hope. (Rev. 21:3, 4)", 3),
  /* 95 */ Y(),
  /* 96 */ BP(),
  /* 97 */ E("💛", "Thankful", "You count your blessings. There are too many to list! (Ps. 40:5)", 3),
  /* 98 */ E("🎉", "Faithful years", "Years of faithful service are never forgotten. (Heb. 6:10)", 4),
  /* 99 */ { t: "end", i: "🏆", n: "The best life ever" }
];
const END = SPACES.length - 1;

const CHO = {
  path:  { d: "School is finished. What comes first?",
           opts: ["Start regular pioneering now", "Learn a trade first, then pioneer"] },
  marry: { d: "Will you marry in the Lord, or stay single for now? (1 Cor. 7:39)",
           opts: ["Marry in the Lord", "Stay single for now"] },
  reach: { d: "You want to do more in Jehovah's service. (Isa. 6:8)",
           opts: ["Apply for Bethel service (spin 5 or higher)", "Move to serve where the need is greater", "Stay and strengthen your home congregation"] },
  doors: { d: "New doors of activity are opening. (1 Cor. 16:9)",
           opts: ["Apply for Gilead School (spin 7 or higher)", "Apply for special pioneering (spin 5 or higher)", "Keep serving faithfully where you are"] },
  ske:   { d: "As a pioneer, you can apply for the School for Kingdom Evangelizers.",
           opts: ["Apply (spin 5 or higher)", "Wait for now"] }
};

/* ---------- helpers ---------- */
const d10 = () => 1 + Math.floor(Math.random() * 10);
const yearVal = p => JOBS[p.job].v + (p.married ? 1 : 0) + p.studies;
const setJob = (p, j) => { if (JOBS[j].v > JOBS[p.job].v) p.job = j; };
const isPio = p => ["reg", "need", "sp"].includes(p.job);
const BOTS = [["Timothy", 0], ["Lydia", 1], ["Silas", 0], ["Priscilla", 1], ["Aquila", 0], ["Dorcas", 1]];
const LET = "ABCDEFGHJKMNPQRSTUVWXYZ";
const rooms = new Map();

function fresh() {
  return { pos: 0, joy: 0, job: "stu", studies: 0, married: false, single: false,
           trade: false, ske: false, priv: 0, skip: false, done: false };
}
function mkPlayer(id, name, sis, bot) {
  return Object.assign({ id, name, sis: !!sis, bot: !!bot }, fresh());
}
function newRoom() {
  let code;
  do { code = Array.from({ length: 4 }, () => LET[Math.floor(Math.random() * LET.length)]).join(""); }
  while (rooms.has(code));
  const r = { code, players: [], phase: "lobby", turn: 0, pend: null, ev: null, seq: 0,
              note: "", fin: 0, subs: new Set(), timer: null, touched: Date.now() };
  rooms.set(code, r);
  return r;
}

/* ---------- game logic ---------- */
function advance(room) {
  if (room.players.every(p => p.done)) { room.phase = "over"; return; }
  for (let k = 0; k < room.players.length * 2; k++) {
    room.turn = (room.turn + 1) % room.players.length;
    const p = room.players[room.turn];
    if (p.done) continue;
    if (p.skip) { p.skip = false; room.note = p.name + " sat out a turn."; continue; }
    return;
  }
}

function land(room, p, sp) {
  let text = "", pend = null;
  const add = n => { p.joy = Math.max(0, p.joy + n); };
  switch (sp.t) {
    case "ev": add(sp.j); text = sp.d; break;
    case "year": {
      const v = yearVal(p);
      text = v ? "A new service year! Your assignment: " + JOBS[p.job].n + "."
               : "A new service year begins. Keep making progress!";
      break;
    }
    case "unb":
      if (p.job === "stu") { p.job = "unb"; add(4); text = "You qualify as an unbaptized publisher and share in the ministry for the first time!"; }
      else { add(2); text = "You help a new publisher get started in the ministry."; }
      break;
    case "bapt0": setJob(p, "pub"); add(10); text = sp.d; break;
    case "aux":
      if (JOBS[p.job].v < 3) { setJob(p, "aux"); add(3); text = "You sign up as an auxiliary pioneer and love the extra time in the ministry."; }
      else { add(3); text = "You invite a friend to auxiliary pioneer with you for a month."; }
      break;
    case "study":
      p.studies++; add(2);
      text = "You start a new Bible study (you now conduct " + p.studies + "). Each study adds 1 Joy every service year.";
      break;
    case "bapt":
      if (p.studies > 0) { p.studies--; add(7); text = "Your Bible student is baptized! No greater joy. (3 John 4)"; }
      else { add(3); text = "You are there cheering as a new brother or sister is baptized."; }
      break;
    case "trial":
      p.skip = true; add(2);
      text = sp.d + " You sit out your next turn, but endurance brings Joy. (Jas. 1:2-4)";
      break;
    case "exp":
      if (p.trade) { add(1); text = sp.d + " Your trade covers it, and you keep your schedule."; }
      else { add(-4); text = sp.d + " It takes extra work hours to pay for it."; }
      break;
    case "priv":
      add(5);
      if (p.sis) {
        text = ["You take a newer sister under your wing in the ministry. (Titus 2:3-5)",
                "Sisters in the congregation come to you for encouragement. You are a real support.",
                "Your example in the ministry strengthens the whole field service group."][Math.min(p.priv, 2)];
      } else {
        text = ["You are appointed as a ministerial servant. (1 Tim. 3:8-10)",
                "You are appointed as an elder. (1 Tim. 3:1)",
                "A shepherding visit you make lifts a discouraged family. (1 Pet. 5:2, 3)"][Math.min(p.priv, 2)];
      }
      if (p.priv < 2) p.priv++;
      break;
    case "talk":
      add(5);
      text = p.sis ? "You present a demonstration at the midweek meeting, and it helps the whole congregation."
                   : "You give a talk from the platform, and the congregation is encouraged.";
      break;
    case "conv":
      room.players.forEach(q => { q.joy += sp.j; });
      text = sp.d + " Everyone gains " + sp.j + " Joy!";
      break;
    case "enc": {
      const others = room.players.filter(q => q !== p);
      if (!others.length) { add(3); text = "You encourage a friend in the congregation. (1 Thess. 5:11)"; }
      else {
        text = "Choose someone to encourage. You both gain 3 Joy.";
        pend = { kind: "enc", d: text, ids: others.map(q => q.id), opts: others.map(q => q.name) };
      }
      break;
    }
    case "choice":
      text = CHO[sp.id].d;
      pend = { kind: sp.id, d: text, opts: CHO[sp.id].opts };
      break;
    case "ske":
      if (p.ske || p.job === "beth" || p.job === "miss") { add(3); text = "You encourage a pioneer to apply for the School for Kingdom Evangelizers."; }
      else if (isPio(p)) { text = CHO.ske.d; pend = { kind: "ske", d: text, opts: CHO.ske.opts }; }
      else { add(2); text = "You hear about the School for Kingdom Evangelizers and make pioneering your goal."; }
      break;
    case "end": {
      p.done = true;
      const b = [10, 6, 3][room.fin++] || 1, extra = 3 * p.studies;
      add(b + extra);
      text = "You stayed the course! (2 Tim. 4:7) Finish bonus +" + b +
             (extra ? ", plus +" + extra + " for your Bible studies." : ".");
      break;
    }
  }
  return { text, pend };
}

function doSpin(room) {
  const p = room.players[room.turn], r = d10(), from = p.pos, joy0 = p.joy;
  let to = from, year = 0;
  for (let s = 0; s < r; s++) {
    to++;
    const sp = SPACES[to];
    if (sp.t === "year") year += yearVal(p);
    if (sp.stop || to === END) break;
  }
  p.pos = to; p.joy += year; room.note = "";
  const sp = SPACES[to], out = land(room, p, sp);
  room.ev = { seq: ++room.seq, pid: p.id, spin: r, from, to, icon: sp.i, title: sp.n,
              text: out.text, gain: p.joy - joy0, year };
  if (out.pend) room.pend = Object.assign({ pid: p.id }, out.pend);
  else advance(room);
}

function resolve(room, p, i) {
  const pd = room.pend, joy0 = p.joy;
  let icon = "✨", title = "", text = "";
  const add = n => { p.joy = Math.max(0, p.joy + n); };
  const tryFor = need => {
    const r = d10(), b = (p.trade ? 1 : 0) + (p.single ? 1 : 0);
    return { ok: r + b >= need, s: "You spun " + r + (b ? " (+" + b + " bonus)" : "") + ". " };
  };
  switch (pd.kind) {
    case "enc": {
      const q = room.players.find(x => x.id === pd.ids[i]) || p;
      add(3); if (q !== p) q.joy += 3;
      icon = "🤗"; title = "Encouragement";
      text = p.name + " encourages " + q.name + ". Both gain 3 Joy! (1 Thess. 5:11)";
      break;
    }
    case "path":
      if (i === 0) { setJob(p, "reg"); add(3); icon = "🌾"; title = "Regular pioneer"; text = "You start regular pioneering right away. (Matt. 6:33)"; }
      else { p.trade = true; setJob(p, "aux"); add(1); icon = "🔧"; title = "Learning a trade"; text = "You learn a practical trade to support yourself in the ministry. It adds +1 to your application spins and covers unexpected expenses."; }
      break;
    case "marry":
      if (i === 0) { p.married = true; add(8); icon = "💍"; title = "Married in the Lord"; text = "You marry a spiritual person who loves Jehovah. +1 Joy every service year."; }
      else { p.single = true; add(4); icon = "🕊️"; title = "Single for now"; text = "You use your singleness to serve without distraction. It adds +1 to your application spins. (1 Cor. 7:32-35)"; }
      break;
    case "reach":
      if (i === 0) {
        const a = tryFor(5);
        if (a.ok) { setJob(p, "beth"); add(4); icon = "🏢"; title = "Bethel service"; text = a.s + "You are invited to Bethel!"; }
        else { add(2); icon = "📮"; title = "Not this time"; text = a.s + "No invitation yet. You keep busy where you are and may apply again."; }
      } else if (i === 1) { setJob(p, "need"); add(4); icon = "🧳"; title = "Need greater"; text = "You move to serve where the need is greater. (Acts 16:9, 10)"; }
      else { add(6); icon = "🏡"; title = "Home congregation"; text = "You stay and become a pillar in your home congregation."; }
      break;
    case "doors":
      if (i === 0) {
        const a = tryFor(7);
        if (a.ok) { setJob(p, "miss"); add(6); icon = "✈️"; title = "Gilead graduate"; text = a.s + "You attend Gilead and receive a missionary assignment!"; }
        else { add(2); icon = "📮"; title = "Not this time"; text = a.s + "No invitation yet. You keep serving with joy."; }
      } else if (i === 1) {
        const a = tryFor(5);
        if (a.ok) { setJob(p, "sp"); add(5); icon = "🗺️"; title = "Special pioneer"; text = a.s + "You are appointed as a special pioneer!"; }
        else { add(2); icon = "📮"; title = "Not this time"; text = a.s + "Not yet. You keep serving with joy."; }
      } else { add(5); icon = "🌻"; title = "Faithful where you are"; text = "You keep serving faithfully where you are, and Jehovah blesses it."; }
      break;
    case "ske":
      if (i === 0) {
        const a = tryFor(5);
        if (a.ok) { p.ske = true; if (p.job === "reg") p.job = "need"; add(6); icon = "🎓"; title = "SKE graduate"; text = a.s + "You graduate from the School for Kingdom Evangelizers and are assigned where help is needed!"; }
        else { add(2); icon = "📮"; title = "Not this time"; text = a.s + "No invitation yet. You keep pioneering and can apply again."; }
      } else { add(2); icon = "🌱"; title = "Waiting"; text = "You wait for now and keep enjoying your pioneer service."; }
      break;
  }
  room.pend = null;
  room.ev = { seq: ++room.seq, pid: p.id, spin: 0, from: p.pos, to: p.pos, icon, title, text,
              gain: p.joy - joy0, year: 0 };
  advance(room);
}

/* ---------- pushing state to players ---------- */
function view(room) {
  const here = new Set([...room.subs].map(s => s.pid));
  return {
    code: room.code, phase: room.phase, turn: room.turn, note: room.note, ev: room.ev,
    pend: room.pend ? { pid: room.pend.pid, kind: room.pend.kind, d: room.pend.d, opts: room.pend.opts } : null,
    players: room.players.map(p => ({
      id: p.id, name: p.name, sis: p.sis, bot: p.bot, pos: p.pos, joy: p.joy, job: JOBS[p.job].n,
      studies: p.studies, married: p.married, trade: p.trade, ske: p.ske, priv: p.priv,
      done: p.done, skip: p.skip, here: p.bot || here.has(p.id)
    }))
  };
}
function send(room) {
  const s = "data: " + JSON.stringify(view(room)) + "\n\n";
  for (const c of room.subs) c.res.write(s);
}
function schedule(room) {
  clearTimeout(room.timer);
  if (room.phase !== "play") return;
  const p = room.players[room.turn];
  const actor = room.pend ? room.players.find(x => x.id === room.pend.pid) : p;
  const wait = actor.bot ? (room.pend ? 7500 : 9000) : 30000;   // away human: auto-play after 30s
  room.timer = setTimeout(() => {
    if (!actor.bot && [...room.subs].some(s => s.pid === actor.id)) return schedule(room);
    if (room.pend) resolve(room, actor, Math.floor(Math.random() * room.pend.opts.length));
    else doSpin(room);
    push(room);
  }, wait);
}
function push(room) { room.touched = Date.now(); send(room); schedule(room); }

/* ---------- http ---------- */
function json(res, code, obj) {
  res.writeHead(code, { "Content-Type": "application/json" });
  res.end(JSON.stringify(obj));
}
function body(req) {
  return new Promise((ok, bad) => {
    let s = "";
    req.on("data", d => { s += d; if (s.length > 4000) { bad(new Error("too big")); req.destroy(); } });
    req.on("end", () => { try { ok(JSON.parse(s || "{}")); } catch (e) { bad(e); } });
    req.on("error", bad);
  });
}

function join(b) {
  const name = String(b.name || "").trim().slice(0, 12);
  const pid = String(b.pid || "");
  const code = String(b.code || "").trim().toUpperCase();
  if (!name) return { error: "Enter your name." };
  if (pid.length < 6) return { error: "Please refresh the page and try again." };
  let room;
  if (code) { room = rooms.get(code); if (!room) return { error: "No table with that code." }; }
  else room = newRoom();
  let p = room.players.find(x => x.id === pid);
  if (p) { p.name = name; p.sis = !!b.sis; }
  else if (room.phase === "lobby") {
    if (room.players.length >= 6) return { error: "That table is full." };
    room.players.push(mkPlayer(pid, name, b.sis, false));
  } else {
    const bot = room.players.find(x => x.bot);
    if (!bot) return { error: "That game has already started." };
    bot.id = pid; bot.name = name; bot.sis = !!b.sis; bot.bot = false;
    if (room.pend && room.pend.pid !== pid && !room.players.some(x => x.id === room.pend.pid)) room.pend.pid = pid;
  }
  push(room);
  return { code: room.code, pid };
}

function act(b) {
  const room = rooms.get(String(b.code || "").toUpperCase());
  if (!room) return { error: "That table has closed." };
  const p = room.players.find(x => x.id === b.pid);
  if (!p) return { error: "You are not at this table." };
  if (b.type === "addbot") {
    if (room.phase !== "lobby" || room.players.length >= 6) return { error: "Can't add a bot now." };
    const pick = BOTS.find(x => !room.players.some(q => q.name === x[0])) || BOTS[0];
    room.players.push(mkPlayer("bot" + Math.random().toString(36).slice(2), pick[0], pick[1], true));
  } else if (b.type === "start" || b.type === "again") {
    if (room.phase === "play") return { error: "The game is already going." };
    room.players.forEach(q => Object.assign(q, fresh()));
    room.phase = "play"; room.turn = 0; room.pend = null; room.fin = 0; room.note = "";
  } else if (b.type === "spin") {
    if (room.phase !== "play" || room.pend || room.players[room.turn] !== p) return { error: "It's not your turn." };
    doSpin(room);
  } else if (b.type === "choose") {
    const i = Number(b.i);
    if (room.phase !== "play" || !room.pend || room.pend.pid !== p.id) return { error: "Nothing to choose right now." };
    if (!Number.isInteger(i) || i < 0 || i >= room.pend.opts.length) return { error: "Pick one of the choices." };
    resolve(room, p, i);
  } else return { error: "Unknown action." };
  push(room);
  return { ok: true };
}

http.createServer(async (req, res) => {
  const u = new URL(req.url, "http://x");
  try {
    if (req.method === "GET" && (u.pathname === "/" || u.pathname === "/index.html")) {
      fs.readFile(path.join(__dirname, "index.html"), (e, d) => {
        if (e) { res.writeHead(500); return res.end("index.html is missing next to server.js"); }
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache" });
        res.end(d);
      });
    } else if (req.method === "GET" && u.pathname === "/api/board") {
      json(res, 200, SPACES.map(s => ({ i: s.i, n: s.n, t: s.t, stop: !!s.stop })));
    } else if (req.method === "GET" && u.pathname === "/api/events") {
      const room = rooms.get(String(u.searchParams.get("code") || "").toUpperCase());
      if (!room) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache",
                           "Connection": "keep-alive", "X-Accel-Buffering": "no" });
      const sub = { res, pid: String(u.searchParams.get("pid") || "") };
      room.subs.add(sub);
      send(room);
      res.on("close", () => { room.subs.delete(sub); send(room); });
    } else if (req.method === "POST" && u.pathname === "/api/join") {
      json(res, 200, join(await body(req)));
    } else if (req.method === "POST" && u.pathname === "/api/act") {
      json(res, 200, act(await body(req)));
    } else { res.writeHead(404); res.end("Not found"); }
  } catch (e) { json(res, 400, { error: "Bad request." }); }
}).listen(PORT, () => console.log("The Best Life Ever is running: http://localhost:" + PORT));

setInterval(() => { for (const r of rooms.values()) for (const c of r.subs) c.res.write(": ping\n\n"); }, 15000);
setInterval(() => {
  for (const [code, r] of rooms)
    if (Date.now() - r.touched > 2 * 3600 * 1000) { clearTimeout(r.timer); rooms.delete(code); }
}, 600000);
