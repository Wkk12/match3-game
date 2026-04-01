// 游戏配置
const config = {
    gridWidth: 8,
    gridHeight: 9,
    colorCount: 7,
    minMatch: 3,
    gameTime: 60
};

// 游戏状态
let gameState = {
    grid: [],
    score: 0,
    highScore: localStorage.getItem('match3HighScore') || 0,
    time: config.gameTime,
    isPlaying: false,
    isPaused: false,
    selectedTiles: [],
    timeInterval: null
};

// DOM 元素
const gameBoard = document.getElementById('game-board');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const timeElement = document.getElementById('time');
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const resetBtn = document.getElementById('reset-btn');

// 初始化显示最高分数
highScoreElement.textContent = gameState.highScore;

// 初始化游戏板
function initializeBoard() {
    gameState.grid = [];
    for (let y = 0; y < config.gridHeight; y++) {
        gameState.grid[y] = [];
        for (let x = 0; x < config.gridWidth; x++) {
            let color;
            do {
                color = Math.floor(Math.random() * config.colorCount) + 1;
            } while (checkImmediateMatches(x, y, color));
            gameState.grid[y][x] = color;
        }
    }
    updateBoard();
}

// 检查初始时是否有匹配
function checkImmediateMatches(x, y, color) {
    // 检查水平方向
    let horizontalCount = 1;
    // 检查左边
    for (let i = x - 1; i >= 0 && gameState.grid[y] && gameState.grid[y][i] === color; i--) {
        horizontalCount++;
    }
    // 检查右边
    for (let i = x + 1; i < config.gridWidth && gameState.grid[y] && gameState.grid[y][i] === color; i++) {
        horizontalCount++;
    }
    
    // 检查垂直方向
    let verticalCount = 1;
    // 检查上方
    for (let i = y - 1; i >= 0 && gameState.grid[i] && gameState.grid[i][x] === color; i--) {
        verticalCount++;
    }
    // 检查下方
    for (let i = y + 1; i < config.gridHeight && gameState.grid[i] && gameState.grid[i][x] === color; i++) {
        verticalCount++;
    }
    
    return horizontalCount >= config.minMatch || verticalCount >= config.minMatch;
}

// 更新游戏板显示
function updateBoard() {
    gameBoard.innerHTML = '';
    for (let y = 0; y < config.gridHeight; y++) {
        for (let x = 0; x < config.gridWidth; x++) {
            const tile = document.createElement('div');
            tile.classList.add('tile');
            tile.dataset.x = x;
            tile.dataset.y = y;
            
            const color = gameState.grid[y][x];
            if (color !== 0) {
                tile.classList.add(`color-${color}`);
                const emoji = getEmoji(color);
                if (emoji.includes('<img')) {
                    tile.innerHTML = emoji;
                } else {
                    tile.textContent = emoji;
                }
            }
            
            gameBoard.appendChild(tile);
        }
    }
}

// 图案配置（未保存的临时配置）
let tempPatterns = JSON.parse(localStorage.getItem('match3CustomPatterns')) || {};
let customPatterns = JSON.parse(localStorage.getItem('match3CustomPatterns')) || {};

// 获取表情符号或自定义图案
function getEmoji(color) {
    const emojis = ['', '⭐', '💚', '🔥', '🌱', '💜', '🍎', '🔵'];
    if (customPatterns[color]) {
        return `<img src="${customPatterns[color]}" style="width: 80%; height: 80%; object-fit: contain;" alt="pattern" />`;
    }
    return emojis[color] || '';
}

// 初始化图案预览
function initializePatternPreviews() {
    for (let i = 1; i <= 7; i++) {
        const preview = document.querySelector(`.pattern-preview[data-index="${i}"]`);
        // 使用当前已保存的配置显示
        if (customPatterns[i]) {
            preview.style.backgroundImage = `url(${customPatterns[i]})`;
            preview.textContent = '';
            preview.style.fontSize = '';
        } else {
            const emojis = ['', '⭐', '💚', '🔥', '🌱', '💜', '🍎', '🔵'];
            preview.style.backgroundImage = 'none';
            preview.textContent = emojis[i];
            preview.style.fontSize = '20px';
        }
    }
}

// 处理图案上传
function handlePatternUpload(index, file) {
    const reader = new FileReader();
    reader.onload = function(e) {
        const preview = document.querySelector(`.pattern-preview[data-index="${index}"]`);
        preview.style.backgroundImage = `url(${e.target.result})`;
        preview.textContent = '';
        preview.style.fontSize = '';
        
        // 保存到临时配置（不立即生效）
        tempPatterns[index] = e.target.result;
    };
    reader.readAsDataURL(file);
}

// 保存图案配置
function savePatterns() {
    customPatterns = { ...tempPatterns };
    localStorage.setItem('match3CustomPatterns', JSON.stringify(customPatterns));
    
    // 显示保存成功提示
    showSaveSuccess();
    
    // 更新游戏板
    if (gameState.isPlaying) {
        updateBoard();
    }
    
    // 关闭配置框
    setTimeout(() => {
        hidePatternModal();
    }, 500);
}

// 显示保存成功提示
function showSaveSuccess() {
    const modal = document.getElementById('pattern-modal');
    if (!modal) return;
    
    // 移除已有的提示
    const existingToast = modal.querySelector('.save-toast');
    if (existingToast) {
        existingToast.remove();
    }
    
    // 创建提示
    const toast = document.createElement('div');
    toast.className = 'save-toast';
    toast.textContent = '✓ 保存成功！';
    toast.style.cssText = `
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: rgba(76, 175, 80, 0.95);
        color: white;
        padding: 15px 30px;
        border-radius: 10px;
        font-size: 16px;
        font-weight: bold;
        z-index: 1000;
        animation: fadeInOut 2s ease-in-out forwards;
    `;
    
    modal.appendChild(toast);
    
    // 2秒后移除提示
    setTimeout(() => {
        if (toast.parentNode) {
            toast.remove();
        }
    }, 2000);
}

// 禁用图案配置
function disablePatternConfig() {
    const configBtn = document.getElementById('config-btn');
    if (configBtn) {
        configBtn.disabled = true;
        configBtn.style.opacity = '0.5';
    }
}

// 启用图案配置
function enablePatternConfig() {
    const configBtn = document.getElementById('config-btn');
    if (configBtn) {
        configBtn.disabled = false;
        configBtn.style.opacity = '1';
    }
}

// 显示图案配置弹窗
function showPatternModal() {
    const modal = document.getElementById('pattern-modal');
    if (modal) {
        modal.style.display = 'flex';
    }
}

// 隐藏图案配置弹窗
function hidePatternModal() {
    const modal = document.getElementById('pattern-modal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// 恢复默认图案（临时）
function resetPatterns() {
    tempPatterns = {};
    // 重置预览为默认图案
    for (let i = 1; i <= 7; i++) {
        const preview = document.querySelector(`.pattern-preview[data-index="${i}"]`);
        const emojis = ['', '⭐', '💚', '🔥', '🌱', '💜', '🍎', '🔵'];
        preview.style.backgroundImage = 'none';
        preview.textContent = emojis[i];
        preview.style.fontSize = '20px';
    }
}

// 初始化图案配置事件
function initializePatternConfig() {
    // 初始化预览
    initializePatternPreviews();
    
    // 为预览添加点击事件
    document.querySelectorAll('.pattern-preview').forEach(preview => {
        preview.addEventListener('click', function() {
            const index = this.dataset.index;
            const input = document.querySelector(`.pattern-upload[data-index="${index}"]`);
            input.click();
        });
    });
    
    // 为文件输入添加change事件
    document.querySelectorAll('.pattern-upload').forEach(input => {
        input.addEventListener('change', function(e) {
            if (e.target.files && e.target.files[0]) {
                const index = this.dataset.index;
                handlePatternUpload(index, e.target.files[0]);
            }
        });
    });
    
    // 恢复默认图案按钮
    const resetBtn = document.getElementById('reset-patterns');
    if (resetBtn) {
        resetBtn.addEventListener('click', resetPatterns);
    }
    
    // 保存按钮
    const saveBtn = document.getElementById('save-patterns');
    if (saveBtn) {
        saveBtn.addEventListener('click', savePatterns);
    }
    
    // 配置按钮
    const configBtn = document.getElementById('config-btn');
    if (configBtn) {
        configBtn.addEventListener('click', showPatternModal);
    }
    
    // 关闭配置弹窗
    const closeBtn = document.getElementById('close-config');
    if (closeBtn) {
        closeBtn.addEventListener('click', hidePatternModal);
    }
    
    // 点击弹窗外部关闭
    const modal = document.getElementById('pattern-modal');
    if (modal) {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                hidePatternModal();
            }
        });
    }
}

// 滑动相关变量
let isDragging = false;
let startX, startY;
let startTile = null;

// 处理触摸/鼠标按下
function handleStart(e) {
    if (!gameState.isPlaying || gameState.isPaused) return;
    
    isDragging = true;
    const tile = e.target.closest('.tile');
    if (tile) {
        startX = parseInt(tile.dataset.x);
        startY = parseInt(tile.dataset.y);
        startTile = tile;
    }
}

// 处理触摸/鼠标移动
function handleMove(e) {
    if (!isDragging || !startTile) return;
    
    e.preventDefault();
}

// 处理触摸/鼠标结束
function handleEnd(e) {
    if (!isDragging || !startTile) return;
    
    let endX, endY;
    
    if (e.type === 'touchend') {
        const touch = e.changedTouches[0];
        const element = document.elementFromPoint(touch.clientX, touch.clientY);
        if (element && element.classList.contains('tile')) {
            endX = parseInt(element.dataset.x);
            endY = parseInt(element.dataset.y);
        }
    } else {
        const tile = e.target.closest('.tile');
        if (tile && tile.classList.contains('tile')) {
            endX = parseInt(tile.dataset.x);
            endY = parseInt(tile.dataset.y);
        }
    }
    
    if (endX !== undefined && endY !== undefined) {
        handleSwipe(startX, startY, endX, endY);
    }
    
    isDragging = false;
    startTile = null;
}

// 处理滑动
function handleSwipe(fromX, fromY, toX, toY) {
    // 检查是否相邻
    if (isAdjacent({ x: fromX, y: fromY }, { x: toX, y: toY })) {
        // 先临时交换检查是否有匹配
        const temp = gameState.grid[fromY][fromX];
        gameState.grid[fromY][fromX] = gameState.grid[toY][toX];
        gameState.grid[toY][toX] = temp;
        
        const matches = findMatches();
        
        // 交换回来
        gameState.grid[fromY][fromX] = gameState.grid[toY][toX];
        gameState.grid[toY][toX] = temp;
        
        if (matches.length >= config.minMatch) {
            // 有匹配，执行交换动画并消除
            swapTiles({ x: fromX, y: fromY }, { x: toX, y: toY });
            
            // 等待交换动画完成后消除
            setTimeout(() => {
                removeMatches(matches);
                gameState.score += matches.length * 10;
                scoreElement.textContent = gameState.score;
                
                // 等待消除动画完成后再处理
                setTimeout(() => {
                    dropTiles();
                    generateNewTiles();
                    checkChainMatches();
                }, 600);
            }, 350);
        } else {
            // 无匹配，执行交换动画后再交换回来
            swapTiles({ x: fromX, y: fromY }, { x: toX, y: toY });
            
            setTimeout(() => {
                swapTiles({ x: fromX, y: fromY }, { x: toX, y: toY });
            }, 350);
        }
    }
}

// 查找所有相连的相同颜色方块
function findConnectedTiles(x, y, color) {
    const visited = Array(config.gridHeight).fill().map(() => Array(config.gridWidth).fill(false));
    const connected = [];
    
    function dfs(x, y) {
        if (x < 0 || x >= config.gridWidth || y < 0 || y >= config.gridHeight) return;
        if (visited[y][x]) return;
        if (gameState.grid[y][x] !== color) return;
        
        visited[y][x] = true;
        connected.push({ x, y });
        
        dfs(x + 1, y);
        dfs(x - 1, y);
        dfs(x, y + 1);
        dfs(x, y - 1);
    }
    
    dfs(x, y);
    return connected;
}

// 检查是否相邻
function isAdjacent(tile1, tile2) {
    const dx = Math.abs(tile1.x - tile2.x);
    const dy = Math.abs(tile1.y - tile2.y);
    return (dx === 1 && dy === 0) || (dx === 0 && dy === 1);
}

// 交换方块
function swapTiles(tile1, tile2) {
    const tile1Element = document.querySelector(`.tile[data-x="${tile1.x}"][data-y="${tile1.y}"]`);
    const tile2Element = document.querySelector(`.tile[data-x="${tile2.x}"][data-y="${tile2.y}"]`);
    
    if (tile1Element && tile2Element) {
        const rect1 = tile1Element.getBoundingClientRect();
        const rect2 = tile2Element.getBoundingClientRect();
        
        const offsetX1 = rect2.left - rect1.left;
        const offsetY1 = rect2.top - rect1.top;
        const offsetX2 = rect1.left - rect2.left;
        const offsetY2 = rect1.top - rect2.top;
        
        tile1Element.style.transition = 'transform 0.3s ease';
        tile2Element.style.transition = 'transform 0.3s ease';
        
        tile1Element.style.transform = `translate(${offsetX1}px, ${offsetY1}px)`;
        tile2Element.style.transform = `translate(${offsetX2}px, ${offsetY2}px)`;
        
        setTimeout(() => {
            const temp = gameState.grid[tile1.y][tile1.x];
            gameState.grid[tile1.y][tile1.x] = gameState.grid[tile2.y][tile2.x];
            gameState.grid[tile2.y][tile2.x] = temp;
            
            tile1Element.style.transition = '';
            tile2Element.style.transition = '';
            tile1Element.style.transform = '';
            tile2Element.style.transform = '';
            
            updateBoard();
        }, 300);
    } else {
        const temp = gameState.grid[tile1.y][tile1.x];
        gameState.grid[tile1.y][tile1.x] = gameState.grid[tile2.y][tile2.x];
        gameState.grid[tile2.y][tile2.x] = temp;
        updateBoard();
    }
}

// 查找匹配
function findMatches() {
    const matches = [];
    const visited = Array(config.gridHeight).fill().map(() => Array(config.gridWidth).fill(false));
    
    // 检查水平匹配
    for (let y = 0; y < config.gridHeight; y++) {
        let count = 1;
        let currentColor = gameState.grid[y][0];
        
        if (currentColor === 0) {
            count = 0;
        }
        
        for (let x = 1; x < config.gridWidth; x++) {
            const color = gameState.grid[y][x];
            
            if (color === 0) {
                if (count >= config.minMatch) {
                    for (let i = x - count; i < x; i++) {
                        if (!visited[y][i] && gameState.grid[y][i] !== 0) {
                            matches.push({ x: i, y });
                            visited[y][i] = true;
                        }
                    }
                }
                count = 0;
                currentColor = 0;
            } else if (color === currentColor) {
                count++;
            } else {
                if (count >= config.minMatch) {
                    for (let i = x - count; i < x; i++) {
                        if (!visited[y][i] && gameState.grid[y][i] !== 0) {
                            matches.push({ x: i, y });
                            visited[y][i] = true;
                        }
                    }
                }
                count = 1;
                currentColor = color;
            }
        }
        
        if (count >= config.minMatch) {
            for (let i = config.gridWidth - count; i < config.gridWidth; i++) {
                if (!visited[y][i] && gameState.grid[y][i] !== 0) {
                    matches.push({ x: i, y });
                    visited[y][i] = true;
                }
            }
        }
    }
    
    // 检查垂直匹配
    for (let x = 0; x < config.gridWidth; x++) {
        let count = 1;
        let currentColor = gameState.grid[0][x];
        
        if (currentColor === 0) {
            count = 0;
        }
        
        for (let y = 1; y < config.gridHeight; y++) {
            const color = gameState.grid[y][x];
            
            if (color === 0) {
                if (count >= config.minMatch) {
                    for (let i = y - count; i < y; i++) {
                        if (!visited[i][x] && gameState.grid[i][x] !== 0) {
                            matches.push({ x, y: i });
                            visited[i][x] = true;
                        }
                    }
                }
                count = 0;
                currentColor = 0;
            } else if (color === currentColor) {
                count++;
            } else {
                if (count >= config.minMatch) {
                    for (let i = y - count; i < y; i++) {
                        if (!visited[i][x] && gameState.grid[i][x] !== 0) {
                            matches.push({ x, y: i });
                            visited[i][x] = true;
                        }
                    }
                }
                count = 1;
                currentColor = color;
            }
        }
        
        if (count >= config.minMatch) {
            for (let i = config.gridHeight - count; i < config.gridHeight; i++) {
                if (!visited[i][x] && gameState.grid[i][x] !== 0) {
                    matches.push({ x, y: i });
                    visited[i][x] = true;
                }
            }
        }
    }
    
    return matches;
}

// 移除匹配的方块
function removeMatches(matches) {
    matches.forEach(match => {
        const tile = document.querySelector(`.tile[data-x="${match.x}"][data-y="${match.y}"]`);
        if (tile) {
            tile.classList.add('matched');
        }
    });
    
    setTimeout(() => {
        matches.forEach(match => {
            gameState.grid[match.y][match.x] = 0;
        });
        updateBoard();
    }, 500);
}

// 方块下落
function dropTiles() {
    for (let x = 0; x < config.gridWidth; x++) {
        let emptySpaces = 0;
        
        for (let y = config.gridHeight - 1; y >= 0; y--) {
            if (gameState.grid[y][x] === 0) {
                emptySpaces++;
            } else if (emptySpaces > 0) {
                gameState.grid[y + emptySpaces][x] = gameState.grid[y][x];
                gameState.grid[y][x] = 0;
            }
        }
    }
}

// 生成新方块
function generateNewTiles() {
    for (let x = 0; x < config.gridWidth; x++) {
        for (let y = 0; y < config.gridHeight; y++) {
            if (gameState.grid[y][x] === 0) {
                let color;
                do {
                    color = Math.floor(Math.random() * config.colorCount) + 1;
                } while (checkImmediateMatches(x, y, color));
                gameState.grid[y][x] = color;
            }
        }
    }
    updateBoard();
}

// 检查是否有可匹配的方块
function hasPossibleMatches() {
    for (let y = 0; y < config.gridHeight; y++) {
        for (let x = 0; x < config.gridWidth; x++) {
            if (x < config.gridWidth - 1) {
                [gameState.grid[y][x], gameState.grid[y][x + 1]] = [gameState.grid[y][x + 1], gameState.grid[y][x]];
                if (findMatches().length >= config.minMatch) {
                    [gameState.grid[y][x], gameState.grid[y][x + 1]] = [gameState.grid[y][x + 1], gameState.grid[y][x]];
                    return true;
                }
                [gameState.grid[y][x], gameState.grid[y][x + 1]] = [gameState.grid[y][x + 1], gameState.grid[y][x]];
            }
            
            if (y < config.gridHeight - 1) {
                [gameState.grid[y][x], gameState.grid[y + 1][x]] = [gameState.grid[y + 1][x], gameState.grid[y][x]];
                if (findMatches().length >= config.minMatch) {
                    [gameState.grid[y][x], gameState.grid[y + 1][x]] = [gameState.grid[y + 1][x], gameState.grid[y][x]];
                    return true;
                }
                [gameState.grid[y][x], gameState.grid[y + 1][x]] = [gameState.grid[y + 1][x], gameState.grid[y][x]];
            }
        }
    }
    return false;
}

// 重新排序方块
function reshuffleTiles() {
    const tiles = [];
    for (let y = 0; y < config.gridHeight; y++) {
        for (let x = 0; x < config.gridWidth; x++) {
            if (gameState.grid[y][x] !== 0) {
                tiles.push(gameState.grid[y][x]);
            }
        }
    }
    
    for (let i = tiles.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
    }
    
    let index = 0;
    for (let y = 0; y < config.gridHeight; y++) {
        for (let x = 0; x < config.gridWidth; x++) {
            if (index < tiles.length) {
                gameState.grid[y][x] = tiles[index];
                index++;
            } else {
                gameState.grid[y][x] = 0;
            }
        }
    }
    
    generateNewTiles();
    
    const matches = findMatches();
    if (matches.length >= config.minMatch) {
        removeMatches(matches);
        setTimeout(() => {
            dropTiles();
            generateNewTiles();
        }, 600);
    }
}

// 检查连锁匹配
function checkChainMatches() {
    setTimeout(() => {
        const matches = findMatches();
        if (matches.length >= config.minMatch) {
            removeMatches(matches);
            gameState.score += matches.length * 10;
            scoreElement.textContent = gameState.score;
            
            setTimeout(() => {
                dropTiles();
                generateNewTiles();
                checkChainMatches();
            }, 600);
        } else {
            if (!hasPossibleMatches()) {
                reshuffleTiles();
            }
        }
    }, 600);
}

// 开始游戏
function startGame() {
    if (!gameState.isPlaying) {
        gameState.isPlaying = true;
        gameState.isPaused = false;
        gameState.score = 0;
        gameState.time = config.gameTime;
        gameState.selectedTiles = [];
        
        scoreElement.textContent = gameState.score;
        timeElement.textContent = gameState.time;
        
        startBtn.disabled = true;
        pauseBtn.disabled = false;
        pauseBtn.textContent = '暂停';
        
        // 禁用图案配置
        disablePatternConfig();
        
        initializeBoard();
        
        if (!hasPossibleMatches()) {
            reshuffleTiles();
        }
        
        gameState.timeInterval = setInterval(() => {
            if (!gameState.isPaused) {
                gameState.time--;
                timeElement.textContent = gameState.time;
                
                if (gameState.time <= 0) {
                    gameOver();
                }
            }
        }, 1000);
    }
}

// 暂停/继续游戏
function togglePause() {
    if (!gameState.isPlaying) return;
    
    gameState.isPaused = !gameState.isPaused;
    
    if (gameState.isPaused) {
        pauseBtn.textContent = '继续';
        gameBoard.classList.add('paused');
        showPauseModal();
    } else {
        pauseBtn.textContent = '暂停';
        gameBoard.classList.remove('paused');
        hidePauseModal();
    }
}

// 显示暂停弹窗
function showPauseModal() {
    const modal = document.createElement('div');
    modal.id = 'pause-modal';
    modal.classList.add('modal');
    modal.innerHTML = `
        <div class="modal-content">
            <h2>游戏暂停</h2>
            <p>当前得分: ${gameState.score}</p>
            <button id="resume-btn">继续游戏</button>
        </div>
    `;
    document.body.appendChild(modal);
    
    document.getElementById('resume-btn').addEventListener('click', () => {
        togglePause();
    });
}

// 隐藏暂停弹窗
function hidePauseModal() {
    const modal = document.getElementById('pause-modal');
    if (modal) {
        modal.remove();
    }
}

// 重置游戏
function resetGame() {
    clearInterval(gameState.timeInterval);
    gameState.isPlaying = false;
    gameState.isPaused = false;
    gameState.score = 0;
    gameState.time = config.gameTime;
    gameState.selectedTiles = [];
    
    scoreElement.textContent = gameState.score;
    timeElement.textContent = gameState.time;
    
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    pauseBtn.textContent = '暂停';
    
    // 启用图案配置
    enablePatternConfig();
    
    hidePauseModal();
    initializeBoard();
}

// 游戏结束
function gameOver() {
    clearInterval(gameState.timeInterval);
    gameState.isPlaying = false;
    pauseBtn.disabled = true;
    startBtn.disabled = false;
    
    // 启用图案配置
    enablePatternConfig();
    
    if (gameState.score > gameState.highScore) {
        gameState.highScore = gameState.score;
        localStorage.setItem('match3HighScore', gameState.highScore);
        highScoreElement.textContent = gameState.highScore;
    }
    
    showGameOverModal();
}

// 显示游戏结束弹窗
function showGameOverModal() {
    const isNewRecord = gameState.score > 0 && gameState.score >= gameState.highScore;
    const modal = document.createElement('div');
    modal.classList.add('modal');
    modal.innerHTML = `
        <div class="modal-content">
            <h2>游戏结束</h2>
            <p>最终得分: ${gameState.score}</p>
            ${isNewRecord ? '<p style="color: #ffd700; font-weight: bold;">🎉 新纪录！</p>' : ''}
            <p>最高记录: ${gameState.highScore}</p>
            <div style="display: flex; gap: 10px; justify-content: center; margin-top: 20px;">
                <button id="play-again-btn">再玩一次</button>
                <button id="back-home-btn">返回首页</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    
    document.getElementById('play-again-btn').addEventListener('click', () => {
        modal.remove();
        startGame();
    });
    
    document.getElementById('back-home-btn').addEventListener('click', () => {
        modal.remove();
        resetGame();
    });
}

// 事件监听器
gameBoard.addEventListener('mousedown', handleStart);
gameBoard.addEventListener('mousemove', handleMove);
gameBoard.addEventListener('mouseup', handleEnd);
gameBoard.addEventListener('mouseleave', () => { isDragging = false; startTile = null; });

gameBoard.addEventListener('touchstart', handleStart, { passive: false });
gameBoard.addEventListener('touchmove', handleMove, { passive: false });
gameBoard.addEventListener('touchend', handleEnd);

startBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', togglePause);
resetBtn.addEventListener('click', resetGame);

// 初始化
initializeBoard();
initializePatternConfig();
