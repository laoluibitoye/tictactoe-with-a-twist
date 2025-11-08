// Game State
let gameState = {};
let powerUpInventory = {};
let scores = { X: 0, O: 0 };
let activePowerUp = null;
let powerUpMode = null; // Used for multi-step power-ups like Swap
let shieldedCells = [];

// DOM Elements
const body = document.body;
const landingPage = document.getElementById('landing-page');
const gamePage = document.getElementById('game-page');
const playNowButton = document.getElementById('play-now-button');
const navHomeButton = document.getElementById('nav-home');
const navGameButton = document.getElementById('nav-game');
const darkModeToggle = document.getElementById('dark-mode-toggle');

const gameBoard = document.getElementById('game-board');
const statusMessage = document.getElementById('status-message');
const playerXScoreSpan = document.getElementById('player-x-score');
const playerOScoreSpan = document.getElementById('player-o-score');
const pvpModeButton = document.getElementById('pvp-mode');
const aiModeButton = document.getElementById('ai-mode');
const newGameButton = document.getElementById('new-game-button');
const resetScoresButton = document.getElementById('reset-scores-button');
const instructionsButton = document.getElementById('instructions-button');
const instructionsModal = document.getElementById('instructions-modal');
const closeModalButton = document.querySelector('#instructions-modal .close-button');

// Power-up buttons
const powerUpButtons = document.querySelectorAll('.power-up-button');

// Winning conditions
const winningConditions = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
    [0, 4, 8], [2, 4, 6]             // Diagonals
];

// Initialize Game
function initGame() {
    gameState = {
        board: Array(9).fill(null),
        currentPlayer: 'X',
        gameMode: 'pvp', // Default to PvP
        gameActive: true,
        winner: null,
        extraTurnActive: false // Flag for extra turn power-up
    };

    powerUpInventory = {
        X: { block: 1, extraTurn: 1, bomb: 1, swap: 1, shield: 1 },
        O: { block: 1, extraTurn: 1, bomb: 1, swap: 1, shield: 1 }
    };

    shieldedCells = [];
    activePowerUp = null;
    powerUpMode = null;

    renderBoard();
    updateStatusMessage();
    updatePowerUpDisplay();
    updateScoresDisplay();
    showPage('landing-page'); // Start on the landing page
    applySavedDarkMode();
}

// Function to show/hide pages
function showPage(pageId) {
    document.querySelectorAll('.page-section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(pageId).classList.add('active');

    // Update navigation active state
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.classList.remove('active');
    });
    if (pageId === 'landing-page') {
        navHomeButton.classList.add('active');
    } else if (pageId === 'game-page') {
        navGameButton.classList.add('active');
    }
}

// Dark Mode Toggle
function toggleDarkMode() {
    body.classList.toggle('dark-mode');
    const isDarkMode = body.classList.contains('dark-mode');
    localStorage.setItem('darkMode', isDarkMode);
}

// Apply saved dark mode preference
function applySavedDarkMode() {
    const savedDarkMode = localStorage.getItem('darkMode');
    if (savedDarkMode === 'true') {
        body.classList.add('dark-mode');
    }
}

// Render Board
function renderBoard() {
    gameBoard.innerHTML = '';
    gameState.board.forEach((cell, index) => {
        const cellElement = document.createElement('div');
        cellElement.classList.add('cell');
        cellElement.dataset.index = index;
        cellElement.textContent = cell === 'BLOCK' ? '🚫' : cell;

        if (cell === 'X') cellElement.classList.add('X');
        if (cell === 'O') cellElement.classList.add('O');
        if (cell === 'BLOCK') cellElement.classList.add('BLOCK');
        if (shieldedCells.includes(index)) cellElement.classList.add('shielded');

        if (cell === null || (activePowerUp === 'swap' && gameState.board[index] === gameState.currentPlayer)) {
            cellElement.addEventListener('click', handleCellClick);
            if (activePowerUp === 'bomb' && gameState.board[index] === null) {
                cellElement.classList.add('power-up-target');
            } else if (activePowerUp === 'block' && gameState.board[index] === null) {
                cellElement.classList.add('power-up-target');
            } else if (activePowerUp === 'shield' && gameState.board[index] === gameState.currentPlayer && !shieldedCells.includes(index)) {
                cellElement.classList.add('power-up-target');
            }
        } else {
            cellElement.classList.add('occupied');
        }
        gameBoard.appendChild(cellElement);
    });
}

// Update Status Message
function updateStatusMessage(message = null) {
    if (message) {
        statusMessage.textContent = message;
    } else if (!gameState.gameActive) {
        if (gameState.winner === 'draw') {
            statusMessage.textContent = "It's a Draw!";
        } else {
            statusMessage.textContent = `Player ${gameState.winner} Wins!`;
        }
    } else if (activePowerUp) {
        statusMessage.textContent = `Player ${gameState.currentPlayer}: Select target for ${activePowerUp.toUpperCase()}`;
    } else {
        statusMessage.textContent = `Player ${gameState.currentPlayer}'s Turn`;
    }
}

// Update Scores Display
function updateScoresDisplay() {
    playerXScoreSpan.textContent = `X: ${scores.X}`;
    playerOScoreSpan.textContent = `O: ${scores.O}`;
}

// Update Power-Up Display
function updatePowerUpDisplay() {
    powerUpButtons.forEach(button => {
        const powerUpType = button.dataset.powerUp;
        const player = button.dataset.player;
        const count = powerUpInventory[player][powerUpType];

        button.textContent = `${getPowerUpSymbol(powerUpType)} ${capitalizeFirstLetter(powerUpType)} (${count})`;

        if (count === 0 || !gameState.gameActive || player !== gameState.currentPlayer) {
            button.disabled = true;
        } else {
            button.disabled = false;
        }

        if (activePowerUp === powerUpType && player === gameState.currentPlayer) {
            button.classList.add('active-power-up');
        } else {
            button.classList.remove('active-power-up');
        }
    });
}

function getPowerUpSymbol(type) {
    switch (type) {
        case 'block': return '🚫';
        case 'extraTurn': return '⚡';
        case 'bomb': return '💣';
        case 'swap': return '🔄';
        case 'shield': return '🛡️';
        default: return '';
    }
}

function capitalizeFirstLetter(string) {
    return string.charAt(0).toUpperCase() + string.slice(1);
}

// Handle Cell Click
function handleCellClick(event) {
    const clickedCell = event.target;
    const clickedCellIndex = parseInt(clickedCell.dataset.index);

    if (!gameState.gameActive) return;

    if (activePowerUp) {
        handlePowerUpTargetSelection(clickedCellIndex);
    } else {
        handlePlayerMove(clickedCellIndex);
    }
}

// Handle Player Move
function handlePlayerMove(index) {
    if (gameState.board[index] !== null && gameState.board[index] !== 'BLOCK') {
        updateStatusMessage("That cell is already occupied!");
        return;
    }
    if (gameState.board[index] === 'BLOCK') {
        updateStatusMessage("That cell is blocked!");
        return;
    }

    placeMove(index, gameState.currentPlayer);
    checkGameEnd();
    if (gameState.gameActive && !gameState.extraTurnActive) {
        switchPlayer();
    } else if (gameState.extraTurnActive) {
        gameState.extraTurnActive = false; // Reset extra turn after use
        updateStatusMessage(`Player ${gameState.currentPlayer} gets an extra turn!`);
    }

    if (gameState.gameMode === 'ai' && gameState.currentPlayer === 'O' && gameState.gameActive) {
        setTimeout(makeAIMove, 1000); // AI makes a move after a delay
    }
}

// Place Move
function placeMove(index, player) {
    gameState.board[index] = player;
    renderBoard();
}

// Switch Player
function switchPlayer() {
    gameState.currentPlayer = gameState.currentPlayer === 'X' ? 'O' : 'X';
    updateStatusMessage();
    updatePowerUpDisplay();
}

// Check Game End
function checkGameEnd() {
    gameState.winner = checkWinner();
    if (gameState.winner) {
        gameState.gameActive = false;
        if (gameState.winner !== 'draw') {
            scores[gameState.winner]++;
            updateScoresDisplay();
        }
        updateStatusMessage();
        highlightWinningCells(gameState.winner);
    } else if (gameState.board.every(cell => cell !== null)) {
        gameState.winner = 'draw';
        gameState.gameActive = false;
        updateStatusMessage();
    }
}

// Check Winner
function checkWinner() {
    for (let i = 0; i < winningConditions.length; i++) {
        const [a, b, c] = winningConditions[i];
        if (gameState.board[a] && gameState.board[a] === gameState.board[b] && gameState.board[a] === gameState.board[c]) {
            return gameState.board[a];
        }
    }
    return null;
}

// Highlight Winning Cells
function highlightWinningCells(winner) {
    for (let i = 0; i < winningConditions.length; i++) {
        const [a, b, c] = winningConditions[i];
        if (gameState.board[a] === winner && gameState.board[b] === winner && gameState.board[c] === winner) {
            document.querySelector(`[data-index="${a}"]`).classList.add('winning');
            document.querySelector(`[data-index="${b}"]`).classList.add('winning');
            document.querySelector(`[data-index="${c}"]`).classList.add('winning');
            break;
        }
    }
}

// Handle Power-Up Button Click
function handlePowerUpButtonClick(event) {
    const button = event.target;
    const powerUpType = button.dataset.powerUp;
    const player = button.dataset.player;

    if (player !== gameState.currentPlayer || !gameState.gameActive || powerUpInventory[player][powerUpType] === 0) {
        return;
    }

    if (activePowerUp === powerUpType) {
        // Deactivate power-up if already active
        activePowerUp = null;
        powerUpMode = null;
        updateStatusMessage();
        renderBoard(); // Re-render to remove power-up target highlights
    } else {
        activePowerUp = powerUpType;
        powerUpMode = null; // Reset powerUpMode for new activation
        updateStatusMessage();
        renderBoard(); // Re-render to highlight potential targets
    }
    updatePowerUpDisplay();
}

// Handle Power-Up Target Selection
function handlePowerUpTargetSelection(index) {
    const player = gameState.currentPlayer;

    switch (activePowerUp) {
        case 'block':
            if (gameState.board[index] === null) {
                gameState.board[index] = 'BLOCK';
                powerUpInventory[player].block--;
                activePowerUp = null;
                checkGameEnd();
                if (gameState.gameActive) switchPlayer();
            } else {
                updateStatusMessage("Can only block empty cells!");
            }
            break;
        case 'extraTurn':
            // Extra turn is instant, no target selection
            // This case should ideally not be reached via target selection
            break;
        case 'bomb':
            executeBomb(index, player);
            powerUpInventory[player].bomb--;
            activePowerUp = null;
            checkGameEnd();
            if (gameState.gameActive) switchPlayer();
            break;
        case 'swap':
            handleSwapSelection(index, player);
            break;
        case 'shield':
            if (gameState.board[index] === player && !shieldedCells.includes(index)) {
                shieldedCells.push(index);
                powerUpInventory[player].shield--;
                activePowerUp = null;
                checkGameEnd();
                if (gameState.gameActive) switchPlayer();
            } else {
                updateStatusMessage("Can only shield your own unshielded pieces!");
            }
            break;
    }
    renderBoard();
    updatePowerUpDisplay();
}

// Execute Bomb Power-Up
function executeBomb(targetIndex, player) {
    const affectedCells = [];
    const row = Math.floor(targetIndex / 3);
    const col = targetIndex % 3;

    for (let r = row - 1; r <= row + 1; r++) {
        for (let c = col - 1; c <= col + 1; c++) {
            if (r >= 0 && r < 3 && c >= 0 && c < 3) {
                const index = r * 3 + c;
                if (!shieldedCells.includes(index)) {
                    affectedCells.push(index);
                }
            }
        }
    }

    affectedCells.forEach(index => {
        gameState.board[index] = null;
    });
    // Remove any shields from affected cells (even if they protected the cell)
    shieldedCells = shieldedCells.filter(cellIndex => !affectedCells.includes(cellIndex));
}

// Handle Swap Power-Up Selection
function handleSwapSelection(index, player) {
    if (powerUpMode === null) {
        // First selection for swap
        if (gameState.board[index] === player) {
            powerUpMode = { firstPiece: index };
            updateStatusMessage(`Player ${player}: Select second piece to swap`);
            document.querySelector(`[data-index="${index}"]`).classList.add('selected-for-swap');
        } else {
            updateStatusMessage("Select one of your own pieces to swap!");
        }
    } else {
        // Second selection for swap
        if (gameState.board[index] === player && index !== powerUpMode.firstPiece) {
            const firstPieceIndex = powerUpMode.firstPiece;
            const temp = gameState.board[firstPieceIndex];
            gameState.board[firstPieceIndex] = gameState.board[index];
            gameState.board[index] = temp;

            // Also swap shield status if applicable
            const firstShielded = shieldedCells.includes(firstPieceIndex);
            const secondShielded = shieldedCells.includes(index);

            shieldedCells = shieldedCells.filter(cell => cell !== firstPieceIndex && cell !== index);
            if (firstShielded) shieldedCells.push(index);
            if (secondShielded) shieldedCells.push(firstPieceIndex);

            powerUpInventory[player].swap--;
            activePowerUp = null;
            powerUpMode = null;
            checkGameEnd();
            if (gameState.gameActive) switchPlayer();
        } else {
            updateStatusMessage("Select another one of your own pieces to swap!");
        }
    }
}

function makeAIMove() {
    if (!gameState.gameActive) return;

    const aiPlayer = 'O';
    const humanPlayer = 'X';

    // 1. Check for immediate win
    let bestMove = findWinningMove(aiPlayer);
    if (bestMove !== null) {
        handlePlayerMove(bestMove);
        return;
    }

    // 2. Block player's winning move
    bestMove = findWinningMove(humanPlayer);
    if (bestMove !== null) {
        handlePlayerMove(bestMove);
        return;
    }

    // 3. Strategic Power-Up Usage (simplified for now, will expand)
    if (powerUpInventory[aiPlayer].bomb > 0 && shouldAIBomb(aiPlayer, humanPlayer)) {
        activatePowerUp('bomb', aiPlayer);
        return;
    }
    if (powerUpInventory[aiPlayer].extraTurn > 0 && shouldAIExtraTurn(aiPlayer, humanPlayer)) {
        activatePowerUp('extraTurn', aiPlayer);
        return;
    }
    if (powerUpInventory[aiPlayer].shield > 0 && shouldAIShield(aiPlayer, humanPlayer)) {
        activatePowerUp('shield', aiPlayer);
        return;
    }
    if (powerUpInventory[aiPlayer].block > 0 && shouldAIBlock(aiPlayer, humanPlayer)) {
        activatePowerUp('block', aiPlayer);
        return;
    }
    if (powerUpInventory[aiPlayer].swap > 0 && shouldAISwap(aiPlayer, humanPlayer)) {
        activatePowerUp('swap', aiPlayer);
        return;
    }


    // 4. Positional Play (Center, Corners, then Edges)
    const preferredMoves = [4, 0, 2, 6, 8, 1, 3, 5, 7]; // Center, Corners, Edges
    for (const index of preferredMoves) {
        if (gameState.board[index] === null) {
            handlePlayerMove(index);
            return;
        }
    }

    // 5. Fallback: Find first empty cell (should be covered by positional play)
    for (let i = 0; i < gameState.board.length; i++) {
        if (gameState.board[i] === null) {
            handlePlayerMove(i);
            return;
        }
    }
}

function findWinningMove(player) {
    for (let i = 0; i < winningConditions.length; i++) {
        const [a, b, c] = winningConditions[i];
        const line = [gameState.board[a], gameState.board[b], gameState.board[c]];

        // Check if two of player's marks and one empty spot
        if (line.filter(cell => cell === player).length === 2 && line.includes(null)) {
            const emptyIndex = [a, b, c].find(index => gameState.board[index] === null);
            if (emptyIndex !== undefined) {
                return emptyIndex;
            }
        }
    }
    return null;
}

function activatePowerUp(powerUpType, player) {
    activePowerUp = powerUpType;
    // For AI, we immediately select a target if applicable
    switch (powerUpType) {
        case 'bomb':
            const bombTarget = findBestBombTarget(player);
            if (bombTarget !== null) {
                handlePowerUpTargetSelection(bombTarget);
            } else {
                // If no good target, cancel power-up and try normal move
                activePowerUp = null;
                makeAIMove();
            }
            break;
        case 'extraTurn':
            // Extra turn is instant, no target selection
            powerUpInventory[player].extraTurn--;
            gameState.extraTurnActive = true;
            activePowerUp = null;
            switchPlayer(); // This will switch back to AI if it's AI's turn
            break;
        case 'shield':
            const shieldTarget = findBestShieldTarget(player);
            if (shieldTarget !== null) {
                handlePowerUpTargetSelection(shieldTarget);
            } else {
                activePowerUp = null;
                makeAIMove();
            }
            break;
        case 'block':
            const blockTarget = findBestBlockTarget(player);
            if (blockTarget !== null) {
                handlePowerUpTargetSelection(blockTarget);
            } else {
                activePowerUp = null;
                makeAIMove();
            }
            break;
        case 'swap':
            const swapTargets = findBestSwapTargets(player);
            if (swapTargets.firstPiece !== null && swapTargets.secondPiece !== null) {
                powerUpMode = { firstPiece: swapTargets.firstPiece };
                handlePowerUpTargetSelection(swapTargets.secondPiece);
            } else {
                activePowerUp = null;
                makeAIMove();
            }
            break;
    }
    updatePowerUpDisplay();
    updateStatusMessage();
}

// AI Power-Up Strategy Functions (simplified for now)
function shouldAIBomb(aiPlayer, humanPlayer) {
    // Use bomb if player has multiple 2-in-a-row threats
    let playerThreats = 0;
    for (let i = 0; i < winningConditions.length; i++) {
        const [a, b, c] = winningConditions[i];
        const line = [gameState.board[a], gameState.board[b], gameState.board[c]];
        if (line.filter(cell => cell === humanPlayer).length === 2 && line.includes(null)) {
            playerThreats++;
        }
    }
    return playerThreats >= 2; // Bomb if player has two or more threats
}

function findBestBombTarget(aiPlayer) {
    // Prioritize bombing areas that block player wins or clear multiple player pieces
    // For simplicity, just find a random empty cell to bomb for now
    const emptyCells = gameState.board.map((cell, idx) => cell === null ? idx : -1).filter(idx => idx !== -1);
    if (emptyCells.length > 0) {
        return emptyCells[Math.floor(Math.random() * emptyCells.length)];
    }
    return null;
}

function shouldAIExtraTurn(aiPlayer, humanPlayer) {
    // Use extra turn if AI can win in two moves or create a strong threat
    // For simplicity, use if AI can create a 2-in-a-row
    for (let i = 0; i < winningConditions.length; i++) {
        const [a, b, c] = winningConditions[i];
        const line = [gameState.board[a], gameState.board[b], gameState.board[c]];
        if (line.filter(cell => cell === aiPlayer).length === 1 && line.filter(cell => cell === null).length === 2) {
            return true;
        }
    }
    return false;
}

function shouldAIShield(aiPlayer, humanPlayer) {
    // Use shield if AI has a 2-in-a-row that could be bombed by player
    // For simplicity, shield a random AI piece if player has bomb available
    if (powerUpInventory[humanPlayer].bomb > 0) {
        const aiPieces = gameState.board.map((cell, idx) => cell === aiPlayer && !shieldedCells.includes(idx) ? idx : -1).filter(idx => idx !== -1);
        return aiPieces.length > 0;
    }
    return false;
}

function findBestShieldTarget(aiPlayer) {
    const aiPieces = gameState.board.map((cell, idx) => cell === aiPlayer && !shieldedCells.includes(idx) ? idx : -1).filter(idx => idx !== -1);
    if (aiPieces.length > 0) {
        return aiPieces[Math.floor(Math.random() * aiPieces.length)];
    }
    return null;
}

function shouldAIBlock(aiPlayer, humanPlayer) {
    // Use block if player has a strong threat that can't be blocked by a normal move
    // For simplicity, block a random empty cell if player has a 2-in-a-row
    for (let i = 0; i < winningConditions.length; i++) {
        const [a, b, c] = winningConditions[i];
        const line = [gameState.board[a], gameState.board[b], gameState.board[c]];
        if (line.filter(cell => cell === humanPlayer).length === 2 && line.includes(null)) {
            return true;
        }
    }
    return false;
}

function findBestBlockTarget(aiPlayer) {
    // Block player's immediate winning move if possible
    const blockPlayerWinMove = findWinningMove('X');
    if (blockPlayerWinMove !== null) {
        return blockPlayerWinMove;
    }

    // Otherwise, block a strategic position (e.g., center or corners)
    const strategicPositions = [4, 0, 2, 6, 8];
    for (const pos of strategicPositions) {
        if (gameState.board[pos] === null) {
            return pos;
        }
    }
    return null;
}

function shouldAISwap(aiPlayer, humanPlayer) {
    // Use swap if it can create an immediate win or a strong threat
    // For simplicity, use if AI has two pieces and can form a 2-in-a-row
    const aiPieces = gameState.board.map((cell, idx) => cell === aiPlayer ? idx : -1).filter(idx => idx !== -1);
    if (aiPieces.length >= 2) {
        // Check if swapping any two pieces can create a 2-in-a-row
        for (let i = 0; i < aiPieces.length; i++) {
            for (let j = i + 1; j < aiPieces.length; j++) {
                const tempBoard = [...gameState.board];
                [tempBoard[aiPieces[i]], tempBoard[aiPieces[j]]] = [tempBoard[aiPieces[j]], tempBoard[aiPieces[i]]];
                // Temporarily check if this swap creates a 2-in-a-row
                for (let k = 0; k < winningConditions.length; k++) {
                    const [a, b, c] = winningConditions[k];
                    const line = [tempBoard[a], tempBoard[b], tempBoard[c]];
                    if (line.filter(cell => cell === aiPlayer).length === 2 && line.includes(null)) {
                        return true;
                    }
                }
            }
        }
    }
    return false;
}

function findBestSwapTargets(aiPlayer) {
    const aiPieces = gameState.board.map((cell, idx) => cell === aiPlayer ? idx : -1).filter(idx => idx !== -1);
    if (aiPieces.length < 2) return { firstPiece: null, secondPiece: null };

    // Try to find a swap that creates a winning threat
    for (let i = 0; i < aiPieces.length; i++) {
        for (let j = i + 1; j < aiPieces.length; j++) {
            const tempBoard = [...gameState.board];
            [tempBoard[aiPieces[i]], tempBoard[aiPieces[j]]] = [tempBoard[aiPieces[j]], tempBoard[aiPieces[i]]];

            // Check if this swap creates a winning move for AI
            for (let k = 0; k < winningConditions.length; k++) {
                const [a, b, c] = winningConditions[k];
                const line = [tempBoard[a], tempBoard[b], tempBoard[c]];
                if (line.filter(cell => cell === aiPlayer).length === 2 && line.includes(null)) {
                    return { firstPiece: aiPieces[i], secondPiece: aiPieces[j] };
                }
            }
        }
    }

    // Fallback: just swap two random pieces
    if (aiPieces.length >= 2) {
        const idx1 = Math.floor(Math.random() * aiPieces.length);
        let idx2 = Math.floor(Math.random() * aiPieces.length);
        while (idx1 === idx2) {
            idx2 = Math.floor(Math.random() * aiPieces.length);
        }
        return { firstPiece: aiPieces[idx1], secondPiece: aiPieces[idx2] };
    }

    return { firstPiece: null, secondPiece: null };
}

// Event Listeners
pvpModeButton.addEventListener('click', () => {
    gameState.gameMode = 'pvp';
    pvpModeButton.classList.add('active');
    aiModeButton.classList.remove('active');
    initGame();
});

aiModeButton.addEventListener('click', () => {
    gameState.gameMode = 'ai';
    aiModeButton.classList.add('active');
    pvpModeButton.classList.remove('active');
    initGame();
});

newGameButton.addEventListener('click', initGame);

resetScoresButton.addEventListener('click', () => {
    scores = { X: 0, O: 0 };
    initGame();
});

powerUpButtons.forEach(button => {
    button.addEventListener('click', handlePowerUpButtonClick);
});

instructionsButton.addEventListener('click', () => {
    instructionsModal.style.display = 'flex';
});

closeModalButton.addEventListener('click', () => {
    instructionsModal.style.display = 'none';
});

window.addEventListener('click', (event) => {
    if (event.target === instructionsModal) {
        instructionsModal.style.display = 'none';
    }
});

// New Event Listeners for Navigation and Dark Mode
playNowButton.addEventListener('click', () => {
    showPage('game-page');
});

navHomeButton.addEventListener('click', (e) => {
    e.preventDefault();
    showPage('landing-page');
});

navGameButton.addEventListener('click', (e) => {
    e.preventDefault();
    showPage('game-page');
});

darkModeToggle.addEventListener('click', toggleDarkMode);

// Initial setup
applySavedDarkMode();
initGame();