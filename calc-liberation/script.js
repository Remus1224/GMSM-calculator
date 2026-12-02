const calculatorPersistenceConfig = {
    'liberation': {
        tabId: 'tab-liberation',
        storageKey: 'gmsm-calculator-liberation-v1',
        afterRestore: () => {
            liberationNormalizeStageSelection();
            liberationNormalizeTicketInputs();
            liberationPrimeCustomModeState('liberation', 'liberation-custom-traces', 'liberation-boss-list');
            liberationPrimeCustomModeState('genesis-alchemy', 'genesis-alchemy-custom-traces', 'genesis-alchemy-boss-list');
            liberationPrimeCustomModeState('genesis-stone', 'genesis-stone-custom-traces', 'genesis-stone-boss-list');
            liberationUpdateUI();
            genesisAlchemyNormalizeState();
            genesisAlchemyNormalizeTicketInputs();
            genesisAlchemyUpdateUI();
            genesisStoneNormalizeTicketInputs();
            genesisStoneUpdateUI();
            saveCalculatorTabState('liberation');
        }
    }
};
const restoredCalculatorTabs=new Set();
const LIBERATION_TOTAL_TRACES = 13500;
const liberationStages = [
    { phase: '階段 II', roman: 'II', name: '黑暗的痕跡', traces: 500, image: '../assets/liberation/stage/Img_Quest_02.png' },
    { phase: '階段 III', roman: 'III', name: '時間大神官阿卡伊農的行蹤', traces: 1000, image: '../assets/liberation/stage/Img_Quest_03.png' },
    { phase: '階段 V', roman: 'V', name: '暴君梅格耐斯和赤紅魔女希拉的痕跡', traces: 1500, image: '../assets/liberation/stage/Img_Quest_05.png' },
    { phase: '階段 VI', roman: 'VI', name: '翼之主史烏的痕跡', traces: 1500, image: '../assets/liberation/stage/Img_Quest_06.png' },
    { phase: '階段 VIII', roman: 'VIII', name: '獅子王凡雷恩和破滅的劍戴米安的痕跡', traces: 2000, image: '../assets/liberation/stage/Img_Quest_08.png' },
    { phase: '階段 IX', roman: 'IX', name: '惡夢的主人露希妲的痕跡', traces: 2000, image: '../assets/liberation/stage/Img_Quest_09.png' },
    { phase: '階段 X', roman: 'X', name: '蜘蛛之王威爾的痕跡', traces: 2500, image: '../assets/liberation/stage/Img_Quest_10.png' },
    { phase: '階段 XI', roman: 'XI', name: '最後的痕跡', traces: 2500, image: '../assets/liberation/stage/Img_Quest_11.png' }
];

const liberationBosses = [
    { id: 'black-mage', name: '黑魔法師', cycle: '每月', image: '../assets/liberation/boss/黑魔法師.png', ticket: '../assets/liberation/ticket/黑魔法師入場券.png', options: [{ value: 'hard', label: '困難', traces: 300 }], monthly: true },
    { id: 'dunkel', name: '頓凱爾', cycle: '每週', image: '../assets/liberation/boss/頓凱爾.png', ticket: '../assets/liberation/ticket/頓凱爾入場券.png', options: [{ value: 'hard', label: '困難', traces: 50 }] },
    { id: 'verus-hilla', name: '真希拉', cycle: '每週', image: '../assets/liberation/boss/真希拉.png', ticket: '../assets/liberation/ticket/真希拉入場券.png', options: [{ value: 'hard', label: '困難', traces: 35 }, { value: 'normal', label: '普通', traces: 30 }] },
    { id: 'will', name: '威爾', cycle: '每週', image: '../assets/liberation/boss/威爾.png', ticket: '../assets/liberation/ticket/威爾入場券.png', options: [{ value: 'chaos', label: '混沌', traces: 45 }, { value: 'hard', label: '困難', traces: 25 }] },
    { id: 'darknell', name: '戴斯克', cycle: '每週', image: '../assets/liberation/boss/戴斯克.png', ticket: '../assets/liberation/ticket/戴斯克入場券.png', options: [{ value: 'hard', label: '困難', traces: 20 }] },
    { id: 'lucid', name: '露希妲', cycle: '每週', image: '../assets/liberation/boss/露希妲.png', ticket: '../assets/liberation/ticket/露希妲入場券.png', options: [{ value: 'chaos', label: '混沌', traces: 40 }, { value: 'hard', label: '困難', traces: 15 }] },
    { id: 'damien', name: '戴米安', cycle: '每週', image: '../assets/liberation/boss/戴米安.png', ticket: '../assets/liberation/ticket/戴米安入場券.png', options: [{ value: 'hard', label: '困難', traces: 15 }, { value: 'normal', label: '普通', traces: 10 }] },
    { id: 'lotus', name: '史烏', cycle: '每週', image: '../assets/liberation/boss/史烏.png', ticket: '../assets/liberation/ticket/史烏入場券.png', options: [{ value: 'hard', label: '困難', traces: 5 }] }
];

function liberationTodayValue() {
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60000;
    return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

function liberationFormatNumber(value) {
    return Math.max(0, Math.round(Number(value) || 0)).toLocaleString('zh-TW');
}

function liberationReadNumber(id) {
    const input = document.getElementById(id);
    if (!input) return 0;
    const parsed = Number(String(input.value || '').replace(/,/g, ''));
    return Number.isFinite(parsed) ? Math.max(0, Math.floor(parsed)) : 0;
}

function liberationCustomModeEnabled(toggleId) {
    return Boolean(document.getElementById(toggleId)?.checked);
}

function liberationPrimeCustomModeState(prefix, toggleId, listId) {
    const list = document.getElementById(listId);
    if (list) list.dataset.customMode = String(liberationCustomModeEnabled(toggleId));
}

function liberationGetCustomBossOption(prefix, boss, toggleId) {
    if (!liberationCustomModeEnabled(toggleId)) return null;
    const input = document.getElementById(`${prefix}-${boss.id}-custom-traces`);
    const raw = String(input?.value || '').trim();
    if (!raw) return null;
    return { value: 'custom', label: '自訂', traces: liberationReadNumber(input.id) };
}

function liberationSyncBossCustomMode(prefix, toggleId, listId) {
    const enabled = liberationCustomModeEnabled(toggleId);
    const list = document.getElementById(listId);
    if (list) list.classList.toggle('is-custom', enabled);
    const wasEnabled = list?.dataset.customMode === 'true';
    if (enabled && !wasEnabled) {
        liberationBosses.forEach(boss => {
            const input = document.getElementById(`${prefix}-${boss.id}-custom-traces`);
            if (input) input.value = '';
        });
    }
    if (list) list.dataset.customMode = String(enabled);
}

function liberationPassMultiplier() {
    return document.getElementById('liberation-genesis-pass')?.checked ? 3 : 1;
}

function liberationSyncPassOptions() {
    const multiplier = liberationPassMultiplier();
    liberationBosses.forEach(boss => {
        const select = document.getElementById(`liberation-${boss.id}-difficulty`);
        if (!select) return;
        boss.options.forEach(option => {
            const entry = Array.from(select.options).find(item => item.value === option.value);
            if (entry) entry.textContent = `${option.label} · ${option.traces * multiplier} 痕跡`;
        });
    });
}

function liberationGetBossSelection(boss) {
    if (liberationCustomModeEnabled('liberation-custom-traces')) {
        return liberationGetCustomBossOption('liberation', boss, 'liberation-custom-traces');
    }
    const value = document.getElementById(`liberation-${boss.id}-difficulty`)?.value;
    const option = boss.options.find(option => option.value === value);
    return option ? { ...option, traces: option.traces * liberationPassMultiplier() } : null;
}

function liberationGetBossReward(boss) {
    const option = liberationGetBossSelection(boss);
    const tickets = liberationReadNumber(`liberation-${boss.id}-tickets`);
    const ticketTraces = option ? option.traces * tickets : 0;
    return {
        option,
        tickets,
        baseTraces: option ? option.traces : 0,
        customTicketTraces: ticketTraces
    };
}

function liberationNormalizeTicketInputs() {
    liberationBosses.forEach(boss => {
        const input = document.getElementById(`liberation-${boss.id}-tickets`);
        if (input && liberationReadNumber(input.id) === 0) input.value = '';
    });
}

function liberationAdjustTickets(bossId, amount) {
    const input = document.getElementById(`liberation-${bossId}-tickets`);
    if (!input) return;

    const current = liberationReadNumber(input.id);
    const next = Math.max(0, current + amount);
    input.value = next > 0 ? String(next) : '';
    input.dispatchEvent(new Event('input', { bubbles: true }));
}

function liberationGetSelectedStageIndex() {
    const selector = document.getElementById('liberation-stage-index');
    const parsed = Number(selector?.value);
    return Number.isInteger(parsed) && parsed >= 0 && parsed < liberationStages.length ? parsed : 0;
}

function liberationGetStageCompletedTraces(stageIndex) {
    return liberationStages
        .slice(0, Math.max(0, stageIndex))
        .reduce((total, stage) => total + stage.traces, 0);
}

function liberationNormalizeStageSelection() {
    const selector = document.getElementById('liberation-stage-index');
    const tracesInput = document.getElementById('liberation-traces-input');
    if (!selector || !tracesInput || selector.value !== '') return;

    const legacyTotal = Math.min(LIBERATION_TOTAL_TRACES, liberationReadNumber('liberation-traces-input'));
    let cumulative = 0;
    let stageIndex = liberationStages.length - 1;
    for (let index = 0; index < liberationStages.length; index += 1) {
        cumulative += liberationStages[index].traces;
        if (legacyTotal < cumulative) {
            stageIndex = index;
            break;
        }
    }

    const completedTraces = liberationGetStageCompletedTraces(stageIndex);
    const stageProgress = Math.max(0, legacyTotal - completedTraces);
    selector.value = String(stageIndex);
    tracesInput.value = stageProgress > 0 ? String(stageProgress) : '';
}

function liberationSelectStage(stageIndex) {
    const selector = document.getElementById('liberation-stage-index');
    if (!selector || !liberationStages[stageIndex]) return;
    selector.value = String(stageIndex);
    selector.dispatchEvent(new Event('change', { bubbles: true }));
}

function initLiberationCalculator() {
    const stageList = document.getElementById('liberation-stage-list');
    const bossList = document.getElementById('liberation-boss-list');
    if (!stageList || !bossList) return;

    let cumulative = 0;
    stageList.innerHTML = liberationStages.map((stage, index) => {
        cumulative += stage.traces;
        const stageArt = stage.image
            ? `<img src="${stage.image}" alt="${stage.phase} ${stage.name}" onerror="this.hidden=true; this.nextElementSibling.hidden=false"><span hidden>${stage.roman}</span>`
            : `<span>${stage.roman}</span>`;
        const artClass = stage.image ? 'liberation-stage-art has-image' : 'liberation-stage-art';
        return `<button type="button" class="liberation-stage-card" data-stage-index="${index}" aria-pressed="false" onclick="liberationSelectStage(${index})" title="選擇${stage.phase}｜${stage.name}｜需求 ${liberationFormatNumber(stage.traces)} 痕跡"><div class="${artClass}">${stageArt}</div><div class="liberation-stage-copy"><span class="liberation-stage-number">${stage.phase}</span><strong>${stage.name}</strong><small>${liberationFormatNumber(stage.traces)} 痕跡</small><span class="liberation-stage-cumulative">累積 ${liberationFormatNumber(cumulative)}</span></div></button>`;
    }).join('');

    bossList.innerHTML = liberationBosses.map(boss => {
        const options = boss.options.map((option, optionIndex) => `<option value="${option.value}"${optionIndex === 0 ? ' selected' : ''}>${option.label} · ${option.traces} 痕跡</option>`).join('');
        const difficultyControl = `<select class="liberation-boss-difficulty" id="liberation-${boss.id}-difficulty"><option value="">未設定</option>${options}</select><input class="liberation-boss-custom-traces" id="liberation-${boss.id}-custom-traces" type="text" aria-label="${boss.name}自訂獎勵" inputmode="numeric" placeholder="自訂痕跡" autocomplete="off">`;
        return `<article class="liberation-boss-card" data-boss-id="${boss.id}"><div class="liberation-boss-art"><img src="${boss.image}" alt="${boss.name}" onerror="this.hidden=true; this.nextElementSibling.hidden=false"><span class="liberation-boss-art-placeholder" hidden>${boss.name}</span><b>${boss.cycle}</b></div><div class="liberation-boss-body"><header><strong>${boss.name}</strong><span>可得 <b class="liberation-boss-reward">0</b> 痕跡</span></header><div class="liberation-boss-controls">${difficultyControl}</div><div class="liberation-ticket-row"><span class="liberation-ticket-icon" title="${boss.name}入場券"><img src="${boss.ticket}" alt="${boss.name}入場券" onerror="this.hidden=true; this.nextElementSibling.hidden=false"><i hidden>券</i></span><div class="liberation-ticket-stepper" role="group" aria-label="${boss.name}入場券張數"><button type="button" onclick="liberationAdjustTickets('${boss.id}', -1)" aria-label="減少${boss.name}入場券">−</button><input id="liberation-${boss.id}-tickets" type="text" inputmode="numeric" aria-label="${boss.name}入場券張數" autocomplete="off"><button type="button" onclick="liberationAdjustTickets('${boss.id}', 1)" aria-label="增加${boss.name}入場券">＋</button></div></div></div></article>`;
    }).join('');

    const dateInput = document.getElementById('liberation-reference-date');
    if (dateInput && !dateInput.value) dateInput.value = liberationTodayValue();
    document.getElementById('genesis-panel-liberation').querySelectorAll('input, select').forEach(control => {
        control.addEventListener('input', liberationUpdateUI);
        control.addEventListener('change', liberationUpdateUI);
    });
    liberationUpdateUI();
    initGenesisAlchemyCalculator();
    initGenesisStoneCalculator();
}

function switchGenesisPanel(panelName, button) {
    const calculator = document.getElementById('tab-liberation');
    if (!calculator) return;

    calculator.querySelectorAll('.genesis-subtab').forEach(tab => {
        const isActive = tab === button;
        tab.classList.toggle('is-active', isActive);
        tab.setAttribute('aria-selected', String(isActive));
        tab.tabIndex = isActive ? 0 : -1;
    });

    calculator.querySelectorAll('.genesis-panel').forEach(panel => {
        const isActive = panel.id === `genesis-panel-${panelName}`;
        panel.classList.toggle('is-active', isActive);
        panel.setAttribute('aria-hidden', String(!isActive));
        panel.hidden = !isActive;
    });

    if (panelName === 'alchemy') genesisAlchemyUpdateUI();
    if (panelName === 'stone') genesisStoneUpdateUI();
    window.GMSMGenesisLayout?.update();
}

function liberationParseDate(value) {
    const parsed = value ? new Date(`${value}T00:00:00`) : new Date(`${liberationTodayValue()}T00:00:00`);
    return Number.isNaN(parsed.getTime()) ? new Date(`${liberationTodayValue()}T00:00:00`) : parsed;
}

function liberationAddDays(date, days) {
    const next = new Date(date);
    next.setDate(next.getDate() + days);
    return next;
}

function liberationNextThursday(date) {
    const next = new Date(date);
    next.setDate(next.getDate() + ((4 - next.getDay() + 7) % 7 || 7));
    return next;
}

function liberationNextMonth(date) {
    return new Date(date.getFullYear(), date.getMonth() + 1, 1);
}

function liberationFormatDate(date) {
    return `${date.getFullYear()}/${String(date.getMonth() + 1).padStart(2, '0')}/${String(date.getDate()).padStart(2, '0')}`;
}

function liberationForecast(currentTraces, weeklyReward, monthlyReward, customTicketTraces, referenceDate, weeklyCleared, monthlyCleared) {
    if (currentTraces >= LIBERATION_TOTAL_TRACES) return { completed: true, date: referenceDate, days: 0 };
    if (weeklyReward <= 0 && monthlyReward <= 0 && customTicketTraces <= 0) return null;

    let traces = currentTraces + (weeklyCleared ? 0 : weeklyReward) + (monthlyCleared ? 0 : monthlyReward) + customTicketTraces;
    if (traces >= LIBERATION_TOTAL_TRACES) return { completed: false, date: referenceDate, days: 0 };

    let weeklyDate = liberationNextThursday(referenceDate);
    let monthlyDate = liberationNextMonth(referenceDate);
    for (let safety = 0; safety < 1000; safety += 1) {
        const eventDate = weeklyDate <= monthlyDate ? weeklyDate : monthlyDate;
        if (weeklyDate.getTime() === eventDate.getTime()) {
            traces += weeklyReward;
            weeklyDate = liberationAddDays(weeklyDate, 7);
        }
        if (monthlyDate.getTime() === eventDate.getTime()) {
            traces += monthlyReward;
            monthlyDate = liberationNextMonth(monthlyDate);
        }
        if (traces >= LIBERATION_TOTAL_TRACES) {
            return { completed: false, date: eventDate, days: Math.max(0, Math.round((eventDate - referenceDate) / 86400000)) };
        }
    }
    return null;
}

function liberationUpdateUI() {
    const tab = document.getElementById('tab-liberation');
    if (!tab) return;
    liberationSyncPassOptions();
    liberationSyncBossCustomMode('liberation', 'liberation-custom-traces', 'liberation-boss-list');
    const selectedStageIndex = liberationGetSelectedStageIndex();
    const selectedStage = liberationStages[selectedStageIndex];
    const currentStageTraces = Math.min(selectedStage.traces, liberationReadNumber('liberation-traces-input'));
    const completedStageTraces = liberationGetStageCompletedTraces(selectedStageIndex);
    const traces = Math.min(LIBERATION_TOTAL_TRACES, completedStageTraces + currentStageTraces);
    const referenceDate = liberationParseDate(document.getElementById('liberation-reference-date')?.value);
    const weeklyCleared = Boolean(document.getElementById('liberation-weekly-cleared')?.checked);
    const monthlyCleared = Boolean(document.getElementById('liberation-monthly-cleared')?.checked);

    let weeklyReward = 0;
    let monthlyReward = 0;
    let customTicketTraces = 0;
    liberationBosses.forEach(boss => {
        const reward = liberationGetBossReward(boss);
        if (boss.monthly) monthlyReward += reward.baseTraces;
        else weeklyReward += reward.baseTraces;
        customTicketTraces += reward.customTicketTraces;
        const rewardElement = tab.querySelector(`[data-boss-id="${boss.id}"] .liberation-boss-reward`);
        if (rewardElement) rewardElement.textContent = liberationFormatNumber(reward.baseTraces + reward.customTicketTraces);
    });

    const percentage = Math.round((traces / LIBERATION_TOTAL_TRACES) * 100);
    const ring = document.getElementById('liberation-progress-ring');
    if (ring) ring.style.setProperty('--liberation-progress', `${percentage * 3.6}deg`);
    const hero = tab.querySelector('.liberation-hero');
    if (hero) hero.style.setProperty('--liberation-progress-width', `${percentage}%`);
    const percentElement = document.getElementById('liberation-progress-percent');
    if (percentElement) percentElement.textContent = `${percentage}%`;
    const progressLabel = document.getElementById('liberation-progress-label');
    if (progressLabel) progressLabel.textContent = `${percentage}%`;
    const currentTracesElement = document.getElementById('liberation-current-traces');
    if (currentTracesElement) currentTracesElement.innerHTML = `${liberationFormatNumber(currentStageTraces)} <small>/ ${liberationFormatNumber(selectedStage.traces)}</small>`;
    const remaining = Math.max(0, LIBERATION_TOTAL_TRACES - traces);
    const remainingElement = document.getElementById('liberation-remaining-traces');
    if (remainingElement) remainingElement.textContent = liberationFormatNumber(remaining);

    liberationStages.forEach((stage, index) => {
        const card = tab.querySelector(`[data-stage-index="${index}"]`);
        if (card) {
            const isSelected = index === selectedStageIndex;
            const isComplete = index < selectedStageIndex || (isSelected && currentStageTraces >= stage.traces);
            card.classList.toggle('is-complete', isComplete);
            card.classList.toggle('is-current', isSelected);
            card.setAttribute('aria-pressed', String(isSelected));
        }
    });
    const stageElement = document.getElementById('liberation-current-stage');
    if (stageElement) stageElement.textContent = traces >= LIBERATION_TOTAL_TRACES ? '已完成解放' : `${selectedStage.phase} · ${selectedStage.name}`;

    const visualStage = selectedStage;
    const visualImage = document.getElementById('liberation-current-stage-image');
    const visualPlaceholder = document.getElementById('liberation-current-stage-placeholder');
    if (visualImage && visualPlaceholder && visualStage) {
        const visualContainer = document.getElementById('liberation-progress-ring');
        if (visualContainer) visualContainer.classList.toggle('has-image', Boolean(visualStage.image));
        visualPlaceholder.textContent = visualStage.roman;
        if (!visualStage.image) {
            visualImage.hidden = true;
            visualImage.removeAttribute('src');
            visualPlaceholder.hidden = false;
        } else if (visualImage.dataset.stageImage !== visualStage.image) {
            visualImage.dataset.stageImage = visualStage.image;
            visualImage.hidden = false;
            visualImage.alt = `${visualStage.phase} ${visualStage.name}`;
            visualPlaceholder.hidden = true;
            visualImage.src = visualStage.image;
        } else if (visualImage.hidden) {
            visualPlaceholder.hidden = false;
        }
    }

    const forecast = liberationForecast(traces, weeklyReward, monthlyReward, customTicketTraces, referenceDate, weeklyCleared, monthlyCleared);
    const forecastDate = document.getElementById('liberation-forecast-date');
    const remainingDays = document.getElementById('liberation-remaining-days');
    if (!forecast) {
        if (forecastDate) forecastDate.textContent = '請設定可完成王';
        if (remainingDays) remainingDays.textContent = '—';
    } else if (forecast.completed) {
        if (forecastDate) forecastDate.textContent = '已完成解放';
        if (remainingDays) remainingDays.textContent = '0';
    } else {
        if (forecastDate) forecastDate.textContent = liberationFormatDate(forecast.date);
        if (remainingDays) remainingDays.textContent = liberationFormatNumber(forecast.days);
    }
    window.GMSMGenesisLayout?.update();
}

function liberationReset() {
    const panel = document.getElementById('genesis-panel-liberation');
    if (!panel) return;
    panel.querySelectorAll('input, select').forEach(control => {
        if (control.type === 'checkbox') control.checked = false;
        else if (control.type === 'date') control.value = liberationTodayValue();
        else if (control.id === 'liberation-stage-index') control.value = '0';
        else if (control.tagName === 'SELECT') control.value = '';
        else control.value = '';
    });
    liberationBosses.forEach(boss => {
        const difficulty = document.getElementById(`liberation-${boss.id}-difficulty`);
        const custom = document.getElementById(`liberation-${boss.id}-custom-traces`);
        if (difficulty) difficulty.value = boss.options[0]?.value || '';
        if (custom) custom.value = '';
    });
    const customToggle = document.getElementById('liberation-custom-traces');
    if (customToggle) customToggle.checked = false;
    liberationUpdateUI();
}

/* ========================================== */
/* 創世鍊成計算機                              */
/* ========================================== */
const GENESIS_ALCHEMY_REQUIREMENTS = [{"level": 1, "attack": 1000, "damage": 5.0, "rate": 100, "material": 1, "mesos": 500000000}, {"level": 2, "attack": 1300, "damage": 6.0, "rate": 50.0, "material": 2000, "mesos": 500000000}, {"level": 3, "attack": 1600, "damage": 7.0, "rate": 50.0, "material": 2050, "mesos": 500000000}, {"level": 4, "attack": 1900, "damage": 8.0, "rate": 50.0, "material": 2150, "mesos": 500000000}, {"level": 5, "attack": 2200, "damage": 9.0, "rate": 50.0, "material": 2200, "mesos": 500000000}, {"level": 6, "attack": 2500, "damage": 10.0, "rate": 50.0, "material": 2300, "mesos": 500000000}, {"level": 7, "attack": 2800, "damage": 11.0, "rate": 50.0, "material": 2400, "mesos": 500000000}, {"level": 8, "attack": 3100, "damage": 12.0, "rate": 45.0, "material": 2450, "mesos": 500000000}, {"level": 9, "attack": 3400, "damage": 13.0, "rate": 45.0, "material": 2550, "mesos": 500000000}, {"level": 10, "attack": 3700, "damage": 14.0, "rate": 40.0, "material": 2650, "mesos": 500000000}, {"level": 11, "attack": 4000, "damage": 15.0, "rate": 40.0, "material": 2750, "mesos": 500000000}, {"level": 12, "attack": 4300, "damage": 16.0, "rate": 35.0, "material": 2800, "mesos": 500000000}, {"level": 13, "attack": 4600, "damage": 17.0, "rate": 35.0, "material": 2900, "mesos": 500000000}, {"level": 14, "attack": 4900, "damage": 18.0, "rate": 30.0, "material": 3000, "mesos": 500000000}, {"level": 15, "attack": 5200, "damage": 19.0, "rate": 30.0, "material": 3150, "mesos": 500000000}, {"level": 16, "attack": 5500, "damage": 20.0, "rate": 25.0, "material": 3250, "mesos": 500000000}, {"level": 17, "attack": 5800, "damage": 21.0, "rate": 25.0, "material": 3350, "mesos": 500000000}, {"level": 18, "attack": 6100, "damage": 22.0, "rate": 20.0, "material": 3450, "mesos": 500000000}, {"level": 19, "attack": 6400, "damage": 23.0, "rate": 20.0, "material": 3600, "mesos": 500000000}, {"level": 20, "attack": 6700, "damage": 24.0, "rate": 20.0, "material": 3700, "mesos": 500000000}, {"level": 21, "attack": 7000, "damage": 25.0, "rate": 15.0, "material": 3850, "mesos": 500000000}, {"level": 22, "attack": 7300, "damage": 26.0, "rate": 15.0, "material": 4000, "mesos": 500000000}, {"level": 23, "attack": 7600, "damage": 27.0, "rate": 15.0, "material": 4100, "mesos": 500000000}, {"level": 24, "attack": 7900, "damage": 28.0, "rate": 15.0, "material": 4250, "mesos": 500000000}, {"level": 25, "attack": 8200, "damage": 29.0, "rate": 10.0, "material": 4400, "mesos": 500000000}, {"level": 26, "attack": 8500, "damage": 30.0, "rate": 10.0, "material": 4550, "mesos": 500000000}, {"level": 27, "attack": 8800, "damage": 31.0, "rate": 10.0, "material": 4750, "mesos": 500000000}, {"level": 28, "attack": 9100, "damage": 32.0, "rate": 10.0, "material": 4900, "mesos": 500000000}, {"level": 29, "attack": 9400, "damage": 33.0, "rate": 10.0, "material": 5050, "mesos": 500000000}, {"level": 30, "attack": 9700, "damage": 34.0, "rate": 10.0, "material": 5250, "mesos": 500000000}];
const GENESIS_ALCHEMY_MAX_LEVEL = GENESIS_ALCHEMY_REQUIREMENTS.length;

const GENESIS_ALCHEMY_DEFAULTS_VERSION_KEY = 'gmsm-genesis-alchemy-defaults-v2';

function genesisAlchemySelection() {
    const rangeMode = Boolean(document.getElementById('genesis-alchemy-mode-range')?.checked);
    const stage = Math.max(1, Math.min(GENESIS_ALCHEMY_MAX_LEVEL, Number(document.getElementById('genesis-alchemy-stage')?.value) || 1));
    const currentLevel = rangeMode ? Math.max(0, Math.min(GENESIS_ALCHEMY_MAX_LEVEL, Number(document.getElementById('genesis-alchemy-current-level')?.value) || 0)) : stage - 1;
    const targetLevel = rangeMode ? Math.max(currentLevel, Math.min(GENESIS_ALCHEMY_MAX_LEVEL, Number(document.getElementById('genesis-alchemy-target-level')?.value) || GENESIS_ALCHEMY_MAX_LEVEL)) : stage;
    return { rangeMode, currentLevel, targetLevel };
}
function genesisAlchemyNextStage() {
    const stage = document.getElementById('genesis-alchemy-stage');
    if (!stage) return;
    stage.value = String(Math.min(GENESIS_ALCHEMY_MAX_LEVEL, (Number(stage.value) || 1) + 1));
    stage.dispatchEvent(new Event('change', { bubbles: true }));
}

function genesisAlchemyAttack(level) {
    const normalizedLevel = Math.max(0, Math.min(GENESIS_ALCHEMY_MAX_LEVEL, Number(level) || 0));
    return normalizedLevel === 0 ? 0 : 1000 + ((normalizedLevel - 1) * 300);
}

function genesisAlchemyGetBossSelection(boss) {
    if (liberationCustomModeEnabled('genesis-alchemy-custom-traces')) {
        return liberationGetCustomBossOption('genesis-alchemy', boss, 'genesis-alchemy-custom-traces');
    }
    const value = document.getElementById(`genesis-alchemy-${boss.id}-difficulty`)?.value;
    return boss.options.find(option => option.value === value) || null;
}

function genesisAlchemyGetBossReward(boss) {
    const option = genesisAlchemyGetBossSelection(boss);
    const tickets = liberationReadNumber(`genesis-alchemy-${boss.id}-tickets`);
    return {
        base: option ? option.traces : 0,
        tickets: option ? option.traces * tickets : 0
    };
}

function genesisAlchemyNormalizeTicketInputs() {
    liberationBosses.forEach(boss => {
        const input = document.getElementById(`genesis-alchemy-${boss.id}-tickets`);
        if (input && liberationReadNumber(input.id) === 0) input.value = '';
    });
}

function genesisAlchemyNormalizeState() {
    const current = document.getElementById('genesis-alchemy-current-level');
    const target = document.getElementById('genesis-alchemy-target-level');
    const validCurrent = Number(current?.value) >= 0 && Number(current?.value) <= GENESIS_ALCHEMY_MAX_LEVEL;
    const validTarget = Number(target?.value) >= 1 && Number(target?.value) <= GENESIS_ALCHEMY_MAX_LEVEL;
    let applyFreshDefaults = false;

    try {
        applyFreshDefaults = localStorage.getItem(GENESIS_ALCHEMY_DEFAULTS_VERSION_KEY) !== '1';
    } catch (error) {
        console.warn('無法讀取創世鍊成預設設定：', error);
    }

    if (current && (!validCurrent || current.value === '')) current.value = '0';
    if (target && (!validTarget || applyFreshDefaults)) target.value = String(GENESIS_ALCHEMY_MAX_LEVEL);

    liberationBosses.forEach(boss => {
        const enabled = document.getElementById(`genesis-alchemy-${boss.id}-enabled`);
        const difficulty = document.getElementById(`genesis-alchemy-${boss.id}-difficulty`);
        if (enabled && applyFreshDefaults) enabled.checked = true;
        if (difficulty && (applyFreshDefaults || !boss.options.some(option => option.value === difficulty.value))) {
            difficulty.value = boss.options[0]?.value || '';
        }
    });

    if (applyFreshDefaults) {
        try {
            localStorage.setItem(GENESIS_ALCHEMY_DEFAULTS_VERSION_KEY, '1');
        } catch (error) {
            console.warn('無法儲存創世鍊成預設設定：', error);
        }
    }
}

function genesisAlchemyAdjustTickets(bossId, amount) {
    const input = document.getElementById(`genesis-alchemy-${bossId}-tickets`);
    if (!input) return;
    const next = Math.max(0, liberationReadNumber(input.id) + amount);
    input.value = next > 0 ? String(next) : '';
    input.dispatchEvent(new Event('input', { bubbles: true }));
}

function genesisAlchemyForecast(remaining, weeklyReward, monthlyReward, ticketReward, referenceDate, weeklyCleared, monthlyCleared) {
    if (remaining <= 0) return { completed: true, date: referenceDate, days: 0 };
    if (weeklyReward <= 0 && monthlyReward <= 0 && ticketReward <= 0) return null;

    let collected = ticketReward + (weeklyCleared ? 0 : weeklyReward) + (monthlyCleared ? 0 : monthlyReward);
    if (collected >= remaining) return { completed: false, date: referenceDate, days: 0 };

    let weeklyDate = liberationNextThursday(referenceDate);
    let monthlyDate = liberationNextMonth(referenceDate);
    for (let safety = 0; safety < 1000; safety += 1) {
        const eventDate = weeklyDate <= monthlyDate ? weeklyDate : monthlyDate;
        if (weeklyDate.getTime() === eventDate.getTime()) {
            collected += weeklyReward;
            weeklyDate = liberationAddDays(weeklyDate, 7);
        }
        if (monthlyDate.getTime() === eventDate.getTime()) {
            collected += monthlyReward;
            monthlyDate = liberationNextMonth(monthlyDate);
        }
        if (collected >= remaining) {
            return {
                completed: false,
                date: eventDate,
                days: Math.max(0, Math.round((eventDate - referenceDate) / 86400000))
            };
        }
    }
    return null;
}

function initGenesisAlchemyCalculator() {
    const panel = document.getElementById('genesis-panel-alchemy');
    const currentSelect = document.getElementById('genesis-alchemy-current-level');
    const targetSelect = document.getElementById('genesis-alchemy-target-level');
    const bossList = document.getElementById('genesis-alchemy-boss-list');
    const tableRows = document.getElementById('genesis-alchemy-table-rows');
    if (!panel || !currentSelect || !targetSelect || !bossList || !tableRows || panel.dataset.initialized === 'true') return;

    currentSelect.innerHTML = '<option value="0">尚未鍊成</option>' + Array.from(
        { length: GENESIS_ALCHEMY_MAX_LEVEL },
        (_, index) => `<option value="${index + 1}">第${index + 1}階</option>`
    ).join('');
    targetSelect.innerHTML = Array.from(
        { length: GENESIS_ALCHEMY_MAX_LEVEL },
        (_, index) => `<option value="${index + 1}"${index === GENESIS_ALCHEMY_MAX_LEVEL - 1 ? ' selected' : ''}>第${index + 1}階</option>`
    ).join('');

    document.getElementById('genesis-alchemy-stage').innerHTML = Array.from({ length: GENESIS_ALCHEMY_MAX_LEVEL }, (_, i) => `<option value="${i + 1}">第${i + 1}階</option>`).join('');

    bossList.innerHTML = liberationBosses.map(boss => {
        const options = boss.options.map((option, optionIndex) => `<option value="${option.value}"${optionIndex === 0 ? ' selected' : ''}>${option.label} · ${option.traces} 殘像</option>`).join('');
        const difficultyControl = `<select class="liberation-boss-difficulty" id="genesis-alchemy-${boss.id}-difficulty"><option value="">不計入</option>${options}</select><input class="liberation-boss-custom-traces" id="genesis-alchemy-${boss.id}-custom-traces" type="text" aria-label="${boss.name}自訂獎勵" inputmode="numeric" placeholder="自訂殘像" autocomplete="off">`;
        return `<article class="liberation-boss-card" data-alchemy-boss-id="${boss.id}"><div class="liberation-boss-art"><img src="${boss.image}" alt="${boss.name}" onerror="this.hidden=true; this.nextElementSibling.hidden=false"><span class="liberation-boss-art-placeholder" hidden>${boss.name}</span><b>${boss.cycle}</b></div><div class="liberation-boss-body"><header><strong>${boss.name}</strong><span>可得 <b class="genesis-alchemy-boss-reward">0</b> 殘像</span></header><div class="liberation-boss-controls">${difficultyControl}</div><div class="liberation-ticket-row"><span class="liberation-ticket-icon" title="${boss.name}入場券"><img src="${boss.ticket}" alt="${boss.name}入場券" onerror="this.hidden=true; this.nextElementSibling.hidden=false"><i hidden>券</i></span><div class="liberation-ticket-stepper" role="group" aria-label="${boss.name}入場券張數"><button type="button" onclick="genesisAlchemyAdjustTickets('${boss.id}', -1)" aria-label="減少${boss.name}入場券">−</button><input id="genesis-alchemy-${boss.id}-tickets" type="text" inputmode="numeric" aria-label="${boss.name}入場券張數" autocomplete="off"><button type="button" onclick="genesisAlchemyAdjustTickets('${boss.id}', 1)" aria-label="增加${boss.name}入場券">＋</button></div></div></div></article>`;
    }).join('');

    tableRows.innerHTML = Array.from({ length: GENESIS_ALCHEMY_MAX_LEVEL }, (_, index) => {
        const level = index + 1;
        const isFirstLevel = level === 1;
        const materialImage = isFirstLevel
            ? '../assets/liberation/material/創世鍊成石.png'
            : '../assets/liberation/material/黑暗的殘像.png';
        const requirement = GENESIS_ALCHEMY_REQUIREMENTS[index];
        const materialText = `${isFirstLevel ? '鍊成石' : '殘像'} ×${liberationFormatNumber(requirement.material)}`;
        return `<div class="genesis-alchemy-table-row data-row" role="row"><span class="genesis-alchemy-table-level" role="rowheader"><b>第${level}階</b></span><span class="genesis-alchemy-table-material" role="cell"><span><img src="${materialImage}" alt="">${materialText}</span></span><span class="genesis-alchemy-table-rate" role="cell"><b>${requirement.rate}%</b></span><span class="genesis-alchemy-table-attack" role="cell"><b>${liberationFormatNumber(genesisAlchemyAttack(level))}</b></span><span class="genesis-alchemy-table-damage" role="cell"><b>${requirement.damage}%</b></span></div>`;
    }).join('');

    window.GMSMGlass?.decorateAction(document.getElementById('genesis-alchemy-next-stage'));
    const dateInput = document.getElementById('genesis-alchemy-reference-date');
    if (dateInput && !dateInput.value) dateInput.value = liberationTodayValue();
    panel.querySelectorAll('input, select').forEach(control => {
        control.addEventListener('input', genesisAlchemyUpdateUI);
        control.addEventListener('change', genesisAlchemyUpdateUI);
    });
    panel.dataset.initialized = 'true';
    genesisAlchemyUpdateUI();
}

function genesisAlchemyUpdateUI() {
    const panel = document.getElementById('genesis-panel-alchemy');
    if (!panel || panel.dataset.initialized !== 'true') return;
    liberationSyncBossCustomMode('genesis-alchemy', 'genesis-alchemy-custom-traces', 'genesis-alchemy-boss-list');

    const currentSelect = document.getElementById('genesis-alchemy-current-level');
    const targetSelect = document.getElementById('genesis-alchemy-target-level');
    const { rangeMode, currentLevel, targetLevel } = genesisAlchemySelection();
    if (rangeMode && targetSelect) targetSelect.value = String(targetLevel);
    panel.querySelectorAll('[data-alchemy-mode-field]').forEach(field => { field.hidden = (field.dataset.alchemyModeField === 'range') !== rangeMode; });
    const next = document.getElementById('genesis-alchemy-next-stage');
    next.disabled = targetLevel >= GENESIS_ALCHEMY_MAX_LEVEL;
    const nextCaption = next.querySelector(':scope > .liquid-surface-content') || next;
    nextCaption.textContent = next.disabled ? '已是最後一階' : '下一階段';
    const successRate = document.getElementById('genesis-alchemy-success-rate');
    const successStage = document.getElementById('genesis-alchemy-success-stage');
    if (successRate) successRate.textContent = `${GENESIS_ALCHEMY_REQUIREMENTS[targetLevel - 1].rate}%`;
    if (successStage) successStage.textContent = `第${targetLevel}階`;

    const heldAfterimages = liberationReadNumber('genesis-alchemy-current-afterimages');
    const plannedRequirements = GENESIS_ALCHEMY_REQUIREMENTS.filter(row => row.level > currentLevel && row.level <= targetLevel);
    const requiredAfterimages = plannedRequirements.filter(row => row.level > 1).reduce((sum, row) => sum + row.material, 0);
    const remainingAfterimages = Math.max(0, requiredAfterimages - heldAfterimages);
    const neededMesos = plannedRequirements.reduce((sum, row) => sum + row.mesos, 0);
    const neededStones = currentLevel === 0 && targetLevel >= 1 ? 1 : 0;

    let weeklyReward = 0;
    let monthlyReward = 0;
    let ticketReward = 0;
    liberationBosses.forEach(boss => {
        const reward = genesisAlchemyGetBossReward(boss);
        if (boss.monthly) monthlyReward += reward.base;
        else weeklyReward += reward.base;
        ticketReward += reward.tickets;
        const rewardElement = panel.querySelector(`[data-alchemy-boss-id="${boss.id}"] .genesis-alchemy-boss-reward`);
        if (rewardElement) rewardElement.textContent = liberationFormatNumber(reward.base + reward.tickets);
    });

    const referenceDate = liberationParseDate(document.getElementById('genesis-alchemy-reference-date')?.value);
    const weeklyCleared = Boolean(document.getElementById('genesis-alchemy-weekly-cleared')?.checked);
    const monthlyCleared = Boolean(document.getElementById('genesis-alchemy-monthly-cleared')?.checked);
    const forecast = genesisAlchemyForecast(remainingAfterimages, weeklyReward, monthlyReward, ticketReward, referenceDate, weeklyCleared, monthlyCleared);

    const forecastDate = document.getElementById('genesis-alchemy-forecast-date');
    const remainingDays = document.getElementById('genesis-alchemy-remaining-days');
    if (!forecast) {
        if (forecastDate) forecastDate.textContent = '請設定可完成王';
        if (remainingDays) remainingDays.textContent = '—';
    } else if (forecast.completed) {
        if (forecastDate) forecastDate.textContent = requiredAfterimages === 0 ? '無需追加殘像' : '殘像已足夠';
        if (remainingDays) remainingDays.textContent = '0';
    } else {
        if (forecastDate) forecastDate.textContent = liberationFormatDate(forecast.date);
        if (remainingDays) remainingDays.textContent = liberationFormatNumber(forecast.days);
    }

    const neededAfterimages = document.getElementById('genesis-alchemy-needed-afterimages');
    const mesos = document.getElementById('genesis-alchemy-needed-mesos');
    const stones = document.getElementById('genesis-alchemy-needed-stones');
    const currentAttack = document.getElementById('genesis-alchemy-current-attack');
    const attackGain = document.getElementById('genesis-alchemy-attack-gain');
    if (neededAfterimages) neededAfterimages.textContent = liberationFormatNumber(remainingAfterimages);
    if (mesos) mesos.textContent = liberationFormatNumber(neededMesos);
    if (stones) stones.textContent = liberationFormatNumber(neededStones);
    if (currentAttack) currentAttack.textContent = liberationFormatNumber(genesisAlchemyAttack(currentLevel));
    if (attackGain) attackGain.textContent = `達標增加 +${liberationFormatNumber(genesisAlchemyAttack(targetLevel) - genesisAlchemyAttack(currentLevel))}`;

    const currentDamage = currentLevel ? GENESIS_ALCHEMY_REQUIREMENTS[currentLevel - 1].damage : 0;
    document.getElementById('genesis-alchemy-current-damage').textContent = `${currentDamage}%`;
    document.getElementById('genesis-alchemy-damage-gain').textContent = `達標增加 +${GENESIS_ALCHEMY_REQUIREMENTS[targetLevel - 1].damage - currentDamage}%`;

    window.GMSMGenesisLayout?.update();
}

function genesisAlchemyReset() {
    const panel = document.getElementById('genesis-panel-alchemy');
    if (!panel) return;
    const current = document.getElementById('genesis-alchemy-current-level');
    const target = document.getElementById('genesis-alchemy-target-level');
    const held = document.getElementById('genesis-alchemy-current-afterimages');
    const date = document.getElementById('genesis-alchemy-reference-date');
    document.getElementById('genesis-alchemy-stage').value = '1';
    document.getElementById('genesis-alchemy-mode-single').checked = true;
    document.getElementById('genesis-alchemy-mode-range').checked = false;
    if (current) current.value = '0';
    if (target) target.value = String(GENESIS_ALCHEMY_MAX_LEVEL);
    if (held) held.value = '';
    if (date) date.value = liberationTodayValue();
    const weeklyCleared = document.getElementById('genesis-alchemy-weekly-cleared');
    const monthlyCleared = document.getElementById('genesis-alchemy-monthly-cleared');
    if (weeklyCleared) weeklyCleared.checked = false;
    if (monthlyCleared) monthlyCleared.checked = false;
    liberationBosses.forEach(boss => {
        const difficulty = document.getElementById(`genesis-alchemy-${boss.id}-difficulty`);
        const custom = document.getElementById(`genesis-alchemy-${boss.id}-custom-traces`);
        const tickets = document.getElementById(`genesis-alchemy-${boss.id}-tickets`);
        if (difficulty) difficulty.value = boss.options[0]?.value || '';
        if (custom) custom.value = '';
        if (tickets) tickets.value = '';
    });
    const customToggle = document.getElementById('genesis-alchemy-custom-traces');
    if (customToggle) customToggle.checked = false;
    genesisAlchemyUpdateUI();
}

/* ========================================== */
/* 創世鍊成石兌換                              */
/* ========================================== */
const GENESIS_STONE_EXCHANGE_COST = 20000;

function genesisStoneGetBossSelection(boss) {
    if (liberationCustomModeEnabled('genesis-stone-custom-traces')) {
        return liberationGetCustomBossOption('genesis-stone', boss, 'genesis-stone-custom-traces');
    }
    const value = document.getElementById(`genesis-stone-${boss.id}-difficulty`)?.value;
    return boss.options.find(option => option.value === value) || null;
}

function genesisStoneGetBossReward(boss) {
    const option = genesisStoneGetBossSelection(boss);
    const tickets = liberationReadNumber(`genesis-stone-${boss.id}-tickets`);
    return {
        base: option ? option.traces : 0,
        tickets: option ? option.traces * tickets : 0
    };
}

function genesisStoneNormalizeTicketInputs() {
    liberationBosses.forEach(boss => {
        const input = document.getElementById(`genesis-stone-${boss.id}-tickets`);
        if (input && liberationReadNumber(input.id) === 0) input.value = '';
    });
}

function genesisStoneAdjustTickets(bossId, amount) {
    const input = document.getElementById(`genesis-stone-${bossId}-tickets`);
    if (!input) return;
    const next = Math.max(0, liberationReadNumber(input.id) + amount);
    input.value = next > 0 ? String(next) : '';
    input.dispatchEvent(new Event('input', { bubbles: true }));
}

function initGenesisStoneCalculator() {
    const panel = document.getElementById('genesis-panel-stone');
    const input = document.getElementById('genesis-stone-held-afterimages');
    const bossList = document.getElementById('genesis-stone-boss-list');
    if (!panel || !input || !bossList || panel.dataset.initialized === 'true') return;

    bossList.innerHTML = liberationBosses.map(boss => {
        const options = boss.options.map((option, optionIndex) => `<option value="${option.value}"${optionIndex === 0 ? ' selected' : ''}>${option.label} · ${option.traces} 殘像</option>`).join('');
        const difficultyControl = `<select class="liberation-boss-difficulty" id="genesis-stone-${boss.id}-difficulty"><option value="">不計入</option>${options}</select><input class="liberation-boss-custom-traces" id="genesis-stone-${boss.id}-custom-traces" type="text" aria-label="${boss.name}自訂獎勵" inputmode="numeric" placeholder="自訂殘像" autocomplete="off">`;
        return `<article class="liberation-boss-card" data-stone-boss-id="${boss.id}"><div class="liberation-boss-art"><img src="${boss.image}" alt="${boss.name}" onerror="this.hidden=true; this.nextElementSibling.hidden=false"><span class="liberation-boss-art-placeholder" hidden>${boss.name}</span><b>${boss.cycle}</b></div><div class="liberation-boss-body"><header><strong>${boss.name}</strong><span>可得 <b class="genesis-stone-boss-reward">0</b> 殘像</span></header><div class="liberation-boss-controls">${difficultyControl}</div><div class="liberation-ticket-row"><span class="liberation-ticket-icon" title="${boss.name}入場券"><img src="${boss.ticket}" alt="${boss.name}入場券" onerror="this.hidden=true; this.nextElementSibling.hidden=false"><i hidden>券</i></span><div class="liberation-ticket-stepper" role="group" aria-label="${boss.name}入場券張數"><button type="button" onclick="genesisStoneAdjustTickets('${boss.id}', -1)" aria-label="減少${boss.name}入場券">−</button><input id="genesis-stone-${boss.id}-tickets" type="text" inputmode="numeric" aria-label="${boss.name}入場券張數" autocomplete="off"><button type="button" onclick="genesisStoneAdjustTickets('${boss.id}', 1)" aria-label="增加${boss.name}入場券">＋</button></div></div></div></article>`;
    }).join('');

    const dateInput = document.getElementById('genesis-stone-reference-date');
    if (dateInput && !dateInput.value) dateInput.value = liberationTodayValue();

    panel.querySelectorAll('input, select').forEach(control => {
        control.addEventListener('input', genesisStoneUpdateUI);
        control.addEventListener('change', genesisStoneUpdateUI);
    });
    panel.dataset.initialized = 'true';
    genesisStoneUpdateUI();
}

function genesisStoneUpdateUI() {
    const panel = document.getElementById('genesis-panel-stone');
    if (!panel || panel.dataset.initialized !== 'true') return;
    liberationSyncBossCustomMode('genesis-stone', 'genesis-stone-custom-traces', 'genesis-stone-boss-list');

    const held = Math.max(0, liberationReadNumber('genesis-stone-held-afterimages'));
    const redeemable = Math.floor(held / GENESIS_STONE_EXCHANGE_COST);
    const remainder = held % GENESIS_STONE_EXCHANGE_COST;
    const needed = GENESIS_STONE_EXCHANGE_COST - remainder;
    const percentage = Math.floor((remainder / GENESIS_STONE_EXCHANGE_COST) * 100);

    let weeklyReward = 0;
    let monthlyReward = 0;
    let ticketReward = 0;
    liberationBosses.forEach(boss => {
        const reward = genesisStoneGetBossReward(boss);
        if (boss.monthly) monthlyReward += reward.base;
        else weeklyReward += reward.base;
        ticketReward += reward.tickets;
        const rewardElement = panel.querySelector(`[data-stone-boss-id="${boss.id}"] .genesis-stone-boss-reward`);
        if (rewardElement) rewardElement.textContent = liberationFormatNumber(reward.base + reward.tickets);
    });

    const referenceDate = liberationParseDate(document.getElementById('genesis-stone-reference-date')?.value);
    const weeklyCleared = Boolean(document.getElementById('genesis-stone-weekly-cleared')?.checked);
    const monthlyCleared = Boolean(document.getElementById('genesis-stone-monthly-cleared')?.checked);
    const forecast = genesisAlchemyForecast(needed, weeklyReward, monthlyReward, ticketReward, referenceDate, weeklyCleared, monthlyCleared);

    const redeemableElement = document.getElementById('genesis-stone-redeemable');
    const progressCurrent = document.getElementById('genesis-stone-progress-current');
    const progressBar = document.getElementById('genesis-stone-progress-bar');
    const progressPercent = document.getElementById('genesis-stone-progress-percent');
    const remainderElement = document.getElementById('genesis-stone-remainder');
    const neededElement = document.getElementById('genesis-stone-needed');
    const forecastDate = document.getElementById('genesis-stone-forecast-date');
    const remainingDays = document.getElementById('genesis-stone-remaining-days');

    if (redeemableElement) redeemableElement.textContent = liberationFormatNumber(redeemable);
    if (progressCurrent) progressCurrent.textContent = liberationFormatNumber(remainder);
    if (progressBar) progressBar.style.width = `${percentage}%`;
    if (progressPercent) progressPercent.textContent = `${percentage}%`;
    if (remainderElement) remainderElement.textContent = liberationFormatNumber(remainder);
    if (neededElement) neededElement.textContent = liberationFormatNumber(needed);

    if (!forecast) {
        if (forecastDate) forecastDate.textContent = '請設定可完成王';
        if (remainingDays) remainingDays.textContent = '—';
    } else {
        if (forecastDate) forecastDate.textContent = liberationFormatDate(forecast.date);
        if (remainingDays) remainingDays.textContent = liberationFormatNumber(forecast.days);
    }
    window.GMSMGenesisLayout?.update();
}

function genesisStoneReset() {
    const input = document.getElementById('genesis-stone-held-afterimages');
    const date = document.getElementById('genesis-stone-reference-date');
    if (input) input.value = '';
    if (date) date.value = liberationTodayValue();
    const weeklyCleared = document.getElementById('genesis-stone-weekly-cleared');
    const monthlyCleared = document.getElementById('genesis-stone-monthly-cleared');
    if (weeklyCleared) weeklyCleared.checked = false;
    if (monthlyCleared) monthlyCleared.checked = false;
    liberationBosses.forEach(boss => {
        const difficulty = document.getElementById(`genesis-stone-${boss.id}-difficulty`);
        const custom = document.getElementById(`genesis-stone-${boss.id}-custom-traces`);
        const tickets = document.getElementById(`genesis-stone-${boss.id}-tickets`);
        if (difficulty) difficulty.value = boss.options[0]?.value || '';
        if (custom) custom.value = '';
        if (tickets) tickets.value = '';
    });
    const customToggle = document.getElementById('genesis-stone-custom-traces');
    if (customToggle) customToggle.checked = false;
    genesisStoneUpdateUI();
}

function getPersistedCalculatorControls(tabElement) {
    return Array.from(tabElement.querySelectorAll('input, select, textarea')).filter(control => {
        const excludedTypes = ['button', 'submit', 'reset', 'hidden'];
        return !excludedTypes.includes((control.type || '').toLowerCase());
    });
}

function getPersistedControlKey(control, index, idCounts) {
    if (control.id && idCounts.get(control.id) === 1) {
        return `id:${control.id}`;
    }
    if (control.type === 'radio' && control.name) {
        return `radio:${control.name}:${control.value}`;
    }
    if (control.name) {
        return `name:${control.name}:${index}`;
    }
    return `field:${index}`;
}

function getPersistedControlEntries(tabElement) {
    const controls = getPersistedCalculatorControls(tabElement);
    const idCounts = new Map();

    controls.forEach(control => {
        if (control.id) {
            idCounts.set(control.id, (idCounts.get(control.id) || 0) + 1);
        }
    });

    return controls.map((control, index) => ({
        control,
        key: getPersistedControlKey(control, index, idCounts)
    }));
}

function saveCalculatorTabState(tabId) {
    const config = calculatorPersistenceConfig[tabId];
    const tabElement = config ? document.getElementById(config.tabId) : null;
    if (!config || !tabElement || !restoredCalculatorTabs.has(tabId)) return;

    const state = {};
    getPersistedControlEntries(tabElement).forEach(({ control, key }) => {
        const isCheckable = control.type === 'checkbox' || control.type === 'radio';
        state[key] = isCheckable
            ? { kind: 'checked', value: control.checked }
            : { kind: 'value', value: control.value };
    });

    try {
        localStorage.setItem(config.storageKey, JSON.stringify(state));
    } catch (error) {
        console.warn(`無法儲存 ${tabId} 計算機資料：`, error);
    }
}

function restoreCalculatorTabState(tabId) {
    if (restoredCalculatorTabs.has(tabId)) return;

    const config = calculatorPersistenceConfig[tabId];
    const tabElement = config ? document.getElementById(config.tabId) : null;
    if (!config || !tabElement) return;

    let state = null;
    try {
        const savedState = localStorage.getItem(config.storageKey);
        state = savedState ? JSON.parse(savedState) : null;
    } catch (error) {
        console.warn(`無法讀取 ${tabId} 計算機資料：`, error);
    }

    if (state && typeof state === 'object') {
        getPersistedControlEntries(tabElement).forEach(({ control, key }) => {
            // Preserve previously saved simulator values after separating its duplicate field ID.
            const savedControl = state[key] || (tabId === 'hexa-sim' && key === 'id:target-sub2' ? state['id:reset-target-sub2'] : null);
            if (!savedControl) return;

            if (savedControl.kind === 'checked') {
                control.checked = Boolean(savedControl.value);
            } else if (savedControl.kind === 'value') {
                control.value = savedControl.value;
            }
        });
    }

    restoredCalculatorTabs.add(tabId);
    if (typeof config.afterRestore === 'function') {
        config.afterRestore();
    }
}

document.addEventListener('DOMContentLoaded',()=>{
 initLiberationCalculator();decorateLiberationPage();restoreCalculatorTabState('liberation');
 const root=document.getElementById('tab-liberation');
 root.addEventListener('input',()=>saveCalculatorTabState('liberation'));
 root.addEventListener('change',()=>saveCalculatorTabState('liberation'));
 root.addEventListener('click',event=>{if(event.target.closest('button'))setTimeout(()=>saveCalculatorTabState('liberation'),0);});
 window.GMSMAnalytics?.viewMain('liberation');
});
