// 游戏状态变量
let gameBoard = [];
let width = 0;
let height = 0;
let mineCount = 0;
let revealedCount = 0;
let firstClick = true;
let gameOver = false;
let timer = 0;
let timerInterval = null;

// DOM元素
const startBtn = document.getElementById('start-btn');
const gameArea = document.getElementById('game-area');
const message = document.getElementById('message');
const widthInput = document.getElementById('width');
const heightInput = document.getElementById('height');
const minesInput = document.getElementById('mines');
const timerElement = document.getElementById('timer');
const cellSizeSlider = document.getElementById('cellSize');
const cellSizeValue = document.getElementById('cellSizeValue');

// 初始化滑动条事件监听器
initSliders();

// 初始化设置输入事件监听器
initSettingsEventListeners();

// 页面加载时恢复设置
loadSettings();

function initSliders() {
    // 格子大小滑动条
    cellSizeSlider.addEventListener('input', () => {
        const value = cellSizeSlider.value;
        cellSizeValue.textContent = value + 'px';
        updateCellSize(value);
        saveSettings(); // 保存设置
    });
}

function initSettingsEventListeners() {
    // 宽度输入框
    widthInput.addEventListener('input', saveSettings);
    
    // 高度输入框
    heightInput.addEventListener('input', saveSettings);
    
    // 雷数输入框
    minesInput.addEventListener('input', saveSettings);
}

// 保存设置到localStorage
function saveSettings() {
    const settings = {
        width: widthInput.value,
        height: heightInput.value,
        mines: minesInput.value,
        cellSize: cellSizeSlider.value
    };
    localStorage.setItem('minesweeperSettings', JSON.stringify(settings));
}

// 从localStorage加载设置
function loadSettings() {
    const savedSettings = localStorage.getItem('minesweeperSettings');
    if (savedSettings) {
        const settings = JSON.parse(savedSettings);
        widthInput.value = settings.width;
        heightInput.value = settings.height;
        minesInput.value = settings.mines;
        cellSizeSlider.value = settings.cellSize;
        cellSizeValue.textContent = settings.cellSize + 'px';
    }
}



// 更新格子大小
function updateCellSize(size) {
    if (gameArea.style.display !== 'none') {
        const cells = document.querySelectorAll('.cell');
        cells.forEach(cell => {
            cell.style.width = size + 'px';
            cell.style.height = size + 'px';
        });
    }
}

// 初始化游戏
startBtn.addEventListener('click', startGame);

function startGame() {
    // 获取用户输入
    width = parseInt(widthInput.value);
    height = parseInt(heightInput.value);
    mineCount = parseInt(minesInput.value);
    
    // 验证输入
    if (!validateInput()) {
        return;
    }
    
    // 初始化游戏状态
    firstClick = true;
    gameOver = false;
    revealedCount = 0;
    timer = 0;
    message.textContent = '';
    message.className = '';
    
    // 重置计时器
    timerElement.textContent = timer;
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    
    // 创建游戏棋盘
    createGameBoard();
    
    // 渲染游戏界面
    renderGameBoard();
    
    // 显示游戏区域
    gameArea.style.display = 'inline-block';
}

// 验证用户输入
function validateInput() {
    // 验证长宽范围
    if (width < 1 || width > 64 || height < 1 || height > 64) {
        message.textContent = '长宽必须在1-64之间';
        return false;
    }
    
    const totalCells = width * height;
    
    // 验证雷数范围
    if (mineCount < 0 || mineCount > 999) {
        message.textContent = '雷数必须在0-999之间';
        return false;
    }
    
    // 验证雷数必须小于总格子数
    if (mineCount >= totalCells) {
        message.textContent = '雷数必须小于总格子数';
        return false;
    }
    
    return true;
}

// 创建游戏棋盘
function createGameBoard() {
    gameBoard = [];
    
    // 初始化棋盘
    for (let y = 0; y < height; y++) {
        gameBoard[y] = [];
        for (let x = 0; x < width; x++) {
            gameBoard[y][x] = {
                isMine: false,
                isRevealed: false,
                isFlagged: false,
                neighborMines: 0
            };
        }
    }
}

// 渲染游戏棋盘
function renderGameBoard() {
    gameArea.innerHTML = '';
    
    const currentCellSize = cellSizeSlider.value;
    
    for (let y = 0; y < height; y++) {
        const row = document.createElement('div');
        row.className = 'row';
        
        for (let x = 0; x < width; x++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.x = x;
            cell.dataset.y = y;
            
            // 设置格子大小
            cell.style.width = currentCellSize + 'px';
            cell.style.height = currentCellSize + 'px';
            
            // 添加点击事件
            cell.addEventListener('click', () => revealCell(x, y));
            
            // 添加右键标记事件
            cell.addEventListener('contextmenu', (e) => {
                e.preventDefault();
                toggleFlag(x, y);
            });
            
            row.appendChild(cell);
        }
        
        gameArea.appendChild(row);
    }
    

}

// 布置地雷
function placeMines(firstClickX, firstClickY) {
    let placedMines = 0;
    
    while (placedMines < mineCount) {
        const x = Math.floor(Math.random() * width);
        const y = Math.floor(Math.random() * height);
        
        // 确保第一次点击的位置不是雷，且该位置还没有地雷
        if ((x !== firstClickX || y !== firstClickY) && !gameBoard[y][x].isMine) {
            gameBoard[y][x].isMine = true;
            placedMines++;
        }
    }
    
    // 计算每个格子周围的雷数
    calculateNeighborMines();
}

// 计算每个格子周围的雷数
function calculateNeighborMines() {
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            if (!gameBoard[y][x].isMine) {
                gameBoard[y][x].neighborMines = countMinesAround(x, y);
            }
        }
    }
}

// 计算指定位置周围的雷数
function countMinesAround(x, y) {
    let count = 0;
    
    // 检查周围8个方向
    for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
            const newX = x + dx;
            const newY = y + dy;
            
            // 检查是否在棋盘范围内
            if (newX >= 0 && newX < width && newY >= 0 && newY < height) {
                if (gameBoard[newY][newX].isMine) {
                    count++;
                }
            }
        }
    }
    
    return count;
}

// 揭示格子
function revealCell(x, y) {
    // 检查游戏是否结束
    if (gameOver) {
        return;
    }
    
    // 如果格子已标记，则不处理
    if (gameBoard[y][x].isFlagged) {
        return;
    }
    
    // 如果格子已揭示且是数字，处理点击逻辑
    if (gameBoard[y][x].isRevealed && gameBoard[y][x].neighborMines > 0) {
        handleRevealedCellClick(x, y);
        return;
    }
    
    // 如果格子未揭示，执行正常揭示逻辑
    if (!gameBoard[y][x].isRevealed) {
        // 第一次点击
        if (firstClick) {
            placeMines(x, y);
            firstClick = false;
            
            // 开始计时
            timerInterval = setInterval(() => {
                timer++;
                timerElement.textContent = timer;
            }, 1000);
        }
        
        // 揭示格子
        gameBoard[y][x].isRevealed = true;
        revealedCount++;
        
        const cell = getCellElement(x, y);
        cell.classList.add('revealed');
        
        // 检查是否是地雷
        if (gameBoard[y][x].isMine) {
            cell.classList.add('mine');
            cell.textContent = '💣';
            gameOver = true;
            message.textContent = '游戏结束！你踩到了地雷！';
            message.className = 'lose';
            
            // 停止计时
            if (timerInterval) {
                clearInterval(timerInterval);
                timerInterval = null;
            }
            
            revealAllMines();
            return;
        }
        
        // 显示周围雷数
        const neighborMines = gameBoard[y][x].neighborMines;
        if (neighborMines > 0) {
            cell.textContent = neighborMines;
            cell.classList.add(`num-${neighborMines}`);
        }
        
        // 自动揭示周围空白格子
        if (neighborMines === 0) {
            revealNeighbors(x, y);
        }
        
        // 检查是否胜利
        checkWin();
    }
}

// 处理已揭示格子的点击
function handleRevealedCellClick(x, y) {
    const cellValue = gameBoard[y][x].neighborMines;
    const flaggedCount = countFlagsAround(x, y);
    
    // 如果周围旗子数量不等于格子值，则不处理
    if (flaggedCount !== cellValue) {
        return;
    }
    
    // 检查周围是否有错误标记的旗子
    const hasWrongFlags = checkWrongFlagsAround(x, y);
    
    if (hasWrongFlags) {
        // 如果有错误标记，揭示周围所有真正的地雷
        revealAllMinesAround(x, y);
        gameOver = true;
        message.textContent = '游戏结束！你标记了错误的地雷！';
        message.className = 'lose';
        
        // 停止计时
        if (timerInterval) {
            clearInterval(timerInterval);
            timerInterval = null;
        }
    } else {
        // 如果没有错误标记，揭示周围所有未标记的格子
        revealUnflaggedNeighbors(x, y);
    }
}

// 计算周围旗子数量
function countFlagsAround(x, y) {
    let count = 0;
    
    for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
            const newX = x + dx;
            const newY = y + dy;
            
            if (newX >= 0 && newX < width && newY >= 0 && newY < height) {
                if (gameBoard[newY][newX].isFlagged) {
                    count++;
                }
            }
        }
    }
    
    return count;
}

// 检查周围是否有错误标记的旗子
function checkWrongFlagsAround(x, y) {
    for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
            const newX = x + dx;
            const newY = y + dy;
            
            if (newX >= 0 && newX < width && newY >= 0 && newY < height) {
                if (gameBoard[newY][newX].isFlagged && !gameBoard[newY][newX].isMine) {
                    return true;
                }
            }
        }
    }
    
    return false;
}

// 揭示周围所有真正的地雷
function revealAllMinesAround(x, y) {
    for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
            const newX = x + dx;
            const newY = y + dy;
            
            if (newX >= 0 && newX < width && newY >= 0 && newY < height) {
                if (gameBoard[newY][newX].isMine) {
                    const cell = getCellElement(newX, newY);
                    if (!cell.classList.contains('revealed')) {
                        cell.classList.add('revealed', 'mine');
                        cell.textContent = '💣';
                    }
                }
            }
        }
    }
}

// 揭示周围所有未标记的格子
function revealUnflaggedNeighbors(x, y) {
    for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
            const newX = x + dx;
            const newY = y + dy;
            
            if (newX >= 0 && newX < width && newY >= 0 && newY < height) {
                if (!gameBoard[newY][newX].isRevealed && !gameBoard[newY][newX].isFlagged) {
                    revealCell(newX, newY);
                }
            }
        }
    }
}

// 自动揭示周围空白格子
function revealNeighbors(x, y) {
    for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
            const newX = x + dx;
            const newY = y + dy;
            
            if (newX >= 0 && newX < width && newY >= 0 && newY < height) {
                if (!gameBoard[newY][newX].isRevealed && !gameBoard[newY][newX].isFlagged) {
                    revealCell(newX, newY);
                }
            }
        }
    }
}

// 标记/取消标记旗子
function toggleFlag(x, y) {
    if (gameOver || gameBoard[y][x].isRevealed) {
        return;
    }
    
    gameBoard[y][x].isFlagged = !gameBoard[y][x].isFlagged;
    const cell = getCellElement(x, y);
    
    if (gameBoard[y][x].isFlagged) {
        cell.classList.add('flag');
        cell.textContent = '🚩';
    } else {
        cell.classList.remove('flag');
        cell.textContent = '';
    }
}

// 检查是否胜利
function checkWin() {
    if (revealedCount === width * height - mineCount) {
        gameOver = true;
        message.textContent = '恭喜你！游戏胜利！';
        message.className = 'win';
        
        // 停止计时
        if (timerInterval) {
            clearInterval(timerInterval);
            timerInterval = null;
        }
        
        // 标记所有地雷
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                if (gameBoard[y][x].isMine && !gameBoard[y][x].isFlagged) {
                    const cell = getCellElement(x, y);
                    cell.classList.add('flag');
                    cell.textContent = '🚩';
                }
            }
        }
    }
}

// 游戏结束时揭示所有地雷
function revealAllMines() {
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            if (gameBoard[y][x].isMine) {
                const cell = getCellElement(x, y);
                cell.classList.add('revealed', 'mine');
                cell.textContent = '💣';
            }
        }
    }
}

// 获取格子DOM元素
function getCellElement(x, y) {
    return document.querySelector(`[data-x="${x}"][data-y="${y}"]`);
}