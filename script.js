// ===== Menu mobile =====
const menuBtn = document.getElementById("menuBtn");
const nav = document.getElementById("nav");
menuBtn.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", open);
});
nav.querySelectorAll("a").forEach(a =>
  a.addEventListener("click", () => nav.classList.remove("open"))
);

// ===== Barra de progresso, botão topo e link ativo =====
const progress = document.getElementById("progress");
const toTop = document.getElementById("toTop");
const sections = document.querySelectorAll("section[id]");
const navLinks = nav.querySelectorAll("a");

window.addEventListener("scroll", () => {
  const h = document.documentElement;
  const pct = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100;
  progress.style.width = pct + "%";
  toTop.classList.toggle("show", h.scrollTop > 600);

  let current = "";
  sections.forEach(s => {
    if (h.scrollTop >= s.offsetTop - 120) current = s.id;
  });
  navLinks.forEach(a =>
    a.classList.toggle("active", a.getAttribute("href") === "#" + current)
  );
});
toTop.addEventListener("click", () => window.scrollTo({ top: 0 }));

// ===== Animação ao rolar =====
const revealEls = document.querySelectorAll(".card, .threat, .acc-item, .timeline li");
revealEls.forEach(el => el.classList.add("reveal"));
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add("visible");
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.1 });
revealEls.forEach(el => io.observe(el));

// ===== Contadores do hero =====
document.querySelectorAll(".stat-num").forEach(el => {
  const target = +el.dataset.target;
  let n = 0;
  const step = Math.max(1, Math.ceil(target / 40));
  const timer = setInterval(() => {
    n = Math.min(target, n + step);
    el.textContent = n;
    if (n === target) clearInterval(timer);
  }, 30);
});

// ===== Acordeão =====
document.querySelectorAll(".acc-head").forEach(head => {
  head.addEventListener("click", () => {
    const item = head.parentElement;
    const body = item.querySelector(".acc-body");
    const isOpen = item.classList.toggle("open");
    if (isOpen) {
      body.style.maxHeight = body.scrollHeight + "px";
    } else {
      body.style.maxHeight = body.scrollHeight + "px";
      body.offsetHeight; // força o navegador a recalcular antes de fechar
      body.style.maxHeight = "0px";
    }
  });
});
// Depois de abrir, libera a altura para o conteúdo nunca ficar cortado
document.querySelectorAll(".acc-body").forEach(body => {
  body.addEventListener("transitionend", () => {
    if (body.parentElement.classList.contains("open")) body.style.maxHeight = "none";
  });
});

// ===== Filtro por categoria =====
document.querySelectorAll(".chip").forEach(chip => {
  chip.addEventListener("click", () => {
    document.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
    chip.classList.add("active");
    const cat = chip.dataset.cat;
    document.querySelectorAll(".acc-item").forEach(item => {
      item.classList.toggle("hidden", cat !== "todas" && item.dataset.cat !== cat);
    });
  });
});

// ===== Verificador de senha =====
const COMMON = [
  "123456", "123456789", "12345678", "password", "senha", "senha123", "qwerty",
  "abc123", "111111", "123123", "admin", "admin123", "iloveyou", "brasil",
  "flamengo", "corinthians", "palmeiras", "102030", "mudar123", "welcome",
  "techproz", "password1", "000000", "1q2w3e4r", "qwerty123"
];
const SEQS = ["0123456789", "abcdefghijklmnopqrstuvwxyz", "qwertyuiop", "asdfghjkl", "zxcvbnm"];

function hasSequence(p) {
  const low = p.toLowerCase();
  for (const s of SEQS) {
    for (let i = 0; i <= s.length - 3; i++) {
      const chunk = s.slice(i, i + 3);
      const rev = chunk.split("").reverse().join("");
      if (low.includes(chunk) || low.includes(rev)) return true;
    }
  }
  return /(.)\1\1/.test(low); // 3 caracteres repetidos
}

function formatTime(seconds) {
  if (seconds < 1) return "instantaneamente";
  const units = [
    ["séculos", 3.15e9], ["anos", 3.15e7], ["meses", 2.6e6],
    ["dias", 86400], ["horas", 3600], ["minutos", 60], ["segundos", 1]
  ];
  for (const [name, s] of units) {
    if (seconds >= s) {
      const v = seconds / s;
      if (name === "séculos" && v > 1e6) return "mais tempo do que a idade do universo";
      return "cerca de " + Math.round(v).toLocaleString("pt-BR") + " " + name;
    }
  }
}

const pwd = document.getElementById("pwd");
const bar = document.getElementById("meterBar");
const label = document.getElementById("meterLabel");
const crack = document.getElementById("crackTime");
const checks = document.querySelectorAll("#checklist li");

function evaluate(p) {
  const rules = {
    len: p.length >= 12,
    lower: /[a-z]/.test(p),
    upper: /[A-Z]/.test(p) || (p.match(/[a-z]{3,}/gi) || []).length >= 3,
    num: /\d/.test(p),
    sym: /[^A-Za-z0-9]/.test(p),
    common: p.length > 0 && !COMMON.some(c => p.toLowerCase().includes(c)),
    seq: p.length > 0 && !hasSequence(p)
  };
  checks.forEach(li => li.classList.toggle("ok", !!rules[li.dataset.rule]));

  // Estimativa simples de entropia
  let pool = 0;
  if (/[a-z]/.test(p)) pool += 26;
  if (/[A-Z]/.test(p)) pool += 26;
  if (/\d/.test(p)) pool += 10;
  if (/[^A-Za-z0-9]/.test(p)) pool += 33;
  let bits = p.length * Math.log2(pool || 1);
  if (!rules.common) bits = Math.min(bits, 10);
  if (!rules.seq) bits *= 0.75;

  // Atacante offline fazendo 10 bilhões de tentativas por segundo
  const seconds = Math.pow(2, bits) / 1e10 / 2;

  let score, text, color;
  if (!p) { score = 0; text = "Aguardando…"; color = "transparent"; }
  else if (bits < 40) { score = 20; text = "Muito fraca"; color = "var(--danger)"; }
  else if (bits < 60) { score = 45; text = "Fraca"; color = "var(--warn)"; }
  else if (bits < 80 || !rules.len) { score = 70; text = "Razoável"; color = "#eab308"; }
  else { score = 100; text = "Forte, atende à política"; color = "var(--ok)"; }

  bar.style.width = score + "%";
  bar.style.background = color;
  label.textContent = text;
  label.style.color = p ? color : "";
  crack.textContent = p ? "Tempo estimado para quebrar por força bruta: " + formatTime(seconds) : "";
}

pwd.addEventListener("input", e => evaluate(e.target.value));

document.getElementById("togglePwd").addEventListener("click", e => {
  const show = pwd.type === "password";
  pwd.type = show ? "text" : "password";
  e.target.textContent = show ? "Ocultar" : "Mostrar";
});

// Gerador de frase-senha com números aleatórios seguros
const WORDS = [
  "cafe", "montanha", "azul", "janela", "trovao", "girassol", "piano", "farol",
  "cometa", "bambu", "tigre", "nuvem", "oceano", "lanterna", "cacto", "violino",
  "mochila", "pinguim", "vulcao", "ameixa", "bussola", "castelo", "orquidea",
  "relogio", "tapete", "zebra", "planeta", "foguete", "cristal", "jardim"
];
function rand(n) {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return a[0] % n;
}
document.getElementById("genBtn").addEventListener("click", () => {
  const parts = [];
  for (let i = 0; i < 4; i++) {
    let w = WORDS[rand(WORDS.length)];
    if (i === rand(4)) w = w[0].toUpperCase() + w.slice(1);
    parts.push(w);
  }
  const phrase = parts.join("-") + "-" + (10 + rand(90));
  pwd.type = "text";
  document.getElementById("togglePwd").textContent = "Ocultar";
  pwd.value = phrase;
  evaluate(phrase);
});

// ===== Quiz =====
const QUIZ = [
  {
    q: "Você recebe um e-mail do \"suporte de TI\" pedindo para confirmar sua senha num link. O que fazer?",
    o: ["Clicar e confirmar, porque é da TI", "Responder o e-mail com a senha", "Não clicar e reportar como phishing", "Encaminhar para colegas avisando"],
    a: 2,
    e: "A TI nunca pede sua senha. Use o botão \"Reportar phishing\" para que a equipe de segurança bloqueie a ameaça para todo mundo."
  },
  {
    q: "Seu celular mostra um pedido de aprovação de MFA, mas você não está tentando fazer login. O que isso indica?",
    o: ["Erro do sistema, pode aprovar", "Alguém pode ter sua senha. Negue e reporte", "Atualização automática", "Nada, é só ignorar para sempre"],
    a: 1,
    e: "Se chegou um pedido de MFA, alguém digitou sua senha correta. Negue, reporte e troque a senha."
  },
  {
    q: "Qual destas é a senha mais forte, segundo a política?",
    o: ["Senha@2024", "P@ssw0rd!", "girassol-Trovao-piano-farol-58", "12345678Ab!"],
    a: 2,
    e: "Tamanho é o que mais pesa. Uma frase-senha longa é mais forte e mais fácil de lembrar do que senhas curtas cheias de símbolos previsíveis."
  },
  {
    q: "Você achou um pendrive no estacionamento da empresa. O que faz?",
    o: ["Conecta no computador para descobrir o dono", "Entrega à equipe de segurança sem conectar", "Leva para casa", "Formata e usa"],
    a: 1,
    e: "Pendrives \"perdidos\" são uma técnica clássica para espalhar malware. Por isso as portas USB ficam bloqueadas e o dispositivo deve ir para a equipe de segurança."
  },
  {
    q: "Por que a política exige um backup imutável ou offline?",
    o: ["Para economizar espaço", "Porque o ransomware também tenta criptografar os backups conectados", "Porque é mais rápido de restaurar", "Por exigência estética"],
    a: 1,
    e: "Ransomware moderno procura e destrói backups acessíveis pela rede. Uma cópia imutável ou desconectada garante que a recuperação seja possível."
  }
];

const quizBox = document.getElementById("quizBox");
let qi = 0, score = 0;

function renderQuestion() {
  const item = QUIZ[qi];
  quizBox.innerHTML = `
    <p class="quiz-progress">Pergunta ${qi + 1} de ${QUIZ.length}</p>
    <p class="quiz-q">${item.q}</p>
    <div class="quiz-opts">
      ${item.o.map((opt, i) => `<button class="quiz-opt" data-i="${i}">${opt}</button>`).join("")}
    </div>
    <div id="quizFeedback"></div>`;
  quizBox.querySelectorAll(".quiz-opt").forEach(btn =>
    btn.addEventListener("click", () => answer(+btn.dataset.i))
  );
}

function answer(i) {
  const item = QUIZ[qi];
  const btns = quizBox.querySelectorAll(".quiz-opt");
  btns.forEach((b, idx) => {
    b.disabled = true;
    if (idx === item.a) b.classList.add("correct");
    else if (idx === i) b.classList.add("wrong");
  });
  if (i === item.a) score++;
  const last = qi === QUIZ.length - 1;
  document.getElementById("quizFeedback").innerHTML = `
    <p class="quiz-exp">${i === item.a ? "✅ Correto! " : "❌ Não exatamente. "}${item.e}</p>
    <button class="btn btn-primary small" id="nextQ">${last ? "Ver resultado" : "Próxima"}</button>`;
  document.getElementById("nextQ").addEventListener("click", () => {
    qi++;
    qi < QUIZ.length ? renderQuestion() : renderResult();
  });
}

function renderResult() {
  const msg = score === QUIZ.length ? "Excelente! Você é um verdadeiro sensor humano de segurança."
    : score >= 3 ? "Bom trabalho! Revise as diretrizes que errou."
    : "Vale a pena reler a política. A segurança começa por você.";
  quizBox.innerHTML = `
    <div class="quiz-result">
      <p class="big">${score}/${QUIZ.length}</p>
      <p>${msg}</p>
      <button class="btn btn-primary small" id="restart">Refazer quiz</button>
    </div>`;
  document.getElementById("restart").addEventListener("click", () => {
    qi = 0; score = 0; renderQuestion();
  });
}
renderQuestion();

// ===== Ano no rodapé =====
document.getElementById("year").textContent = new Date().getFullYear();
