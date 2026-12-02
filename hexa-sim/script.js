const calculatorPersistenceConfig={'hexa-sim':{tabId:'tab-hexa-sim',storageKey:'gmsm-calculator-hexa-sim-v1'}};
const restoredCalculatorTabs=new Set();
function clearSim() {
    document.getElementById('sim-a').value = '';
    document.getElementById('sim-b').value = '';
    document.getElementById('sim-c').value = '';
    document.getElementById('sim-rolls').value = '';
    document.getElementById('target-a').value = '';
    document.getElementById('target-sub').value = '';
    document.getElementById('target-sub2').value = '';
    document.getElementById('sim-stoploss').checked = true;
    
    if (document.getElementById('sim-million')) {
        document.getElementById('sim-million').checked = false;
    }

    let resBox = document.getElementById('result-hexa-sim');
    if (resBox) resBox.style.display = 'none';
}

function runHexaSimulation() {
    let valA = document.getElementById('sim-a').value;
    let valB = document.getElementById('sim-b').value;
    let valC = document.getElementById('sim-c').value;
    let valRolls = document.getElementById('sim-rolls').value;

    let sA = valA === "" ? 0 : parseInt(valA);
    let sB = valB === "" ? 0 : parseInt(valB);
    let sC = valC === "" ? 0 : parseInt(valC);
    let rolls = valRolls === "" ? 20 : parseInt(valRolls);

    let valTa = document.getElementById('target-a').value;
    let valTsub1 = document.getElementById('target-sub').value;
    let valTsub2 = document.getElementById('target-sub2') ? document.getElementById('target-sub2').value : "";

    let tA = valTa === "" ? 0 : parseInt(valTa);
    let tSub1 = valTsub1 === "" ? 0 : parseInt(valTsub1);
    let tSub2 = valTsub2 === "" ? 0 : parseInt(valTsub2);

    let useStopLoss = document.getElementById('sim-stoploss').checked;
    let useMillion = document.getElementById('sim-million') ? document.getElementById('sim-million').checked : false;
    let resBox = document.getElementById('result-hexa-sim');

    if (sA + sB + sC + rolls !== 20) {
        resBox.style.display = 'block';
        resBox.innerHTML = `
            <div class="error-msg" style="text-align: center; line-height: 1.6;">
                <div style="color: #FF3B30; font-weight: bold; margin-bottom: 6px;">⚠️ 錯誤</div>
                <div style="display: inline-block; text-align: left;">目前等級總和 (${sA + sB + sC}) + 剩餘次數 (${rolls}) 必須等於 20 喔！<br>請確認輸入的數字是否正確。</div>
            </div>`;
        return;
    }

    if (tA === 0 && tSub1 === 0 && tSub2 === 0) {
        resBox.style.display = 'block';
        resBox.innerHTML = `
            <div class="error-msg" style="text-align: center; line-height: 1.6;">
                <div style="color: #FF3B30; font-weight: bold; margin-bottom: 6px;">⚠️ 錯誤</div>
                <div>請至少設定一項目標屬性等級 (>0) 才能進行模擬！</div>
            </div>`;
        return;
    }

    let currMaxStart = Math.max(sB, sC);
    let currMinStart = Math.min(sB, sC);
    
    let reqA = tA > 0 ? Math.max(0, tA - sA) : Infinity;
    let reqS1 = tSub1 > 0 ? Math.max(0, tSub1 - currMaxStart) : Infinity;
    let reqS2 = tSub2 > 0 ? Math.max(0, tSub2 - currMinStart) : Infinity;

    let minReq = Math.min(reqA, reqS1, reqS2);

    if (minReq > rolls) {
        resBox.style.display = 'block';
        resBox.innerHTML = `
            <div class="error-msg" style="text-align: center; line-height: 1.6;">
                <div style="color: #FF3B30; font-weight: bold; margin-bottom: 6px;">⚠️ 數學上不可能達成</div>
                <div style="display: inline-block; text-align: left;">
                    您設定的目標中，最容易的一個都還需要 <strong>${minReq}</strong> 級，<br>
                    但目前只剩下 <strong>${rolls}</strong> 次點擊機會，這在物理上是不可能達成的！<br>
                    請調低目標或重新確認起始狀態。
                </div>
            </div>`;
        return; 
    }

    const trials = useMillion ? 1000000 : 100000;
    
    let cHitA = 0;
    let cHitSub1 = 0;
    let cHitSub2 = 0;
    let cHitAny = 0;   
    let cHitAll = 0;   

    // 原本：只計算成功的那顆核心花了多少碎片
    let totalFragFirst = 0; 
    let totalFragAll = 0;   

    // 🌟 新增：計算所有失敗墊檔的總碎片 (真實累積期望花費)
    let globalFragFirst = 0;
    let globalFragAll = 0;

    let hasA = tA > 0;
    let hasS1 = tSub1 > 0;
    let hasS2 = tSub2 > 0;
    let targetCount = (hasA ? 1 : 0) + (hasS1 ? 1 : 0) + (hasS2 ? 1 : 0);

    for (let i = 0; i < trials; i++) {
        let a = sA, b = sB, c = sC;
        let attFrag = 0;
        let hitFirstFrag = -1;

        let startHitAny = (hasA && sA >= tA) || (hasS1 && Math.max(sB, sC) >= tSub1) || (hasS2 && Math.min(sB, sC) >= tSub2);
        let startHitAll = (hasA ? sA >= tA : true) && (hasS1 ? Math.max(sB, sC) >= tSub1 : true) && (hasS2 ? Math.min(sB, sC) >= tSub2 : true);

        if (startHitAny) hitFirstFrag = 0;

        for (let r = 0; r < rolls; r++) {
            if (startHitAll) break; 

            let currMax = Math.max(b, c);
            let currMin = Math.min(b, c);

            let passA = hasA ? (a >= tA) : true;
            let passS1 = hasS1 ? (currMax >= tSub1) : true;
            let passS2 = hasS2 ? (currMin >= tSub2) : true;

            if (passA && passS1 && passS2) {
                break;
            }

            if (useStopLoss) {
                let remaining = rolls - r;
                let posA = (hasA && !passA) ? (a + remaining >= tA) : false;
                let posS1 = (hasS1 && !passS1) ? (currMax + remaining >= tSub1) : false;
                let posS2 = (hasS2 && !passS2) ? (currMin + remaining >= tSub2) : false;

                let currentTotalRolls = sA + sB + sC + r;
                if (currentTotalRolls === 10) {
                    if (tA === 10 && a < 5) posA = false;
                    if (tA === 9 && a < 4) posA = false;
                }

                if (!posA && !posS1 && !posS2) {
                    break;
                }
            }

            attFrag += getHexaCost(a);
            
            if (Math.random() < getHexaProb(a) && a < 10) {
                a++;
            } else {
                if (Math.random() < 0.5) {
                    if (b < 10) b++; else c++;
                } else {
                    if (c < 10) c++; else b++;
                }
            }

            if (hitFirstFrag === -1) {
                let nMax = Math.max(b, c);
                let nMin = Math.min(b, c);
                if ((hasA && a >= tA) || (hasS1 && nMax >= tSub1) || (hasS2 && nMin >= tSub2)) {
                    hitFirstFrag = attFrag;
                }
            }
        }

        let finalMax = Math.max(b, c);
        let finalMin = Math.min(b, c);

        let finalPassA = hasA && (a >= tA);
        let finalPassS1 = hasS1 && (finalMax >= tSub1);
        let finalPassS2 = hasS2 && (finalMin >= tSub2);

        let hitAny = finalPassA || finalPassS1 || finalPassS2;
        let hitAll = (hasA ? finalPassA : true) && (hasS1 ? finalPassS1 : true) && (hasS2 ? finalPassS2 : true);

        if (finalPassA) cHitA++;
        if (finalPassS1) cHitSub1++;
        if (finalPassS2) cHitSub2++;

        // 🌟 計算「任一目標就收手」策略的花費
        if (hitAny) {
            cHitAny++;
            if (hitFirstFrag === -1) hitFirstFrag = attFrag; 
            totalFragFirst += hitFirstFrag;
            globalFragFirst += hitFirstFrag; // 成功的話，這宇宙花的是成功時的碎片
        } else {
            globalFragFirst += attFrag; // 失敗的話，這宇宙陪葬的碎片全部加進去
        }
        
        // 🌟 計算「追求所有目標」策略的花費
        if (hitAll) {
            cHitAll++;
            totalFragAll += attFrag;
        }
        globalFragAll += attFrag; // 無論成敗，追求全拿的策略就是砸到最後
    }

    function formatProb(count) {
        let p = (count / trials) * 100;
        if (p === 0) return "0.00 %";
        if (p < 0.01) return p.toFixed(4) + " %";
        return p.toFixed(2) + " %";
    }

    let htmlOutput = `<div style="font-size: 18px; font-weight: 800; color: var(--text-main, #333); margin-bottom: 8px;">【 模擬 ${trials.toLocaleString()} 次結果 】</div>`;

    if (useStopLoss) {
        htmlOutput += `<div style="color:var(--text-muted, #888); font-size: 13px; margin-bottom: 15px;">`;
        htmlOutput += `(套用智慧停損：只有當「所有設定目標」都無望時，才會提早放棄以節省碎片)`;
        htmlOutput += `</div>`;
    } else {
        htmlOutput += `<div style="margin-bottom: 15px;"></div>`;
    }

    htmlOutput += `<div style="text-align: left; line-height: 1.8; color: var(--text-main, #333); font-size: 15px;">`;

    if (hasA) htmlOutput += `• 達成 [主屬性 ${tA} 級] 的機率：<strong style="color:#007AFF; font-size: 16px;">${formatProb(cHitA)}</strong><br>`;
    if (hasS1) htmlOutput += `• 達成 [較高附屬 ${tSub1} 級] 的機率：<strong style="color:#FF3B30; font-size: 16px;">${formatProb(cHitSub1)}</strong><br>`;
    if (hasS2) htmlOutput += `• 達成 [較低附屬 ${tSub2} 級] 的機率：<strong style="color:#FF9500; font-size: 16px;">${formatProb(cHitSub2)}</strong><br>`;

    if (targetCount > 1) {
        htmlOutput += `<div style="margin-top: 8px; padding-top: 8px; border-top: 1px dashed #ccc;">`;
        htmlOutput += `• 達成 <strong>【任一目標】</strong> 的機率：<strong style="color:#34C759; font-size: 16px;">${formatProb(cHitAny)}</strong><br>`;
        htmlOutput += `• 同時達成 <strong>【所有目標】</strong> 的機率：<strong style="color:#AF52DE; font-size: 18px;">${formatProb(cHitAll)}</strong>`;
        htmlOutput += `</div>`;
    }
    htmlOutput += `</div>`;
    htmlOutput += `<div style="width: 100%; height: 1px; background-color: var(--glass-border, #eee); margin: 20px 0;"></div>`;

    // 🌟 輸出真實期望花費與單顆造價
    if (cHitAny > 0) {
        let winCostFirst = Math.round(totalFragFirst / cHitAny);
        let trueCostFirst = Math.round(globalFragFirst / cHitAny);
        
        // 這裡外層已經設定了 var(--text-main, #333)，裡面的文字只要不寫死顏色就會自動繼承！
        htmlOutput += `<div style="color: var(--text-main, #333); font-size: 15px;">`;
        
        if (targetCount > 1) {
            let winCostAll = cHitAll > 0 ? Math.round(totalFragAll / cHitAll).toLocaleString() : "∞";
            let trueCostAll = cHitAll > 0 ? Math.round(globalFragAll / cHitAll).toLocaleString() : "∞";
            
            htmlOutput += `<div style="margin-bottom:6px; font-weight:bold;">預估累積碎片需求 (包含重製的成本)：</div>`;
            
            // 💡 修正點 1：移除了寫死的 #555，小字改用 var(--text-muted, #888)
            htmlOutput += `<div style="font-size: 14px; margin-bottom:12px;">▶ 若達成 <strong>任一目標</strong> 就收手，平均需準備 <strong style="font-size: 17px; color:#34C759;">${trueCostFirst.toLocaleString()}</strong> 個碎片<br><span style="font-size:12px; color:var(--text-muted, #888);">(其中那顆成功核心本身的造價約為 ${winCostFirst.toLocaleString()} 個)</span></div>`;
            
            if (cHitAll > 0) {
                // 💡 修正點 2
                htmlOutput += `<div style="font-size: 14px;">▶ 若追求 <strong>所有目標</strong> 全拿，平均需準備 <strong style="font-size: 17px; color:#AF52DE;">${trueCostAll}</strong> 個碎片<br><span style="font-size:12px; color:var(--text-muted, #888);">(其中那顆成功核心本身成本約為 ${winCostAll} 個)</span></div>`;
            } else {
                // 💡 修正點 3
                htmlOutput += `<div style="font-size: 14px; color:var(--text-muted, #888);">▶ 追求所有目標的成功率趨近於 0，強烈不建議嘗試。</div>`;
            }
        } else {
             htmlOutput += `<div style="margin-bottom:6px; font-weight:bold;">預估累積碎片需求 (包含重製的成本)：</div>`;
             // 💡 修正點 4
             htmlOutput += `<div style="font-size: 14px;">平均需準備約 <strong style="font-size: 19px; color:#FF3B30;">${trueCostFirst.toLocaleString()}</strong> 個碎片才能達成目標<br><span style="font-size:13px; color:var(--text-muted, #888);">(其中那顆成功核心本身成本約為 ${winCostFirst.toLocaleString()} 個)</span></div>`;
        }
        htmlOutput += `</div>`;
    } else {
        htmlOutput += `<div style="color: #FF3B30; font-size: 15px; font-weight: bold;">在目前的起點與剩餘次數下，達成目標的機率為 0%，建議降低標準或重新模擬。</div>`;
    }

    resBox.style.display = 'block';
    resBox.innerHTML = htmlOutput;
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
 decorateSimPage();restoreCalculatorTabState('hexa-sim');
 const root=document.getElementById('tab-hexa-sim');
 root.addEventListener('input',()=>saveCalculatorTabState('hexa-sim'));
 root.addEventListener('change',()=>saveCalculatorTabState('hexa-sim'));
 root.querySelector('.clear-btn').addEventListener('click',()=>saveCalculatorTabState('hexa-sim'));
 window.GMSMAnalytics?.viewMain('hexa-sim');
});
