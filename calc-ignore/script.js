const calculatorPersistenceConfig={ignore:{tabId:'tab-ignore',storageKey:'gmsm-calculator-ignore-v1',afterRestore:()=>calculateIgnore()}};
const restoredCalculatorTabs=new Set();
// Keep the original signed strings in the backup, never in active inputs.
const inactiveIgnoreValues = new Map();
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

            const control = category.type === 'reserve'
                ? `<button type="button" class="ignore-sign-toggle" onclick="toggleIgnoreSign('${equip}')" aria-label="切換${equip}正負值" aria-pressed="false" title="改為負值"><span class="ignore-sign-symbol" aria-hidden="true">＋</span></button>`
                : '';
            card.innerHTML = `
                <div class="card-title">${displayTitle}</div>
                <div class="card-input-wrapper">
                    ${control}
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
    const items = [], other = [], combined = [], removals = [];
    let inputError = '';
    const sourceFields = new Map();
    function trackSource(raw, field) {
        if (!raw || !field) return;
        if (!sourceFields.has(raw)) sourceFields.set(raw, []);
        sourceFields.get(raw).push(field);
    }

    // Parts.EType 升序。同類墜飾以本次面板實測順序作為固定近似。
    const first = ['帽子','套服','手套','鞋子','護肩','腰帶','披風','指揮官力量耳環',
        '苦痛的根源','支配者墜飾','巨大的恐怖','勳章','創世胸章','輔助武器','被詛咒的魔導書','徽章'];
    const order = [...first, ...equipments.filter(equip => !first.includes(equip))];
    const names = [], groupNames = [];
    const steps = document.getElementById('ignore-steps');
    const show = steps && typeof steps.replaceChildren === 'function';
    const expanded = new Set(show ? Array.from(steps.querySelectorAll('details[open]'), el => el.dataset.source) : []);
    if (show) steps.replaceChildren();
    function line(label, value, kind = '') {
        if (!show) return;
        const row = document.createElement('div'), result = document.createElement('b');
        result.textContent = value;
        row.className = kind;
        row.append(label, result);
        steps.append(row);
    }
    const pct = raw => Number((raw / 1000).toFixed(3)) + '%';
    order.forEach(equip => {
        const input = document.getElementById('input-' + equip);
        if (!input) return;
        input.classList?.remove('ignore-conflict');
        if (equip.startsWith('預留')) syncIgnoreSignToggle(input);
        const text = input.value.trim().replace(/[−－]/g, '-').replace(/＋/g, '+');
        // 單獨的正負號視為尚未輸入完成，方便手機先切換符號再輸入數字。
        if (!text || text === '-' || text === '+') return;
        if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)\s*[%％]?$/.test(text)) {
            inputError = inputError || '請輸入有效無視值，例如 2.4 或 -2.4';
            return;
        }
        const value = Number(text.replace(/\s*[%％]?$/, ''));
        if (!Number.isFinite(value) || value > 100 || value < -100 || (equip.startsWith('預留') && value === -100)) {
            inputError = inputError || '單項無視不能超過 100%，預留欄不能反推 100%';
            return;
        }
        // 1% = 1000。直接讀取小數前三位，避免浮點誤差。
        const [whole, fraction = ''] = text.replace(/^[+-]|[\s%％]/g, '').split('.');
        const raw = Number(whole) * 1000 + Number(fraction.slice(0, 3).padEnd(3, '0'));
        // 具名欄位的負號只停用本欄，不依數字刪除別的來源。
        if (value < 0) {
            if (equip.startsWith('預留') && raw) removals.push(raw);
            return;
        }
        trackSource(raw, input);
        if (equip === 'HEXA屬性' || equip === '群星共振') {
            groupNames.push(equip);
            combined.push(raw);
            return;
        }
        names.push(equip);
        if (['活動', '預留1', '預留2'].includes(equip)) other.push(raw);
        else items.push(raw);
    });

    const absolabElem = document.querySelector('input[name="absolab"]:checked');
    const arcaneElem = document.querySelector('input[name="arcane"]:checked');
    const absolabVal = absolabElem ? parseFloat(absolabElem.value) : 0;
    const arcaneVal = arcaneElem ? parseFloat(arcaneElem.value) : 0;
    groupNames.push("航海師", "神秘冥界");
    combined.push(absolabVal * 1000, arcaneVal * 1000);
    for (const radio of [absolabElem, arcaneElem]) {
        trackSource(Number(radio?.value) * 1000, radio);
    }
    document.querySelectorAll?.('input[type="radio"].ignore-conflict').forEach(el => el.classList.remove('ignore-conflict'));
    const sources = [...items, ...other];
    // 預留欄沒有來源名稱。只移除唯一匹配，避免跨組誤扣。
    const unmatched = [];
    const removed = new Set();
    for (const raw of removals) {
        const matches = [...sources, ...combined].filter(value => value === raw).length;
        if (matches > 1 || removed.has(raw)) {
            if (matches > 1 && !inputError) {
                for (const field of sourceFields.get(raw)) field.classList?.add('ignore-conflict');
                inputError = `找到 ${matches} 個 ${pct(raw)} 的無視防禦來源，無法判斷要移除哪一項。請先清空預留欄的負數，再清空要移除的紅框欄位或調整套組。`;
            }
            inputError ||= '請清空對應欄位或調整套組';
            break;
        }
        removed.add(raw);
        if (!matches) {
            unmatched.push(raw);
            continue;
        }
        const group = sources.includes(raw) ? sources : combined;
        (group === sources ? names : groupNames).splice(group.indexOf(raw), 1);
        group.splice(group.indexOf(raw), 1);
    }
    // 活動獨立結算，兩套裝、HEXA 與群星共振合計後只乘算一次。
    sources.push(Math.min(100000, combined.reduce((sum, raw) => sum + raw, 0)));
    let total = 0;
    const groupLabel = combined.map((v,i) => v ? groupNames[i] + ' ' + pct(v) : '').filter(Boolean).join(' + ');
    names.push(groupLabel);
    for (const [i, raw] of sources.entries()) {
        if (!raw) continue;
        const overlap = Math.trunc(Math.trunc(total / 100) * Math.trunc(raw / 100) / 10);
        const before = total;
        total += raw - overlap;
        if (i === sources.length - 1) line('合併來源　' + groupLabel, pct(raw), 'ignore-group-sum');
        if (show) {
            const name = i === sources.length - 1 ? '合併來源' : names[i];
            const detail = document.createElement('details');
            detail.dataset.source = name;
            detail.open = expanded.has(name);
            const summary = document.createElement('summary');
            const result = document.createElement('b');
            result.textContent = pct(total);
            const label = document.createElement('span');
            const formula = before ? '1 − (1 − ' + pct(before) + ') × (1 − ' + pct(raw) + ')' : pct(raw);
            label.textContent = name;
            const equation = document.createElement('span');
            equation.textContent = formula;

            const math = document.createElement('div');
            const x = Math.trunc(before / 100), y = Math.trunc(raw / 100);
            const left = (x / 10).toFixed(1) + '%', right = (y / 10).toFixed(1) + '%';
            const product = (x * y / 10000).toFixed(4) + '%';
            // 僅供對照，直接乘算的結果不帶入下一步。
            const direct = (before * 100000 + (100000 - before) * raw) / 100000000;
            const comparison = document.createElement('span');
            comparison.textContent = direct + '%';
            summary.append(label, equation, comparison, result);
            const step = (title, expression) => {
                const caption = document.createElement('span'), calculation = document.createElement('span');
                caption.textContent = title;
                calculation.textContent = expression;
                math.append(caption, calculation);
            };
            const trim = (v, short) => pct(v) === short ? short : pct(v) + ' → ' + short;
            if (before) {
                step('① 保留 1 位小數', trim(before, left) + '，' + trim(raw, right));
                step('② 乘積保留 3 位', left + ' × ' + right + ' = ' + product + ' → ' + (overlap / 1000).toFixed(3) + '%');
                step('③ 更新總無視', pct(before) + ' + ' + pct(raw) + ' − ' + pct(overlap) + ' = ' + pct(total));
            } else step('第一筆', '直接計入 ' + pct(raw) + '，不用扣除。');
            detail.append(summary, math);
            steps.append(detail);
        }
    }
    for (const raw of unmatched) {
        total = (total - raw) * 100000 / (100000 - raw);
        line('反推移除 ' + pct(raw), '≈ ' + pct(total));
    }
    if (total < 0) {
        inputError = inputError || '移除後無視低於 0%，請確認欲移除的來源數值';
    }

    const result = document.getElementById('result-ignore');
    if (inputError) {
        if (show) steps.textContent = inputError;
        if (result) result.innerText = inputError;
        return NaN;
    }
    const totalIgnore = Math.trunc(Math.min(100000, total) / 10) / 100;
    if (!sources.some(Boolean) && !unmatched.length) line('填入無視防禦率或選擇套裝後，這裡會逐步顯示計算結果。', '');
    else line(unmatched.length ? '反推估算' : '總無視防禦（截斷至兩位）', totalIgnore.toFixed(2) + '%', 'ignore-final');
    if (result) result.innerText = (unmatched.length ? '反推估算：' : '總無視防禦：') + totalIgnore.toFixed(2) + '%';
    return totalIgnore;
}

function clearIgnore() {
    inactiveIgnoreValues.clear();
    hideIgnoreLegacyNotice();
    equipments.forEach(equip => {
        let inputElem = document.getElementById('input-' + equip);
        if (inputElem) inputElem.value = '';
        if (inputElem) inputElem.placeholder = '';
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

function hideIgnoreLegacyNotice() {
    const notice = document.getElementById('ignore-legacy-notice');
    if (notice) notice.hidden = true;
}

function saveCalculatorTabState(tabId, editedControl) {
    const config = calculatorPersistenceConfig[tabId];
    const tabElement = config ? document.getElementById(config.tabId) : null;
    if (!config || !tabElement || !restoredCalculatorTabs.has(tabId)) return;

    const state = {};
    getPersistedControlEntries(tabElement).forEach(({ control, key }) => {
        if (inactiveIgnoreValues.has(key)) {
            if (control !== editedControl && control.value === '') {
                state[key] = inactiveIgnoreValues.get(key);
                return;
            }
            inactiveIgnoreValues.delete(key);
            control.placeholder = '';
        }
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

    let state = null, savedState = null;
    try {
        savedState = localStorage.getItem(config.storageKey);
        state = savedState ? JSON.parse(savedState) : null;
    } catch (error) {
        console.warn(`無法讀取 ${tabId} 計算機資料：`, error);
    }

    let firstNegative = false;
    if (state && typeof state === 'object') {
        getPersistedControlEntries(tabElement).forEach(({ control, key }) => {
            // Preserve previously saved simulator values after separating its duplicate field ID.
            const savedControl = state[key] || (tabId === 'hexa-sim' && key === 'id:target-sub2' ? state['id:reset-target-sub2'] : null);
            if (!savedControl) return;

            if (savedControl.kind === 'checked') {
                control.checked = Boolean(savedControl.value);
            } else if (savedControl.kind === 'value') {
                const raw = String(savedControl.value ?? '').trim();
                const negative = /^[-−－]/.test(raw);
                const disabled = state[key.replace('id:input-', 'id:include-')]?.value === false;
                if (tabId === 'ignore' && key.startsWith('id:input-') && !key.startsWith('id:input-預留') &&
                    (disabled || negative || savedControl.inactive === true)) {
                    control.value = '';
                    control.placeholder = raw ? '原值 ' + raw.replace(/^[-−－]/, '') : '';
                    if (raw) {
                        if (negative && savedControl.inactive !== true) firstNegative = true;
                        savedControl.inactive = true;
                        inactiveIgnoreValues.set(key, savedControl);
                    }
                } else {
                    control.value = savedControl.value;
                }
            }
        });
    }

    if (firstNegative) {
        const notice = document.getElementById('ignore-legacy-notice');
        if (notice) {
            notice.hidden = false;
            // Mark only the restored record; don't overwrite a newer save from another tab.
            try {
                if (localStorage.getItem(config.storageKey) === savedState) {
                    localStorage.setItem(config.storageKey, JSON.stringify(state));
                }
            } catch (error) {
                console.warn('無法記錄舊版負數提醒狀態', error);
            }
        }
    }
    restoredCalculatorTabs.add(tabId);
    if (typeof config.afterRestore === 'function') {
        config.afterRestore();
    }
}

document.addEventListener('DOMContentLoaded',()=>{
 initIgnoreGrid();restoreCalculatorTabState('ignore');decorateIgnorePage();
 const root=document.getElementById('tab-ignore');
 root.querySelector('#ignore-legacy-notice button').addEventListener('click',hideIgnoreLegacyNotice);
 root.addEventListener('input',event=>saveCalculatorTabState('ignore',event.target));
 root.addEventListener('change',event=>saveCalculatorTabState('ignore',event.target));
 root.querySelector('.btn-clear').addEventListener('click',()=>saveCalculatorTabState('ignore'));
 window.GMSMAnalytics?.viewMain('ignore');
});
