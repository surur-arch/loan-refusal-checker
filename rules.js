/* Legal rules for the Loan Refusal Checker (Nigeria).

   Nothing about the page is in this file, so the rules can be read and tested alone.

   Every point says how firm it is:
     express  the words of an Act, regulation or guideline say it
     argued   my reading of the words, which can be disputed
     gap      I looked for a rule and found none

   Law as at 13 December 2026. */
(function (root) {
  "use strict";

  var DPA = "Data Protection Act 2023";
  var CRA = "Credit Reporting Act 2017";
  var CBN = "Central Bank Consumer Protection Regulations 2019";
  var LENDING = "FCCPC Lending Regulations 2025";
  var GUIDE = "FCCPC Lending Guidelines 2025";
  var DIRECTIVE = "NDPC Directive 2025";

  var YES_NO = [["yes", "Yes"], ["no", "No"], ["unsure", "I do not know"]];

  var QUESTIONS = [
    { id: "who", text: "Who applied for the loan?", options: [
      ["person", "I did, in my own name"],
      ["company", "A company did"]] },
    { id: "outcome", text: "What did the lender do?", options: [
      ["refused", "It refused the loan"],
      ["worse", "It offered much less, or on much worse terms"],
      ["waiting", "It has not decided yet"]] },
    { id: "lender", text: "What kind of lender is it?",
      hint: "Some loan apps belong to banks that the Central Bank licenses. The app or the loan agreement should say.",
      options: [
        ["cbn", "A bank or other lender licensed by the Central Bank"],
        ["digital", "A loan app or online lender with no Central Bank licence"],
        ["unsure", "I do not know"]] },
    { id: "decider", text: "Who made the decision?", options: [
      ["machine", "A machine. The answer came at once, or I was told that it was automatic"],
      ["relay", "A machine, and staff only passed the answer on to me"],
      ["person", "A member of staff who looked at my case and could have decided otherwise"],
      ["unsure", "I do not know"]] },
    { id: "bureau", text: "Did the lender use a credit bureau's report or score?",
      hint: "A credit bureau is a company that keeps records of people's loans and repayments.",
      options: YES_NO },
    { id: "consent", text: "Did you agree that a machine could decide?",
      hint: "This may be in the terms you accepted when you signed up.",
      options: YES_NO },
    { id: "reasons", text: "Has the lender told you why?", options: [
      ["no", "No"],
      ["vague", "Only in general terms, such as 'you do not meet our criteria'"],
      ["yes", "Yes, clearly"]] }
  ];

  /* An invented case. The lender does not exist. */
  var EXAMPLE = {
    answers: { who: "person", outcome: "refused", lender: "digital", decider: "relay", bureau: "unsure", consent: "yes", reasons: "vague" },
    details: { name: "Amina Bello", contact: "12 Example Street, Ilorin", lender: "Example Lender Ltd", ref: "EX-0417",
      facts: "My salary has been paid into the same account every month since January 2025. The only late payment on my record is a loan of N15,000, which I repaid in full on 3 March 2026." }
  };

  function answered(a, q) {
    return q.options.some(function (o) { return o[0] === a[q.id]; });
  }

  function stopsEarly(a) { return a.who === "company" || a.outcome === "waiting"; }

  /* True when there is enough to give a result. */
  function ready(a) {
    return stopsEarly(a) || QUESTIONS.every(function (q) { return answered(a, q); });
  }

  function assess(a) {
    if (a.who === "company") {
      return { applies: "outside", headline: "This checker is for people, not companies.",
        text: "The right in section 37 belongs to a 'data subject', and the Act defines that as an individual.",
        cite: DPA + ", ss 37(1) and 65", findings: [] };
    }
    if (a.outcome === "waiting") {
      return { applies: "outside", headline: "There is no decision to challenge yet.",
        text: "Come back if the lender refuses you or makes a much worse offer. You can already ask it whether a machine will decide.",
        cite: DPA + ", s 34(1)(a)(viii)", findings: [] };
    }

    var list = [];
    function add(id, basis, title, text, cite) {
      list.push({ id: id, basis: basis, title: title, text: text, cite: cite });
    }

    var applies = a.decider === "machine" ? "likely" : a.decider === "person" ? "unlikely" : "arguable";
    var s37 = applies !== "unlikely";
    var refused = a.outcome === "refused";
    var needsReasons = a.reasons !== "yes";
    var declined = " The rule speaks of an application that is 'declined'. You can argue that a much worse offer declines what you asked for, but the point is open.";

    /* Who decided */
    if (a.decider === "machine") {
      add("automated", "express", "You have a right against decisions made by machine alone",
        "You have the right not to be subject to a decision based solely on automated processing of your personal data. A lender has three exceptions: the decision was necessary for a contract with you, a written law authorised it, or you consented.",
        DPA + ", s 37(1) and (2)");
    } else if (a.decider === "relay") {
      add("rubber-stamp", "argued", "Passing on an answer is not deciding",
        "The Act defines automated decision-making as a decision 'without any human involvement', and the lender may point to that. The better reading is that a person must have taken part in the deciding. Staff who only told you the answer decided nothing.",
        DPA + ", ss 37(1) and 65");
    } else if (a.decider === "unsure") {
      add("ask-automated", "express", "You can ask whether a machine decided",
        "If you ask, the lender must tell you whether automated decision-making exists, its significance and what consequences are envisaged for you.",
        DPA + ", s 34(1)(a)(viii)");
      add("no-notice", "gap", "Nothing makes the lender say so first",
        "I found no rule that expressly requires a lender to say, when it refuses a loan, that a machine decided. That is why the letter asks.",
        "Checked: both Acts, the Directive, and the FCCPC and Central Bank rules");
    } else {
      add("human-decided", "argued", "Section 37 probably does not help you",
        "A person with authority looked at your case and could have disagreed with the machine. That makes the decision theirs, even if they agreed with it. The points below do not depend on section 37.",
        DPA + ", s 37(1)");
    }

    /* What section 37 gives */
    if (s37) {
      add("safeguards", "express", "You can ask for a person, give your side and contest the result",
        "The lender must have suitable measures to protect you. They include the rights to obtain human intervention, to express your point of view and to contest the decision.",
        DPA + ", s 37(3)");
      add("safeguards-stay", "argued",
        a.consent === "yes" ? "Your consent does not cancel those rights" : "The lender's exceptions do not cancel those rights",
        "The exceptions switch off subsection (1) and nothing more. These rights are in subsection (3), which is not tied to any exception." +
          (a.consent === "yes" ? " You may also withdraw your consent at any time." : ""),
        DPA + (a.consent === "yes" ? ", ss 35(1) and 37(2) and (3)" : ", s 37(2) and (3)"));
      if (a.consent !== "yes") {
        add("consent-proof", "express", "If the lender says you agreed, it must prove it",
          "The lender bears the burden of proving consent. Silence is not consent, and neither is a box that was already ticked for you.",
          DPA + ", s 26(1), (3) and (7)(a)");
      }
      add("significant", "argued",
        refused ? "Losing a loan is a significant effect" : "A much worse offer is a significant effect",
        "Section 37 covers decisions with 'legal or similar significant effects'. " +
          (refused ? "Nobody is entitled to a loan, but an effect can be significant without being legal."
                   : "Where the gap between what you asked for and what you were offered is substantial, the offer should be treated like a refusal."),
        DPA + ", s 37(1)");
    }

    /* Reasons */
    if (needsReasons && s37) {
      add("reasons-contest", "argued", "The right to contest should bring the reasons with it",
        "Section 37 does not say in terms that you must be told why. But you cannot contest a decision without knowing its ground, so the reasons should be treated as part of the right.",
        DPA + ", s 37(3)(c), read with " + CRA + ", s 9(6)");
    }
    if (needsReasons && a.lender === "cbn") {
      add("cbn-reason", refused ? "express" : "argued", "This lender must give its reasons if you ask",
        "It must tell customers when their loan requests are declined, and it must give the reasons upon request." + (refused ? "" : declined),
        CBN + ", para 5.2.10");
    }
    if (needsReasons && a.lender === "unsure" && refused) {
      add("licence", "express", "If the Central Bank licenses this lender, you can have the reasons",
        "Lenders that the Central Bank licenses must give their reasons upon request. The letter asks who licenses this one.",
        CBN + ", paras 2 and 5.2.10");
    }
    if (a.lender === "digital") {
      add("digital-notice", "express", "A loan app must tell you what it decided",
        "It must notify a consumer whose loan request is declined, varied or amended.",
        LENDING + ", reg 19(j)");
      if (needsReasons && !(a.bureau === "yes" && refused)) {
        add("digital-no-reason", "gap", "The lending regulations do not make it say why",
          "Regulation 19(j) requires notice and says nothing about reasons. " +
            (s37 ? "Your claim to the reasons rests on section 37." : "You can still ask."),
          LENDING + ", reg 19(j)");
      }
    }

    /* Credit reports */
    if (a.bureau === "yes") {
      add("bureau-reason", refused ? "express" : "argued", "You can have the reason and a free copy of the report",
        "Where an application is declined on information in a credit report, the lender must give the reason within 15 working days, with a copy of the report at no extra cost. A bureau's score counts as part of a report." + (refused ? "" : declined),
        CRA + ", ss 9(6)(c) and 27");
    } else if (a.bureau === "unsure") {
      add("bureau-ask", refused ? "express" : "argued", "If a credit report was used, you can have more",
        "You could then have the reason within 15 working days and a free copy of the report. The letter asks whether one was used." + (refused ? "" : declined),
        CRA + ", ss 9(6)(c) and 27");
    }
    if (a.bureau !== "no") {
      add("bureau-dispute", "express", "You can dispute a wrong entry",
        "You must do it within 15 working days of receiving the report. You can also get one free report a year from a credit bureau.",
        CRA + ", s 9(6)(a) and (b)");
    }

    add("access", "express", "You can see the data they hold on you",
      "You may have a copy of your personal data, learn where the lender got any of it that did not come from you, and have mistakes corrected. The lender may ask you to pay only where supplying the copy would cost it unreasonably.",
      DPA + ", s 34(1)(a)(vii), (b) and (c)");

    return { applies: applies, findings: list, headline: {
      likely: "Section 37 of the Data Protection Act is likely to protect you.",
      arguable: "You have an arguable case under section 37 of the Data Protection Act.",
      unlikely: "Section 37 probably does not help you, but other rules do."
    }[applies] };
  }

  function tally(findings) {
    var t = { express: 0, argued: 0, gap: 0 };
    findings.forEach(function (f) { t[f.basis]++; });
    return t;
  }

  /* ---------- Dates ---------- */

  function toDate(iso) {
    var p = iso.split("-").map(Number);
    return new Date(Date.UTC(p[0], p[1] - 1, p[2]));
  }
  function toIso(d) { return d.toISOString().slice(0, 10); }

  function addDays(iso, n) {
    var d = toDate(iso);
    d.setUTCDate(d.getUTCDate() + n);
    return toIso(d);
  }

  /* Leaves out Saturdays, Sundays and the starting day. Public holidays are not
     known here, so the true date may be later. The page says so. */
  function addWorkingDays(iso, n) {
    var d = toDate(iso);
    while (n > 0) {
      d.setUTCDate(d.getUTCDate() + 1);
      if (d.getUTCDay() !== 0 && d.getUTCDay() !== 6) n--;
    }
    return toIso(d);
  }

  var MONTHS = ["January", "February", "March", "April", "May", "June", "July",
    "August", "September", "October", "November", "December"];

  function longDate(iso) {
    var p = iso.split("-").map(Number);
    return p[2] + " " + MONTHS[p[1] - 1] + " " + p[0];
  }

  /* ---------- The letter ---------- */

  function joined(items) {
    if (items.length < 2) return items.join("");
    return items.slice(0, -1).join(", ") + " and " + items[items.length - 1];
  }

  /* The letter as blocks. "ask" blocks are numbered. basis and cite feed the notes
     in the margin and are not part of the letter itself. */
  function letterBlocks(a, d) {
    var r = assess(a);
    if (r.applies === "outside") return [];
    d = d || {};

    var s37 = r.applies !== "unlikely";
    var refused = a.outcome === "refused";
    var needsReasons = a.reasons !== "yes";
    var out = [];
    function add(kind, text, basis, cite) {
      out.push({ kind: kind, text: text, basis: basis || null, cite: cite || null });
    }
    function fill(value, blank) {
      return value && value.trim() ? value.trim() : "[" + blank + "]";
    }

    add("lines", fill(d.name, "Your name") + "\n" + fill(d.contact, "Your address, phone or email"));
    add("lines", d.today ? longDate(d.today) : "[Date]");
    add("lines", fill(d.lender, "Name of the lender") + "\nAttention: Customer Complaints and the Data Protection Officer");

    var wants = [];
    if (s37) wants.push("A HUMAN REVIEW");
    if (needsReasons) wants.push("REASONS");
    if (!wants.length) wants.push("MY DATA");
    add("subject", "MY LOAN APPLICATION" + (d.ref && d.ref.trim() ? " (REFERENCE " + d.ref.trim() + ")" : "") +
      ": REQUEST FOR " + wants.join(" AND "));

    add("para", "I applied to you for a loan. On " + (d.decided ? longDate(d.decided) : "[date of the decision]") +
      (refused ? " you refused my application." : " you made me an offer on much worse terms than I asked for.") +
      (a.reasons === "no" ? " You did not tell me why." : a.reasons === "vague" ? " You told me why only in general terms." : "") +
      " I write under the Nigeria Data Protection Act, 2023 (the 2023 Act).");

    if (a.decider === "machine") {
      add("para", "I understand that an automated system made this decision. It has a significant effect on me, so section 37(1) of the 2023 Act applies to it.",
        "argued", DPA + ", s 37(1)");
    } else if (a.decider === "relay") {
      add("para", "I understand that an automated system produced this decision and that your staff only passed it on to me. Nobody with power to change it considered my case. It is therefore a decision based solely on automated processing, and section 37(1) of the 2023 Act applies to it.",
        "argued", DPA + ", ss 37(1) and 65");
    } else if (a.decider === "unsure") {
      add("para", "I do not know whether a person or an automated system made this decision. If it was an automated system, section 37(1) of the 2023 Act applies to it.",
        "argued", DPA + ", s 37(1)");
    }

    if (s37 && a.consent === "yes") {
      add("para", "If you rely on my consent, please note that section 37(2) disapplies only subsection (1). Your duties under section 37(3) remain.",
        "argued", DPA + ", s 37(2) and (3)");
    } else if (s37) {
      add("para", (a.consent === "no"
        ? "I did not consent to an automated decision. If you say that I did, please send me the proof"
        : "If you say that I consented to an automated decision, please show me when and how I did so") +
        ", since section 26(1) of the 2023 Act puts that burden on you.",
        "express", DPA + ", s 26(1)");
    }

    add("para", "Please do the following.");

    if (a.decider !== "person") {
      add("ask", "Tell me whether the decision was automated. If any member of your staff took part before the result was fixed, tell me what they did.",
        "express", DPA + ", s 34(1)(a)(viii)");
    }
    if (s37) {
      add("ask", "Have a person review my application. That person must have authority to change the result and must consider what I say in this letter.",
        "express", DPA + ", s 37(3)(a) and (b)");
    }
    if (needsReasons) {
      var grounds = [], cites = [];
      if (a.bureau === "yes") { grounds.push("section 9(6)(c) of the Credit Reporting Act, 2017"); cites.push(CRA + ", s 9(6)(c)"); }
      if (a.lender === "cbn") { grounds.push("paragraph 5.2.10 of the Central Bank of Nigeria's Consumer Protection Regulations (2019)"); cites.push(CBN + ", para 5.2.10"); }
      var firm = refused && grounds.length > 0;
      if (s37) { grounds.push("my right to contest the decision under section 37(3)(c) of the 2023 Act"); cites.push(DPA + ", s 37(3)(c)"); }
      add("ask", "Give me your reasons. Tell me which information about me decided the matter, where it came from, what in it counted against me, and what difference in it would have led to another result." +
        (grounds.length ? " I rely on " + joined(grounds) + "." : ""),
        firm ? "express" : grounds.length ? "argued" : "gap",
        cites.length ? cites.join("; ") : "A request, not a right");
    }
    if (a.bureau === "yes") {
      add("ask", "Send me a copy of the credit report you used, at no extra cost, and the contact details of the bureau that issued it.",
        refused ? "express" : "argued", CRA + ", ss 9(6)(c) and 12(c)");
    } else if (a.bureau === "unsure") {
      add("ask", "Tell me whether you used a credit bureau's report or score. If you did, send me a copy at no extra cost.",
        refused ? "express" : "argued", CRA + ", s 9(6)(c)");
    }
    if (a.lender === "unsure") {
      if (refused && needsReasons) {
        add("ask", "Tell me which regulator licenses you. If it is the Central Bank of Nigeria, its rules require you to give me your reasons now that I have asked.",
          "express", CBN + ", para 5.2.10");
      } else {
        add("ask", "Tell me which regulator licenses you.");
      }
    }
    add("ask", "Send me a copy of the personal data you hold about me, and tell me where you got any of it that did not come from me.",
      "express", DPA + ", s 34(1)(a)(vii) and (b)");

    var facts = d.facts && d.facts.trim();
    if (s37) {
      add("para", "I ask the reviewer to take the following into account. " +
        (facts || "[What the reviewer should know, such as a loan you have repaid or an entry that is wrong]"),
        "express", DPA + ", s 37(3)(b)");
    } else if (facts) {
      add("para", "Please also note the following. " + facts);
    }

    if (a.lender === "digital") {
      add("para", "Please treat this letter as a complaint. Regulation 22(d) of the FCCPC's Consumer Lending Regulations (2025) requires you to resolve it within 24 hours, or within 48 hours at most. Paragraph 44 of its Guidelines (2025) allows 14 days where the facts are complex.",
        "express", LENDING + ", reg 22(d); " + GUIDE + ", para 44");
    } else if (a.lender === "cbn") {
      add("para", "Please reply within five working days, as paragraph 3.2.6 of the Central Bank's Consumer Protection Regulations (2019) requires." +
        (s37 ? " If the review itself needs longer, please finish it within 14 days of the date of this letter." : ""),
        "express", CBN + ", para 3.2.6");
    } else {
      add("para", "Please reply in writing within 14 days of the date of this letter. If the law fixes a shorter time for you, that time applies.",
        "argued", DIRECTIVE + ", art 49(2), which has regard to a time the borrower sets");
    }

    add("para", "I do not say that you must lend to me. I ask only for what is set out above.");

    var bodies = ["the Nigeria Data Protection Commission under section 46 of the 2023 Act"];
    if (a.lender === "digital") bodies.push("the Federal Competition and Consumer Protection Commission");
    if (a.lender === "cbn") bodies.push("the Central Bank of Nigeria");
    add("para", "If the matter is not settled, I may complain to " + bodies.join(" and to ") + ".",
      "express", DPA + ", s 46(1)");

    add("lines", "Yours faithfully,\n\n" + fill(d.name, "Your name"));
    return out;
  }

  function letterText(a, d) {
    var n = 0;
    return letterBlocks(a, d).map(function (b) {
      return b.kind === "ask" ? (++n) + ". " + b.text : b.text;
    }).join("\n\n");
  }

  /* ---------- What happens next ---------- */

  function steps(a, d) {
    var r = assess(a);
    if (r.applies === "outside") return [];
    d = d || {};
    var s37 = r.applies !== "unlikely";
    var out = [];
    function add(when, title, text, cite) {
      out.push({ when: when, title: title, text: text, cite: cite || null });
    }
    function on(iso) { return iso ? longDate(iso) : ""; }

    add(on(d.today) || "Today", "Send the letter and keep proof",
      "Email it or deliver it by hand, and keep a copy that shows the date.");

    if (a.lender === "digital") {
      add(d.today ? "By " + on(addDays(d.today, 14)) : "Within 14 days", "The loan app's time runs out",
        "It has 48 hours at most to resolve a complaint, or 14 days where the facts are complex.",
        LENDING + ", reg 22(d); " + GUIDE + ", paras 43 and 44");
    } else if (a.lender === "cbn") {
      add(d.today ? "By " + on(addWorkingDays(d.today, 5)) : "Within 5 working days", "The lender should reply",
        "It has five working days from the day it receives your letter.",
        CBN + ", para 3.2.6");
    } else {
      add(d.today ? "By " + on(addDays(d.today, 14)) : "Within 14 days", "The reply you asked for is due",
        "The 2023 Act fixes no period. The Commission expects lenders to act promptly and to have regard to a time that you set.",
        DIRECTIVE + ", art 49(2)");
    }

    if (a.bureau === "yes" && a.outcome === "refused") {
      add(d.decided ? "By " + on(addWorkingDays(d.decided, 15)) : "15 working days", "The reason and the credit report are due",
        "The Act does not say when the 15 working days start. " + (d.decided ? "This date counts them from the decision." : "Fill in the date of the decision to count them from there."),
        CRA + ", s 9(6)(c)");
    }
    if (a.bureau !== "no") {
      add("15 working days from getting the report", "Dispute anything in the report that is wrong",
        "Write to the bureau or to whoever supplied the entry. It has 10 working days to decide. If it does not, the complaint must go to the Central Bank, which has another 10. After that you may go to court.",
        CRA + ", ss 9(6)(b) and 13(1) to (4)");
    }

    add("If the reply is no answer", "Serve the Commission's standard notice",
      "It is a form in Schedule 9 of the Directive, with a box for '" + (s37 ? "Unlawful Automated Processing" : "Denial of Access") +
      "'. It asks for a decision within 30 days, or within the shorter time that you write in. You may skip it and complain directly.",
      DIRECTIVE + ", art 40 and sch 9");
    add("Then", "Complain to the Nigeria Data Protection Commission",
      "It can investigate, and it can order the lender to do what you asked.",
      DPA + ", ss 46(1) and 47(2)(b)");

    if (a.lender === "digital") {
      add("After the lender's 14 days", "Complain to the FCCPC, the consumer protection commission",
        "You must complain to the lender first. Then write to lenderstaskforce@fccpc.gov.ng with your complaint and the lender's replies. A court is reported to have upheld these rules in July 2026 and an appeal was filed, so check that they still stand.",
        GUIDE + ", paras 43 and 45");
    } else if (a.lender === "cbn") {
      add("Within 90 days of the lender's decision on your complaint", "Complain to the Central Bank",
        "You may do so once the lender's own complaint process has ended, or if it does not acknowledge your complaint within 3 days.",
        CBN + ", para 6.4.1");
    }

    add("Last", "Go to court",
      "The Act gives damages for injury, loss or harm. Loss is hard to prove where the harm is a loan you did not get, so speak to a lawyer first.",
      DPA + ", s 51");
    return out;
  }

  var api = { QUESTIONS: QUESTIONS, EXAMPLE: EXAMPLE, ready: ready, assess: assess, tally: tally,
    letterBlocks: letterBlocks, letterText: letterText, steps: steps,
    addDays: addDays, addWorkingDays: addWorkingDays, longDate: longDate };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Rules = api;
})(this);
