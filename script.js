// Configuration du Canvas
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Variables du jeu
let balance = 100;
let gameRunning = false;
let multiplier = 1.0;
let currentBet = 0;
let crashPoint = 0;
let gameHistory = [];
let planeX = 50;
let planeY = 350;

// Fonction pour démarrer le jeu
function startGame() {
    const betAmount = parseInt(document.getElementById('betAmount').value);

    if (betAmount <= 0 || betAmount > balance) {
        alert('Mise invalide!');
        return;
    }

    balance -= betAmount;
    currentBet = betAmount;
    gameRunning = true;
    multiplier = 1.0;
    planeX = 50;
    planeY = 350;

    // Générer un point de crash aléatoire
    crashPoint = Math.random() * 3 + 1; // Entre 1.0x et 4.0x

    document.getElementById('startBtn').disabled = true;
    document.getElementById('cashoutBtn').disabled = false;
    document.getElementById('multiplier').style.color = '#FFD700';
    document.getElementById('status').textContent = 'Jeu en cours...';

    gameLoop();
}

// Fonction pour encaisser
function cashout() {
    if (!gameRunning) return;

    gameRunning = false;
    const winAmount = Math.floor(currentBet * multiplier);
    balance += winAmount;

    addToHistory(multiplier, true, winAmount - currentBet);
    document.getElementById('startBtn').disabled = false;
    document.getElementById('cashoutBtn').disabled = true;
    document.getElementById('status').textContent = `✅ Gagné: +${winAmount - currentBet}€`;
    document.getElementById('balance').textContent = balance;
}

// Boucle de jeu principal
function gameLoop() {
    // Effacer le canvas
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (gameRunning) {
        // Augmenter le multiplicateur
        multiplier += 0.02;

        // Déplacer l'avion
        planeX += 3;
        planeY -= 2;

        // Vérifier si crash
        if (multiplier >= crashPoint) {
            crashGame();
            return;
        }

        // Mettre à jour l'affichage
        document.getElementById('multiplier').textContent = multiplier.toFixed(2) + 'x';

        // Dessiner l'avion
        drawPlane(planeX, planeY);

        requestAnimationFrame(gameLoop);
    }
}

// Fonction pour dessiner l'avion
function drawPlane(x, y) {
    ctx.save();
    ctx.translate(x, y);

    // Corps de l'avion
    ctx.fillStyle = '#ff6b6b';
    ctx.fillRect(0, -10, 40, 20);

    // Cockpit
    ctx.fillStyle = '#4ecdc4';
    ctx.fillRect(5, -8, 8, 8);

    // Ailes
    ctx.fillStyle = '#ff6b6b';
    ctx.fillRect(-15, -5, 15, 10);
    ctx.fillRect(40, -5, 15, 10);

    // Hélice
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(20, -12, 8, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
}

// Fonction crash
function crashGame() {
    gameRunning = false;
    document.getElementById('startBtn').disabled = false;
    document.getElementById('cashoutBtn').disabled = true;
    document.getElementById('status').textContent = `💥 CRASH à ${crashPoint.toFixed(2)}x`;
    document.getElementById('multiplier').style.color = '#ff6b6b';

    addToHistory(crashPoint, false, -currentBet);
    document.getElementById('balance').textContent = balance;
}

// Ajouter à l'historique
function addToHistory(mult, won, profit) {
    const historyDiv = document.getElementById('history');
    const item = document.createElement('div');
    item.className = `history-item ${won ? 'win' : 'loss'}`;
    item.textContent = `${mult.toFixed(2)}x - ${won ? '✅ +' : '❌ '} ${Math.abs(profit)}€`;
    historyDiv.insertBefore(item, historyDiv.firstChild);

    // Limiter à 10 derniers résultats
    while (historyDiv.children.length > 10) {
        historyDiv.removeChild(historyDiv.lastChild);
    }
}

// Initialiser
document.getElementById('balance').textContent = balance;
