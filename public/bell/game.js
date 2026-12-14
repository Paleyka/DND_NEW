const $ = (s) => document.querySelector(s),
  esc = (s) =>
    String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
const icons = {
  bell: "M4 17h16l-2-3V9a6 6 0 0 0-12 0v5z M10 20q2 3 4 0M12 1v2",
  Party:
    "M8 12a4 4 0 1 0 0-8 4 4 0 1 0 0 8M1 21a7 7 0 0 1 14 0M15 5q7 3 0 7M17 15q5 1 5 6",
  Journal: "M12 6Q6 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15",
  Sound: "M4 10v4m4-8v12m4-16v20m4-15v10m4-8v6",
  Editor: "M3 21l5-1L22 6l-4-4L4 16zM15 5l4 4M4 16l4 4",
  play: "M6 4v16l13-8z",
  diamond: "M12 2l9 10-9 10-9-10zM12 7v10M8 12h8",
};
const icon = (k) =>
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' +
  icons[k] +
  '"/></svg>';
$("#crest").innerHTML = icon("bell");
$("nav").innerHTML = Object.keys(icons)
  .slice(1, 5)
  .map(
    (k) =>
      '<button onclick="' +
      k.toLowerCase() +
      '()">' +
      icon(k) +
      k +
      "</button>",
  )
  .join("");
const key = "bell-adventure-2",
  fresh = (book = original, names = ["Traveller"]) => ({
    book,
    names,
    id: 1,
    log: [],
    trust: {},
    rep: 0,
    used: [],
    tries: 0,
    bonus: null,
    roll: 0,
    tiles: [],
    hint: false,
  });
let g = fresh(),
  cfg = { music: 0, sea: 0, voice: 85, rate: 90 };
try {
  g = JSON.parse(localStorage.getItem(key)) || g;
  Object.assign(cfg, JSON.parse(localStorage.getItem(key + "audio")));
} catch {}
const current = () => g.book.scenes[g.id - 1],
  who = () => g.names[g.log.length % g.names.length],
  trust = () =>
    Object.hasOwn(g.trust, current().npc) ? g.trust[current().npc] : 0;
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(g));
    localStorage.setItem(key + "audio", JSON.stringify(cfg));
    $("#save").textContent = "✓ Saved on this device";
  } catch {
    $("#save").textContent = "Saving unavailable";
  }
}
function box(title, html) {
  $("h2").textContent = title;
  $("#body").innerHTML = html;
  let d = $("dialog");
  if (!d.open) d.showModal();
  d.scrollTop = 0;
}
function closeBox() {
  $("dialog").close();
}
function restart() {
  box(
    "Restart this story?",
    '<p>Your party stays together. Scores and decisions will reset.</p><button class="primary" onclick="start(g.book)">Restart</button>',
  );
}
function start(book) {
  stopVoice();
  g = fresh(book, g.names);
  closeBox();
  render();
}
const signed = (n) => (n > 0 ? "+" + n : String(n));
function render() {
  let s = current(),
    end = s.type === "end";
  $("#brand").textContent = document.title = g.book.title;
  $("#chapter").textContent = end
    ? "Epilogue  ·  Journey complete"
    : "Scene " +
      String(g.log.length + 1).padStart(2, "0") +
      "   /   " +
      (g.book.title === original.title ? "Greywater Bay" : "Adventure");
  $("h1").textContent = s.title;
  $("#turn").innerHTML =
    icon("Party") + esc(end ? "Party results" : who() + "’s turn");
  $("#story").innerHTML =
    '<div class="group"><span class="coin">' +
    esc(s.npc[0]) +
    "</span><b>" +
    esc(s.npc) +
    '</b><span class="muted">Trust ' +
    signed(trust()) +
    '</span><button id="listen" onclick="listen()">' +
    icon("play") +
    "Listen</button></div><p>“" +
    esc(s.text) +
    '”</p><button class="plain" onclick="journal()">' +
    icon("Journal") +
    "Town reputation &nbsp; " +
    signed(g.rep) +
    "</button>";
  if (!g.tiles.length && !end) {
    g.tiles = s.answer.split("|").map((_, i) => i);
    for (let i = g.tiles.length - 1; i > 0; i--) {
      let j = Math.floor(Math.random() * (i + 1));
      [g.tiles[i], g.tiles[j]] = [g.tiles[j], g.tiles[i]];
    }
    if (g.tiles.every((x, i) => x === i) && s.type === "order")
      g.tiles.push(g.tiles.shift());
  }
  play();
}
function play() {
  const s = current(),
    parts = s.answer.split("|"),
    p = $("#play"),
    order = s.type === "order";
  save();
  if (s.type === "end") {
    p.innerHTML =
      "<small>Journey complete</small>" +
      scores() +
      '<div class="group"><button class="primary" onclick="journal()">Review choices</button><button onclick="restart()">Play again</button></div>';
    return;
  }
  if (g.bonus !== null) {
    let mod = g.bonus + Math.min(2, Math.max(-2, trust())),
      total = g.roll + mod;
    p.innerHTML =
      "<small>" +
      (g.roll ? "Choose your path" : "Fate check") +
      "</small><h3>" +
      (g.roll
        ? "Rolled " + g.roll + " · " + total + " vs 12"
        : (s.type === "speak" ? "Assessment recorded" : "Puzzle solved") +
          " · " +
          (45 + mod * 5) +
          "% chance") +
      '</h3><p class="muted">Language ' +
      signed(g.bonus) +
      " · Trust " +
      signed(mod - g.bonus) +
      " · Difficulty 12</p>" +
      (g.roll
        ? '<p class="' +
          (total >= 12 ? "good" : "warn") +
          '">' +
          (total >= 12
            ? "Success! Town reputation +1."
            : "Setback. Town reputation −1.") +
          "</p>" +
          s.choices
            .map((c, i) => {
              let need =
                c.min !== -99 && trust() < c.min
                  ? "Trust " + c.min
                  : (c.standing ?? -99) !== -99 && g.rep < c.standing
                    ? "Reputation " + c.standing
                    : "";
              return (
                '<button class="choice" onclick="go(' +
                i +
                ')" ' +
                (need ? "disabled" : "") +
                ">" +
                esc(c.label) +
                "<span>" +
                (need ? "Requires " + need : "→") +
                "</span></button>"
              );
            })
            .join("")
        : '<button class="primary" onclick="roll()">Roll d20</button>');
    return;
  }
  let tile = (i, taken = false) =>
    '<button onclick="pick(' +
    i +
    "," +
    taken +
    ')" ' +
    (!taken && g.used.includes(i) ? "disabled" : "") +
    ">" +
    esc(parts[i]) +
    "</button>";
  p.innerHTML =
    "<small>" +
    icon("diamond") +
    {
      order: "Sequence puzzle",
      choice: "Reading puzzle",
      speak: "Speaking challenge",
    }[s.type] +
    "</small><h3>" +
    esc(s.prompt) +
    "</h3>" +
    (s.type === "speak"
      ? '<p class="muted">Answer aloud. Teacher or partner, listen for this:</p><p>' +
        esc(s.answer) +
        '</p><div class="group">' +
        ["Needs work · +0", "Partial · +2", "Complete · +4"]
          .map(
            (a, i) =>
              '<button onclick="grade(' + i * 2 + ')">' + a + "</button>",
          )
          .join("") +
        "</div>"
      : (order
          ? '<div class="slot group">' +
            (g.used.length
              ? g.used.map((i) => tile(i, true)).join("")
              : '<span class="muted">Select the tiles below in order</span>') +
            "</div>"
          : "") +
        '<div class="group">' +
        g.tiles.map((i) => tile(i)).join("") +
        "</div>") +
    (g.tries
      ? '<p class="warn">Try again. ' + esc(s.hint) + "</p>"
      : g.hint
        ? '<p class="muted">' + esc(s.hint) + "</p>"
        : "") +
    '<div class="group end"><button class="plain" onclick="g.hint=!g.hint;play()">' +
    (g.hint ? "Hide hint" : "Show hint") +
    "</button>" +
    (order
      ? '<button class="primary" onclick="check()" ' +
        (g.used.length !== parts.length ? "disabled" : "") +
        ">Check answer &nbsp; →</button>"
      : "") +
    "</div>";
}
function grade(n) {
  g.bonus = n;
  chime(392);
  play();
}
function pick(i, taken) {
  if (current().type === "choice") {
    if (i === 0) grade(g.tries ? 2 : 4);
    else {
      g.tries++;
      play();
    }
    return;
  }
  if (taken) g.used.splice(g.used.indexOf(i), 1);
  else g.used.push(i);
  play();
}
function check() {
  let parts = current().answer.split("|");
  if (g.used.every((i, j) => parts[i] === parts[j])) grade(g.tries ? 2 : 4);
  else {
    g.used = [];
    g.tries++;
    play();
  }
}
function roll() {
  if (g.roll) return;
  g.roll = 1 + Math.floor(Math.random() * 20);
  g.rep += g.roll + g.bonus + Math.min(2, Math.max(-2, trust())) >= 12 ? 1 : -1;
  chime(294);
  render();
}
function go(i) {
  stopVoice();
  let s = current(),
    c = s.choices[i];
  g.log.push({
    player: who(),
    scene: s.title,
    action: c.label,
    bonus: g.bonus,
    roll: g.roll,
    tries: g.tries,
    npc: s.npc,
    trust: c.trust,
    rep: c.rep,
  });
  Object.defineProperty(g.trust, s.npc, {
    value: trust() + c.trust,
    writable: true,
    configurable: true,
    enumerable: true,
  });
  g.rep += c.rep;
  Object.assign(g, {
    id: c.to,
    bonus: null,
    roll: 0,
    tiles: [],
    used: [],
    tries: 0,
    hint: false,
  });
  render();
  scrollTo(0, 0);
}
function scores() {
  return g.names
    .map((n) => {
      let a = g.log.filter((l) => l.player === n);
      return (
        "<p>" +
        esc(n) +
        " · " +
        a.length +
        " turns · " +
        a.reduce((x, l) => x + l.bonus, 0) +
        " / " +
        a.length * 4 +
        " XP</p>"
      );
    })
    .join("");
}
function party() {
  box(
    "Your party",
    scores() +
      '<p class="muted">Play on one screen. Pass the turn after each decision. Keep existing names to retain their scores.</p><label>1–8 names, separated by commas<input id="names" maxlength="200" value="' +
      esc(g.names.join(", ")) +
      '"></label><button class="primary" onclick="setParty()">Save party</button><p id="err"></p>',
  );
}
function setParty() {
  let a = $("#names")
    .value.split(",")
    .map((x) => x.trim())
    .filter(Boolean);
  if (
    !a.length ||
    a.length > 8 ||
    new Set(a).size !== a.length ||
    a.some((n) => n.length > 24)
  )
    return ($("#err").textContent =
      "Use 1–8 unique names of up to 24 characters.");
  g.names = a;
  closeBox();
  render();
}
function journal() {
  box(
    "Journey journal",
    "<small>Town reputation " +
      signed(g.rep) +
      "</small><p>" +
      Object.entries(g.trust)
        .map(([k, v]) => esc(k) + " " + signed(v))
        .join(" · ") +
      "</p>" +
      scores() +
      '<p class="muted">Trust changes your roll by up to 2 points. Reputation opens paths. Dice never affect your English score.</p>' +
      g.log
        .map(
          (l) =>
            "<details><summary>" +
            esc(l.scene) +
            " · " +
            esc(l.player) +
            "</summary>" +
            esc(l.action) +
            '<p class="muted">Language +' +
            l.bonus +
            " · Retries " +
            l.tries +
            " · d20 " +
            l.roll +
            "<br>" +
            esc(l.npc) +
            " " +
            signed(l.trust) +
            " · Choice reputation " +
            signed(l.rep) +
            "</p></details>",
        )
        .join(""),
  );
}
let ctx,
  music,
  sea,
  active = false,
  step = 0;
function sound() {
  box(
    "Sound & narration",
    Object.entries({
      music: "Harp & bells",
      sea: "Waves & wind",
      voice: "Dialogue volume",
      rate: "Speech speed",
    })
      .map(
        ([k, t]) =>
          "<label>" +
          t +
          '<input type="range" min="' +
          (k === "rate" ? 55 : 0) +
          '" max="' +
          (k === "rate" ? 130 : 100) +
          '" value="' +
          cfg[k] +
          '" oninput="cfg.' +
          k +
          '=+this.value;mix();save()"></label>',
      )
      .join("") +
      '<div class="group"><button onclick="closeBox();listen()">Test dialogue</button><button onclick="cfg.music=38;cfg.sea=30;mix();save();sound()">Enable soundscape</button><button onclick="cfg.music=cfg.sea=0;stopVoice();mix();save();sound()">Silence background</button></div><p class="muted">Dialogue uses English voices installed on your device.</p>',
  );
}
function chime(freq, delay = 0) {
  if (!music || !cfg.music) return;
  const o = ctx.createOscillator(),
    v = ctx.createGain(),
    t = ctx.currentTime + delay;
  o.frequency.value = freq;
  v.gain.setValueAtTime(0, t);
  v.gain.linearRampToValueAtTime(0.14, t + 0.07);
  v.gain.exponentialRampToValueAtTime(0.0001, t + 4);
  o.connect(v).connect(music);
  o.start(t);
  o.stop(t + 4);
}
function mix() {
  if (!ctx && (cfg.music || cfg.sea)) {
    ctx = new AudioContext();
    music = ctx.createGain();
    sea = ctx.createGain();
    music.connect(ctx.destination);
    sea.connect(ctx.destination);
    let src = ctx.createBufferSource(),
      b = ctx.createBuffer(1, ctx.sampleRate * 6, ctx.sampleRate),
      d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++)
      d[i] =
        (Math.random() * 2 - 1) *
        (0.35 + 0.23 * Math.sin((i / d.length) * 2 * Math.PI));
    src.buffer = b;
    src.loop = true;
    let f = ctx.createBiquadFilter();
    f.frequency.value = 720;
    src.connect(f).connect(sea);
    src.start();
    const melody = () => {
      if (!cfg.music) return;
      let n = [293.66, 440, 523.25, 392, 349.23, 440, 329.63, 261.63][
        step++ % 8
      ];
      chime(n);
      chime(n / 2, 0.32);
      chime(n * 1.5, 0.75);
    };
    melody();
    setInterval(melody, 1950);
  }
  if (ctx) {
    ctx.resume();
    music.gain.value = (cfg.music / 100) * (active ? 0.23 : 1);
    sea.gain.value = (cfg.sea / 100) * (active ? 0.3 : 1);
  }
}
document.addEventListener("pointerdown", mix, { once: true });
let utter;
function stopVoice() {
  utter = null;
  active = false;
  window.speechSynthesis?.cancel();
  if ($("#listen")) $("#listen").innerHTML = icon("play") + "Listen";
  if (ctx) mix();
}
function listen() {
  if (active) return stopVoice();
  const fail = () => {
    stopVoice();
    box(
      "Voice unavailable",
      "<p>Enable an English speech voice on your device or read the dialogue aloud.</p>",
    );
  };
  if (!window.speechSynthesis) return fail();
  const s = current(),
    u = (utter = new SpeechSynthesisUtterance(s.text)),
    i = [...new Set(g.book.scenes.map((x) => x.npc))].indexOf(s.npc),
    voices = speechSynthesis.getVoices().filter((v) => v.lang.startsWith("en"));
  u.lang = "en-GB";
  if (voices.length) u.voice = voices[i % voices.length];
  u.rate = cfg.rate / 100;
  u.pitch = [0.83, 1.12, 0.96][i % 3];
  u.volume = cfg.voice / 100;
  active = true;
  mix();
  $("#listen").textContent = "■ Stop";
  u.onend = () => {
    if (utter === u) stopVoice();
  };
  u.onerror = () => {
    if (utter === u) fail();
  };
  speechSynthesis.speak(u);
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    stopVoice();
    ctx?.suspend();
  } else if (ctx) mix();
});
render();
if (new URLSearchParams(location.search).get("from") === "menu") {
  const back = document.createElement("a");
  back.href = "../index.html";
  back.textContent = "← Hollow Crown";
  document.querySelector("footer").prepend(back);
}
