/* Pure analysis logic: no DOM. Every score comes from here, so it is reproducible. */
(function (root) {
"use strict";
const SKILLS = ("javascript,typescript,python,java,c++,c#,go,rust,ruby,php,swift,kotlin,sql,nosql,html,css,react,next.js,vue,angular,node.js,express,django,flask,fastapi,spring,.net,tailwind,redux,graphql,rest api,microservices,postgresql,mysql,mongodb,redis,elasticsearch,kafka,spark,hadoop,airflow,dbt,snowflake,aws,azure,gcp,docker,kubernetes,terraform,ansible,jenkins,github actions,ci/cd,git,linux,machine learning,deep learning,nlp,computer vision,tensorflow,pytorch,scikit-learn,pandas,numpy,data analysis,data visualization,statistics,tableau,power bi,excel,a/b testing,etl,data modeling,figma,ux research,wireframing,prototyping,accessibility,seo,sem,google analytics,content strategy,copywriting,salesforce,hubspot,crm,sales,negotiation,marketing,project management,product management,agile,scrum,jira,stakeholder management,leadership,mentoring,communication,teamwork,problem solving,unit testing,jest,cypress,selenium,playwright,test automation,security,oauth,devops,observability,prometheus,grafana,system design,financial modeling,accounting,forecasting,budgeting,gaap,sap,recruiting,onboarding,customer service,supply chain,logistics,autocad,solidworks,patient care,curriculum design").split(",");
const ALIASES = {"javascript":["js"],"typescript":["ts"],"node.js":["node","nodejs"],"react":["react.js","reactjs"],"next.js":["nextjs"],"postgresql":["postgres"],"kubernetes":["k8s"],"aws":["amazon web services"],"gcp":["google cloud"],"machine learning":["ml"],"ci/cd":["continuous integration","ci cd"],"rest api":["rest apis","restful"],"go":["golang"]};
const STOP = new Set("the a an and or of to in for with on at by from as is are be will you your we our their they this that these those have has had can must should may not all any other more than such into over per about who what when where which while within across using use used work working experience experienced years year role team teams job company candidate required requirements preferred plus strong ability skills skill including include etc new well also good excellent knowledge familiarity proficiency responsibilities qualifications looking join build building help nice bonus degree related field equivalent".split(" "));
const HEADINGS = {summary:/^(professional )?(summary|profile|objective|about( me)?)$/i,experience:/^((work|professional|relevant) )?(experience|employment( history)?)$|^work history$|^internships?$/i,education:/^education( and training)?$|^academic (background|qualifications)$/i,skills:/^((technical|core|key) )?(skills|competencies)$|^technologies$/i,certifications:/^(certifications?|licenses?( (and|&) certifications?)?|courses)$/i,projects:/^((personal|key|selected|academic) )?projects$/i};
const WEAK = /^(responsible for|worked on|helped( to)?|assisted( with| in)?|duties included|tasked with|involved in|participated in|in charge of)\b/i;
const VERBS = "Built, Led, Designed, Delivered, Improved, Launched, Automated, Coordinated, Analyzed, Created";
const TYPOS = {recieve:"receive",recieved:"received",managment:"management",seperate:"separate",acheive:"achieve",acheived:"achieved",definately:"definitely",occured:"occurred",sucessful:"successful",succesful:"successful",responsibile:"responsible",enviroment:"environment",developement:"development",experiance:"experience",maintainance:"maintenance",collegue:"colleague",commited:"committed",untill:"until",thier:"their",adress:"address",calender:"calendar",liason:"liaison",proffesional:"professional",analize:"analyze",improvment:"improvement"};
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function has(text, term) {
  return [term, ...(ALIASES[term] || [])].some(t => new RegExp("(^|[^a-z0-9+#.])" + esc(t) + "(?![a-z0-9+#]|\\.[a-z])", "i").test(text));
}
function findSkills(text) {
  return SKILLS.filter(s => s === "go" ? /(^|[\s,(/])(Go|Golang)(?=[\s,)/]|\.\s|\.$|$)/m.test(text) && !/^Go\b (to|for|beyond)/m.test(text) : has(text, s));
}
const isBullet = l => /^\s*([•\-*▪●◦‣–]|\d+[.)])\s+/.test(l);
const strip = l => l.replace(/^\s*([•\-*▪●◦‣–]|\d+[.)])\s+/, "").trim();

function parse(text) {
  const lines = text.replace(/\r/g, "").split("\n");
  const sections = {header: []}; let cur = "header";
  for (const raw of lines) {
    const l = raw.trim(); if (!l) continue;
    const h = l.replace(/[:\-–—_|]+$/, "").trim();
    const key = h.length < 40 && Object.keys(HEADINGS).find(k => HEADINGS[k].test(h));
    if (key) { cur = key; sections[key] = sections[key] || []; continue; }
    sections[cur].push(l);
  }
  const contact = {
    name: (sections.header[0] || "").length < 50 && !/@|\d{4}/.test(sections.header[0] || "") ? sections.header[0] || "" : "",
    email: (text.match(/[\w.+-]+@[\w-]+\.[\w.]+\w/) || [""])[0],
    phone: (text.match(/(\+?\d[\d ()\-.]{8,}\d)/g) || []).find(p => p.replace(/\D/g, "").length >= 10) || "",
    links: text.match(/(linkedin\.com\/[^\s|,]+|github\.com\/[^\s|,]+)/gi) || []
  };
  const bullets = lines.filter(isBullet).map(strip);
  const words = (text.match(/\b[\w'+#.-]+\b/g) || []).length;
  return {sections, contact, bullets, words, lines, skills: findSkills(text)};
}

function jdTerms(jd) {
  const req = [], pref = []; let mode = "req";
  for (const line of jd.split(/\n|(?<=\.)\s+/)) {
    const l = line.trim(); if (!l) continue;
    if (/(preferred|nice[- ]to[- ]have|bonus|is a plus|desirable)/i.test(l)) mode = "pref";
    else if (/^(requirements?|required|must[- ]have|minimum|responsibilities|what you)/i.test(l)) mode = "req";
    (mode === "pref" ? pref : req).push(l);
    if (/is a plus/i.test(l)) mode = "req";
  }
  const required = findSkills(req.join("\n"));
  const preferred = findSkills(pref.join("\n")).filter(s => !required.includes(s));
  const count = {};
  for (const w of jd.toLowerCase().match(/[a-z][a-z+#-]{3,}/g) || [])
    if (!STOP.has(w)) count[w] = (count[w] || 0) + 1;
  const known = [...required, ...preferred].join(" ");
  const other = Object.keys(count).filter(w => count[w] > 1 && !known.includes(w)).sort((a, b) => count[b] - count[a]).slice(0, 8);
  return {required, preferred, other};
}

const ratio = (a, b) => b ? a / b : 0;
const clamp = n => Math.max(0, Math.min(100, Math.round(n)));

function analyze(text, job) {
  const p = parse(text), jd = [job.description, job.requirements].filter(Boolean).join("\n").trim();
  const terms = jdTerms(jd), all = [...terms.required, ...terms.preferred, ...terms.other];
  const matched = all.filter(t => has(text, t)), missing = all.filter(t => !has(text, t));
  const s = p.sections, issues = [];
  const add = (category, priority, original, revised, reason, benefit) => issues.push({category, priority, original, revised, reason, benefit, source: "Rule check"});

  if (!p.contact.email) add("Critical fixes","High","","","No email address was found.","Lets a recruiter reach you.");
  if (!p.contact.phone) add("Critical fixes","High","","","No phone number was found.","Gives a second way to reach you.");
  for (const k of ["experience","education","skills"]) if (!s[k]) add("Critical fixes","High","","",`No "${k}" section heading was detected. Use a standard heading.`,"Helps parsers file your details correctly.");
  if (!s.summary) add("Optional enhancements","Low","","","There is no summary section. Two or three factual lines aimed at the role can help.","Gives readers quick context.");
  if (!p.contact.links.length) add("Optional enhancements","Low","","","No LinkedIn or GitHub link was found.","Offers further evidence of your work.");
  if (!p.bullets.length) add("Formatting corrections","High","","","No bullet points were detected. List achievements as short bullets.","Easier to scan and parse.");
  for (const b of p.bullets) {
    if (WEAK.test(b)) add("Experience improvements","High",b,"",`This opens with a passive phrase. Start with what you did, for example one of: ${VERBS}.`,"Shows ownership and action.");
    else if (b.split(/\s+/).length > 32) add("Formatting corrections","Medium",b,"","This bullet is long. Split it or trim it to under 30 words.","Improves readability.");
    if ((s.experience || []).some(l => strip(l) === b) && !/\d/.test(b)) add("Experience improvements","Low",b,"","No measurable result here. Add a real number only if you have one.","Makes the impact concrete.");
  }
  const starts = {};
  p.bullets.forEach(b => { const w = b.split(/\s+/)[0].toLowerCase(); starts[w] = (starts[w] || 0) + 1; });
  Object.entries(starts).filter(e => e[1] >= 3).forEach(([w, n]) => add("Grammar improvements","Low","","",`${n} bullets start with "${w}". Vary the opening verbs.`,"Reads less repetitively."));
  for (const line of p.lines) {
    let fixed = line.replace(/\b[a-z]+\b/gi, w => { const f = TYPOS[w.toLowerCase()]; return f ? (w[0] === w[0].toUpperCase() ? f[0].toUpperCase() + f.slice(1) : f) : w; });
    fixed = fixed.replace(/\b([a-z]{2,})[ \t]+\1\b/gi, "$1");
    if (fixed !== line) add("Grammar improvements","High",strip(line),strip(fixed),"Spelling or repeated-word error.","Avoids an easy reason to reject.");
  }
  if (p.bullets.some(b => /\b(I|my|me)\b/.test(b))) add("Grammar improvements","Medium","","","Some bullets use first person. Resume bullets usually drop it.","Keeps a consistent professional voice.");
  if (terms.required.some(t => !has(text, t))) add("Keyword improvements","High","","",`Required terms not found: ${terms.required.filter(t => !has(text, t)).join(", ")}. Add them only if they are true for you.`,"Raises job match.");
  if (terms.preferred.some(t => !has(text, t))) add("Keyword improvements","Medium","","",`Preferred terms not found: ${terms.preferred.filter(t => !has(text, t)).join(", ")}. Add them only if they are true for you.`,"Strengthens your application.");

  const wide = p.lines.filter(l => /\S(\t| {4,})\S/.test(l)).length;
  if (wide > 3) add("Formatting corrections","Medium","","","Many lines contain wide gaps or tabs, which suggests columns or tables.","A single column parses more reliably.");

  const expText = [...(s.experience || []), ...(s.projects || [])].join("\n");
  const sentences = text.split(/\n|(?<=[.!?])\s+/).filter(x => x.trim().length > 3);
  const avg = ratio(p.words, sentences.length);
  const hasJD = all.length > 0;
  const eduWanted = /\b(degree|bachelor|master|b\.?tech|b\.?sc|m\.?sc|mba|ph\.?d|certifi)/i.test(jd);
  const weighted = [...terms.required, ...terms.required, ...terms.preferred];
  const skillText = (s.skills || []).join("\n");
  const cat = (id, name, weight, score, how) => ({id, name, weight, score: score === null ? null : clamp(score), how});
  const categories = [
    cat("keywords","Keyword relevance",20, hasJD ? 100 * ratio(matched.length, all.length) : null, hasJD ? `${matched.length} of ${all.length} job terms appear in your resume.` : "Needs a job description."),
    cat("jd","Job description match",15, weighted.length ? 100 * ratio(weighted.filter(t => has(text, t)).length, weighted.length) : null, weighted.length ? "Share of recognised job skills found, with required ones counted twice." : "Needs a job description with recognisable skills."),
    cat("format","Resume formatting",15, 100 - (p.bullets.length ? 0 : 30) - (wide > 3 ? 20 : 0) - p.bullets.filter(b => b.split(/\s+/).length > 32).length * 8 - (p.words > 1100 ? 20 : 0) - (p.words < 150 ? 30 : 0), "Starts at 100. Loses points for no bullets, column-like gaps, long bullets and unusual length."),
    cat("skills","Skills alignment",15, weighted.length ? 100 * ratio(weighted.filter(t => has(skillText, t)).length, weighted.length) : null, weighted.length ? "Share of job skills listed in your Skills section." : "Needs a job description with recognisable skills."),
    cat("experience","Experience relevance",15, hasJD ? (s.experience || s.projects ? 70 * ratio(all.filter(t => has(expText, t)).length, Math.max(1, Math.min(all.length, 10))) + 30 * ratio(p.bullets.filter(b => /\d/.test(b)).length, p.bullets.length) : 0) : null, hasJD ? "70 points for job terms shown in experience or projects (up to 10), 30 for bullets with numbers." : "Needs a job description."),
    cat("sections","Section completeness",10, (p.contact.email ? 15 : 0) + (p.contact.phone ? 10 : 0) + (s.summary ? 10 : 0) + (s.experience ? 25 : 0) + (s.education ? 20 : 0) + (s.skills ? 20 : 0), "Email 15, phone 10, summary 10, experience 25, education 20, skills 20."),
    cat("readability","Readability",5, 100 - Math.max(0, avg - 18) * 5 - p.bullets.filter(b => WEAK.test(b)).length * 8 - issues.filter(i => i.category === "Grammar improvements").length * 6, "Loses points for long sentences, passive openings and language errors."),
    cat("education","Education and certifications",5, eduWanted ? (s.education ? 70 : 0) + (s.certifications || !/certifi/i.test(jd) ? 30 : 0) : null, eduWanted ? "Education section 70, certifications (when asked for) 30. Degree subject is not verified." : "The job text does not ask for any.")
  ];
  const used = categories.filter(c => c.score !== null);
  const overall = clamp(used.reduce((a, c) => a + c.score * c.weight, 0) / used.reduce((a, c) => a + c.weight, 0));
  return {parsed: p, terms, matched, missing, categories, overall, issues};
}

/* Facts present in a suggestion but absent from the resume. */
function newFacts(revised, resume) {
  const nums = t => (t.match(/\d+(?:[.,]\d+)*/g) || []).map(n => n.replace(/,/g, ""));
  const have = new Set(nums(resume));
  return [...new Set([...nums(revised).filter(n => !have.has(n)), ...findSkills(revised).filter(s => !has(resume, s))])];
}
root.Engine = {analyze, parse, has, newFacts};
})(typeof window === "undefined" ? globalThis : window);
