/* ========================================================
   JOGO DA VELHA TÁTICO — GAME ENGINE
   ======================================================== */

// ===================== DOM ELEMENTS =====================
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

// Screens
const menuScreen  = $('#menuScreen');
const gameScreen  = $('#gameScreen');
const resultScreen = $('#resultScreen');

// Menu
const mode1pBtn      = $('#mode1p');
const mode2pBtn      = $('#mode2p');
const diffSection    = $('#difficultySection');
const nameXInput     = $('#nameX');
const nameOInput     = $('#nameO');
const nameOGroup     = $('#nameOGroup');
const startGameBtn   = $('#startGameBtn');

// Game
const board          = $('#board');
const cells          = $$('.cell');
const statusText     = $('#statusText');
const scoreXEl       = $('#scoreX');
const scoreOEl       = $('#scoreO');
const scoreTiesEl    = $('#scoreTies');
const labelXEl       = $('#labelX');
const labelOEl       = $('#labelO');
const scoreCardX     = $('#scoreCardX');
const scoreCardO     = $('#scoreCardO');
const resetBtn       = $('#resetBtn');
const resetScoreBtn  = $('#resetScoreBtn');
const backToMenuBtn  = $('#backToMenuBtn');
const seriesIndicator = $('#seriesIndicator');
const timerBarContainer = $('#timerBarContainer');
const timerBar       = $('#timerBar');
const timerText      = $('#timerText');
const historyList    = $('#historyList');
const strikeLineEl   = $('#strikeLineEl');

// Result
const trophyIcon     = $('#trophyIcon');
const resultTitle    = $('#resultTitle');
const resultSubtitle = $('#resultSubtitle');
const resultWinsX    = $('#resultWinsX');
const resultWinsO    = $('#resultWinsO');
const resultTies     = $('#resultTies');
const resultLabelX   = $('#resultLabelX');
const resultLabelO   = $('#resultLabelO');
const playAgainBtn   = $('#playAgainBtn');
const backMenuBtn    = $('#backMenuBtn');

// Toggles
const themeToggle = $('#themeToggle');
const themeIcon   = $('#themeIcon');
const soundToggle = $('#soundToggle');
const soundIcon   = $('#soundIcon');

// Confetti
const confettiCanvas = $('#confettiCanvas');
const confettiCtx    = confettiCanvas.getContext('2d');

// ===================== GAME STATE =====================
let gameState = {
    board: Array(9).fill(''),
    currentPlayer: 'X',
    gameActive: false,
    mode: '2p',         // '1p' or '2p'
    difficulty: 'easy',
    firstPlayer: 'X',
    nameX: 'Jogador X',
    nameO: 'Jogador O',
    seriesTotal: 0,     // 0 = freeplay, 3 = Bo3, 5 = Bo5
    seriesResults: [],
    scores: { X: 0, O: 0, Ties: 0 },
    history: [],
    timerLimit: 0,
    timerRemaining: 0,
    timerInterval: null,
    soundEnabled: true,
    darkTheme: true,
    matchNumber: 0,
};

// ===================== WINNING CONDITIONS =====================
const WIN_CONDITIONS = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6],
];



// ===================== AUDIO ENGINE (Web Audio API) =====================
let audioCtx = null;

function getAudioCtx() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    return audioCtx;
}

function playTone(freq, duration, type = 'sine', volume = 0.15) {
    if (!gameState.soundEnabled) return;
    try {
        const ctx = getAudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(volume, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + duration);
    } catch (e) { /* silent fail */ }
}

function sfxPlace()  { playTone(520, 0.1, 'sine', 0.12); }
function sfxWin()    {
    playTone(523, 0.15, 'sine', 0.12);
    setTimeout(() => playTone(659, 0.15, 'sine', 0.12), 120);
    setTimeout(() => playTone(784, 0.3, 'sine', 0.15), 240);
}
function sfxDraw()   { playTone(330, 0.25, 'triangle', 0.1); setTimeout(() => playTone(262, 0.4, 'triangle', 0.1), 200); }
function sfxClick()  { playTone(800, 0.05, 'sine', 0.08); }
function sfxError()  { playTone(200, 0.15, 'sawtooth', 0.06); }

// ===================== CONFETTI =====================
let confettiParticles = [];
let confettiAnimFrame = null;

function resizeConfetti() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
}

function spawnConfetti() {
    resizeConfetti();
    confettiParticles = [];

    const colors = ['#22d3ee', '#f472b6', '#fbbf24', '#34d399', '#a78bfa', '#fb923c'];

    for (let i = 0; i < 150; i++) {
        confettiParticles.push({
            x: Math.random() * confettiCanvas.width,
            y: Math.random() * confettiCanvas.height - confettiCanvas.height,
            w: Math.random() * 10 + 5,
            h: Math.random() * 6 + 3,
            color: colors[Math.floor(Math.random() * colors.length)],
            vx: (Math.random() - 0.5) * 4,
            vy: Math.random() * 4 + 2,
            rotation: Math.random() * 360,
            rotSpeed: (Math.random() - 0.5) * 10,
            opacity: 1,
        });
    }

    if (confettiAnimFrame) cancelAnimationFrame(confettiAnimFrame);
    animateConfetti();
}

function animateConfetti() {
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    let alive = false;

    confettiParticles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.06;
        p.rotation += p.rotSpeed;

        if (p.y > confettiCanvas.height + 20) {
            p.opacity -= 0.02;
        }
        if (p.opacity <= 0) return;
        alive = true;

        confettiCtx.save();
        confettiCtx.translate(p.x, p.y);
        confettiCtx.rotate((p.rotation * Math.PI) / 180);
        confettiCtx.globalAlpha = p.opacity;
        confettiCtx.fillStyle = p.color;
        confettiCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        confettiCtx.restore();
    });

    if (alive) {
        confettiAnimFrame = requestAnimationFrame(animateConfetti);
    } else {
        confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
}

// ===================== THEME =====================
function setTheme(dark) {
    gameState.darkTheme = dark;
    document.body.classList.toggle('light', !dark);
    themeIcon.textContent = dark ? '🌙' : '☀️';
    localStorage.setItem('ticTacToe_theme', dark ? 'dark' : 'light');
}

function loadTheme() {
    const saved = localStorage.getItem('ticTacToe_theme');
    setTheme(saved ? saved === 'dark' : true);
}

themeToggle.addEventListener('click', () => {
    sfxClick();
    setTheme(!gameState.darkTheme);
});

// ===================== SOUND =====================
function setSoundEnabled(enabled) {
    gameState.soundEnabled = enabled;
    soundIcon.textContent = enabled ? '🔊' : '🔇';
    localStorage.setItem('ticTacToe_sound', enabled ? 'on' : 'off');
}

function loadSound() {
    const saved = localStorage.getItem('ticTacToe_sound');
    setSoundEnabled(saved ? saved === 'on' : true);
}

soundToggle.addEventListener('click', () => {
    setSoundEnabled(!gameState.soundEnabled);
    if (gameState.soundEnabled) sfxClick();
});

// ===================== MENU LOGIC =====================
function setupMenuListeners() {
    // Mode buttons
    $$('.mode-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            sfxClick();
            $$('.mode-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            gameState.mode = btn.dataset.mode;

            if (gameState.mode === '1p') {
                diffSection.classList.remove('hidden');
                diffSection.classList.add('visible');
                nameOInput.placeholder = 'Computador';
            } else {
                diffSection.classList.add('hidden');
                diffSection.classList.remove('visible');
                nameOInput.placeholder = 'Jogador O';
            }
        });
    });

    // Difficulty buttons
    $$('.diff-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            sfxClick();
            $$('.diff-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            gameState.difficulty = btn.dataset.diff;
        });
    });

    // Series buttons
    $$('.series-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            sfxClick();
            $$('.series-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            gameState.seriesTotal = parseInt(btn.dataset.series);
        });
    });

    // Timer buttons
    $$('.timer-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            sfxClick();
            $$('.timer-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            gameState.timerLimit = parseInt(btn.dataset.timer);
        });
    });

    // First player buttons
    $$('.first-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            sfxClick();
            $$('.first-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            gameState.firstPlayer = btn.dataset.first;
        });
    });

    // Start game
    startGameBtn.addEventListener('click', () => {
        sfxClick();
        startGame();
    });
}

// ===================== SCREEN MANAGEMENT =====================
function showScreen(screen) {
    [menuScreen, gameScreen, resultScreen].forEach(s => s.classList.add('hidden'));
    screen.classList.remove('hidden');
}

// ===================== START GAME =====================
function startGame() {
    gameState.nameX = nameXInput.value.trim() || 'Jogador X';
    gameState.nameO = nameOInput.value.trim() || (gameState.mode === '1p' ? 'Computador' : 'Jogador O');
    gameState.scores = { X: 0, O: 0, Ties: 0 };
    gameState.history = [];
    gameState.seriesResults = [];
    gameState.matchNumber = 0;

    labelXEl.textContent = gameState.nameX;
    labelOEl.textContent = gameState.nameO;
    renderScores();
    renderHistory();
    renderSeriesIndicator();

    // Timer setup
    if (gameState.timerLimit > 0) {
        timerBarContainer.classList.remove('hidden');
    } else {
        timerBarContainer.classList.add('hidden');
    }

    showScreen(gameScreen);
    restartRound();
}

// ===================== ROUND MANAGEMENT =====================
function restartRound() {
    gameState.board = Array(9).fill('');
    gameState.currentPlayer = gameState.firstPlayer;
    gameState.gameActive = true;
    gameState.matchNumber++;

    clearStrikeLine();

    cells.forEach(cell => {
        cell.textContent = '';
        cell.classList.remove('x', 'o', 'win');
        cell.style.animation = '';
    });

    updateStatusText();
    updateActiveTurn();
    resetTimer();

    // If AI goes first
    if (gameState.mode === '1p' && gameState.currentPlayer === 'O') {
        setTimeout(() => aiMove(), 500);
    }
}

// ===================== CELL CLICK =====================
function cellClicked(e) {
    const cell = e.target.closest('.cell');
    if (!cell) return;

    const idx = parseInt(cell.dataset.index);
    if (gameState.board[idx] !== '' || !gameState.gameActive) return;

    // In 1p mode, ignore clicks during AI turn
    if (gameState.mode === '1p' && gameState.currentPlayer === 'O') return;

    makeMove(idx);
}

function makeMove(idx) {
    gameState.board[idx] = gameState.currentPlayer;
    const cell = cells[idx];
    cell.textContent = gameState.currentPlayer === 'X' ? '✕' : '◯';
    cell.classList.add(gameState.currentPlayer.toLowerCase());

    sfxPlace();

    const result = checkWinner();
    if (result) return;

    // Switch player
    gameState.currentPlayer = gameState.currentPlayer === 'X' ? 'O' : 'X';
    updateStatusText();
    updateActiveTurn();
    resetTimer();

    // AI move
    if (gameState.mode === '1p' && gameState.currentPlayer === 'O' && gameState.gameActive) {
        stopTimer();
        setTimeout(() => aiMove(), 400 + Math.random() * 300);
    }
}

// ===================== CHECK WINNER =====================
function checkWinner() {
    for (let i = 0; i < WIN_CONDITIONS.length; i++) {
        const [a, b, c] = WIN_CONDITIONS[i];
        if (gameState.board[a] && gameState.board[a] === gameState.board[b] && gameState.board[a] === gameState.board[c]) {
            handleWin(WIN_CONDITIONS[i], i);
            return true;
        }
    }

    if (!gameState.board.includes('')) {
        handleDraw();
        return true;
    }

    return false;
}

function handleWin(winCells, conditionIndex) {
    gameState.gameActive = false;
    stopTimer();

    const winner = gameState.currentPlayer;
    const winnerName = winner === 'X' ? gameState.nameX : gameState.nameO;

    statusText.innerHTML = `<span class="${winner.toLowerCase()}-color">${winnerName} venceu!</span> 🎉`;

    winCells.forEach(idx => cells[idx].classList.add('win'));
    drawStrikeLine(conditionIndex);

    gameState.scores[winner]++;
    renderScores();

    gameState.seriesResults.push(winner);
    renderSeriesIndicator();

    addHistoryEntry(winner, winnerName);

    sfxWin();
    spawnConfetti();

    // Check series win
    if (gameState.seriesTotal > 0) {
        const needed = Math.ceil(gameState.seriesTotal / 2);
        const xWins = gameState.seriesResults.filter(r => r === 'X').length;
        const oWins = gameState.seriesResults.filter(r => r === 'O').length;

        if (xWins >= needed || oWins >= needed) {
            setTimeout(() => showSeriesResult(xWins >= needed ? 'X' : 'O'), 1800);
        }
    }
}

function handleDraw() {
    gameState.gameActive = false;
    stopTimer();

    statusText.innerHTML = 'Deu Velha! (Empate) 🤝';
    gameState.scores.Ties++;
    renderScores();

    gameState.seriesResults.push('T');
    renderSeriesIndicator();

    addHistoryEntry('T', null);
    sfxDraw();
}

// ===================== STRIKE LINE =====================
function drawStrikeLine(conditionIndex) {
    const winCondition = WIN_CONDITIONS[conditionIndex];
    const firstCell = cells[winCondition[0]];
    const lastCell  = cells[winCondition[2]];
    const wrapper   = document.querySelector('.board-wrapper');

    const wrapperRect = wrapper.getBoundingClientRect();
    const firstRect   = firstCell.getBoundingClientRect();
    const lastRect    = lastCell.getBoundingClientRect();

    // Calculate center of each cell relative to the wrapper
    const x1 = (firstRect.left + firstRect.width / 2) - wrapperRect.left;
    const y1 = (firstRect.top  + firstRect.height / 2) - wrapperRect.top;
    const x2 = (lastRect.left  + lastRect.width / 2) - wrapperRect.left;
    const y2 = (lastRect.top   + lastRect.height / 2) - wrapperRect.top;

    // Update SVG viewBox to match the wrapper's actual pixel size
    const svgEl = document.getElementById('strikeLine');
    svgEl.setAttribute('viewBox', `0 0 ${wrapperRect.width} ${wrapperRect.height}`);

    strikeLineEl.setAttribute('x1', x1);
    strikeLineEl.setAttribute('y1', y1);
    strikeLineEl.setAttribute('x2', x2);
    strikeLineEl.setAttribute('y2', y2);

    // Set stroke color based on winner
    const color = gameState.currentPlayer === 'X'
        ? getComputedStyle(document.documentElement).getPropertyValue('--color-x').trim()
        : getComputedStyle(document.documentElement).getPropertyValue('--color-o').trim();
    strikeLineEl.style.stroke = color;

    // Force reflow then animate
    void strikeLineEl.offsetWidth;
    strikeLineEl.classList.add('animate');
}

function clearStrikeLine() {
    strikeLineEl.classList.remove('animate');
    strikeLineEl.setAttribute('x1', 0);
    strikeLineEl.setAttribute('y1', 0);
    strikeLineEl.setAttribute('x2', 0);
    strikeLineEl.setAttribute('y2', 0);
}

// ===================== TIMER =====================
function resetTimer() {
    if (gameState.timerLimit <= 0) return;

    stopTimer();
    gameState.timerRemaining = gameState.timerLimit;
    updateTimerUI();

    gameState.timerInterval = setInterval(() => {
        gameState.timerRemaining--;
        updateTimerUI();

        if (gameState.timerRemaining <= 0) {
            stopTimer();
            handleTimerExpired();
        }
    }, 1000);
}

function stopTimer() {
    if (gameState.timerInterval) {
        clearInterval(gameState.timerInterval);
        gameState.timerInterval = null;
    }
}

function updateTimerUI() {
    const pct = (gameState.timerRemaining / gameState.timerLimit) * 100;
    timerBar.style.width = pct + '%';
    timerText.textContent = gameState.timerRemaining + 's';

    timerBar.classList.toggle('danger', gameState.timerRemaining <= 3);
}

function handleTimerExpired() {
    if (!gameState.gameActive) return;
    sfxError();

    // Current player loses their turn — switch to next
    gameState.currentPlayer = gameState.currentPlayer === 'X' ? 'O' : 'X';
    updateStatusText();
    updateActiveTurn();
    resetTimer();

    if (gameState.mode === '1p' && gameState.currentPlayer === 'O') {
        stopTimer();
        setTimeout(() => aiMove(), 400);
    }
}

// ===================== AI =====================
function aiMove() {
    if (!gameState.gameActive) return;

    let idx;
    switch (gameState.difficulty) {
        case 'easy':
            idx = aiEasy();
            break;
        case 'medium':
            idx = Math.random() < 0.5 ? aiBest() : aiEasy();
            break;
        case 'hard':
            idx = aiBest();
            break;
        default:
            idx = aiEasy();
    }

    if (idx !== -1) {
        makeMove(idx);
    }
}

function aiEasy() {
    const empty = gameState.board.map((v, i) => v === '' ? i : -1).filter(i => i !== -1);
    return empty.length > 0 ? empty[Math.floor(Math.random() * empty.length)] : -1;
}

function aiBest() {
    let bestScore = -Infinity;
    let bestIdx = -1;

    for (let i = 0; i < 9; i++) {
        if (gameState.board[i] !== '') continue;
        gameState.board[i] = 'O';
        const score = minimax(gameState.board, 0, false);
        gameState.board[i] = '';
        if (score > bestScore) {
            bestScore = score;
            bestIdx = i;
        }
    }

    return bestIdx;
}

function minimax(board, depth, isMaximizing) {
    const winner = getWinner(board);
    if (winner === 'O') return 10 - depth;
    if (winner === 'X') return depth - 10;
    if (!board.includes('')) return 0;

    if (isMaximizing) {
        let best = -Infinity;
        for (let i = 0; i < 9; i++) {
            if (board[i] !== '') continue;
            board[i] = 'O';
            best = Math.max(best, minimax(board, depth + 1, false));
            board[i] = '';
        }
        return best;
    } else {
        let best = Infinity;
        for (let i = 0; i < 9; i++) {
            if (board[i] !== '') continue;
            board[i] = 'X';
            best = Math.min(best, minimax(board, depth + 1, true));
            board[i] = '';
        }
        return best;
    }
}

function getWinner(board) {
    for (const [a, b, c] of WIN_CONDITIONS) {
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            return board[a];
        }
    }
    return null;
}

// ===================== UI HELPERS =====================
function updateStatusText() {
    const name = gameState.currentPlayer === 'X' ? gameState.nameX : gameState.nameO;
    const cls  = gameState.currentPlayer.toLowerCase();
    statusText.innerHTML = `Vez de <span class="current-player ${cls}-color">${name}</span>`;
}

function updateActiveTurn() {
    scoreCardX.classList.toggle('active-turn', gameState.currentPlayer === 'X');
    scoreCardO.classList.toggle('active-turn', gameState.currentPlayer === 'O');
}

function renderScores() {
    scoreXEl.textContent    = gameState.scores.X;
    scoreOEl.textContent    = gameState.scores.O;
    scoreTiesEl.textContent = gameState.scores.Ties;
}

function renderSeriesIndicator() {
    if (gameState.seriesTotal <= 0) {
        seriesIndicator.innerHTML = `<span>Modo Livre — Partida #${gameState.matchNumber}</span>`;
        return;
    }

    let html = '';
    for (let i = 0; i < gameState.seriesTotal; i++) {
        let cls = '';
        if (i < gameState.seriesResults.length) {
            const r = gameState.seriesResults[i];
            cls = r === 'X' ? 'won-x' : r === 'O' ? 'won-o' : 'tie';
        }
        html += `<div class="series-dot ${cls}"></div>`;
    }
    seriesIndicator.innerHTML = html;
}

function addHistoryEntry(result, winnerName) {
    const match = gameState.matchNumber;
    let text, badgeCls;

    if (result === 'T') {
        text = `Empate`;
        badgeCls = 'tie';
    } else {
        text = `<strong>${winnerName}</strong> venceu`;
        badgeCls = result.toLowerCase();
    }

    gameState.history.unshift({ match, text, badgeCls });
    renderHistory();
}

function renderHistory() {
    if (gameState.history.length === 0) {
        historyList.innerHTML = '<p class="history-empty">Nenhuma partida ainda...</p>';
        return;
    }

    historyList.innerHTML = gameState.history.map(h => `
        <div class="history-item">
            <div class="history-badge ${h.badgeCls}"></div>
            <span class="history-text">${h.text}</span>
            <span class="history-num">#${h.match}</span>
        </div>
    `).join('');
}

// ===================== SERIES RESULT =====================
function showSeriesResult(winner) {
    const name = winner === 'X' ? gameState.nameX : gameState.nameO;

    trophyIcon.textContent = '🏆';
    resultTitle.textContent = 'Fim da Série!';
    resultSubtitle.textContent = `${name} venceu a série!`;

    resultWinsX.textContent = gameState.scores.X;
    resultWinsO.textContent = gameState.scores.O;
    resultTies.textContent  = gameState.scores.Ties;
    resultLabelX.textContent = gameState.nameX;
    resultLabelO.textContent = gameState.nameO;

    showScreen(resultScreen);
    spawnConfetti();
    sfxWin();
}

// ===================== CONTROLS =====================
board.addEventListener('click', cellClicked);

resetBtn.addEventListener('click', () => {
    sfxClick();
    restartRound();
});

resetScoreBtn.addEventListener('click', () => {
    sfxClick();
    gameState.scores = { X: 0, O: 0, Ties: 0 };
    gameState.history = [];
    gameState.seriesResults = [];
    gameState.matchNumber = 0;
    renderScores();
    renderHistory();
    renderSeriesIndicator();
    restartRound();
});

backToMenuBtn.addEventListener('click', () => {
    sfxClick();
    stopTimer();
    showScreen(menuScreen);
});

playAgainBtn.addEventListener('click', () => {
    sfxClick();
    gameState.scores = { X: 0, O: 0, Ties: 0 };
    gameState.history = [];
    gameState.seriesResults = [];
    gameState.matchNumber = 0;
    renderScores();
    renderHistory();
    renderSeriesIndicator();
    showScreen(gameScreen);
    restartRound();
});

backMenuBtn.addEventListener('click', () => {
    sfxClick();
    showScreen(menuScreen);
});

// ===================== INIT =====================
window.addEventListener('resize', resizeConfetti);
resizeConfetti();
loadTheme();
loadSound();
setupMenuListeners();
