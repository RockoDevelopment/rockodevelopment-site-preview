/* Beethoven's Alley Enterprise preview: vanilla JS, no build step. All dashboard data is Sample Preview Data. */
(function(){
  "use strict";
  var $ = function(s, r){ return (r||document).querySelector(s); };
  var $$ = function(s, r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); };

  /* ---------- View routing ---------- */
  var LEGAL = {
    support: { title: "Support & SLA", lead: "How to reach us for support, onboarding, and AWS Private Offers.", html: supportHtml() },
    privacy: { title: "Privacy Policy", lead: "How Beethoven's Alley Enterprise handles organization and roster data.", html: privacyHtml() },
    terms:   { title: "Terms of Service", lead: "Terms for organizations using Beethoven's Alley Enterprise.", html: termsHtml() }
  };
  function show(name, push){
    var legal = !!LEGAL[name];
    var view = legal ? "legal" : name;
    if (!legal && ["overview","activate","dashboard"].indexOf(name) < 0) { name = "overview"; view = "overview"; }
    $$(".view").forEach(function(v){ v.classList.toggle("active", v.getAttribute("data-view") === view); });
    $$(".tab").forEach(function(t){ t.setAttribute("aria-selected", t.getAttribute("data-go") === name ? "true" : "false"); });
    $$(".legal-tabs .fbtn").forEach(function(t){ t.setAttribute("aria-pressed", t.getAttribute("data-go") === name ? "true" : "false"); });
    if (legal) renderLegal(name);
    if (name === "activate") startToken();
    $("#tabs").classList.remove("open");
    $("#menuBtn").setAttribute("aria-expanded", "false");
    if (push) history.replaceState(null, "", "#" + name);
    window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
    document.title = (legal ? LEGAL[name].title + " | " : name === "overview" ? "" : name.charAt(0).toUpperCase() + name.slice(1) + " | ") + "Beethoven's Alley Enterprise (Preview)";
  }
  document.addEventListener("click", function(e){
    var el = e.target.closest("[data-go]");
    if (!el) return;
    e.preventDefault();
    show(el.getAttribute("data-go"), true);
  });
  window.addEventListener("hashchange", function(){ show((location.hash || "#overview").slice(1), false); });
  $("#menuBtn").addEventListener("click", function(){
    var open = $("#tabs").classList.toggle("open");
    this.setAttribute("aria-expanded", open ? "true" : "false");
  });

  /* ---------- Toast ---------- */
  var toastT;
  function toast(msg){
    var t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(function(){ t.classList.remove("show"); }, 3200);
  }

  /* ---------- Activation ---------- */
  var tokenStarted = false;
  function startToken(){
    if (tokenStarted) return;
    tokenStarted = true;
    var params = new URLSearchParams(location.search);
    var tok = params.get("x-amzn-marketplace-token");
    if (tok) $("#tokenVal").textContent = "x-amzn-marketplace-token=" + tok.slice(0, 24);
    setTimeout(function(){
      var p = $("#tokenPill");
      p.className = "pill ok";
      p.textContent = "Token verified (preview simulation)";
      $("#awsAcct").value = "Sample AWS account 0000-0000-0000";
      $("#st1").className = "step done";
      $("#st2").className = "step on";
    }, 1400);
  }
  $("#regForm").addEventListener("submit", function(e){
    e.preventDefault();
    var ok = true;
    var org = $("#orgName"), type = $("#coType"), email = $("#adminEmail");
    [[org, org.value.trim().length > 1], [type, !!type.value], [email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())]].forEach(function(p){
      p[0].parentElement.classList.toggle("err", !p[1]); if (!p[1]) ok = false;
    });
    if (!$("#agree").checked) { toast("Please agree to the Terms of Service and Privacy Policy to continue."); ok = false; }
    if (!ok) return;
    var btn = $("#activateBtn"); btn.disabled = true; btn.textContent = "Activating workspace\u2026";
    setTimeout(function(){
      btn.disabled = false; btn.textContent = "Activate Enterprise Workspace";
      $("#st2").className = "step done"; $("#st3").className = "step done";
      $("#subStatus").textContent = "Active (preview)";
      var rows = [["Organization", org.value.trim()], ["Company type", type.value], ["Primary admin", email.value.trim()], ["AWS Account ID", $("#awsAcct").value], ["Data region", $("#region").options[$("#region").selectedIndex].text], ["Tier", $("#tier").value]];
      $("#doneSum").innerHTML = rows.map(function(r){ return '<div class="kv"><span>' + esc(r[0]) + '</span><span>' + esc(r[1]) + '</span></div>'; }).join("");
      $("#actForm").hidden = true; $("#actDone").hidden = false; window.scrollTo({ top: 0, behavior: "smooth" });
    }, 1100);
  });
  $("#resetAct").addEventListener("click", function(){
    $("#regForm").reset(); $("#actDone").hidden = true; $("#actForm").hidden = false;
    $("#subStatus").textContent = "Pending activation"; $("#st3").className = "step"; $("#st2").className = "step on";
  });
  function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }

  /* ---------- Dashboard sample data ---------- */
  var STATUS = { verified: "Verified", gap: "Gap Found", recheck: "Recheck Scheduled", claim: "Claim Active" };
  var ROSTER = [
    { id: "all", name: "All roster", role: "4 sample artists", init: "SL" },
    { id: "a1", name: "Sample Artist A", role: "Singer-songwriter", init: "A" },
    { id: "a2", name: "Sample Artist B", role: "Producer and writer", init: "B" },
    { id: "a3", name: "Sample Artist C", role: "Session vocalist", init: "C" },
    { id: "a4", name: "Sample Artist D", role: "Composer", init: "D" }
  ];
  var WORKS = [
    { a: "a1", t: "Sample Work 01", sub: "Sample Artist A, album track", isrc: "On file", iswc: "On file", f: "Registered in checked open sources", s: "verified" },
    { a: "a1", t: "Sample Work 02", sub: "Sample Artist A, single", isrc: "On file", iswc: "Not found", f: "No ISWC found in checked sources", s: "gap", doc: "demand" },
    { a: "a1", t: "Sample Work 03", sub: "Sample Artist A, featured", isrc: "On file", iswc: "On file", f: "Past use under review, demand draft ready", s: "claim", doc: "demand" },
    { a: "a1", t: "Sample Work 04", sub: "Sample Artist A, album track", isrc: "On file", iswc: "On file", f: "Next weekly recheck scheduled", s: "recheck" },
    { a: "a2", t: "Sample Work 05", sub: "Sample Artist B, co-written", isrc: "On file", iswc: "On file", f: "Writer splits add to 90%", s: "gap" },
    { a: "a2", t: "Sample Work 06", sub: "Sample Artist B, production credit", isrc: "On file", iswc: "On file", f: "Registered in checked open sources", s: "verified" },
    { a: "a2", t: "Sample Work 07", sub: "Sample Artist B, single", isrc: "On file", iswc: "Conflicting", f: "Two ISWCs found for the same song", s: "gap" },
    { a: "a2", t: "Sample Work 08", sub: "Sample Artist B, album track", isrc: "On file", iswc: "On file", f: "License going forward drafted", s: "claim", doc: "license" },
    { a: "a3", t: "Sample Work 09", sub: "Sample Artist C, background vocal", isrc: "Not found", iswc: "On file", f: "No ISRC on the song", s: "gap" },
    { a: "a3", t: "Sample Work 10", sub: "Sample Artist C, featured", isrc: "On file", iswc: "On file", f: "Registered in checked open sources", s: "verified" },
    { a: "a3", t: "Sample Work 11", sub: "Sample Artist C, session", isrc: "On file", iswc: "On file", f: "Royalty inquiry drafted to label", s: "claim", doc: "royalty" },
    { a: "a4", t: "Sample Work 12", sub: "Sample Artist D, score cue", isrc: "On file", iswc: "On file", f: "Next weekly recheck scheduled", s: "recheck" },
    { a: "a4", t: "Sample Work 13", sub: "Sample Artist D, library track", isrc: "On file", iswc: "On file", f: "Registered in checked open sources", s: "verified" },
    { a: "a4", t: "Sample Work 14", sub: "Sample Artist D, score cue", isrc: "On file", iswc: "On file", f: "Credited on release, missing from writer list", s: "gap" },
    { a: "a4", t: "Sample Work 15", sub: "Sample Artist D, library track", isrc: "On file", iswc: "On file", f: "Next weekly recheck scheduled", s: "recheck" }
  ];
  var STAGES = ["Detected", "Verified", "Outreach draft", "Paperwork", "Resolved"];
  var CASES = [
    { a: "a1", w: "Sample Work 03", c: "Sample counterparty 1", st: 3, doc: "demand" },
    { a: "a2", w: "Sample Work 08", c: "Sample counterparty 2", st: 3, doc: "license" },
    { a: "a3", w: "Sample Work 11", c: "Sample label", st: 2, doc: "royalty" },
    { a: "a1", w: "Sample Work 02", c: "Sample counterparty 3", st: 1 },
    { a: "a4", w: "Sample Work 14", c: "Registration follow-up", st: 0 },
    { a: "a2", w: "Sample Work 06", c: "Sample counterparty 4", st: 4 },
    { a: "a4", w: "Sample Work 13", c: "Sample counterparty 5", st: 4 }
  ];
  var current = "all", filter = "all";

  function renderRoster(){
    $("#rosterList").innerHTML = ROSTER.map(function(r){
      return '<button data-a="' + r.id + '" aria-pressed="' + (r.id === current) + '"><span class="avatar">' + r.init + '</span><span><span class="nm">' + r.name + '</span><span class="rl">' + r.role + '</span></span></button>';
    }).join("");
  }
  function scope(list){ return current === "all" ? list : list.filter(function(x){ return x.a === current; }); }
  function renderKpis(){
    var w = scope(WORKS), c = scope(CASES);
    var gaps = w.filter(function(x){ return x.s === "gap"; }).length;
    var active = c.filter(function(x){ return x.st < 4; }).length;
    var artists = current === "all" ? 4 : 1;
    var k = [
      ["Artists on roster", artists, "Sample Preview Data", ""],
      ["Works in catalog", w.length, "Discovered via Discogs, MusicBrainz", ""],
      ["Registration gaps", gaps, "Flagged by gap audit", "gold"],
      ["Active cases", active, "Claims and paperwork pipeline", ""]
    ];
    $("#kpis").innerHTML = k.map(function(x){ return '<div class="kpi"><div class="l">' + x[0] + '</div><div class="v ' + x[3] + '">' + x[1] + '</div><div class="s">' + x[2] + '</div></div>'; }).join("");
    var r = ROSTER.filter(function(x){ return x.id === current; })[0];
    $("#dashSub").textContent = current === "all" ? "Roster overview, 4 sample artists" : r.name + ", " + r.role;
  }
  function renderAudit(){
    var rows = scope(WORKS).filter(function(x){ return filter === "all" || x.s === filter; });
    $("#auditBody").innerHTML = rows.map(function(x){
      var act = x.s === "claim" ? '<button class="linkbtn" data-doc="' + (x.doc || "demand") + '" data-work="' + x.t + '" data-a="' + x.a + '">View draft</button>' : (x.s === "gap" ? '<button class="linkbtn" data-gap="' + x.t + '">Next step</button>' : "");
      return '<tr><td><div class="work">' + x.t + '</div><div class="sub">' + x.sub + '</div></td><td>' + x.isrc + '</td><td>' + x.iswc + '</td><td>' + x.f + '</td><td><span class="st ' + x.s + '">' + STATUS[x.s] + '</span></td><td>' + act + '</td></tr>';
    }).join("");
    $("#auditEmpty").hidden = rows.length > 0;
  }
  function renderPipe(){
    var cs = scope(CASES);
    $("#pipe").innerHTML = STAGES.map(function(s, i){
      var items = cs.filter(function(c){ return c.st === i; });
      return '<div class="pcol"><div class="h"><span>' + s + '</span><span>' + items.length + '</span></div>' + items.map(function(c){
        return '<div class="pitem" tabindex="0" role="button" data-doc="' + (c.doc || "demand") + '" data-work="' + c.w + '" data-a="' + c.a + '"><div class="w">' + c.w + '</div><div class="c">' + c.c + '</div></div>';
      }).join("") + '</div>';
    }).join("");
  }
  var recheckDays = 5;
  function renderRecheck(done){
    $("#recheckText").textContent = done ? "Recheck completed just now (preview). Next run in 7 days." : "Last run 2 days ago. Next scheduled run in " + recheckDays + " days. Stores only new songs, usage findings, and gap flags.";
    $("#recheckBar").style.width = done ? "100%" : "70%";
  }
  function renderAll(){ renderRoster(); renderKpis(); renderAudit(); renderPipe(); renderRecheck(false); }
  $("#rosterList").addEventListener("click", function(e){
    var b = e.target.closest("button[data-a]"); if (!b) return;
    current = b.getAttribute("data-a"); renderAll();
  });
  $("#filters").addEventListener("click", function(e){
    var b = e.target.closest(".fbtn"); if (!b) return;
    filter = b.getAttribute("data-f");
    $$("#filters .fbtn").forEach(function(x){ x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
    renderAudit();
  });
  $("#runRecheck").addEventListener("click", function(){
    var b = this; b.disabled = true; b.textContent = "Running recheck\u2026";
    $("#recheckText").textContent = "Rerunning catalog discovery, past-usage scan, and registration gap check (preview).";
    $("#recheckBar").style.width = "35%";
    setTimeout(function(){ b.disabled = false; b.textContent = "Run recheck now"; renderRecheck(true); toast("Weekly recheck finished in preview. No new sample findings."); }, 1500);
  });
  document.addEventListener("click", function(e){
    var g = e.target.closest("[data-gap]");
    if (g) toast(g.getAttribute("data-gap") + ": review the finding and confirm registration details with the rights holder. Helpful next step, not legal advice.");
  });

  /* ---------- Paperwork drawer ---------- */
  var approved = {};
  function artistName(id){ var r = ROSTER.filter(function(x){ return x.id === id; })[0]; return r && r.id !== "all" ? r.name : "Sample Artist A"; }
  function docHtml(kind, work, artist){
    var draft = "<div class='draft'>DRAFT, requires " + artist + "'s approval. Not sent by the app; the artist, their manager, or their counsel delivers it. Not legal advice. Sample Preview Data: fictional parties and amounts.</div>";
    var pay = "<p><b>Payment is to be made directly to " + artist + "</b> (payment details supplied by the rights holder separately). Beethoven's Alley is a tracking tool only and does not receive, hold or process any payment.</p>";
    var facts = "<table><tr><td>Work</td><td>" + work + "</td></tr><tr><td>Rights holder</td><td>" + artist + "</td></tr><tr><td>Use</td><td>Sample production, sample territory</td></tr><tr><td>Sources checked</td><td>MusicBrainz, Discogs, Wikidata</td></tr></table>";
    var body;
    if (kind === "license") {
      body = "<h3>License agreement, continued use</h3><div class='meta'>Licensor: " + artist + " &middot; Licensee: Sample counterparty 2</div>" + facts +
        "<table><tr><td>Past-use settlement</td><td>Amount agreed between the parties, within 30 days</td></tr><tr><td>Ongoing fee</td><td>Agreed fee, quarterly</td></tr><tr><td>Term</td><td>24 months from signature, renewable by mutual agreement</td></tr><tr><td>Reporting</td><td>Licensee reports any new use within 30 days</td></tr></table>" + pay;
    } else if (kind === "royalty") {
      body = "<h3>Royalty inquiry: use of a recording</h3><div class='meta'>From: " + artist + " &middot; To: Sample label (record label)</div>" +
        "<p>Our records show the recording below was used in the production listed. We are asking what was paid for this use and what share is due to " + artist + ".</p>" + facts +
        "<p>Please tell us, within 30 days:</p><ol><li>Whether a master-use (sync) license was issued for this use, to whom, and the fee received.</li><li>Whether any SAG-AFTRA or AFM new-use payment was reported or paid for this performance.</li><li>The royalty statements that cover this use, and any amount due.</li></ol>";
    } else {
      body = "<h3>Notice of unlicensed use &amp; settlement offer</h3><div class='meta'>From: " + artist + " &middot; To: Sample counterparty 1</div>" +
        "<p>Our records show the work below was used without a license, cue-sheet registration or payment we could locate.</p>" + facts +
        "<p>To settle this past use, " + artist + " requests a retroactive license fee based on the amount agreed between the parties, payable within 30 days of this letter.</p>" + pay +
        "<p>If you hold a license or cue-sheet reference for this use, please reply with it and we will close this file. Please also confirm whether you intend to <b>cease</b> using the work or to <b>continue</b> under a license going forward.</p>";
    }
    var sig = "<div class='sig'><div>" + artist + " (Rights holder)</div><div>Recipient (Authorized signatory)</div></div><div class='foot'>Prepared with Beethoven's Alley. Template only, have counsel review before use.</div>";
    return draft + body + sig;
  }
  var openKey = "";
  function openDrawer(kind, work, a){
    var artist = artistName(a);
    openKey = kind + "|" + work;
    $("#drawerTitle").textContent = kind === "license" ? "License going forward draft" : kind === "royalty" ? "Royalty inquiry draft" : "Demand and settlement draft";
    $("#docBody").innerHTML = docHtml(kind, work, artist);
    setApproved(!!approved[openKey]);
    $("#drawer").classList.add("open"); $("#scrim").classList.add("open");
    $("#drawer").setAttribute("aria-hidden", "false");
    $("#drawerClose").focus();
  }
  function setApproved(v){
    $("#draftState").textContent = v ? "Approved in preview. Delivery stays with the rights holder or counsel." : "Awaiting approval";
    $("#approveBtn").textContent = v ? "Approved" : "Approve draft";
    $("#approveBtn").disabled = v;
  }
  function closeDrawer(){ $("#drawer").classList.remove("open"); $("#scrim").classList.remove("open"); $("#drawer").setAttribute("aria-hidden", "true"); }
  document.addEventListener("click", function(e){
    var d = e.target.closest("[data-doc]");
    if (d) openDrawer(d.getAttribute("data-doc"), d.getAttribute("data-work"), d.getAttribute("data-a"));
  });
  document.addEventListener("keydown", function(e){
    if (e.key === "Escape") closeDrawer();
    if ((e.key === "Enter" || e.key === " ") && e.target.classList && e.target.classList.contains("pitem")) { e.preventDefault(); e.target.click(); }
  });
  $("#drawerClose").addEventListener("click", closeDrawer);
  $("#scrim").addEventListener("click", closeDrawer);
  $("#approveBtn").addEventListener("click", function(){ approved[openKey] = true; setApproved(true); toast("Draft approved in preview. Beethoven's Alley never sends paperwork automatically."); });
  $("#pdfBtn").addEventListener("click", function(){ toast("PDF preview: in the live product, approved drafts are saved to the organization's Amazon S3 vault as HTML and PDF."); });

  /* ---------- Legal content ---------- */
  function sec(id, h, body){ return '<h3 id="' + id + '">' + h + '</h3>' + body; }
  function supportHtml(){
    return '<h2>Support &amp; SLA</h2><p class="upd">Preview draft for Beethoven\'s Alley Enterprise. Support commitments are proposed and will be finalized with the AWS Marketplace listing.</p>' +
      '<div class="contact"><div><div class="k">Customer support</div><a href="mailto:support@rockodevelopment.com">support@rockodevelopment.com</a></div><div><div class="k">Onboarding &amp; AWS Private Offers</div><a href="mailto:contact@rockodevelopment.com">contact@rockodevelopment.com</a></div></div>' +
      sec("s-hours", "Support hours", "<p>Email support is available Monday to Friday, 9:00 AM to 6:00 PM Central Time, excluding US federal holidays.</p>") +
      sec("s-response", "Proposed response windows", "<ul><li><b>Priority 1, service unavailable:</b> first response within 4 business hours.</li><li><b>Priority 2, major feature impaired:</b> first response within 1 business day.</li><li><b>Priority 3, general questions:</b> first response within 2 business days.</li></ul>") +
      sec("s-onboard", "Onboarding", "<p>Every new organization gets a guided onboarding session covering roster import, the first catalog discovery, gap audit review, and setting up manager and counsel access. Enterprise Catalog customers receive a dedicated onboarding contact.</p>") +
      sec("s-private", "AWS Private Offers", "<p>Organizations that need custom pricing, contract terms, or committed-spend arrangements can request an AWS Marketplace Private Offer at <a href=\"mailto:contact@rockodevelopment.com\">contact@rockodevelopment.com</a>.</p>") +
      sec("s-billing", "Billing questions", "<p>Subscriptions are billed by AWS on the buyer's AWS bill. Billing and invoice questions can also be handled through AWS Support, and we are happy to help match charges to your subscription.</p>");
  }
  function privacyHtml(){
    return '<h2>Privacy Policy</h2><p class="upd">Preview draft for Beethoven\'s Alley Enterprise, prepared for AWS Marketplace planning. Subject to legal review before listing.</p>' +
      sec("p-who", "1. Who we are", "<p>Beethoven\'s Alley Enterprise is provided by Rocko Development LLC. Beethoven\'s Alley was created by Kitty Beethoven. This policy explains how we handle information when an organization uses the Enterprise service.</p>") +
      sec("p-collect", "2. Information we process", "<ul><li><b>Account and organization details:</b> organization name, company type, admin and team member names and emails, and role permissions.</li><li><b>AWS Marketplace subscription data:</b> the AWS account identifier and customer identifier returned when a subscription is activated, and entitlement and metering records.</li><li><b>Roster and catalog data:</b> artist names, also-known-as names, works, identifiers, splits entered by the organization, gap findings, cases, and documents the organization uploads.</li><li><b>Support communications:</b> messages sent to our support addresses.</li></ul>") +
      sec("p-use", "3. How we use information", "<p>We use information to provide the service (catalog discovery, gap auditing, weekly rechecks, and paperwork drafts), to manage subscriptions and entitlements, to provide support, and to keep the service secure. We do not sell organization or roster data.</p>") +
      sec("p-public", "4. Public catalog lookups", "<p>Catalog discovery and gap checks query public open-data sources such as Discogs, MusicBrainz, and Wikidata using artist and work names. We send only what is needed to run those lookups.</p>") +
      sec("p-ai", "5. AI drafting on Amazon Bedrock", "<p>AI assistance is used only to draft opening wording and plain-language summaries for paperwork. Requests are processed on Amazon Bedrock within AWS. We configure drafting so that prompts and outputs are not used to train models, and drafts are stored only as part of the organization's own case records. Every draft requires human review and approval.</p>") +
      sec("p-residency", "6. Hosting and data residency", "<p>The service is hosted on AWS (including Amazon ECS, Amazon RDS, and Amazon S3). Each organization selects its data region during activation, and its data is stored in that region unless the organization asks us to move it.</p>") +
      sec("p-isolation", "7. Multi-tenant data isolation", "<p>Each organization's data is logically separated from every other organization's data, and access is enforced on the server for every request. Within an organization, artist records and documents are accessible only to authorized team members with the permissions the organization grants.</p>") +
      sec("p-security", "8. Security", "<p>Data is encrypted in transit and at rest, stored documents are private, and team members sign in with their own accounts rather than shared passwords.</p>") +
      sec("p-money", "9. Payments and royalties", "<p>Beethoven\'s Alley is non-custodial. It never receives, holds, or processes royalty payments, and it takes no cut of royalties. Payments are made directly by the user of the music to the rights holder, and the organization records them for tracking.</p>") +
      sec("p-retention", "10. Retention and deletion", "<p>We keep organization data while the subscription is active. After cancellation, the organization can request an export, and we delete organization data within a stated period unless the law requires us to keep it.</p>") +
      sec("p-rights", "11. Your choices", "<p>Organization admins can update team access and request access, correction, export, or deletion of their organization's data by contacting <a href=\"mailto:support@rockodevelopment.com\">support@rockodevelopment.com</a>.</p>") +
      sec("p-contact", "12. Contact", "<p>Privacy questions: <a href=\"mailto:support@rockodevelopment.com\">support@rockodevelopment.com</a>.</p>");
  }
  function termsHtml(){
    return '<h2>Terms of Service</h2><p class="upd">Preview draft for Beethoven\'s Alley Enterprise, prepared for AWS Marketplace planning. Subject to legal review before listing.</p>' +
      sec("t-accept", "1. Agreement", "<p>These terms apply to organizations that subscribe to Beethoven\'s Alley Enterprise, provided by Rocko Development LLC. By activating a workspace, the organization agrees to these terms and to the terms of its AWS Marketplace subscription.</p>") +
      sec("t-service", "2. The service", "<p>The service provides catalog discovery from public sources, registration gap auditing, weekly catalog rechecks, a claims and licensing paperwork pipeline with drafts, and settlement tracking. Results depend on public data sources and may be incomplete. A result of \"not found\" means not found in the sources checked, not that a work is unregistered or unused.</p>") +
      sec("t-sub", "3. Subscriptions and billing", "<p>Subscriptions are purchased and billed through AWS Marketplace on the buyer's AWS account. Pricing, tiers, and contract length are those shown on the listing or agreed in an AWS Private Offer. Cancellations follow the AWS Marketplace subscription terms.</p>") +
      sec("t-drafts", "4. Paperwork drafts and no legal advice", "<p>Paperwork is provided as drafts and templates for review. The service does not provide legal advice or legal representation. The organization, the rights holder, or their counsel is responsible for reviewing, approving, and delivering any document. The service never sends paperwork on anyone's behalf.</p>") +
      sec("t-money", "5. Non-custodial royalty tracking", "<p>Rocko Development LLC does not receive, hold, escrow, or pay out royalties, and takes no commission or platform cut. Any payment is made directly between the user of the music and the rights holder.</p>") +
      sec("t-data", "6. Organization data", "<p>The organization keeps ownership of the roster, catalog, case, and document data it provides. The organization confirms it has the right to manage data for the artists on its roster. We process that data only to provide the service, as described in the Privacy Policy.</p>") +
      sec("t-use", "7. Acceptable use", "<p>The organization will not misuse the service, attempt to access another organization's data, interfere with the service, or use it to send unlawful or misleading claims.</p>") +
      sec("t-avail", "8. Availability", "<p>We work to keep the service available and will communicate planned maintenance in advance where practical. Any availability commitment will be stated in the final listing or Private Offer.</p>") +
      sec("t-liab", "9. Disclaimers and limitation of liability", "<p>The service is provided on an \"as is\" basis to the extent permitted by law. Recovered amounts, registrations, and outcomes are not guaranteed.</p>") +
      sec("t-law", "10. Governing law", "<p>These terms are governed by the laws of the State of Texas, unless the organization's AWS Marketplace agreement states otherwise.</p>") +
      sec("t-contact", "11. Contact", "<p>Questions about these terms: <a href=\"mailto:contact@rockodevelopment.com\">contact@rockodevelopment.com</a>.</p>");
  }
  function renderLegal(name){
    var L = LEGAL[name];
    $("#legalTitle").textContent = L.title;
    $("#legalLead").textContent = L.lead;
    $("#legalBody").innerHTML = L.html;
    var hs = $$("#legalBody h3");
    $("#toc").innerHTML = hs.map(function(h){ return '<a href="#' + name + '" data-scroll="' + h.id + '">' + h.textContent + '</a>'; }).join("");
  }
  $("#toc").addEventListener("click", function(e){
    var a = e.target.closest("[data-scroll]"); if (!a) return;
    e.preventDefault(); e.stopPropagation();
    var t = document.getElementById(a.getAttribute("data-scroll"));
    if (t) window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - 90, behavior: "smooth" });
  });

  renderAll();
  show((location.hash || "#overview").slice(1), false);
})();
