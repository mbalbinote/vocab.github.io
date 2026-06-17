var GROQ_MODEL = "llama-3.3-70b-versatile";
var LS_KEY = "groq_key";

// ── Storage helpers ───────────────────────────
function lsGet(k) { try { return localStorage.getItem(k); } catch(e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); } catch(e) {} }
function lsDel(k)  { try { localStorage.removeItem(k); } catch(e) {} }

// ── Word list ─────────────────────────────────
var WORDS = [
  "the","be","to","of","and","a","in","that","have","it","for","not","on","with","he",
  "as","you","do","at","this","but","his","by","from","they","we","say","her","she","or",
  "an","will","my","one","all","would","there","their","what","so","up","out","if","about",
  "who","get","which","go","me","when","make","can","like","time","no","just","him","know",
  "take","people","into","year","your","good","some","could","them","see","other","than",
  "then","now","look","only","come","its","over","think","also","back","after","use","two",
  "how","our","work","first","well","way","even","new","want","because","any","these","give",
  "day","most","us","great","between","need","large","often","hand","high","place","hold",
  "turn","long","life","few","north","open","seem","together","next","white","children",
  "begin","got","walk","example","paper","group","always","music","those","both","book",
  "letter","until","river","car","care","second","enough","girl","young","ready","above",
  "ever","red","list","though","feel","talk","bird","soon","body","dog","family","direct",
  "leave","song","door","product","black","short","class","wind","question","happen",
  "complete","ship","area","half","rock","order","fire","south","problem","piece","told",
  "knew","pass","since","top","whole","king","space","heard","best","hour","better","true",
  "during","hundred","five","remember","step","early","west","ground","interest","reach",
  "fast","sing","listen","six","table","travel","less","morning","ten","simple","several",
  "toward","war","lay","against","pattern","slow","center","love","person","money","serve",
  "appear","road","map","rain","rule","pull","cold","notice","voice","unit","power","town",
  "fine","drive","warm","lead","beautiful","mouth","age","arm","deep","plan","figure","star",
  "box","field","rest","able","done","stood","contain","front","teach","week","final","gave",
  "green","quick","develop","ocean","free","minute","strong","special","mind","behind",
  "clear","produce","fact","street","multiply","nothing","course","stay","wheel","full",
  "force","blue","object","decide","surface","moon","island","foot","system","busy","test",
  "record","boat","common","gold","possible","plane","dry","wonder","laugh","ago","ran",
  "check","game","shape","hot","miss","brought","heat","snow","bring","yes","fill","east",
  "paint","language","among","grand","ball","yet","wave","drop","heart","present","heavy",
  "dance","engine","position","wide","sail","material","size","vary","settle","speak",
  "weight","general","ice","matter","circle","pair","include","divide","felt","perhaps",
  "pick","sudden","count","square","reason","length","represent","art","subject","region",
  "energy","hunt","bed","brother","egg","ride","cell","believe","forest","sit","race",
  "window","store","summer","train","sleep","prove","leg","exercise","wall","catch","wish",
  "sky","board","joy","winter","written","wild","kept","glass","grass","cow","job","edge",
  "sign","visit","past","soft","fun","bright","gas","weather","month","million","bear",
  "finish","happy","hope","flower","strange","gone","jump","baby","eight","village","meet",
  "root","buy","raise","solve","metal","whether","push","seven","third","shall","held",
  "hair","describe","cook","floor","either","result","burn","hill","safe","cat","century",
  "consider","type","law","bit","coast","copy","phrase","silent","tall","sand","soil","roll",
  "temperature","finger","industry","value","fight","lie","beat","natural","view","sense",
  "ear","else","quite","case","middle","son","lake","moment","scale","loud","spring",
  "observe","child","straight","nation","milk","speed","method","pay","section","dress",
  "cloud","surprise","quiet","stone","tiny","climb","cool","design","poor","lot","experiment",
  "bottom","key","iron","single","stick","flat","twenty","skin","smile","hole","trade",
  "melody","trip","office","receive","row","exact","symbol","die","least","trouble","shout",
  "except","wrote","seed","tone","join","suggest","clean","break","yard","rise","bad","blow",
  "oil","blood","touch","grew","cent","mix","team","wire","cost","lost","brown","wear",
  "garden","equal","sent","choose","fell","fit","flow","fair","bank","collect","save",
  "control","gentle","woman","captain","practice","separate","difficult","doctor","please",
  "protect","whose","locate","ring","character","caught","period","indicate","radio","atom",
  "human","history","effect","electric","expect","crop","modern","element","hit","student",
  "corner","party","supply","bone","imagine","provide","agree","capital","rather","band",
  "especially","master","publish","block","thick","spell","hat","share","support","build",
  "start","light","run","keep","last","stop","left","show","try","call","write","lose",
  "include","continue","set","learn","change","lead","understand","watch","follow","create",
  "spend","grow","win","offer","remember","love","consider","buy","wait","send","fall","cut",
  "remain","suggest","report","decide","pull","read"
];

var SENTENCE_TYPES = [
  { id: "affirmative",   label: "Afirmação",    labelEn: "Affirmative sentence", badgeClass: "badge badge-green" },
  { id: "negative",      label: "Negação",      labelEn: "Negative sentence",    badgeClass: "badge badge-red" },
  { id: "interrogative", label: "Interrogação", labelEn: "Question",             badgeClass: "badge badge-violet" }
];

// ── State ─────────────────────────────────────
var apiKey = lsGet(LS_KEY) || "";
var currentWord = "";
var currentType = null;
var submitted = false;
var currentHintData = null;

// ── Notebook state ────────────────────────────
var LS_NOTEBOOK = "vocab_notebook";
var fcIndex     = 0;

// ── DOM refs ──────────────────────────────────
var modal           = document.getElementById("modal");
var keyInput        = document.getElementById("keyInput");
var keyError        = document.getElementById("keyError");
var saveBtn         = document.getElementById("saveBtn");
var appEl           = document.getElementById("app");
var changeKeyBtn    = document.getElementById("changeKeyBtn");
var wordDisplay     = document.getElementById("wordDisplay");
var badgeDisplay    = document.getElementById("badgeDisplay");
var instructionText = document.getElementById("instructionText");
var hintArea        = document.getElementById("hintArea");
var sentenceInput   = document.getElementById("sentenceInput");
var submitBtn       = document.getElementById("submitBtn");
var nextBtn         = document.getElementById("nextBtn");
var feedbackArea    = document.getElementById("feedbackArea");
var saveWordBtn     = document.getElementById("saveWordBtn");
var notebookFab     = document.getElementById("notebookFab");
var notebookCount   = document.getElementById("notebookCount");
var fcModal         = document.getElementById("fcModal");
var fcCard          = document.getElementById("fcCard");
var fcFront         = document.getElementById("fcFront");
var fcBack          = document.getElementById("fcBack");
var fcProgress      = document.getElementById("fcProgress");
var fcTapHint       = document.getElementById("fcTapHint");
var fcClose         = document.getElementById("fcClose");
var fcPrev          = document.getElementById("fcPrev");
var fcNext          = document.getElementById("fcNext");
var fcDelete        = document.getElementById("fcDelete");
var syncBtn         = document.getElementById("syncBtn");
var syncModal       = document.getElementById("syncModal");
var syncClose       = document.getElementById("syncClose");
var syncExportBox   = document.getElementById("syncExportBox");
var syncImportBox   = document.getElementById("syncImportBox");
var syncCopyBtn     = document.getElementById("syncCopyBtn");
var syncImportBtn   = document.getElementById("syncImportBtn");
var syncError       = document.getElementById("syncError");

// ── Helpers ───────────────────────────────────
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function escHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function parseJSON(raw) {
  try { return JSON.parse(raw); } catch(e) {
    var m = raw.match(/\{[\s\S]*\}/);
    if (m) { try { return JSON.parse(m[0]); } catch(e2) {} }
    return null;
  }
}
// ── Notebook helpers ──────────────────────────
function getNotebook() {
  var raw = lsGet(LS_NOTEBOOK);
  if (!raw) return [];
  try { return JSON.parse(raw); } catch(e) { return []; }
}
function saveNotebook(arr) { lsSet(LS_NOTEBOOK, JSON.stringify(arr)); }
function isWordSaved(w) { return getNotebook().some(function(e) { return e.word === w; }); }

function updateFabCount() {
  var n = getNotebook().length;
  notebookCount.textContent = n;
  notebookFab.style.display = n > 0 ? "flex" : "none";
}

function updateSaveBtn() {
  if (isWordSaved(currentWord)) {
    saveWordBtn.innerHTML = "✓ Salvo no caderno";
    saveWordBtn.classList.add("saved");
    saveWordBtn.disabled = true;
  } else {
    saveWordBtn.innerHTML = "📌 Salvar palavra";
    saveWordBtn.classList.remove("saved");
    saveWordBtn.disabled = false;
  }
}

function showToast(msg) {
  var t = document.createElement("div");
  t.className = "toast";
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(function() { t.classList.add("toast-visible"); }, 10);
  setTimeout(function() {
    t.classList.remove("toast-visible");
    setTimeout(function() { t.remove(); }, 300);
  }, 2200);
}
// ── Modal ─────────────────────────────────────
function openModal() {
  modal.style.display = "flex";
  appEl.style.display = "none";
  setTimeout(function() { keyInput.focus(); }, 100);
}

function closeModal() {
  modal.style.display = "none";
  appEl.style.display = "flex";
}

saveBtn.addEventListener("click", function() {
  var k = keyInput.value.trim();
  if (!k) { keyError.textContent = "Cole a chave antes de continuar."; return; }
  keyError.textContent = "";
  apiKey = k;
  lsSet(LS_KEY, k);
  closeModal();
  newRound();
});

keyInput.addEventListener("keydown", function(e) {
  if (e.key === "Enter") saveBtn.click();
});

changeKeyBtn.addEventListener("click", function() {
  lsDel(LS_KEY);
  apiKey = "";
  keyInput.value = "";
  keyError.textContent = "";
  openModal();
});
saveWordBtn.addEventListener("click", function() {
  if (isWordSaved(currentWord)) return;
  var savedWord = currentWord;
  if (currentHintData) {
    doSaveWord(currentHintData);
  } else {
    saveWordBtn.disabled = true;
    saveWordBtn.innerHTML = '<span class="spinner">⏳</span> Buscando dica...';
    var sys = "You are a friendly English teacher helping intermediate Brazilian learners.\n" +
      "Respond ONLY with a valid JSON object with:\n" +
      "- \"tip\": 2-3 sentences about how natives use this word in real life\n" +
      "- \"examples\": array of 3 short natural example sentences\n" +
      "- \"phrasal\": array of 1-2 related phrasal verbs or expressions (or empty array)";
    callGemini(sys, 'Word: "' + savedWord + '"')
      .then(function(raw) {
        var parsed = parseJSON(raw) || { tip: raw, examples: [], phrasal: [] };
        currentHintData = parsed;
        renderHint(parsed);
        doSaveWord(parsed);
      })
      .catch(function() { updateSaveBtn(); });
  }
});

function doSaveWord(hintObj) {
  var nb = getNotebook();
  if (nb.some(function(e) { return e.word === currentWord; })) { updateSaveBtn(); return; }
  nb.push({ word: currentWord, tip: hintObj.tip || "", examples: hintObj.examples || [], phrasal: hintObj.phrasal || [], savedAt: Date.now() });
  saveNotebook(nb);
  updateFabCount();
  updateSaveBtn();
  showToast('"' + currentWord + '" salva no caderno! 📚');
}
// ── Game ──────────────────────────────────────
function newRound() {
  currentWord = pick(WORDS);
  currentType = pick(SENTENCE_TYPES);
  submitted = false;

  wordDisplay.textContent = currentWord;
  badgeDisplay.innerHTML = '<span class="' + currentType.badgeClass + '">' + currentType.label + '</span>';
  instructionText.textContent = 'Escreva uma frase em inglês usando a palavra acima como ' + currentType.label.toLowerCase() + '.';

  sentenceInput.value = "";
  sentenceInput.disabled = false;
  sentenceInput.placeholder = 'Escreva sua frase em inglês (' + currentType.label.toLowerCase() + ')...';

  submitBtn.style.display = "flex";
  submitBtn.disabled = false;
  submitBtn.innerHTML = "Enviar frase";
  nextBtn.style.display = "none";
  feedbackArea.innerHTML = "";
  currentHintData = null;
  updateSaveBtn();

  hintArea.innerHTML = '<button class="btn btn-outline" id="hintBtn">💡 Ver dica de uso</button>';
  document.getElementById("hintBtn").addEventListener("click", handleHint);

  setTimeout(function() { sentenceInput.focus(); }, 50);
}

// ── API ───────────────────────────────────────
function callGemini(systemPrompt, userPrompt) {
  return fetch(
    "https://api.groq.com/openai/v1/chat/completions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + apiKey
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user",   content: userPrompt }
        ],
        max_tokens: 1024
      })
    }
  ).then(function(res) {
    return res.json().then(function(data) {
      if (!res.ok) throw new Error(data.error && data.error.message ? data.error.message : "API error " + res.status);
      return data.choices[0].message.content;
    });
  });
}

// ── Submit ────────────────────────────────────
submitBtn.addEventListener("click", handleSubmit);
document.addEventListener("keydown", function(e) {
  if (e.ctrlKey && e.key === "Enter") handleSubmit();
});

function handleSubmit() {
  var text = sentenceInput.value.trim();
  if (!text || submitted) return;
  submitted = true;
  submitBtn.disabled = true;
  submitBtn.innerHTML = '<span class="spinner">⏳</span> Validando...';

  var system = "You are an English language teacher evaluating sentences written by intermediate Brazilian learners.\n" +
    "You will receive: the target word, the required sentence type, and the student's sentence.\n" +
    "Respond ONLY with a valid JSON object (no markdown, no extra text) with these fields:\n" +
    "- \"correct\": string in PT-BR + EN explaining what is right (be specific and encouraging)\n" +
    "- \"improve\": string in PT-BR + EN explaining grammar issues, wrong usage of the word, or wrong sentence type — leave empty string \"\" if nothing to improve\n" +
    "- \"corrected\": a corrected/improved version of the sentence, or \"\" if it's already good\n" +
    "All explanations should be accessible to an intermediate learner. Be direct and concise.";

  var user = 'Target word: "' + currentWord + '"\nRequired type: ' + currentType.labelEn + '\nStudent\'s sentence: "' + text + '"';

  callGemini(system, user)
    .then(function(raw) {
      var parsed = parseJSON(raw) || { correct: "", improve: raw, corrected: "" };
      renderFeedback(parsed);
    })
    .catch(function(e) {
      renderFeedback({ correct: "", improve: "Erro ao conectar com a IA: " + e.message, corrected: "" });
    })
    .finally(function() {
      sentenceInput.disabled = true;
      submitBtn.style.display = "none";
      nextBtn.style.display = "flex";
    });
}

function renderFeedback(obj) {
  var correct   = obj.correct   || "";
  var improve   = obj.improve   || "";
  var corrected = obj.corrected || "";
  var html = '<div class="feedback-block">';
  if (correct)   html += '<div class="fb-item fb-correct"><div class="fb-label">✓ O que está certo / What\'s right</div><div class="fb-text">' + escHtml(correct) + '</div></div>';
  if (improve)   html += '<div class="fb-item fb-improve"><div class="fb-label">↑ O que pode melhorar / What to improve</div><div class="fb-text">' + escHtml(improve) + '</div></div>';
  if (corrected) html += '<div class="fb-item fb-corrected"><div class="fb-label">✎ Sugestão corrigida / Suggested correction</div><div class="fb-text">"' + escHtml(corrected) + '"</div></div>';
  html += '</div>';
  feedbackArea.innerHTML = html;
  feedbackArea.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

// ── Hint ──────────────────────────────────────
function handleHint() {
  var btn = document.getElementById("hintBtn");
  if (!btn) return;
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner">⏳</span> Carregando dica...';

  var system = "You are a friendly English teacher helping intermediate Brazilian learners.\n" +
    "When given a word, provide a helpful usage tip in a mix of PT-BR and English.\n" +
    "Respond ONLY with a valid JSON object with:\n" +
    "- \"tip\": 2-3 sentences about how natives use this word in real life (register, collocations, common contexts)\n" +
    "- \"examples\": array of 3 short natural example sentences\n" +
    "- \"phrasal\": array of 1-2 related phrasal verbs or common expressions (or empty array if none relevant)\n" +
    "Keep it natural, practical, and at B1-B2 level.";

  callGemini(system, 'Word: "' + currentWord + '"')
    .then(function(raw) {
      var parsed = parseJSON(raw) || { tip: raw, examples: [], phrasal: [] };
      currentHintData = parsed;
      renderHint(parsed);
    })
    .catch(function(e) {
      hintArea.innerHTML = '<div class="hint-card"><div class="fb-label" style="color:#5b21b6">💡 Dica</div><p class="hint-tip">Erro: ' + escHtml(e.message) + '</p></div>';
    });
}

function renderHint(obj) {
  var tip      = obj.tip      || "";
  var examples = obj.examples || [];
  var phrasal  = obj.phrasal  || [];
  var html = '<div class="hint-card"><div class="fb-label" style="color:#5b21b6">💡 Dica de uso / Usage tip</div><p class="hint-tip">' + escHtml(tip) + '</p>';
  if (examples.length) {
    html += '<div class="hint-section-label">Exemplos naturais:</div><ul class="hint-examples">';
    for (var i = 0; i < examples.length; i++) html += '<li>• "' + escHtml(examples[i]) + '"</li>';
    html += '</ul>';
  }
  if (phrasal.length) {
    html += '<div class="hint-section-label">Expressões relacionadas:</div><div class="hint-tags">';
    for (var j = 0; j < phrasal.length; j++) html += '<span class="hint-tag">' + escHtml(phrasal[j]) + '</span>';
    html += '</div>';
  }
  html += '</div>';
  hintArea.innerHTML = html;
}

nextBtn.addEventListener("click", newRound);
// ── Flashcard ─────────────────────────────────────────
notebookFab.addEventListener("click", openFlashcards);
fcClose.addEventListener("click", closeFlashcards);
fcPrev.addEventListener("click", function() { navigateFC(-1); });
fcNext.addEventListener("click", function() { navigateFC(1); });
fcDelete.addEventListener("click", deleteCurrentFC);
fcCard.addEventListener("click", flipFC);

function openFlashcards() {
  if (!getNotebook().length) return;
  fcIndex = 0;
  fcCard.classList.remove("fc-flipped");
  fcModal.style.display = "flex";
  renderFC();
}
function closeFlashcards() { fcModal.style.display = "none"; }

function navigateFC(dir) {
  var nb = getNotebook();
  fcIndex = (fcIndex + dir + nb.length) % nb.length;
  fcCard.classList.remove("fc-flipped");
  fcTapHint.style.opacity = "1";
  renderFC();
}
function flipFC() {
  fcCard.classList.toggle("fc-flipped");
  fcTapHint.style.opacity = fcCard.classList.contains("fc-flipped") ? "0" : "1";
}
function renderFC() {
  var nb = getNotebook();
  var e = nb[fcIndex];
  fcProgress.textContent = (fcIndex + 1) + " / " + nb.length;
  fcFront.innerHTML = '<div class="fc-word">' + escHtml(e.word) + '</div>';
  var bhtml = '<p class="fc-tip">' + escHtml(e.tip) + '</p>';
  if (e.examples && e.examples.length) {
    bhtml += '<ul class="fc-examples">';
    for (var i = 0; i < e.examples.length; i++) bhtml += '<li>"​' + escHtml(e.examples[i]) + '"</li>';
    bhtml += '</ul>';
  }
  if (e.phrasal && e.phrasal.length) {
    bhtml += '<div class="fc-tags">';
    for (var j = 0; j < e.phrasal.length; j++) bhtml += '<span class="hint-tag">' + escHtml(e.phrasal[j]) + '</span>';
    bhtml += '</div>';
  }
  fcBack.innerHTML = bhtml;
  fcTapHint.style.opacity = "1";
}
function deleteCurrentFC() {
  var nb = getNotebook();
  var word = nb[fcIndex].word;
  nb.splice(fcIndex, 1);
  saveNotebook(nb);
  updateFabCount();
  if (word === currentWord) updateSaveBtn();
  if (!nb.length) { closeFlashcards(); return; }
  if (fcIndex >= nb.length) fcIndex = nb.length - 1;
  fcCard.classList.remove("fc-flipped");
  renderFC();
}
// ── Sync ───────────────────────────────────────────
syncBtn.addEventListener("click", function() {
  var data = { v: 1, key: apiKey, words: getNotebook() };
  syncExportBox.value = btoa(encodeURIComponent(JSON.stringify(data)));
  syncImportBox.value = "";
  syncError.textContent = "";
  syncModal.style.display = "flex";
});

syncClose.addEventListener("click", function() {
  syncModal.style.display = "none";
});

syncCopyBtn.addEventListener("click", function() {
  syncExportBox.select();
  syncExportBox.setSelectionRange(0, 99999);
  try {
    document.execCommand("copy");
  } catch(e) {
    navigator.clipboard && navigator.clipboard.writeText(syncExportBox.value);
  }
  syncCopyBtn.textContent = "✓ Copiado!";
  setTimeout(function() { syncCopyBtn.innerHTML = "📋 Copiar código"; }, 2000);
});

syncImportBtn.addEventListener("click", function() {
  var code = syncImportBox.value.trim();
  if (!code) { syncError.textContent = "Cole o código antes de importar."; return; }
  try {
    var data = JSON.parse(decodeURIComponent(atob(code)));
    if (!data || data.v !== 1) throw new Error("formato inválido");
    if (data.key) { apiKey = data.key; lsSet(LS_KEY, data.key); }
    if (Array.isArray(data.words)) { saveNotebook(data.words); updateFabCount(); }
    syncModal.style.display = "none";
    showToast("Dados importados com sucesso! 🎉");
    if (apiKey && appEl.style.display === "none") { closeModal(); newRound(); }
  } catch(e) {
    syncError.textContent = "Código inválido. Verifique e tente novamente.";
  }
});

// ── QA Flashcards ─────────────────────────────────────
var QA_CARDS_CATS = {
  "Testing Types": "#E6F1FB:#0C447C",
  "Automation": "#EAF3DE:#27500A",
  "API & Backend": "#FAEEDA:#633806",
  "CI/CD & Tools": "#EEEDFE:#3C3489",
  "Bug & Process": "#E1F5EE:#085041",
  "Concepts": "#FAECE7:#712B13",
  "Collaboration": "#FBEAF0:#72243E",
  "Your Tech Stack": "#F1EFE8:#444441"
};

var QA_CARDS = [
  {cat:"Testing Types",term:"End-to-End (E2E) testing",hint:"You do this with Playwright",def:"Testing that validates a complete user workflow from start to finish, simulating real user behavior across all system layers.",ex:"\"At Paradigma, I design E2E test suites with Playwright to validate full energy sector workflows, from data input to final output.\""},
  {cat:"Testing Types",term:"Regression testing",hint:"You execute this regularly",def:"Re-running previously passed tests after code changes to confirm no existing functionality was broken.",ex:"\"I execute regression tests after every sprint to ensure new features don't break our existing SaaS business logic.\""},
  {cat:"Testing Types",term:"Functional testing",hint:"Core of your daily work",def:"Verifying that each feature of the software works according to its requirements and acceptance criteria.",ex:"\"I perform functional testing against acceptance criteria I help define with PMs during story refinement.\""},
  {cat:"Testing Types",term:"Smoke testing",hint:"First check after a deploy",def:"A quick, shallow set of tests run after a build to confirm the most critical features are working before deeper testing begins.",ex:"\"Before running full regression, I always run a smoke suite to validate the build is stable enough to test.\""},
  {cat:"Testing Types",term:"Sanity testing",hint:"Narrow, focused check",def:"Focused testing on a specific area after a bug fix or minor change, to confirm the fix works without testing the whole system.",ex:"\"After a developer fixes a bug, I run a sanity check targeting exactly that module before closing the ticket.\""},
  {cat:"Testing Types",term:"UI testing",hint:"You test web apps visually",def:"Validation of the user interface — layout, interactions, and visual elements — to ensure they behave as expected.",ex:"\"I use Playwright and Cypress to automate UI tests for the web applications I work on.\""},
  {cat:"Testing Types",term:"API testing",hint:"You use Postman for this",def:"Testing application programming interfaces directly to verify correctness, performance, and security of backend endpoints.",ex:"\"I use Postman and GraphiQL to perform comprehensive API testing, validating request/response contracts.\""},
  {cat:"Testing Types",term:"Manual testing",hint:"You do this alongside automation",def:"Human-executed testing where a tester interacts with the software directly, without scripted automation tools.",ex:"\"I plan and execute manual tests for edge cases and exploratory scenarios that automation doesn't cover.\""},
  {cat:"Testing Types",term:"Exploratory testing",hint:"Finding what wasn't specified",def:"Unscripted, simultaneous learning, test design, and test execution where the tester actively explores the system.",ex:"\"I use exploratory testing to find defects in complex business logic that formal test cases might miss.\""},
  {cat:"Testing Types",term:"Acceptance testing",hint:"Linked to user stories",def:"Testing to verify that a system meets the defined acceptance criteria agreed upon by stakeholders.",ex:"\"I work with PMs to define acceptance criteria upfront, then validate each story passes before it's marked done.\""},
  {cat:"Automation",term:"Test automation",hint:"Your core strength",def:"Using software tools to execute tests automatically, reducing manual effort and enabling faster, repeatable validation.",ex:"\"I've built automation frameworks from scratch at both Bridge UFSC and Paradigma using Cypress and Playwright.\""},
  {cat:"Automation",term:"Playwright",hint:"Current primary tool",def:"An open-source framework by Microsoft for automating web browsers, supporting Chromium, Firefox, and WebKit with TypeScript/JavaScript.",ex:"\"At Paradigma, I use Playwright with TypeScript to build robust E2E suites for the energy sector platform.\""},
  {cat:"Automation",term:"Cypress",hint:"Used at Bridge UFSC",def:"A JavaScript-based end-to-end testing framework that runs directly in the browser, known for fast feedback and easy debugging.",ex:"\"At Bridge UFSC, I developed and maintained Cypress test scenarios for high-criticality web applications.\""},
  {cat:"Automation",term:"Selenium",hint:"Used for process automation",def:"A widely-used open-source framework for automating web browsers, commonly used for both UI testing and scraping.",ex:"\"I used Selenium with Python at Camerge to automate internal processes for energy market clients.\""},
  {cat:"Automation",term:"Test suite",hint:"What you build and maintain",def:"A collection of related test cases grouped together to validate a specific feature, flow, or system component.",ex:"\"I design and maintain E2E test suites that cover the critical paths of our energy platform.\""},
  {cat:"Automation",term:"Test scenario",hint:"Each automated case",def:"A specific situation or user flow that is being validated in a test, describing what is being tested and why.",ex:"\"I write test scenarios based on acceptance criteria and edge cases identified during story refinement.\""},
  {cat:"Automation",term:"Test case",hint:"The individual unit",def:"A documented set of conditions, steps, and expected results used to determine if a specific feature works correctly.",ex:"\"Each test case I write maps to an acceptance criterion and includes clear preconditions and expected outcomes.\""},
  {cat:"Automation",term:"Framework",hint:"Playwright / Cypress architecture",def:"A structured set of guidelines, tools, and libraries that provide a foundation for building and organizing automated tests.",ex:"\"I built the automation framework at Bridge UFSC using Cypress and TypeScript following a page object model pattern.\""},
  {cat:"Automation",term:"Page Object Model (POM)",hint:"Common Playwright pattern",def:"A design pattern where each web page is represented as a class, centralizing element selectors and interactions for reuse.",ex:"\"I structure my Playwright tests using Page Object Model to keep selectors and logic organized and maintainable.\""},
  {cat:"Automation",term:"Test coverage",hint:"How complete your suite is",def:"The degree to which the test suite exercises the software's features, logic, and code paths.",ex:"\"I prioritize test coverage on high-risk business logic and critical user flows first.\""},
  {cat:"API & Backend",term:"Postman",hint:"Your API testing tool",def:"A platform for building and testing APIs, allowing you to send HTTP requests, inspect responses, and create automated API test collections.",ex:"\"I use Postman to test REST APIs at both Bridge UFSC and Paradigma, validating endpoints and response schemas.\""},
  {cat:"API & Backend",term:"GraphQL / GraphiQL",hint:"Used at Bridge UFSC",def:"GraphQL is a query language for APIs; GraphiQL is its browser-based IDE used to explore and test GraphQL endpoints interactively.",ex:"\"At Bridge UFSC, I tested GraphQL APIs using GraphiQL to validate queries, mutations, and data responses.\""},
  {cat:"API & Backend",term:"REST API",hint:"Standard backend communication",def:"Representational State Transfer — an architectural style for web services using HTTP methods (GET, POST, PUT, DELETE) to interact with resources.",ex:"\"I validate REST API endpoints using Postman, checking status codes, response bodies, and error handling.\""},
  {cat:"API & Backend",term:"SQL",hint:"Database validation",def:"Structured Query Language — used to query and manipulate relational databases to validate data integrity in testing.",ex:"\"I use SQL Management Studio to validate database state before and after test scenarios, ensuring data consistency.\""},
  {cat:"API & Backend",term:"Database validation",hint:"What you do with SQL",def:"Verifying that data is correctly stored, retrieved, and modified in the database as a result of application actions.",ex:"\"After executing E2E scenarios, I run SQL queries to confirm the correct data was persisted in the database.\""},
  {cat:"API & Backend",term:"Request / Response",hint:"Core API vocabulary",def:"A request is the message sent to an API endpoint; a response is what the server returns, including a status code and body.",ex:"\"I inspect request payloads and response bodies in Postman to validate API contracts match the spec.\""},
  {cat:"API & Backend",term:"Status code",hint:"200, 400, 500...",def:"HTTP numeric codes returned by a server to indicate the result of a request (e.g., 200 OK, 404 Not Found, 500 Server Error).",ex:"\"I assert on status codes in my API tests — a 201 for creation, 400 for bad input, 500 for server errors.\""},
  {cat:"API & Backend",term:"Payload",hint:"Data sent in a request",def:"The body of data sent with an API request or returned in a response, typically in JSON format.",ex:"\"I validate request payloads in Postman to ensure the correct data structure is sent to the backend.\""},
  {cat:"API & Backend",term:"Schema validation",hint:"Structure of the response",def:"Verifying that an API response matches a predefined structure — correct field names, types, and required properties.",ex:"\"I use schema validation in Postman to confirm the API response structure hasn't changed after a backend update.\""},
  {cat:"CI/CD & Tools",term:"CI/CD pipeline",hint:"You integrate tests here",def:"Continuous Integration / Continuous Delivery — an automated workflow that builds, tests, and deploys code changes frequently.",ex:"\"I collaborate on integrating our Playwright test suite into the Azure DevOps CI/CD pipeline to run on every PR.\""},
  {cat:"CI/CD & Tools",term:"Azure DevOps",hint:"Your CI/CD platform",def:"Microsoft's platform for DevOps practices — includes pipelines, repos, boards, and artifact management.",ex:"\"I use Azure DevOps to configure test stages in the pipeline that block deployments when critical tests fail.\""},
  {cat:"CI/CD & Tools",term:"Pipeline",hint:"Automated sequence of steps",def:"An automated sequence of steps (build, test, deploy) that runs when code is pushed, ensuring changes are validated before release.",ex:"\"Our pipeline runs the full E2E suite on every pull request, so regressions are caught before merging.\""},
  {cat:"CI/CD & Tools",term:"Git",hint:"Version control you use daily",def:"A distributed version control system for tracking changes in code, enabling collaboration and rollback.",ex:"\"I use Git to version my test code, manage branches for feature tests, and review test changes via pull requests.\""},
  {cat:"CI/CD & Tools",term:"Pull request (PR)",hint:"Code review workflow",def:"A request to merge code from one branch to another, typically reviewed by teammates before integration.",ex:"\"Our CI triggers the test suite on every pull request, so tests serve as a gate before code hits main.\""},
  {cat:"CI/CD & Tools",term:"Docker",hint:"Used at Bridge UFSC",def:"A platform for containerizing applications, ensuring consistent environments across development, testing, and production.",ex:"\"At Bridge UFSC, I ran test environments in Docker containers to ensure consistency across our local and CI environments.\""},
  {cat:"CI/CD & Tools",term:"TypeScript",hint:"Your primary language for tests",def:"A statically-typed superset of JavaScript that adds type safety, improving maintainability of large test codebases.",ex:"\"I write all my Playwright and Cypress tests in TypeScript for better type safety and IDE autocompletion.\""},
  {cat:"CI/CD & Tools",term:"BDD (Behavior-Driven Development)",hint:"On your current tech stack",def:"A development approach where tests are written in plain language (Given/When/Then) that both technical and non-technical stakeholders can understand.",ex:"\"I write BDD-style scenarios so that PMs and developers can read and validate test logic without knowing TypeScript.\""},
  {cat:"CI/CD & Tools",term:"Gherkin / Given-When-Then",hint:"BDD syntax",def:"The syntax used in BDD to write human-readable test scenarios: Given (context), When (action), Then (expected outcome).",ex:"\"Given a logged-in user, When they submit a valid form, Then the database should contain the new record.\""},
  {cat:"CI/CD & Tools",term:"Release cycle",hint:"You help accelerate it",def:"The process and timeline of delivering a new version of software from development to production.",ex:"\"Integrating our tests into CI/CD reduced manual verification time and accelerated our release cycles significantly.\""},
  {cat:"Bug & Process",term:"Bug report",hint:"You write these objectively",def:"A documented record of a defect, including steps to reproduce, expected vs. actual results, environment, and severity.",ex:"\"I document bugs with clear reproduction steps and evidence, making it easy for developers to investigate and fix quickly.\""},
  {cat:"Bug & Process",term:"Defect",hint:"Formal word for bug",def:"Any deviation from the expected behavior or requirement — used interchangeably with 'bug' in formal QA contexts.",ex:"\"I track defects in our project management tool, linking each to the test case and acceptance criterion it violates.\""},
  {cat:"Bug & Process",term:"Severity",hint:"Impact level of a bug",def:"How much a defect impacts the system — ranging from critical (system crash) to low (cosmetic issue).",ex:"\"I classify defects by severity: a broken payment flow is critical, a misaligned button is low severity.\""},
  {cat:"Bug & Process",term:"Priority",hint:"When to fix the bug",def:"How urgently a defect needs to be fixed, which may differ from severity depending on business context.",ex:"\"A high-severity bug in a rarely-used flow might have lower priority than a low-severity bug on the checkout page.\""},
  {cat:"Bug & Process",term:"Root cause",hint:"Why the bug happened",def:"The underlying reason a defect occurred, identified through investigation to prevent recurrence.",ex:"\"When I find a recurring defect, I dig into the root cause so we can fix the process, not just the symptom.\""},
  {cat:"Bug & Process",term:"Steps to reproduce",hint:"Key part of a bug report",def:"A numbered list of actions a developer can follow to reliably trigger a defect.",ex:"\"I always include precise steps to reproduce in every bug report — without them, developers waste time guessing.\""},
  {cat:"Bug & Process",term:"Expected vs. actual result",hint:"Core of every test assertion",def:"Expected: what the system should do. Actual: what it did. The gap between these defines a defect.",ex:"\"My test assertions always compare expected vs. actual: 'Expected status 200, got 500' is a clear failure message.\""},
  {cat:"Bug & Process",term:"Shift-left testing",hint:"You promote this culture",def:"A practice of involving QA earlier in the development cycle — during requirements and design — to catch issues sooner.",ex:"\"I promote shift-left quality culture by joining story refinement sessions and raising concerns before code is written.\""},
  {cat:"Bug & Process",term:"Test environment",hint:"Where you run tests",def:"The specific configuration of hardware, software, and data in which tests are executed (dev, staging, production).",ex:"\"I maintain separate test environments to isolate test data and avoid interference between test runs.\""},
  {cat:"Bug & Process",term:"Test data",hint:"Input data for your tests",def:"The specific input values used in test execution, which must be controlled and repeatable for reliable results.",ex:"\"I manage test data carefully in our energy platform — bad test data leads to false positives in validation tests.\""},
  {cat:"Bug & Process",term:"Flaky test",hint:"Intermittent failure",def:"A test that sometimes passes and sometimes fails without any code change, usually due to timing issues or unstable test data.",ex:"\"I refactored several flaky Playwright tests by adding proper wait conditions instead of hardcoded timeouts.\""},
  {cat:"Concepts",term:"SDLC (Software Development Lifecycle)",hint:"You work across all phases",def:"The process of planning, designing, building, testing, and deploying software in a structured way.",ex:"\"I collaborate with PMs and devs across the full SDLC to ensure quality is built in from the start.\""},
  {cat:"Concepts",term:"Acceptance criteria",hint:"You help define these",def:"Specific, predefined conditions that a feature must satisfy to be accepted by the product owner or stakeholder.",ex:"\"I work with PMs to write clear acceptance criteria before development starts, which then drive my test cases.\""},
  {cat:"Concepts",term:"Test plan",hint:"Strategic testing document",def:"A document describing the scope, approach, resources, and schedule for testing activities in a project.",ex:"\"I create test plans that outline which features will be tested, what types of tests will run, and the exit criteria.\""},
  {cat:"Concepts",term:"Test strategy",hint:"Higher-level approach",def:"A high-level document defining the overall approach to testing for a project — what to test, how, and with which tools.",ex:"\"Our test strategy prioritizes E2E automation for critical paths and manual exploratory testing for edge cases.\""},
  {cat:"Concepts",term:"Risk-based testing",hint:"Prioritizing what matters most",def:"An approach where testing effort is focused on areas with the highest probability and impact of failure.",ex:"\"In high-stakes energy systems, I apply risk-based testing — the payment and data calculation modules get the most coverage.\""},
  {cat:"Concepts",term:"Quality assurance (QA)",hint:"Your job title",def:"A systematic process of ensuring that software meets defined quality standards throughout development, not just at the end.",ex:"\"My role is to build quality in from the start, not just catch bugs at the end of the cycle.\""},
  {cat:"Concepts",term:"Quality control (QC)",hint:"Different from QA",def:"The operational techniques used to fulfill quality requirements — the actual execution of tests and inspections.",ex:"\"While QA is about the process, QC is about the execution — running tests and validating outputs directly.\""},
  {cat:"Concepts",term:"Test automation ROI",hint:"Why automation pays off",def:"The return on investment from automating tests — saving time on repetitive manual work and enabling faster releases.",ex:"\"Our Playwright suite reduced regression testing from 2 days to 30 minutes, giving the team faster deployment confidence.\""},
  {cat:"Concepts",term:"False positive",hint:"Test says fail but it's fine",def:"A test that reports a failure when the software is actually working correctly — often caused by bad test data or flaky assertions.",ex:"\"I monitor test results for false positives and root them out to keep our suite trustworthy.\""},
  {cat:"Concepts",term:"False negative",hint:"Worse than false positive",def:"A test that passes when there is actually a defect — the most dangerous outcome in testing.",ex:"\"False negatives are more dangerous than false positives — I review coverage gaps regularly to minimize them.\""},
  {cat:"Concepts",term:"High-criticality system",hint:"Your current environment",def:"A software system where failures have serious consequences — financial loss, safety risk, or major business disruption.",ex:"\"I work on high-criticality energy sector software where a bug in billing logic can have serious financial consequences.\""},
  {cat:"Concepts",term:"SaaS (Software as a Service)",hint:"Your current product type",def:"Cloud-delivered software accessed via a browser or API rather than installed locally, usually with complex multi-tenant business logic.",ex:"\"I test complex SaaS business logic in high-stakes environments at Paradigma, where data accuracy is non-negotiable.\""},
  {cat:"Concepts",term:"Scalability",hint:"Used in your resume highlights",def:"The ability of a system to handle increasing load or users without degradation in performance or reliability.",ex:"\"Our automated test suite is designed for scalability — new test scenarios can be added without refactoring the core framework.\""},
  {cat:"Collaboration",term:"Cross-functional team",hint:"PMs, devs, designers",def:"A team composed of members from different disciplines (QA, dev, design, product) working together toward a shared goal.",ex:"\"I collaborate closely with PMs, designers, and developers to align on quality throughout the development process.\""},
  {cat:"Collaboration",term:"Scrum",hint:"Agile framework you work in",def:"An agile framework using short, fixed sprints with daily standups, sprint planning, review, and retrospective ceremonies.",ex:"\"I work in Scrum environments where I join sprint planning to estimate testing effort and flag risk areas early.\""},
  {cat:"Collaboration",term:"Kanban",hint:"Also in your experience",def:"An agile method that visualizes work on a board with columns (To Do / In Progress / Done) to optimize flow and limit WIP.",ex:"\"In Kanban environments, I track testing tasks on the board and flag blockers to keep the flow moving.\""},
  {cat:"Collaboration",term:"Sprint",hint:"Agile iteration unit",def:"A time-boxed period (usually 1–2 weeks) in Scrum during which a specific set of work is completed and reviewed.",ex:"\"Every sprint, I plan which test cases to automate, which to run manually, and what regression to prioritize.\""},
  {cat:"Collaboration",term:"User story",hint:"You refine these with the team",def:"A short description of a feature from the end-user's perspective, following the format: 'As a [user], I want [goal] so that [reason].'",ex:"\"I participate in user story refinement to identify testing implications and missing acceptance criteria before development starts.\""},
  {cat:"Collaboration",term:"Stakeholder",hint:"Who you ultimately test for",def:"Anyone with an interest in the project's outcome — product owners, clients, developers, managers, or end users.",ex:"\"I communicate test results clearly to stakeholders, translating technical findings into business impact they can understand.\""},
  {cat:"Collaboration",term:"Developer handoff",hint:"When QA gets involved",def:"The moment when a feature is passed from developers to QA for testing, ideally with documentation and a working build.",ex:"\"I aim to get involved before developer handoff — reviewing code and requirements earlier reduces rework significantly.\""},
  {cat:"Collaboration",term:"Code review",hint:"QA perspective on PRs",def:"The practice of teammates reviewing each other's code for bugs, style issues, and logic errors before merging.",ex:"\"I sometimes review test code in PRs and advocate for testable application code during development reviews.\""},
  {cat:"Collaboration",term:"Retrospective",hint:"Agile improvement ceremony",def:"A ceremony at the end of a sprint where the team reflects on what went well, what didn't, and how to improve.",ex:"\"In retrospectives, I raise quality metrics — defect escape rate, flaky tests — to drive process improvements.\""},
  {cat:"Your Tech Stack",term:"TypeScript (for testing)",hint:"Your main test language",def:"Statically-typed JavaScript used to write reliable, maintainable test automation with compile-time error checking.",ex:"\"I use TypeScript in all my test projects for better type safety and to catch errors before running the tests.\""},
  {cat:"Your Tech Stack",term:"Java (in test context)",hint:"Used at Bridge UFSC",def:"An object-oriented language sometimes used in test automation frameworks, particularly with Selenium or REST Assured.",ex:"\"At Bridge UFSC, I worked with Java as part of the test toolchain alongside Cypress for certain backend validations.\""},
  {cat:"Your Tech Stack",term:"Python (automation scripting)",hint:"Used at Camerge",def:"A versatile scripting language used for test automation, data processing, and internal tooling.",ex:"\"At Camerge, I used Python with Selenium and PyAutoGUI to automate repetitive internal processes for energy clients.\""},
  {cat:"Your Tech Stack",term:"SQL Management Studio",hint:"Your DB validation tool",def:"Microsoft's GUI tool for querying and managing SQL Server databases, commonly used for data validation in QA.",ex:"\"I use SQL Management Studio to run validation queries against the database after test scenarios to confirm data integrity.\""},
  {cat:"Your Tech Stack",term:"Git branching",hint:"Test code organization",def:"Using branches in Git to develop and isolate changes — typically a branch per feature or test suite update.",ex:"\"I create feature branches for new test suites and merge via pull request after peer review.\""},
  {cat:"Your Tech Stack",term:"VBA (for automation)",hint:"Background from Camerge",def:"Visual Basic for Applications — a scripting language embedded in Microsoft Office tools, used for automating spreadsheet tasks.",ex:"\"At Camerge, I used VBA alongside Python to automate report generation for renewable energy clients.\""},
  {cat:"Your Tech Stack",term:"PyAutoGUI",hint:"Desktop automation Python lib",def:"A Python library for programmatically controlling the mouse and keyboard to automate GUI interactions.",ex:"\"I used PyAutoGUI at Camerge to automate repetitive desktop tasks that had no API access.\""},
  {cat:"Your Tech Stack",term:"Test assertion",hint:"Core of any automated test",def:"A statement in a test that verifies a specific condition is true — if false, the test fails.",ex:"\"Every test case ends with assertions: I verify the response code, the DOM state, and the database record.\""},
  {cat:"Your Tech Stack",term:"Locator / Selector",hint:"How Playwright finds elements",def:"A way to identify a specific element in the UI — by ID, CSS selector, XPath, or Playwright's built-in locators.",ex:"\"I prefer Playwright's role-based locators like getByRole() because they're more resilient to UI changes than XPath.\""},
  {cat:"Your Tech Stack",term:"Wait strategy",hint:"Avoiding flaky async tests",def:"Techniques to handle asynchronous behavior in tests — waiting for elements, network responses, or conditions rather than using fixed delays.",ex:"\"I replaced all hardcoded sleeps in our Playwright suite with proper wait conditions, eliminating most flaky test failures.\""}
];

var qaFilteredCards = [].concat(QA_CARDS);
var qaIndex = 0;
var qaFlipped = false;
var qaActiveCategory = "All";

function qaGetCatColor(cat) {
  var c = QA_CARDS_CATS[cat] || "#F1EFE8:#444441";
  var parts = c.split(":");
  return { bg: parts[0], text: parts[1] };
}

function qaRenderFilters() {
  var container = document.getElementById("qaFilters");
  var allCats = ["All"].concat(Object.keys(QA_CARDS_CATS));
  var html = "";
  for (var i = 0; i < allCats.length; i++) {
    var cat = allCats[i];
    var active = cat === qaActiveCategory ? "active" : "";
    html += '<button class="qa-filter-btn ' + active + '" data-cat="' + cat + '">' + cat + '</button>';
  }
  container.innerHTML = html;
  var btns = container.querySelectorAll(".qa-filter-btn");
  for (var j = 0; j < btns.length; j++) {
    btns[j].addEventListener("click", function() {
      var cat = this.getAttribute("data-cat");
      qaFilterCat(cat);
    });
  }
}

function qaFilterCat(cat) {
  qaActiveCategory = cat;
  qaFilteredCards = cat === "All" ? QA_CARDS.slice() : QA_CARDS.filter(function(c) { return c.cat === cat; });
  qaIndex = 0;
  qaFlipped = false;
  document.getElementById("qaCardInner").classList.remove("flipped");
  document.getElementById("qa-cats").textContent = cat === "All" ? "8" : "1";
  document.getElementById("qa-total").textContent = qaFilteredCards.length;
  qaRenderFilters();
  qaRenderCard();
}

function qaRenderCard() {
  if (!qaFilteredCards.length) return;
  var card = qaFilteredCards[qaIndex];
  var colors = qaGetCatColor(card.cat);
  
  document.getElementById("qaFrontBadge").style.background = colors.bg;
  document.getElementById("qaFrontBadge").style.color = colors.text;
  document.getElementById("qaFrontBadge").textContent = card.cat;
  
  document.getElementById("qaFrontTerm").textContent = card.term;
  document.getElementById("qaFrontHint").textContent = card.hint;
  
  document.getElementById("qaBackBadge").style.background = colors.bg;
  document.getElementById("qaBackBadge").style.color = colors.text;
  document.getElementById("qaBackBadge").textContent = card.cat;
  
  document.getElementById("qaBackDef").textContent = card.def;
  document.getElementById("qaBackEx").textContent = card.ex;
  
  var pct = Math.round(((qaIndex + 1) / qaFilteredCards.length) * 100);
  document.getElementById("qaProgFill").style.width = pct + "%";
  document.getElementById("qa-progress").textContent = (qaIndex + 1) + "/" + qaFilteredCards.length;
}

function qaFlipCard() {
  qaFlipped = !qaFlipped;
  document.getElementById("qaCardInner").classList.toggle("flipped", qaFlipped);
}

function qaNext() {
  qaIndex = (qaIndex + 1) % qaFilteredCards.length;
  qaFlipped = false;
  document.getElementById("qaCardInner").classList.remove("flipped");
  qaRenderCard();
}

function qaPrev() {
  qaIndex = (qaIndex - 1 + qaFilteredCards.length) % qaFilteredCards.length;
  qaFlipped = false;
  document.getElementById("qaCardInner").classList.remove("flipped");
  qaRenderCard();
}

function qaShuffle() {
  for (var i = qaFilteredCards.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var temp = qaFilteredCards[i];
    qaFilteredCards[i] = qaFilteredCards[j];
    qaFilteredCards[j] = temp;
  }
  qaIndex = 0;
  qaFlipped = false;
  document.getElementById("qaCardInner").classList.remove("flipped");
  qaRenderCard();
}

function qaExportCSV() {
  var rows = ["Front,Back,Example,Category"];
  for (var i = 0; i < QA_CARDS.length; i++) {
    var c = QA_CARDS[i];
    var esc = function(s) { return '"' + s.replace(/"/g, '""') + '"'; };
    rows.push([esc(c.term), esc(c.def), esc(c.ex), esc(c.cat)].join(","));
  }
  var blob = new Blob([rows.join("\n")], { type: "text/csv" });
  var url = URL.createObjectURL(blob);
  var a = document.createElement("a");
  a.href = url;
  a.download = "matheus_qa_anki.csv";
  a.click();
  URL.revokeObjectURL(url);
}

// Tab navigation
var tabBtns = document.querySelectorAll(".tab-btn");
for (var k = 0; k < tabBtns.length; k++) {
  tabBtns[k].addEventListener("click", function() {
    var tabName = this.getAttribute("data-tab");
    for (var m = 0; m < tabBtns.length; m++) {
      tabBtns[m].classList.remove("active");
    }
    this.classList.add("active");
    document.getElementById("vocab-tab").style.display = tabName === "vocab" ? "flex" : "none";
    document.getElementById("qa-tab").style.display = tabName === "qa" ? "block" : "none";
  });
}

// QA Flashcard event listeners
document.getElementById("qaFlashcard").addEventListener("click", qaFlipCard);
document.getElementById("qaPrevBtn").addEventListener("click", qaPrev);
document.getElementById("qaNextBtn").addEventListener("click", qaNext);
document.getElementById("qaShuffleBtn").addEventListener("click", qaShuffle);
document.getElementById("qaExportBtn").addEventListener("click", qaExportCSV);

// Initialize QA Flashcards
qaRenderFilters();
qaRenderCard();

// ── Boot ──────────────────────────────────
if (apiKey) { closeModal(); newRound(); } else { openModal(); }
updateFabCount();
