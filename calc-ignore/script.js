const calculatorPersistenceConfig={ignore:{tabId:'tab-ignore',storageKey:'gmsm-calculator-ignore-v1',afterRestore:()=>calculateIgnore()}};
const restoredCalculatorTabs=new Set();
const equipCategories = [
    { title: "防具類", type: "armor", items: ["帽子", "手套", "套服", "護肩", "鞋子", "腰帶", "披風"] },
    { title: "武器類", type: "weapon", items: ["輔助武器", "徽章"] },
    { title: "飾品類", type: "acc", items: ["支配者墜飾", "苦痛的根源", "巨大的恐怖", "被詛咒的魔導書", "指揮官力量耳環", "創世胸章", "勳章"] },
    { title: "能力類", type: "ability", items: ["HEXA屬性", "群星共振"] },
    { title: "活動類", type: "special", items: ["活動"] },
    // 預留格保留編號，確保輸入欄位 ID 唯一。
    { title: "預留", type: "reserve", items: ["預留1", "預留2"] }
];

const equipments = equipCategories.flatMap(cat => cat.items);

function initIgnoreGrid() {
    const grid = document.getElementById('equip-grid');
    if (!grid) return;
    grid.innerHTML = '';

    equipCategories.forEach(category => {
        category.items.forEach(equip => {
            const card = document.createElement('div');
            card.className = `equip-card bg-${category.type}`;

            // 👇 2. 關鍵：如果名字結尾有數字（如預留1），在畫面上把數字去掉，保持視覺乾淨
            const displayTitle = equip.replace(/\d+$/, '');

            card.innerHTML = `
                <div class="card-title">${displayTitle}</div>
                <div class="card-input-wrapper">
                    <button type="button" class="ignore-sign-toggle" onclick="toggleIgnoreSign('${equip}')" aria-label="切換${displayTitle}正負值" aria-pressed="false" title="改為負值"><span class="ignore-sign-symbol" aria-hidden="true">＋</span></button>
                    <input type="text" inputmode="decimal" id="input-${equip}" oninput="calculateIgnore()" placeholder="" autocomplete="off" aria-label="${displayTitle}無視防禦百分比">
                </div>
            `;
            grid.appendChild(card);
        });
    });
}

function syncIgnoreSignToggle(input) {
    const button = input?.parentElement?.querySelector('.ignore-sign-toggle');
    if (!button) return;

    const isNegative = /^[\-−－]/.test(input.value.trim());
    button.classList.toggle('is-negative', isNegative);
    // Sign is a symbol; equipment category alone owns the control's colour.
    const symbol = button.querySelector('.ignore-sign-symbol');
    if (symbol) symbol.textContent = isNegative ? '−' : '＋';
    button.setAttribute('aria-pressed', String(isNegative));
    button.title = isNegative ? '改為正值' : '改為負值';
}

function toggleIgnoreSign(equip) {
    const input = document.getElementById('input-' + equip);
    if (!input) return;

    const value = input.value.trim();
    if (/^[\-−－]/.test(value)) {
        input.value = value.slice(1);
    } else if (/^[+＋]/.test(value)) {
        input.value = '-' + value.slice(1);
    } else {
        input.value = '-' + value;
    }

    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.focus();
}

function calculateIgnore() {
    const values = [];
    let inputError = '';

    equipments.forEach(equip => {
        const input = document.getElementById('input-' + equip);
        if (!input) return;
        syncIgnoreSignToggle(input);
        // 保留正負號；負數代表移除該來源，而非增加一項負無視。
        const text = input.value.trim().replace(/[−－]/g, '-').replace(/＋/g, '+');
        // 單獨的正負號視為尚未輸入完成，方便手機先切換符號再輸入數字。
        if (!text || text === '-' || text === '+') return;
        if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)\s*[%％]?$/.test(text)) {
            inputError = inputError || '請輸入有效無視值，例如 2.4 或 -2.4';
            return;
        }
        const value = Number(text.replace(/\s*[%％]?$/, ''));
        if (!Number.isFinite(value) || value > 100 || value <= -100) {
            inputError = inputError || '單項無視不能超過 100%，也不能移除 100% 的來源';
            return;
        }
        values.push(value);
    });

    const absolabElem = document.querySelector('input[name="absolab"]:checked');
    const arcaneElem = document.querySelector('input[name="arcane"]:checked');
    const absolabVal = absolabElem ? parseFloat(absolabElem.value) : 0;
    const arcaneVal = arcaneElem ? parseFloat(arcaneElem.value) : 0;
    const setEffectSum = absolabVal + arcaneVal;
    if (setEffectSum > 0) values.push(setEffectSum);

    let multiplier = 1;
    values.forEach(value => {
        if (value < 0) {
            multiplier /= 1 - Math.abs(value) / 100;
        } else {
            multiplier *= 1 - value / 100;
        }
    });
    if (!Number.isFinite(multiplier) || multiplier > 1 + 1e-10) {
        inputError = inputError || '移除後無視低於 0%，請確認欲移除的來源數值';
    }

    const result = document.getElementById('result-ignore');
    if (inputError) {
        if (result) result.innerText = inputError;
        return NaN;
    }
    const totalIgnore = Math.max(0, Math.min(100, (1 - multiplier) * 100));
    if (result) result.innerText = '總無視防禦：' + totalIgnore.toFixed(2) + '%';
    return totalIgnore;
}

function clearIgnore() {
    equipments.forEach(equip => {
        let inputElem = document.getElementById('input-' + equip);
        if (inputElem) inputElem.value = '';
    });

    let absolabRadios = document.getElementsByName('absolab');
    absolabRadios.forEach(radio => {
        if (radio.value === "0") radio.checked = true;
    });

    let arcaneRadios = document.getElementsByName('arcane');
    arcaneRadios.forEach(radio => {
        if (radio.value === "0") radio.checked = true;
    });

    calculateIgnore();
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
 initIgnoreGrid();restoreCalculatorTabState('ignore');decorateIgnorePage();
 const root=document.getElementById('tab-ignore');
 root.addEventListener('input',()=>saveCalculatorTabState('ignore'));
 root.addEventListener('change',()=>saveCalculatorTabState('ignore'));
 root.querySelector('.btn-clear').addEventListener('click',()=>saveCalculatorTabState('ignore'));
 window.GMSMAnalytics?.viewMain('ignore');
});
