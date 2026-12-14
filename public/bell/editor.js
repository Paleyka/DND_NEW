let draft,
  idx = 0;
const blank = () => scene("New scene", "Guide", "", "end", "", "", "");
function validate(b) {
  const str = (x) =>
    typeof x === "string" && x.trim().length > 0 && x.length <= 4000;
  if (
    !str(b?.title) ||
    !Array.isArray(b.scenes) ||
    !b.scenes.length ||
    b.scenes.length > 80
  )
    return "Add a title and 1–80 scenes.";
  for (const [i, s] of b.scenes.entries()) {
    let err = "Scene " + (i + 1) + ": ";
    if (
      !s ||
      ![s.title, s.text, s.npc].every(str) ||
      !["choice", "order", "speak", "end"].includes(s.type) ||
      !Array.isArray(s.choices) ||
      ![s.prompt, s.answer, s.hint].every((x) => typeof x === "string")
    )
      return err + "check the title, speaker and dialogue.";
    if (s.type === "end") {
      if (s.choices.length)
        return err + "remove outgoing paths from the ending.";
      continue;
    }
    if (![s.prompt, s.answer, s.hint].every(str))
      return err + "complete the puzzle and hint.";
    let a = s.answer.split("|").map((x) => x.trim());
    if (
      s.type !== "speak" &&
      (a.length < 2 ||
        a.length > 20 ||
        a.some((x) => !x) ||
        (s.type === "choice" && new Set(a).size < a.length))
    )
      return (
        err + "enter 2–20 answers separated by |. Avoid duplicate options."
      );
    if (!s.choices.length || s.choices.length > 10)
      return err + "add 1–10 paths.";
    for (const c of s.choices)
      if (
        !str(c?.label) ||
        ![c.to, c.trust, c.rep, c.min, c.standing ?? -99].every(
          (n) => Number.isInteger(n) && Math.abs(n) <= 99,
        ) ||
        !b.scenes[c.to - 1]
      )
        return err + "check path text, whole numbers (−99…99) and destination.";
    if (!s.choices.some((c) => c.min === -99 && (c.standing ?? -99) === -99))
      return err + "leave one path unrestricted (both requirements −99).";
  }
  const seen = new Set(),
    stack = new Set();
  function visit(i) {
    if (stack.has(i))
      throw Error("Loop at scene " + i + ". Link to an ending instead.");
    if (seen.has(i)) return;
    seen.add(i);
    stack.add(i);
    b.scenes[i - 1].choices.forEach((c) => visit(c.to));
    stack.delete(i);
  }
  try {
    visit(1);
  } catch (e) {
    return e.message;
  }
  if (seen.size !== b.scenes.length)
    return (
      "Unreachable scene " +
      (b.scenes.findIndex((s, i) => !seen.has(i + 1)) + 1) +
      ". Add a path to it."
    );
  return "";
}
function editor() {
  if (!draft) {
    try {
      draft = JSON.parse(localStorage.getItem(key + "draft"));
    } catch {}
    draft ??= structuredClone(g.book);
  }
  edit();
}
function persist() {
  try {
    localStorage.setItem(key + "draft", JSON.stringify(draft));
  } catch {
    $("#message").textContent = "Export to keep your draft.";
  }
}
function newDraft(b) {
  if (
    !confirm("Replace the editor draft? Your current playthrough stays saved.")
  )
    return;
  draft = structuredClone(b);
  idx = 0;
  persist();
  edit();
}
function edit() {
  const s = draft.scenes[idx],
    field = (label, k, obj = s, p = "draft.scenes[idx]", type = "text") =>
      "<label>" +
      label +
      '<input type="' +
      type +
      '" value="' +
      esc(obj[k] ?? -99) +
      '" oninput="' +
      p +
      "." +
      k +
      "=" +
      (type === "number" ? "+" : "") +
      'this.value;persist()"></label>';
  const select = (a, n, fn) =>
    '<select onchange="' +
    fn +
    '">' +
    a
      .map(
        ([v, t]) =>
          '<option value="' +
          v +
          '" ' +
          (n === v ? "selected" : "") +
          ">" +
          esc(t) +
          "</option>",
      )
      .join("") +
    "</select>";
  const list = draft.scenes.map((x, i) => [i + 1, i + 1 + " · " + x.title]);
  box(
    "Adventure editor",
    '<div class="group"><button onclick="newDraft({title:‛My adventure‛,scenes:[blank()]})">New</button><button onclick="newDraft(original)">Original</button><button onclick="download()">Export JSON</button><button onclick="document.getElementById(‛file‛).click()">Import</button><input id="file" hidden type="file" accept=".json" onchange="upload(this)"></div>'.replaceAll(
      "‛",
      "'",
    ) +
      field("Adventure title", "title", draft, "draft") +
      "<label>Scene · start at 1" +
      select(list, idx + 1, "idx=this.value-1;edit()") +
      '</label><div class="group"><button onclick="draft.scenes.push(blank());idx=draft.scenes.length-1;persist();edit()">+ Scene</button><button onclick="removeScene()" ' +
      (list.length === 1 ? "disabled" : "") +
      ">Delete scene</button></div>" +
      '<div class="grid">' +
      field("Scene title", "title") +
      field("Speaker", "npc") +
      '</div><label>Dialogue<textarea rows="3" oninput="draft.scenes[idx].text=this.value;persist()">' +
      esc(s.text) +
      "</textarea></label><label>Activity" +
      select(
        [
          ["order", "Arrange tiles"],
          ["choice", "Multiple choice"],
          ["speak", "Speaking"],
          ["end", "Ending"],
        ],
        s.type,
        "changeType(this.value)",
      ) +
      "</label>" +
      (s.type === "end"
        ? ""
        : field("Question", "prompt") +
          field(
            {
              order: "Correct sequence · separate tiles with |",
              choice: "Correct answer first · separate options with |",
              speak: "Marking criteria",
            }[s.type],
            "answer",
          ) +
          field("Hint", "hint") +
          '<p class="muted">Set both minimums to −99 for an open path. Trust applies to this speaker.</p>' +
          s.choices
            .map((c, i) => {
              let p = "draft.scenes[idx].choices[" + i + "]",
                f = (l, k) => field(l, k, c, p, "number");
              return (
                "<details><summary>Path " +
                (i + 1) +
                " · " +
                esc(c.label) +
                " → " +
                c.to +
                "</summary>" +
                field("Decision", "label", c, p) +
                "<label>Destination" +
                select(list, c.to, p + ".to=+this.value;persist()") +
                '</label><div class="grid">' +
                f("Trust change", "trust") +
                f("Reputation change", "rep") +
                f("Minimum trust", "min") +
                f("Minimum reputation", "standing") +
                '</div><button onclick="draft.scenes[idx].choices.splice(' +
                i +
                ',1);persist();edit()">Remove path</button></details>'
              );
            })
            .join("") +
          '<button onclick="addPath()">+ Path</button>') +
      '<p class="warn" id="message" role="status"></p><div class="group"><button onclick="verify()">Check story</button><button class="primary" onclick="launch()">Play draft</button></div><p class="muted">Draft saves locally. Export a copy before switching stories.</p>',
  );
}
function removeScene() {
  if (!confirm("Delete this scene and all paths leading to it?")) return;
  draft.scenes.splice(idx, 1);
  for (let s of draft.scenes) {
    s.choices = s.choices.filter((c) => c.to !== idx + 1);
    for (let c of s.choices) if (c.to > idx + 1) c.to--;
  }
  idx = 0;
  persist();
  edit();
}
function changeType(t) {
  let s = draft.scenes[idx];
  if (t === "end" && s.choices.length) {
    if (!confirm("Remove all outgoing paths?")) return edit();
    s.choices = [];
  }
  s.type = t;
  persist();
  edit();
}
function addPath() {
  draft.scenes[idx].choices.push({
    label: "Continue",
    to: Math.min(idx + 2, draft.scenes.length),
    trust: 0,
    rep: 0,
    min: -99,
    standing: -99,
  });
  const pos = $("dialog").scrollTop;
  persist();
  edit();
  $("dialog").scrollTop = pos;
}
function verify() {
  let err = validate(draft);
  $("#message").textContent = err || "Ready to play.";
  $("#message").scrollIntoView({ block: "nearest" });
  return !err;
}
function launch() {
  if (verify() && confirm("Start this draft and reset the current journey?"))
    start(structuredClone(draft));
}
function download() {
  if (!verify()) return;
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(draft, null, 2)], { type: "application/json" }),
  );
  a.download = "adventure.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
async function upload(el) {
  let file = el.files[0];
  if (!file) return;
  try {
    if (file.size > 1000000) throw Error("Maximum file size: 1 MB");
    let b = JSON.parse(await file.text()),
      err = validate(b);
    if (err) throw Error(err);
    newDraft(b);
  } catch (e) {
    alert(e.message);
  }
  el.value = "";
}
