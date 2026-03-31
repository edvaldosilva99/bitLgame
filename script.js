// ===================================================
//  EDUGAME — Lógica Principal do Jogo
//  Matemática · Ensino Fundamental Anos Finais
// ===================================================

// =================================================
//  ESTADO GLOBAL DO JOGO
//  Altere aqui os valores iniciais do jogador
// =================================================
const state = {
  xp: 120,
  lives: 5,
  streak: 3,
  currentQ: 0,
  correctCount: 0,
  startTime: null,
  selectedAnswer: null,
  answered: false,
  completedLessons: [0, 1],   // IDs das lições já concluídas
  activeLesson: 2,            // ID da lição atual desbloqueada
  accSettings: {
    tts: false,
    dyslexia: false,
    large: false,
    contrast: false,
    noanim: false,
  },
};

// =================================================
//  MAPA DE LIÇÕES
//  Adicione ou remova lições aqui
// =================================================
const lessons = [
  { id: 0, label: 'Números Inteiros', icon: '🔢', stars: 3 },
  { id: 1, label: 'Frações',          icon: '½',  stars: 2 },
  { id: 2, label: 'Decimais',         icon: '0,5', stars: 0 },
  { id: 3, label: 'Porcentagem',      icon: '%',  stars: 0 },
  { id: 4, label: 'Álgebra Básica',   icon: 'x',  stars: 0 },
  { id: 5, label: 'Equações',         icon: '=',  stars: 0 },
  { id: 6, label: 'Geometria',        icon: '📐', stars: 0 },
];

// =================================================
//  BANCO DE QUESTÕES
//  Adicione novas questões seguindo os tipos:
//  'multiple' | 'fill' | 'pairs'
// =================================================
const questions = [
  {
    type: 'multiple',
    typeLabel: 'Escolha a resposta correta',
    text: 'Qual é o resultado de 3,5 × 4?',
    context: '💡 Multiplique o número decimal normalmente.',
    options: ['12', '14', '13,5', '16'],
    correct: 1,   // índice da opção correta (começa em 0)
    explanation: '3,5 × 4 = 14. Pense assim: 3×4=12 e 0,5×4=2, então 12+2=14!',
  },
  {
    type: 'fill',
    typeLabel: 'Complete a sentença',
    text: 'O número 0,75 é igual a ___% (por cento).',
    answer: '75',
    chips: ['75', '7,5', '750', '0,75'],
    explanation: '0,75 × 100 = 75%. Para converter decimal em porcentagem, multiplique por 100!',
  },
  {
    type: 'multiple',
    typeLabel: 'Escolha a resposta correta',
    text: 'Uma pizza foi dividida em 8 partes iguais. João comeu 3 pedaços. Que fração da pizza João comeu?',
    context: '🍕 Pense: partes comidas ÷ total de partes.',
    options: ['3/5', '8/3', '3/8', '5/8'],
    correct: 2,
    explanation: 'João comeu 3 de 8 partes = 3/8. O numerador são as partes comidas e o denominador o total!',
  },
  {
    type: 'pairs',
    typeLabel: 'Conecte os pares',
    text: 'Conecte cada fração ao seu decimal equivalente:',
    pairs: [
      { left: '1/2', right: '0,5'  },
      { left: '1/4', right: '0,25' },
      { left: '3/4', right: '0,75' },
      { left: '1/5', right: '0,2'  },
    ],
    explanation: 'Divida o numerador pelo denominador para obter o decimal equivalente!',
  },
  {
    type: 'multiple',
    typeLabel: 'Resolva o problema',
    text: 'Uma loja está com 20% de desconto. Um tênis custa R$ 150,00. Quanto você vai pagar?',
    context: '💰 Calcule o desconto e subtraia do preço original.',
    options: ['R$ 130,00', 'R$ 120,00', 'R$ 125,00', 'R$ 110,00'],
    correct: 1,
    explanation: '20% de 150 = 30. Então: 150 - 30 = R$120,00. Ótimo negócio!',
  },
  {
    type: 'fill',
    typeLabel: 'Complete o cálculo',
    text: 'Se x + 7 = 15, então x = ___.',
    answer: '8',
    chips: ['8', '22', '7', '15'],
    explanation: 'Para encontrar x, subtraia 7 dos dois lados: 15 - 7 = 8. Então x = 8!',
  },
];

// =================================================
//  NAVEGAÇÃO ENTRE TELAS
// =================================================
function goTo(screen) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(screen).classList.add('active');
  if (screen === 'map') renderMap();
}

// =================================================
//  HOME — Estrelas animadas de fundo
// =================================================
function initStars() {
  const canvas = document.getElementById('starsCanvas');
  if (!canvas) return;
  for (let i = 0; i < 60; i++) {
    const star = document.createElement('div');
    star.className = 'star';
    const size = Math.random() * 3 + 1;
    star.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      left: ${Math.random() * 100}%;
      top: ${Math.random() * 100}%;
      animation-delay: ${Math.random() * 3}s;
      animation-duration: ${2 + Math.random() * 3}s;
    `;
    canvas.appendChild(star);
  }
}

// =================================================
//  MAPA — Renderização da trilha de lições
// =================================================
function renderMap() {
  document.getElementById('xpVal').textContent    = state.xp;
  document.getElementById('livesMapVal').textContent = state.lives;
  document.getElementById('streakVal').textContent   = state.streak;

  const trail = document.getElementById('lessonsTrail');
  trail.innerHTML = '';

  lessons.forEach((lesson, i) => {
    const isCompleted = state.completedLessons.includes(i);
    const isActive    = i === state.activeLesson;
    const isLocked    = !isCompleted && !isActive;

    const node = document.createElement('div');
    node.className = `lesson-node ${isCompleted ? 'completed' : ''} ${isActive ? 'active' : ''}`;

    const icon = isCompleted ? '✓' : isLocked ? '🔒' : lesson.icon;

    let starsHtml = '';
    if (isCompleted) {
      for (let s = 0; s < 3; s++) {
        starsHtml += `<span class="lesson-star">${s < lesson.stars ? '⭐' : '☆'}</span>`;
      }
    }

    node.innerHTML = `
      <button
        class="lesson-btn ${isCompleted ? 'completed' : isActive ? 'active' : 'locked'}"
        onclick="${isActive ? 'startLesson()' : ''}"
        ${isLocked ? 'disabled' : ''}
      >${icon}</button>
      <div class="lesson-label">${lesson.label}</div>
      ${starsHtml ? `<div class="lesson-stars">${starsHtml}</div>` : ''}
    `;
    trail.appendChild(node);
  });
}

// =================================================
//  LIÇÃO — Iniciar e renderizar questão
// =================================================
function startLesson() {
  state.currentQ     = 0;
  state.correctCount = 0;
  state.startTime    = Date.now();
  state.answered     = false;
  state.selectedAnswer = null;

  goTo('lesson');
  renderQuestion();
}

function renderQuestion() {
  const q        = questions[state.currentQ];
  const progress = (state.currentQ / questions.length) * 100;

  document.getElementById('progressBar').style.width = progress + '%';

  // Atualiza corações
  const livesDisplay = document.getElementById('livesDisplay');
  livesDisplay.innerHTML = '';
  for (let i = 0; i < 5; i++) {
    const h = document.createElement('span');
    h.className = 'heart' + (i >= state.lives ? ' lost' : '');
    h.textContent = '❤️';
    livesDisplay.appendChild(h);
  }

  // Reseta UI
  const feedback = document.getElementById('feedbackPanel');
  feedback.className = 'feedback-panel';
  document.getElementById('checkBtnWrap').style.display = 'block';

  const checkBtn = document.getElementById('checkBtn');
  checkBtn.disabled   = true;
  checkBtn.className  = 'btn-check ready';
  checkBtn.textContent = 'VERIFICAR';

  state.answered       = false;
  state.selectedAnswer = null;

  // Renderiza conteúdo
  const area = document.getElementById('questionArea');
  area.innerHTML = '';

  const label = document.createElement('div');
  label.className = 'question-type-label';
  label.textContent = q.typeLabel;
  area.appendChild(label);

  if      (q.type === 'multiple') renderMultiple(q, area);
  else if (q.type === 'fill')     renderFill(q, area);
  else if (q.type === 'pairs')    renderPairs(q, area);

  if (state.accSettings.tts) speakText(q.text);
}

// =================================================
//  QUESTÃO — Múltipla Escolha
// =================================================
function renderMultiple(q, area) {
  const title = document.createElement('div');
  title.className   = 'question-text';
  title.textContent = q.text;
  area.appendChild(title);

  if (q.context) {
    const ctx = document.createElement('div');
    ctx.className   = 'question-context';
    ctx.textContent = q.context;
    area.appendChild(ctx);
  }

  const grid = document.createElement('div');
  grid.className = 'options-grid';

  q.options.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className   = 'option-btn';
    btn.textContent = opt;
    btn.onclick     = () => selectOption(i, grid, q);
    grid.appendChild(btn);
  });

  area.appendChild(grid);
}

function selectOption(i, grid) {
  if (state.answered) return;
  state.selectedAnswer = i;
  grid.querySelectorAll('.option-btn').forEach((b, idx) => {
    b.classList.toggle('selected', idx === i);
  });
  document.getElementById('checkBtn').disabled = false;
}

// =================================================
//  QUESTÃO — Preencha a Lacuna
// =================================================
function renderFill(q, area) {
  const title = document.createElement('div');
  title.className = 'question-text';
  title.innerHTML = q.text.replace(
    '___',
    '<input class="blank-input" id="blankInput" type="text" placeholder="?" maxlength="6" oninput="onBlankInput(this)">'
  );
  area.appendChild(title);

  const bankLabel = document.createElement('div');
  bankLabel.style.cssText = 'font-size:13px;font-weight:700;color:var(--gray);margin-bottom:10px;text-transform:uppercase;letter-spacing:1px;';
  bankLabel.textContent   = 'Banco de palavras:';
  area.appendChild(bankLabel);

  const bank = document.createElement('div');
  bank.className = 'word-bank';

  q.chips.forEach(chip => {
    const btn = document.createElement('button');
    btn.className   = 'word-chip';
    btn.textContent = chip;
    btn.onclick     = () => {
      const input = document.getElementById('blankInput');
      if (!input) return;
      input.value = chip;
      state.selectedAnswer = chip;
      document.getElementById('checkBtn').disabled = false;
    };
    bank.appendChild(btn);
  });

  area.appendChild(bank);
}

function onBlankInput(el) {
  state.selectedAnswer = el.value;
  document.getElementById('checkBtn').disabled = el.value.trim() === '';
}

// =================================================
//  QUESTÃO — Conectar Pares
// =================================================
function renderPairs(q, area) {
  const title = document.createElement('div');
  title.className   = 'question-text';
  title.textContent = q.text;
  area.appendChild(title);

  const container = document.createElement('div');
  container.className = 'pairs-container';

  const leftCol  = document.createElement('div');
  leftCol.className  = 'pair-col';
  const rightCol = document.createElement('div');
  rightCol.className = 'pair-col';

  // Embaralha o lado direito
  const rights = [...q.pairs.map(p => p.right)].sort(() => Math.random() - 0.5);

  let selectedLeft  = null;
  let selectedRight = null;
  let matchedCount  = 0;
  const matched     = new Set();

  q.pairs.forEach((pair, i) => {
    const lb = document.createElement('button');
    lb.className      = 'pair-btn';
    lb.textContent    = pair.left;
    lb.dataset.leftIdx = i;
    lb.onclick        = () => {
      if (matched.has('L' + i)) return;
      leftCol.querySelectorAll('.pair-btn').forEach(b => b.classList.remove('selected-left'));
      lb.classList.add('selected-left');
      selectedLeft = i;
      tryMatch();
    };
    leftCol.appendChild(lb);
  });

  rights.forEach(r => {
    const rb = document.createElement('button');
    rb.className       = 'pair-btn';
    rb.textContent     = r;
    rb.dataset.rightVal = r;
    rb.onclick         = () => {
      if ([...matched].some(m => m === 'R' + r)) return;
      rightCol.querySelectorAll('.pair-btn').forEach(b => b.classList.remove('selected-right'));
      rb.classList.add('selected-right');
      selectedRight = r;
      tryMatch();
    };
    rightCol.appendChild(rb);
  });

  function tryMatch() {
    if (selectedLeft === null || selectedRight === null) return;

    const correctRight = q.pairs[selectedLeft].right;
    const lBtn = leftCol.children[selectedLeft];
    const rBtn = [...rightCol.querySelectorAll('.pair-btn')]
      .find(b => b.dataset.rightVal === selectedRight);

    if (correctRight === selectedRight) {
      lBtn.classList.remove('selected-left');
      lBtn.classList.add('matched');
      rBtn.classList.remove('selected-right');
      rBtn.classList.add('matched');
      matched.add('L' + selectedLeft);
      matched.add('R' + selectedRight);
      matchedCount++;

      if (matchedCount === q.pairs.length) {
        state.selectedAnswer = 'all_matched';
        document.getElementById('checkBtn').disabled = false;
      }
    } else {
      lBtn.classList.add('wrong-match');
      rBtn.classList.add('wrong-match');
      setTimeout(() => {
        lBtn.classList.remove('wrong-match', 'selected-left');
        rBtn.classList.remove('wrong-match', 'selected-right');
      }, 500);
    }

    selectedLeft  = null;
    selectedRight = null;
  }

  container.appendChild(leftCol);
  container.appendChild(rightCol);
  area.appendChild(container);
}

// =================================================
//  VERIFICAR RESPOSTA
// =================================================
function checkAnswer() {
  if (state.answered) return;
  state.answered = true;

  const q = questions[state.currentQ];
  let isCorrect = false;

  if (q.type === 'multiple') {
    isCorrect = state.selectedAnswer === q.correct;
    const grid = document.querySelector('.options-grid');
    grid.querySelectorAll('.option-btn').forEach((b, i) => {
      b.disabled = true;
      if (i === q.correct) b.classList.add('correct');
      else if (i === state.selectedAnswer && !isCorrect) b.classList.add('wrong');
    });

  } else if (q.type === 'fill') {
    isCorrect = String(state.selectedAnswer).trim() === String(q.answer).trim();
    const input = document.getElementById('blankInput');
    if (input) {
      input.disabled = true;
      input.style.borderBottomColor = isCorrect ? 'var(--green)' : 'var(--red)';
      input.style.color             = isCorrect ? 'var(--green-dark)' : 'var(--red)';
    }

  } else if (q.type === 'pairs') {
    isCorrect = state.selectedAnswer === 'all_matched';
  }

  // Esconde botão de verificar
  document.getElementById('checkBtnWrap').style.display = 'none';

  // Exibe feedback
  const feedback = document.getElementById('feedbackPanel');
  const fbTitle  = document.getElementById('feedbackTitle');
  const fbText   = document.getElementById('feedbackText');
  const nextBtn  = document.getElementById('nextBtn');

  if (isCorrect) {
    state.correctCount++;
    state.xp += 10;

    feedback.className  = 'feedback-panel correct';
    const msg           = getPositiveFeedback();
    fbTitle.textContent = msg;
    fbText.textContent  = q.explanation;
    nextBtn.className   = 'btn-check next';
    nextBtn.textContent = 'CONTINUAR';

    showXPPopup('+10 XP');
    if (!state.accSettings.noanim) launchConfetti();
    if (state.accSettings.tts)     speakText(msg + '. ' + q.explanation);

  } else {
    state.lives = Math.max(0, state.lives - 1);

    feedback.className  = 'feedback-panel wrong';
    fbTitle.textContent = '❌ Ops! Tente novamente.';
    fbText.textContent  = q.explanation;
    nextBtn.className   = 'btn-check next-wrong';
    nextBtn.textContent = 'CONTINUAR';

    if (state.accSettings.tts) speakText('Ops! ' + q.explanation);
  }

  document.getElementById('xpVal').textContent = state.xp;
}

function getPositiveFeedback() {
  const msgs = ['✅ Correto!', '🎉 Arrasou!', '⭐ Perfeito!', '🔥 Incrível!', '💪 Muito bem!'];
  return msgs[Math.floor(Math.random() * msgs.length)];
}

// =================================================
//  PRÓXIMA QUESTÃO
// =================================================
function nextQuestion() {
  state.currentQ++;
  if (state.currentQ >= questions.length) showComplete();
  else renderQuestion();
}

// =================================================
//  TELA DE CONCLUSÃO
// =================================================
function showComplete() {
  const elapsed = Math.round((Date.now() - state.startTime) / 1000);
  const mins    = Math.floor(elapsed / 60);
  const secs    = elapsed % 60;
  const acc     = Math.round((state.correctCount / questions.length) * 100);
  const xpEarned = state.correctCount * 10 + (acc === 100 ? 20 : 0);

  document.getElementById('xpEarned').textContent  = '+' + xpEarned;
  document.getElementById('accPct').textContent    = acc + '%';
  document.getElementById('timeTaken').textContent = `${mins}:${secs.toString().padStart(2, '0')}`;

  // Estrelas por desempenho
  if (acc < 70) {
    document.getElementById('star2').textContent = '☆';
    document.getElementById('star3').textContent = '☆';
  } else if (acc < 100) {
    document.getElementById('star3').textContent = '☆';
  }

  // Avança trilha
  if (!state.completedLessons.includes(state.activeLesson)) {
    state.completedLessons.push(state.activeLesson);
    lessons[state.activeLesson].stars = acc === 100 ? 3 : acc >= 70 ? 2 : 1;
    state.activeLesson = Math.min(state.activeLesson + 1, lessons.length - 1);
  }

  state.xp += xpEarned;
  state.streak++;

  goTo('complete');
  if (!state.accSettings.noanim) setTimeout(() => launchConfetti(), 400);
}

// =================================================
//  FECHAR LIÇÃO
// =================================================
function confirmClose() {
  if (confirm('Sair da lição? Seu progresso será perdido.')) goTo('map');
}

// =================================================
//  XP POPUP
// =================================================
function showXPPopup(text) {
  const popup = document.createElement('div');
  popup.className   = 'xp-popup';
  popup.textContent = text;
  document.body.appendChild(popup);
  setTimeout(() => popup.remove(), 1600);
}

// =================================================
//  CONFETE
// =================================================
function launchConfetti() {
  const colors = ['#58cc02', '#ffc800', '#ff4b4b', '#1cb0f6', '#ce82ff', '#ff9600'];
  for (let i = 0; i < 50; i++) {
    setTimeout(() => {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.cssText = `
        left: ${Math.random() * 100}vw;
        top: 0;
        background: ${colors[Math.floor(Math.random() * colors.length)]};
        width: ${6 + Math.random() * 8}px;
        height: ${6 + Math.random() * 8}px;
        border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
        animation-duration: ${1.5 + Math.random() * 2}s;
        animation-delay: ${Math.random() * 0.5}s;
      `;
      document.body.appendChild(piece);
      setTimeout(() => piece.remove(), 3000);
    }, i * 30);
  }
}

// =================================================
//  ACESSIBILIDADE
// =================================================
function toggleAccMenu() {
  document.getElementById('accMenu').classList.toggle('open');
}

function toggleAcc(key) {
  state.accSettings[key] = !state.accSettings[key];
  const toggle = document.getElementById(key + '-toggle');
  toggle.classList.toggle('on', state.accSettings[key]);

  const body = document.body;
  if (key === 'dyslexia') body.classList.toggle('dyslexia',       state.accSettings.dyslexia);
  if (key === 'large')    body.classList.toggle('large-text',      state.accSettings.large);
  if (key === 'contrast') body.classList.toggle('high-contrast',   state.accSettings.contrast);
  if (key === 'noanim')   body.classList.toggle('no-animations',   state.accSettings.noanim);
}

// =================================================
//  TEXT-TO-SPEECH
// =================================================
function speakText(text) {
  if (!state.accSettings.tts) return;
  if (!('speechSynthesis' in window)) return;

  window.speechSynthesis.cancel();
  const utt  = new SpeechSynthesisUtterance(text);
  utt.lang   = 'pt-BR';
  utt.rate   = 0.9;
  window.speechSynthesis.speak(utt);
}

// =================================================
//  INICIALIZAÇÃO
// =================================================
initStars();
renderMap();
