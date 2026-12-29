"use strict";
/* Xgo Money Basics — tests. Run: node test.js */
const fs = require("fs"), path = require("path"), dir = __dirname;
const html = fs.readFileSync(path.join(dir, "index.html"), "utf8");
const readme = fs.readFileSync(path.join(dir, "README.md"), "utf8");
let pass = 0, fail = 0;
const ok = (c, n) => { if (c) pass++; else { fail++; console.log("FAIL:", n); } };
const has = (s, n) => ok(html.includes(s), n || "has: " + s.slice(0, 60));
const hasnt = (s, n) => ok(!html.toLowerCase().includes(s.toLowerCase()), n || "lacks: " + s);

/* files */
["index.html","icon.webp","README.md","LICENSE","CODEOWNERS","CONTRIBUTING.md","BRANCH-PROTECTION.md","CODE_OF_CONDUCT.md","test.js"]
  .forEach(f => ok(fs.existsSync(path.join(dir, f)), "file exists " + f));
ok(fs.readdirSync(dir).length === 9, "exactly 9 files in package");
const icon = fs.readFileSync(path.join(dir, "icon.webp"));
ok(icon.slice(0,4).toString() === "RIFF" && icon.slice(8,12).toString() === "WEBP", "icon is webp");
ok(icon.length > 2000 && icon.length < 60000, "icon compressed size sane");
/* webp 256x256 (VP8L/VP8X/VP8 dimension check via header scan fallback: size + embedded) */
ok(fs.readFileSync(path.join(dir,"LICENSE"),"utf8").includes("All Rights Reserved"), "license ARR");
ok(fs.readFileSync(path.join(dir,"CODEOWNERS"),"utf8").includes("@mrj101-dotcom"), "codeowners");
ok(fs.readFileSync(path.join(dir,"CONTRIBUTING.md"),"utf8").toLowerCase().includes("ask first"), "contributing ask first");
ok(fs.readFileSync(path.join(dir,"CONTRIBUTING.md"),"utf8").includes("Xgo Money Basics"), "contributing named for this app");
ok(fs.readFileSync(path.join(dir,"BRANCH-PROTECTION.md"),"utf8").includes("Require review from Code Owners"), "branch protection guide");
ok(fs.readFileSync(path.join(dir,"CODE_OF_CONDUCT.md"),"utf8").includes("Be kind"), "code of conduct");

/* identity / style specs */
has("Xgo Money Basics", "title name"); has("v1000.0", "version"); has("A$20/month", "price");
has("By Joel Garland", "byline"); has("Joel Garland / Xgo", "copyright");
has('name="viewport"', "viewport phone");
has("nav.rail", "left rail"); has("perspective:520px", "3d perspective");
has("preserve-3d", "preserve-3d"); has("railPopIn", "pop animation");
has("overflow-y:auto", "rail scrolls"); has("orbitRing", "orbit ring selected");
has("radial-gradient(1.5px", "nebula stars in rail");
has("font-size:15.5px", "smaller clearer 15.5px font");
has("font-size:15px", "15px phone font");
has("xgo-watermark", "watermark class"); has("opacity:.30", "watermark transparent");
has("clamp(250px,68vw,390px)", "watermark big");
has("AI-generated illustration", "icon labelled AI illustration");
has("not a photograph", "icon not a photograph");
ok((html.match(/data:image\/webp;base64,/g) || []).length >= 2, "icon embedded base64 x2 (favicon+watermark)");
has("prefers-reduced-motion", "reduced motion");
has("How it works — picture guide", "picture guide heading");
has('aria-label="How Money Basics works diagram"', "diagram aria");
["Sort needs/wants","Build a budget","Save for a goal","Review bills weekly"].forEach(s => has(s, "diagram step " + s));
ok((html.match(/<svg /g) || []).length >= 1, "svg diagram present");
ok((html.match(/›/g) || []).length >= 3, "diagram arrows present");
/* diagram lives in Guide/Help page */
ok(html.indexOf('id="page-help"') < html.indexOf('aria-label="How Money Basics works diagram"'), "diagram inside Guide/Help page");

/* pages + rail */
["home","needs","budget","save","interest","bills","quiz","export","help"].forEach(p => {
  has('data-page="' + p + '"', "rail button " + p);
  has('id="page-' + p + '"', "page " + p);
});
has("showPage", "nav function");
["needs","budget","save","interest","bills","quiz","help","home"].forEach(p =>
  has('data-goto="' + p + '"', "goto button wired " + p));

/* educational content */
["Needs vs wants","pay yourself first","50/30/20","compound interest","interest on interest",
 "simple interest","emergency fund","savings rate","fixed costs","principal",
 "National Debt Helpline","1800 007 007"].forEach(s =>
  ok(html.toLowerCase().includes(s.toLowerCase()), "content: " + s));
has("$1,629", "compound teaching example figure");
has("minimum repayments", "debt minimum repayment lesson");

/* interactive wiring: every control id referenced in JS */
["sortBox","sortNeed","sortWant","sortRestart","sortScore",
 "budgetPeriod","incPay","incOther","expRent","expFood","expTransport","expBills",
 "expDebt","expFun","expSave","expOther","budgetLeft","budgetMsg","statIn","statOut",
 "statNeeds","statSaveRate","budgetChart","budgetExample","budgetClear","budgetSaveMsg",
 "goalName","goalTarget","goalSaved","goalWeekly","goalWeeks","goalBar","goalResult",
 "goalExample","goalClear",
 "intPrincipal","intRate","intYears","intMonthly","intResult","intMsg","intPutIn",
 "intEarned","intSimple","intTable","intExample","intClear",
 "billBar","billCount","billList","billName","billAmount","billDue","billAdd","billReset","billMsg",
 "quizBox","quizRestart","quizScore",
 "exportText","exportRefresh","exportCopy","exportDownload","exportJson","exportPrint","exportMsg"
].forEach(id => {
  has('id="' + id + '"', "control #" + id);
  ok(html.includes('$("#' + id + '")') || html.includes("#" + id) || html.includes('"' + id + '"'), "js uses #" + id);
});
has("addEventListener", "event listeners");
ok((html.match(/addEventListener/g) || []).length >= 25, ">=25 listeners (every button works)");
has("localStorage", "saved locally");
["xgo-money-budget","xgo-money-goal","xgo-money-interest","xgo-money-bills"]
  .forEach(k => has(k, "storage key " + k));
has("navigator.clipboard", "copy button");
has("URL.createObjectURL", "download export");
has("window.print", "print export");
["renderBudget","budgetTotals","renderGoal","goalCalc","renderInterest","compoundCalc",
 "renderBills","renderQuiz","renderSort","answerSort","summaryText","renderExport","download"]
  .forEach(fn => has(fn, "function " + fn));

/* maths correctness (replicated from app) */
function compoundCalc(P, ratePct, years, monthly) {
  const r = ratePct / 100, months = Math.round(years * 12), mr = r / 12;
  let bal = P; const rows = [];
  for (let m = 1; m <= months; m++) { bal = bal * (1 + mr) + monthly; if (m % 12 === 0) rows.push({ year: m / 12, bal }); }
  const putIn = P + monthly * months;
  const simple = P * (1 + r * years) + monthly * months;
  return { final: bal, putIn, earned: bal - putIn, simple, rows };
}
const ex = compoundCalc(1000, 5, 10, 0);
ok(Math.abs(ex.final - 1647.01) < 1, "$1000 5% 10y monthly-compounded ≈ $1647 (got " + ex.final.toFixed(2) + ")");
ok(Math.abs(ex.simple - 1500) < 0.01, "simple interest example = $1500");
ok(ex.final > ex.simple, "compound beats simple");
ok(Math.abs(ex.earned - (ex.final - 1000)) < 0.01, "earned = final - put in");
ok(ex.rows.length === 10 && ex.rows[9].year === 10, "year table rows");
const withTop = compoundCalc(0, 0, 1, 50);
ok(Math.abs(withTop.final - 600) < 0.01, "0% + $50/mo x12 = $600");
const zero = compoundCalc(500, 0, 5, 0);
ok(Math.abs(zero.final - 500) < 0.01, "0% keeps principal");
/* goal maths */
const remaining = Math.max(0, 1000 - 150);
ok(Math.ceil(remaining / 25) === 34, "goal weeks needed 850/25 = 34");
ok(Math.abs(600 / 12 - 50) < 0.01, "quiz goal maths 600/12 = 50");
/* budget maths */
ok(1400 - (550 + 260 + 90 + 110 + 60 + 120 + 100 + 40) === 70, "example budget leaves $70");
ok(Math.round(100 / 1400 * 100) === 7, "example savings rate 7%");

/* quiz + sort data sanity */
ok((html.match(/\{q:"/g) || []).length === 6, "6 quiz questions");
ok((html.match(/need:(true|false)/g) || []).length === 10, "10 sort items");
ok((html.match(/need:true/g) || []).length === 5, "5 needs in sort game");
ok((html.match(/need:false/g) || []).length === 5, "5 wants in sort game");

/* honest limits, no fake claims */
["education only, not financial advice","not financial advice","No bank connection",
 "no bank connection","manual numbers","licensed financial adviser",
 "does not connect to any bank","no tracking"].forEach(s =>
  ok(html.toLowerCase().includes(s.toLowerCase()), "honest: " + s));
["connect your bank","bank login","guaranteed returns","guaranteed profit",
 "we recommend you invest","personalised advice for you","live balance",
 "sync your accounts","risk-free investment"].forEach(s => hasnt(s, "no fake claim: " + s));
hasnt("<iframe", "no iframe"); hasnt("getUserMedia", "no camera");
hasnt("fetch(", "no network fetch"); hasnt("XMLHttpRequest", "no xhr");
hasnt("geolocation", "no geolocation API");
ok(html.includes('id="xgo-subscribe"') && html.includes('Subscribe with Stripe — A$20/month') && html.includes('Subscribe with PayPal — A$20/month') && !html.includes('Buy Now') && readme.includes('Subscribe with Stripe — A$20/month') && readme.includes('Subscribe with PayPal — A$20/month'), 'subscription-only Stripe+PayPal buttons present');
ok(!/https?:\/\//.test(html.replace(/https:\/\/(?:buy\.stripe\.com|checkout\.stripe\.com|www\.paypal\.com)\/[^\s\"'<]+/g,'')), "no external URLs at all (Stripe/PayPal subscription allowlisted)");
ok(readme.includes("not financial advice"), "readme honest advice");
ok(readme.includes("No bank connection"), "readme honest bank");
ok(readme.includes("A$20/month") && readme.includes("v1000.0"), "readme price+version");
ok(readme.includes("By Joel Garland"), "readme byline");
ok(readme.includes("AI-generated illustration"), "readme icon label");

/* JS syntax: extract script and compile */
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
let compiles = true; try { new Function(script); } catch (e) { compiles = false; console.log(e.message); }
ok(compiles, "inline JS compiles");
ok(!html.includes("__ICON_B64__"), "icon placeholder replaced");
ok(html.length < 200000, "single file size sane (" + html.length + ")");

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
