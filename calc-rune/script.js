let runeInitialized = false;
const runeUpgradeRequirements = [
    15, 19, 24, 31, 40, 50, 62, 77, 96, 120,
    156, 202, 262, 340, 442, 574, 746, 1007, 1359
];

const arcaneRuneCosts = [
    12600000, 15300000, 18700000, 22700000, 27600000,
    33600000, 40800000, 49700000, 60400000, 73400000,
    92900000, 117500000, 148700000, 188200000, 235300000,
    294100000, 367600000, 459500000, 574300000
];

const arcaneRuneSymbols = [
    { id: 'vanishing', name: '消逝的旅途', short: '旅', tone: 'violet', image: '../assets/runes/icon_消逝的旅途.png', costs: arcaneRuneCosts },
    { id: 'chu-chu', name: '啾啾艾爾蘭', short: '啾', tone: 'aqua', image: '../assets/runes/icon_啾啾艾爾蘭.png', costs: arcaneRuneCosts },
    { id: 'lachelein', name: '拉契爾恩', short: '契', tone: 'rose', image: '../assets/runes/icon_拉契爾恩.png', costs: arcaneRuneCosts },
    { id: 'arcana', name: '阿爾卡娜', short: '卡', tone: 'indigo', image: '../assets/runes/icon_阿爾卡娜.png', costs: arcaneRuneCosts },
    { id: 'morass', name: '魔菈斯', short: '菈', tone: 'amber', image: '../assets/runes/icon_魔菈斯.png', costs: arcaneRuneCosts },
    { id: 'esfera', name: '艾斯佩拉', short: '艾', tone: 'blue', image: '../assets/runes/icon_艾斯佩拉.png', costs: arcaneRuneCosts }
];

const authenticRuneRequirements = [13, 33, 53, 73, 93, 113, 133, 153, 173, 193];
const esetraAuthenticRuneCosts = [
    7600000, 27000000, 65800000, 132600000, 235000000,
    381500000, 579900000, 738300000, 1064800000, 1267500000
];
const cerniumAuthenticRuneCosts = [...esetraAuthenticRuneCosts];
const authenticRuneSymbols = [
    { id: 'esetra', region: '愛琳', name: '埃賽特拉', short: '埃', tone: 'aqua', image: '../assets/runes/icon_埃賽特拉.png', costs: esetraAuthenticRuneCosts },
    { id: 'aer', region: '愛琳', name: '阿埃爾（아에르）', short: '阿', tone: 'rose', image: '../assets/runes/icon_阿埃爾.png', locked: true },
    {
        id: 'cernium',
        region: '格蘭蒂斯',
        name: '賽爾尼溫',
        short: '賽',
        tone: 'indigo',
        image: '../assets/runes/icon_賽爾尼溫.png',
        costs: cerniumAuthenticRuneCosts,
        provisionalCosts: true
    },
    { id: 'arcs', region: '格蘭蒂斯', name: '阿爾克斯', short: '克', tone: 'amber', image: '../assets/runes/icon_阿爾克斯.png', locked: true },
    { id: 'odium', region: '格蘭蒂斯', name: '奧迪溫', short: '奧', tone: 'blue', image: '../assets/runes/icon_奧迪溫.png', locked: true }
];
const runeStorageKey = 'gmsm-rune-calculator-state-v1';
let runeStateReady = false;

function runeLevelOptions(selectedLevel, maxLevel = 20) {
    let options = '';
    for (let level = 1; level <= maxLevel; level++) {
        options += `<option value="${level}"${level === selectedLevel ? ' selected' : ''}>Lv.${level}</option>`;
    }
    return options;
}

function initRuneCalculator() {
    const cardsGrid = document.getElementById('rune-cards-grid');
    const grandSymbolList = document.getElementById('rune-grand-symbol-list');
    if (!cardsGrid || !grandSymbolList) return;

    cardsGrid.innerHTML = arcaneRuneSymbols.map(symbol => `
        <article class="rune-calc-card rune-tone-${symbol.tone}" id="rune-card-${symbol.id}">
            <div class="rune-card-header">
                <div class="rune-card-symbol" aria-hidden="true">
                    <span>${symbol.short}</span>
                    <img src="${symbol.image}" alt="" onerror="this.style.display='none'">
                </div>
                <div class="rune-card-title">
                    <h3>${symbol.name}</h3>
                </div>
                <span class="rune-card-level-badge" id="rune-level-badge-${symbol.id}">Lv.1</span>
            </div>

            <div class="rune-card-inputs">
                <label>
                    <span>目前等級</span>
                    <select id="rune-current-${symbol.id}" aria-label="${symbol.name}目前等級" onchange="handleRuneLevelChange('${symbol.id}')">
                        ${runeLevelOptions(1)}
                    </select>
                </label>
                <label>
                    <span>已投入成長值</span>
                    <div class="rune-progress-input site-value-centered">
                        <input id="rune-progress-${symbol.id}" type="text" inputmode="numeric" value="0" aria-label="${symbol.name}已投入成長值" oninput="updateRuneCard('${symbol.id}')">
                        <small class="site-value-affix site-value-suffix">個</small>
                    </div>
                    <small class="rune-current-requirement" id="rune-next-requirement-${symbol.id}">升級需要 15</small>
                </label>
                <label>
                    <span>目標等級</span>
                    <select id="rune-target-${symbol.id}" aria-label="${symbol.name}目標等級" onchange="updateRuneCard('${symbol.id}')">
                        ${runeLevelOptions(20)}
                    </select>
                </label>
            </div>

            <div class="rune-card-results" aria-live="polite">
                <div class="rune-card-result resource" aria-label="尚需符文">
                    <span class="rune-card-resource-line">
                        <span class="rune-card-resource-icon" aria-hidden="true">
                            <img src="${symbol.image}" alt="" onerror="this.style.display='none'">
                        </span>
                        <strong id="rune-needed-${symbol.id}">0</strong>
                    </span>
                </div>
                <div class="rune-card-result meso" aria-label="強化費用">
                    <span class="rune-card-meso-line">
                        <span class="rune-card-coin-icon" aria-hidden="true">
                            <span class="rune-coin-fallback">₥</span>
                            <img src="../assets/common/icon_楓幣.png?v=meso-asset1" alt="" onerror="this.style.display='none'">
                        </span>
                        <strong id="rune-mesos-${symbol.id}">0</strong>
                    </span>
                </div>
            </div>
            <p class="rune-card-status" id="rune-status-${symbol.id}"></p>
        </article>
    `).join('');

    grandSymbolList.innerHTML = arcaneRuneSymbols.map(symbol => `
        <div class="rune-grand-symbol-entry" title="${symbol.name}">
            <span class="rune-grand-symbol-image" aria-hidden="true">
                <img src="${symbol.image}" alt="" onerror="this.style.display='none'">
            </span>
            <strong id="rune-grand-needed-${symbol.id}">0</strong>
        </div>
    `).join('');

    arcaneRuneSymbols.forEach(symbol => updateRuneCard(symbol.id, false));
    updateRuneGrandTotal();
    initAuthenticRuneCalculator();
    restoreRuneCalculatorState();
    runeStateReady = true;
}

function getRuneInputState(runeId) {
    const currentSelect = document.getElementById(`rune-current-${runeId}`);
    const targetSelect = document.getElementById(`rune-target-${runeId}`);
    const progressInput = document.getElementById(`rune-progress-${runeId}`);
    if (!currentSelect || !targetSelect || !progressInput) return null;

    const cleanProgress = progressInput.value.replace(/[^\d]/g, '');
    if (progressInput.value !== cleanProgress) progressInput.value = cleanProgress;

    return {
        currentSelect,
        targetSelect,
        progressInput,
        currentLevel: Math.min(20, Math.max(1, Number(currentSelect.value) || 1)),
        targetLevel: Math.min(20, Math.max(1, Number(targetSelect.value) || 20)),
        investedProgress: Math.max(0, Number(cleanProgress) || 0)
    };
}

function handleRuneLevelChange(runeId) {
    const state = getRuneInputState(runeId);
    if (!state) return;
    if (state.targetLevel < state.currentLevel) {
        state.targetSelect.value = String(state.currentLevel);
    }
    updateRuneCard(runeId);
}

function updateRuneCard(runeId, updateGrandTotal = true) {
    const symbol = arcaneRuneSymbols.find(item => item.id === runeId);
    const state = getRuneInputState(runeId);
    if (!symbol || !state) return;

    let { currentLevel, targetLevel, investedProgress, targetSelect } = state;
    if (targetLevel < currentLevel) {
        targetLevel = currentLevel;
        targetSelect.value = String(targetLevel);
    }

    Array.from(targetSelect.options).forEach(option => {
        option.disabled = Number(option.value) < currentLevel;
    });

    let rangeSymbols = 0;
    let totalMesos = 0;
    for (let level = currentLevel; level < targetLevel; level++) {
        const index = level - 1;
        rangeSymbols += runeUpgradeRequirements[index] || 0;
        totalMesos += symbol.costs[index] || 0;
    }

    const neededSymbols = Math.max(0, rangeSymbols - investedProgress);
    const excessProgress = Math.max(0, investedProgress - rangeSymbols);
    const nextRequirement = currentLevel < 20 ? runeUpgradeRequirements[currentLevel - 1] : 0;
    const neededElement = document.getElementById(`rune-needed-${runeId}`);
    const mesosElement = document.getElementById(`rune-mesos-${runeId}`);
    const statusElement = document.getElementById(`rune-status-${runeId}`);
    const badgeElement = document.getElementById(`rune-level-badge-${runeId}`);
    const nextElement = document.getElementById(`rune-next-requirement-${runeId}`);
    const cardElement = document.getElementById(`rune-card-${runeId}`);

    neededElement.textContent = neededSymbols.toLocaleString('zh-TW');
    mesosElement.textContent = totalMesos.toLocaleString('zh-TW');
    neededElement.dataset.value = String(neededSymbols);
    mesosElement.dataset.value = String(totalMesos);
    badgeElement.textContent = `Lv.${currentLevel}`;
    nextElement.textContent = currentLevel < 20
        ? `目前升級需要 ${nextRequirement.toLocaleString('zh-TW')}`
        : '目前已達最高等級';

    cardElement.classList.toggle('is-ready', neededSymbols === 0 && targetLevel > currentLevel);
    cardElement.classList.toggle('is-complete', targetLevel === currentLevel);

    if (targetLevel === currentLevel) {
        statusElement.textContent = `目標同為 Lv.${currentLevel}，不需要額外資源。`;
    } else if (neededSymbols === 0) {
        statusElement.textContent = excessProgress > 0
            ? `已投入的成長值足夠升至 Lv.${targetLevel}，超過此目標 ${excessProgress.toLocaleString('zh-TW')} 個。`
            : `已投入的成長值剛好足夠升至 Lv.${targetLevel}。`;
    } else {
        statusElement.textContent = `區間需求 ${rangeSymbols.toLocaleString('zh-TW')}，已投入 ${investedProgress.toLocaleString('zh-TW')}。`;
    }

    if (updateGrandTotal) updateRuneGrandTotal();
    saveRuneCalculatorState();
}

function updateRuneGrandTotal() {
    let grandMesos = 0;

    arcaneRuneSymbols.forEach(symbol => {
        const neededElement = document.getElementById(`rune-needed-${symbol.id}`);
        const mesosElement = document.getElementById(`rune-mesos-${symbol.id}`);
        const grandNeededElement = document.getElementById(`rune-grand-needed-${symbol.id}`);
        if (grandNeededElement) {
            grandNeededElement.textContent = (Number(neededElement?.dataset.value) || 0).toLocaleString('zh-TW');
        }
        grandMesos += Number(mesosElement?.dataset.value) || 0;
    });

    const grandMesosElement = document.getElementById('rune-grand-mesos');
    if (grandMesosElement) grandMesosElement.textContent = grandMesos.toLocaleString('zh-TW');
}

function resetAllRuneCards() {
    arcaneRuneSymbols.forEach(symbol => {
        const currentSelect = document.getElementById(`rune-current-${symbol.id}`);
        const targetSelect = document.getElementById(`rune-target-${symbol.id}`);
        const progressInput = document.getElementById(`rune-progress-${symbol.id}`);
        if (!currentSelect || !targetSelect || !progressInput) return;
        currentSelect.value = '1';
        targetSelect.value = '20';
        progressInput.value = '0';
        updateRuneCard(symbol.id, false);
    });
    updateRuneGrandTotal();
}

function renderAuthenticRuneCard(symbol) {
    if (symbol.locked) {
        return `
            <article class="rune-calc-card authentic-rune-card authentic-rune-card-locked rune-tone-${symbol.tone}"
                id="authentic-card-${symbol.id}" aria-disabled="true">
                <div class="rune-card-header">
                    <div class="rune-card-symbol authentic-card-symbol" aria-hidden="true">
                        <span>${symbol.short}</span>
                        <img src="${symbol.image}" alt="" onerror="this.style.display='none'">
                    </div>
                    <div class="rune-card-title">
                        <h3>${symbol.name}</h3>
                    </div>
                    <span class="authentic-locked-badge">尚未開放</span>
                </div>
            </article>
        `;
    }

    return `
        <article class="rune-calc-card authentic-rune-card rune-tone-${symbol.tone}" id="authentic-card-${symbol.id}">
            <div class="rune-card-header">
                <div class="rune-card-symbol authentic-card-symbol" aria-hidden="true">
                    <span>${symbol.short}</span>
                    <img src="${symbol.image}" alt="" onerror="this.style.display='none'">
                </div>
                <div class="rune-card-title">
                    <h3>${symbol.name}</h3>
                </div>
                <span class="rune-card-level-badge" id="authentic-level-badge-${symbol.id}">Lv.1</span>
            </div>

            <div class="rune-card-inputs">
                <label>
                    <span>目前等級</span>
                    <select id="authentic-current-${symbol.id}" aria-label="${symbol.name}目前等級" onchange="handleAuthenticLevelChange('${symbol.id}')">
                        ${runeLevelOptions(1, 11)}
                    </select>
                </label>
                <label>
                    <span>已投入成長值</span>
                    <div class="rune-progress-input site-value-centered">
                        <input id="authentic-progress-${symbol.id}" type="text" inputmode="numeric" value="0" aria-label="${symbol.name}已投入成長值" oninput="updateAuthenticRuneCard('${symbol.id}')">
                        <small class="site-value-affix site-value-suffix">個</small>
                    </div>
                    <small class="rune-current-requirement" id="authentic-next-requirement-${symbol.id}">目前升級需要 13</small>
                </label>
                <label>
                    <span>目標等級</span>
                    <select id="authentic-target-${symbol.id}" aria-label="${symbol.name}目標等級" onchange="updateAuthenticRuneCard('${symbol.id}')">
                        ${runeLevelOptions(11, 11)}
                    </select>
                </label>
            </div>

            <div class="rune-card-results" aria-live="polite">
                <div class="rune-card-result resource" aria-label="尚需符文">
                    <span class="rune-card-resource-line">
                        <span class="rune-card-resource-icon" aria-hidden="true">
                            <img src="${symbol.image}" alt="" onerror="this.style.display='none'">
                        </span>
                        <strong id="authentic-needed-${symbol.id}">0</strong>
                    </span>
                </div>
                <div class="rune-card-result meso" aria-label="強化費用">
                    <span class="rune-card-meso-line">
                        <span class="rune-card-coin-icon" aria-hidden="true">
                            <span class="rune-coin-fallback">₥</span>
                            <img src="../assets/common/icon_楓幣.png?v=meso-asset1" alt="" onerror="this.style.display='none'">
                        </span>
                        <strong id="authentic-mesos-${symbol.id}">0</strong>
                    </span>
                </div>
            </div>
            <p class="rune-card-status" id="authentic-status-${symbol.id}"></p>
        </article>
    `;
}

function initAuthenticRuneCalculator() {
    const authenticList = document.getElementById('authentic-rune-list');
    const authenticGrandList = document.getElementById('authentic-grand-symbol-list');
    if (!authenticList || !authenticGrandList || authenticList.children.length) return;

    const authenticRegions = ['愛琳', '格蘭蒂斯'];
    authenticList.innerHTML = authenticRegions.map(region => {
        const regionSymbols = authenticRuneSymbols.filter(symbol => symbol.region === region);
        return `
            <section class="authentic-rune-group">
                <div class="authentic-region-tab">${region}</div>
                <div class="authentic-region-cards">
                    ${regionSymbols.map(renderAuthenticRuneCard).join('')}
                </div>
            </section>
        `;
    }).join('');

    authenticGrandList.innerHTML = authenticRuneSymbols.filter(symbol => !symbol.locked).map(symbol => `
        <div class="rune-grand-symbol-entry" title="${symbol.name}">
            <span class="rune-grand-symbol-image" aria-hidden="true">
                <img src="${symbol.image}" alt="" onerror="this.style.display='none'">
            </span>
            <strong id="authentic-grand-needed-${symbol.id}">0</strong>
        </div>
    `).join('');

    authenticRuneSymbols.filter(symbol => !symbol.locked).forEach(symbol => updateAuthenticRuneCard(symbol.id));
}

function getAuthenticRuneInputState(runeId) {
    const currentSelect = document.getElementById(`authentic-current-${runeId}`);
    const targetSelect = document.getElementById(`authentic-target-${runeId}`);
    const progressInput = document.getElementById(`authentic-progress-${runeId}`);
    if (!currentSelect || !targetSelect || !progressInput) return null;

    const cleanProgress = progressInput.value.replace(/[^\d]/g, '');
    if (progressInput.value !== cleanProgress) progressInput.value = cleanProgress;

    return {
        currentSelect,
        targetSelect,
        progressInput,
        currentLevel: Math.min(11, Math.max(1, Number(currentSelect.value) || 1)),
        targetLevel: Math.min(11, Math.max(1, Number(targetSelect.value) || 11)),
        investedProgress: Math.max(0, Number(cleanProgress) || 0)
    };
}

function handleAuthenticLevelChange(runeId) {
    const state = getAuthenticRuneInputState(runeId);
    if (!state) return;
    if (state.targetLevel < state.currentLevel) {
        state.targetSelect.value = String(state.currentLevel);
    }
    updateAuthenticRuneCard(runeId);
}

function updateAuthenticRuneCard(runeId) {
    const symbol = authenticRuneSymbols.find(item => item.id === runeId);
    const state = getAuthenticRuneInputState(runeId);
    if (!symbol || symbol.locked || !state) return;

    let { currentLevel, targetLevel, investedProgress, targetSelect } = state;
    if (targetLevel < currentLevel) {
        targetLevel = currentLevel;
        targetSelect.value = String(targetLevel);
    }

    Array.from(targetSelect.options).forEach(option => {
        option.disabled = Number(option.value) < currentLevel;
    });

    let rangeSymbols = 0;
    let totalMesos = 0;
    for (let level = currentLevel; level < targetLevel; level++) {
        const index = level - 1;
        rangeSymbols += authenticRuneRequirements[index] || 0;
        totalMesos += symbol.costs?.[index] || 0;
    }

    const neededSymbols = Math.max(0, rangeSymbols - investedProgress);
    const excessProgress = Math.max(0, investedProgress - rangeSymbols);
    const nextRequirement = currentLevel < 11 ? authenticRuneRequirements[currentLevel - 1] : 0;
    const neededElement = document.getElementById(`authentic-needed-${runeId}`);
    const mesosElement = document.getElementById(`authentic-mesos-${runeId}`);
    const statusElement = document.getElementById(`authentic-status-${runeId}`);
    const badgeElement = document.getElementById(`authentic-level-badge-${runeId}`);
    const nextElement = document.getElementById(`authentic-next-requirement-${runeId}`);
    const cardElement = document.getElementById(`authentic-card-${runeId}`);

    neededElement.textContent = neededSymbols.toLocaleString('zh-TW');
    mesosElement.textContent = totalMesos.toLocaleString('zh-TW');
    neededElement.dataset.value = String(neededSymbols);
    mesosElement.dataset.value = String(totalMesos);
    badgeElement.textContent = `Lv.${currentLevel}`;
    nextElement.textContent = currentLevel < 11
        ? `目前升級需要 ${nextRequirement.toLocaleString('zh-TW')}`
        : '目前已達最高等級';

    cardElement.classList.toggle('is-ready', neededSymbols === 0 && targetLevel > currentLevel);
    cardElement.classList.toggle('is-complete', targetLevel === currentLevel);

    if (targetLevel === currentLevel) {
        statusElement.textContent = `目標同為 Lv.${currentLevel}，不需要額外資源。`;
    } else if (neededSymbols === 0) {
        statusElement.textContent = excessProgress > 0
            ? `已投入的成長值足夠升至 Lv.${targetLevel}，超過此目標 ${excessProgress.toLocaleString('zh-TW')} 個。`
            : `已投入的成長值剛好足夠升至 Lv.${targetLevel}。`;
    } else {
        statusElement.textContent = `區間需求 ${rangeSymbols.toLocaleString('zh-TW')}，已投入 ${investedProgress.toLocaleString('zh-TW')}。`;
    }

    updateAuthenticGrandTotal();
    saveRuneCalculatorState();
}

function updateAuthenticGrandTotal() {
    let grandMesos = 0;

    authenticRuneSymbols.filter(symbol => !symbol.locked).forEach(symbol => {
        const neededElement = document.getElementById(`authentic-needed-${symbol.id}`);
        const mesosElement = document.getElementById(`authentic-mesos-${symbol.id}`);
        const grandNeededElement = document.getElementById(`authentic-grand-needed-${symbol.id}`);
        if (grandNeededElement) {
            grandNeededElement.textContent = (Number(neededElement?.dataset.value) || 0).toLocaleString('zh-TW');
        }
        grandMesos += Number(mesosElement?.dataset.value) || 0;
    });

    const grandMesosElement = document.getElementById('authentic-grand-mesos');
    if (grandMesosElement) grandMesosElement.textContent = grandMesos.toLocaleString('zh-TW');
}

function resetAllAuthenticRuneCards() {
    authenticRuneSymbols.filter(symbol => !symbol.locked).forEach(symbol => {
        const currentSelect = document.getElementById(`authentic-current-${symbol.id}`);
        const targetSelect = document.getElementById(`authentic-target-${symbol.id}`);
        const progressInput = document.getElementById(`authentic-progress-${symbol.id}`);
        if (!currentSelect || !targetSelect || !progressInput) return;
        currentSelect.value = '1';
        targetSelect.value = '11';
        progressInput.value = '0';
        updateAuthenticRuneCard(symbol.id);
    });
}

function saveRuneCalculatorState() {
    if (!runeStateReady) return;

    const savedState = { arcane: {}, authentic: {} };

    arcaneRuneSymbols.forEach(symbol => {
        const state = getRuneInputState(symbol.id);
        if (!state) return;
        savedState.arcane[symbol.id] = {
            currentLevel: state.currentLevel,
            investedProgress: state.investedProgress,
            targetLevel: state.targetLevel
        };
    });

    authenticRuneSymbols.filter(symbol => !symbol.locked).forEach(symbol => {
        const state = getAuthenticRuneInputState(symbol.id);
        if (!state) return;
        savedState.authentic[symbol.id] = {
            currentLevel: state.currentLevel,
            investedProgress: state.investedProgress,
            targetLevel: state.targetLevel
        };
    });

    try {
        localStorage.setItem(runeStorageKey, JSON.stringify(savedState));
    } catch (error) {
        // 無痕模式或瀏覽器停用儲存時，維持計算功能但不阻擋操作。
    }
}

function restoreRuneCalculatorState() {
    let savedState;
    try {
        savedState = JSON.parse(localStorage.getItem(runeStorageKey) || 'null');
    } catch (error) {
        savedState = null;
    }
    if (!savedState || typeof savedState !== 'object') return;

    arcaneRuneSymbols.forEach(symbol => {
        const data = savedState.arcane?.[symbol.id];
        if (!data) return;
        const currentSelect = document.getElementById(`rune-current-${symbol.id}`);
        const targetSelect = document.getElementById(`rune-target-${symbol.id}`);
        const progressInput = document.getElementById(`rune-progress-${symbol.id}`);
        if (!currentSelect || !targetSelect || !progressInput) return;

        const currentLevel = Math.min(20, Math.max(1, Number(data.currentLevel) || 1));
        const targetLevel = Math.min(20, Math.max(currentLevel, Number(data.targetLevel) || 20));
        currentSelect.value = String(currentLevel);
        targetSelect.value = String(targetLevel);
        progressInput.value = String(Math.max(0, Number(data.investedProgress) || 0));
        updateRuneCard(symbol.id, false);
    });
    updateRuneGrandTotal();

    authenticRuneSymbols.filter(symbol => !symbol.locked).forEach(symbol => {
        const data = savedState.authentic?.[symbol.id];
        if (!data) return;
        const currentSelect = document.getElementById(`authentic-current-${symbol.id}`);
        const targetSelect = document.getElementById(`authentic-target-${symbol.id}`);
        const progressInput = document.getElementById(`authentic-progress-${symbol.id}`);
        if (!currentSelect || !targetSelect || !progressInput) return;

        const currentLevel = Math.min(11, Math.max(1, Number(data.currentLevel) || 1));
        const targetLevel = Math.min(11, Math.max(currentLevel, Number(data.targetLevel) || 11));
        currentSelect.value = String(currentLevel);
        targetSelect.value = String(targetLevel);
        progressInput.value = String(Math.max(0, Number(data.investedProgress) || 0));
        updateAuthenticRuneCard(symbol.id);
    });
    updateAuthenticGrandTotal();
}

function switchRuneCategory(category) {
    const isArcane = category === 'arcane';
    const arcaneButton = document.getElementById('rune-tab-arcane');
    const authenticButton = document.getElementById('rune-tab-authentic');
    const arcanePanel = document.getElementById('rune-panel-arcane');
    const authenticPanel = document.getElementById('rune-panel-authentic');
    if (!arcaneButton || !authenticButton || !arcanePanel || !authenticPanel) return;

    arcaneButton.classList.toggle('active', isArcane);
    authenticButton.classList.toggle('active', !isArcane);
    arcaneButton.setAttribute('aria-selected', String(isArcane));
    authenticButton.setAttribute('aria-selected', String(!isArcane));
    arcanePanel.classList.toggle('active', isArcane);
    authenticPanel.classList.toggle('active', !isArcane);
    arcanePanel.hidden = !isArcane;
    authenticPanel.hidden = isArcane;

    if (isArcane && !runeInitialized) {
        initRuneCalculator();
        runeInitialized = true;
    }
    if (!isArcane) initAuthenticRuneCalculator();
}

document.addEventListener('DOMContentLoaded', () => {
    initRuneCalculator();
    runeInitialized = true;
    decorateRuneControls();
    window.GMSMAnalytics?.viewMain('rune');
});
