/* Draws the page. All the law is in rules.js. */
(function () {
  "use strict";
  var R = window.Rules;
  var LABEL = { express: "Written in the law", argued: "My reading", gap: "Nothing found" };
  var answers = {}, details = {}, editing = false;

  function $(id) { return document.getElementById(id); }
  function make(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = text;
    return e;
  }
  function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function today() {
    var d = new Date();
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }
  function facts() { return Object.assign({}, details, { today: today() }); }

  function drawQuestions() {
    var form = $("questions");
    R.QUESTIONS.forEach(function (q) {
      var set = make("fieldset");
      set.appendChild(make("legend", null, q.text));
      if (q.hint) set.appendChild(make("p", "hint", q.hint));
      var box = make("div", q.options === R.QUESTIONS[5].options ? "options short" : "options");
      q.options.forEach(function (o) {
        var label = make("label", "option");
        var input = make("input");
        input.type = "radio"; input.name = q.id; input.value = o[0];
        input.addEventListener("change", function () { answers[q.id] = o[0]; draw(); });
        label.appendChild(input);
        label.appendChild(make("span", null, o[1]));
        box.appendChild(label);
      });
      set.appendChild(box);
      form.appendChild(set);
    });
  }

  function link(text, href, cls) {
    var a = make("a", cls, text);
    a.href = href;
    return a;
  }

  function drawStatus(isReady, result) {
    var box = $("status");
    clear(box);
    if (!isReady) {
      var done = R.QUESTIONS.filter(function (q) { return answers[q.id]; }).length;
      box.appendChild(make("p", "count", done + " of " + R.QUESTIONS.length + " answered"));
      box.appendChild(make("p", null, "Your position appears here once you have answered them all."));
      return;
    }
    box.appendChild(make("p", "headline", result.headline));
    if (result.applies === "outside") {
      box.appendChild(make("p", null, result.text));
      box.appendChild(make("p", "cite", result.cite));
      return;
    }
    var row = make("p", "row");
    row.appendChild(link("See why", "#stand", "btn quiet"));
    row.appendChild(link("Go to the letter", "#letter", "btn"));
    box.appendChild(row);
  }

  function count(n, one, many) { return n + " " + (n === 1 ? one : many); }

  function drawFindings(result) {
    var t = R.tally(result.findings);
    $("tally").textContent = result.headline + " Of the points below, " +
      count(t.express, "is", "are") + " written in the law, " +
      count(t.argued, "is", "are") + " my reading of it, which a court could reject" +
      (t.gap ? ", and on " + t.gap + " I looked for a rule and found none." : ".");
    var list = $("findings");
    clear(list);
    result.findings.forEach(function (f) {
      var li = make("li", "finding " + f.basis);
      li.appendChild(make("p", "basis", LABEL[f.basis]));
      var body = make("div");
      body.appendChild(make("h3", null, f.title));
      body.appendChild(make("p", null, f.text));
      li.appendChild(body);
      li.appendChild(make("p", "cite", f.cite));
      list.appendChild(li);
    });
  }

  function drawLetter() {
    var paper = $("paper"), n = 0;
    clear(paper);
    R.letterBlocks(answers, facts()).forEach(function (b) {
      var row = make("div", "block " + b.kind);
      var text = make("p", "words", b.kind === "ask" ? (++n) + ". " + b.text : b.text);
      row.appendChild(text);
      if (b.basis) {
        var note = make("p", "note " + b.basis);
        note.appendChild(make("strong", null, LABEL[b.basis]));
        note.appendChild(document.createTextNode(" " + b.cite));
        row.appendChild(note);
      }
      paper.appendChild(row);
    });
    $("printcopy").textContent = currentText();
  }

  function currentText() {
    return editing ? $("edited").value : R.letterText(answers, facts());
  }

  function drawSteps() {
    var list = $("steps");
    clear(list);
    R.steps(answers, facts()).forEach(function (s) {
      var li = make("li");
      li.appendChild(make("p", "when", s.when));
      var body = make("div");
      body.appendChild(make("h3", null, s.title));
      body.appendChild(make("p", null, s.text));
      if (s.cite) body.appendChild(make("p", "cite", s.cite));
      li.appendChild(body);
      list.appendChild(li);
    });
  }

  function draw() {
    var isReady = R.ready(answers);
    var result = isReady ? R.assess(answers) : null;
    var show = isReady && result.applies !== "outside";
    drawStatus(isReady, result);
    $("results").hidden = !show;
    if (show) { drawFindings(result); drawLetter(); drawSteps(); }
  }

  function setEditing(on) {
    if (on) $("edited").value = R.letterText(answers, facts());
    editing = on;
    $("paper").hidden = on;
    $("editor").hidden = !on;
    $("edit").textContent = on ? "Go back to the drafted letter" : "Edit the words";
    drawLetter();
    if (on) $("edited").focus();
  }

  function say(text) {
    $("said").textContent = text;
    window.setTimeout(function () { $("said").textContent = ""; }, 4000);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (ok, fail) {
      var t = make("textarea");
      t.value = text;
      document.body.appendChild(t);
      t.select();
      var done = document.execCommand("copy");
      document.body.removeChild(t);
      if (done) ok(); else fail();
    });
  }

  function save() {
    var a = make("a");
    a.href = URL.createObjectURL(new Blob([currentText()], { type: "text/plain" }));
    a.download = "letter-to-lender.txt";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function fillPage(newAnswers, newDetails) {
    answers = Object.assign({}, newAnswers);
    details = Object.assign({}, newDetails);
    document.querySelectorAll("#questions input").forEach(function (i) { i.checked = answers[i.name] === i.value; });
    document.querySelectorAll("#details input, #details textarea").forEach(function (i) { i.value = details[i.name] || ""; });
    if (editing) setEditing(false);
    draw();
  }

  function showExample() {
    fillPage(R.EXAMPLE.answers, Object.assign({ decided: R.addDays(today(), -7) }, R.EXAMPLE.details));
  }

  drawQuestions();
  $("d-decided").max = today();
  $("questions").addEventListener("submit", function (e) { e.preventDefault(); });
  $("details").addEventListener("submit", function (e) { e.preventDefault(); });
  $("details").addEventListener("input", function (e) {
    details[e.target.name] = e.target.value;
    drawLetter();
    drawSteps();
  });
  $("edited").addEventListener("input", function () { $("printcopy").textContent = currentText(); });
  $("edit").addEventListener("click", function () { setEditing(!editing); });
  $("copy").addEventListener("click", function () {
    copyText(currentText()).then(function () { say("Copied."); },
      function () { say("Copying failed. Use Download instead."); });
  });
  $("save").addEventListener("click", save);
  $("print").addEventListener("click", function () { window.print(); });
  $("again").addEventListener("click", function () { fillPage({}, {}); $("case").scrollIntoView(); });
  $("example").addEventListener("click", function () { showExample(); $("stand").scrollIntoView(); });

  if (location.hash === "#example") showExample(); else draw();
})();
