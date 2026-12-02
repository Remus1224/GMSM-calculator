function createDeferredAudio(src){const audio=new Audio();audio.preload='none';audio.src=src;return audio;}
const acc_items = [
    { name: "請選擇飾品", mat: "", isPlaceholder: true }, 
    { name: "支配者墜飾", mat: "扭曲的時間碎片" },
    { name: "口紅控制器標誌", mat: "失去光芒的核心碎片" },
    { name: "充滿魔力的眼罩", mat: "破滅的劍碎片" },
    { name: "巨大的恐怖", mat: "巨大的恐怖" }, 
    { name: "黑色光芒屠殺者：劍士", mat: "黑色光芒的殘骸" },
    { name: "黑色光芒屠殺者：法師", mat: "黑色光芒的殘骸" },
    { name: "黑色光芒屠殺者：弓箭手", mat: "黑色光芒的殘骸" },
    { name: "黑色光芒屠殺者：盜賊", mat: "黑色光芒的殘骸" },
    { name: "黑色光芒屠殺者：海盜", mat: "黑色光芒的殘骸" },
    { name: "被詛咒的紅魔導書", mat: "破碎的鏡子碎片" },
    { name: "被詛咒的藍魔導書", mat: "破碎的鏡子碎片" },
    { name: "苦痛的根源", mat: "苦痛的根源" },
    { name: "指揮官力量耳環", mat: "指揮官力量耳環" },
    { name: "創世胸章", mat: "創世與破壞的氣息" } 
];

// 2. 預設機率表
const acc_default_probs = [
    [100, 0, 0, 0],   // +0 » +1 
    [60, 40, 0, 0],   // +1 » +2 
    [30, 70, 0, 0],   // +2 » +3 
    [20, 80, 0, 0],   // +3 » +4 
    [16, 84, 0, 0],   // +4 » +5 
    [12, 88, 0, 0],   // +5 » +6 
    [10, 90, 0, 0],   // +6 » +7 
    [8, 92, 0, 0],    // +7 » +8
    [4, 96, 0, 0],    // +8 » +9
    [3, 97, 0, 0]     // +9 » +10
];

// 3. 紋章資料庫
const acc_emblems = [
    "Lv.1 殘忍的紋章", 
    "Lv.1 強力紋章", 
    "Lv.1 神聖紋章", 
    "Lv.1 征服紋章", 
    "Lv.1 機靈紋章", 
    "Lv.1 銳利紋章"
];

const acc_sfxSuccess = createDeferredAudio('../assets/audio/Enchant.wav'); 
const acc_sfxFail = createDeferredAudio('../assets/audio/EnchantFail.mp3');

// 狀態變數
let acc_current_emblem = ""; 
let acc_selected_idx = 0; 
let acc_stars = 0;
let acc_attempts = 0;
let acc_successes = 0;
let acc_fails = 0;
let acc_isAnimating = false;
let acc_isMuted = false;
let acc_current_level_attempts = 0; 
let acc_stats_history = Array.from({length: 10}, () => ({ attempts: 0, fails: 0 }));

function acc_toggleSound() {
    acc_isMuted = !acc_isMuted;
    let btn = document.getElementById('btn-sound-toggle-acc');
    if (btn) {
        btn.innerText = acc_isMuted ? "🔇 音效：關閉" : "🔊 音效：開啟";
        btn.className = acc_isMuted ? "btn-sound muted" : "btn-sound";
    }
    if (typeof gtag === 'function') {
        gtag('event', 'toggle_sound', { 'simulator': 'acc_enhance', 'sound_status': acc_isMuted ? 'off' : 'on' });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const selectElem = document.getElementById('acc-item-select');
    if (selectElem) {
        let html = '';
        acc_items.forEach((item, index) => {
            html += `<option value="${index}" ${index === acc_selected_idx ? 'selected' : ''}>${item.name}</option>`;
        });
        selectElem.innerHTML = html;
    }
    acc_forceStateChange();
});

function acc_forceStateChange() {
    if (acc_isAnimating) return;
    const nextItemIndex = parseInt(document.getElementById('acc-item-select').value) || 0;
    const starSel = document.getElementById('acc-star-select');
    if (nextItemIndex !== acc_selected_idx) {
        if (starSel) starSel.value = "0";
        acc_attempts = 0;
        acc_successes = 0;
        acc_fails = 0;
        acc_stats_history = Array.from({length: 10}, () => ({ attempts: 0, fails: 0 }));
    }
    acc_selected_idx = nextItemIndex;
    
    if (acc_items[acc_selected_idx].isPlaceholder) {
        acc_stars = 0;
        acc_current_emblem = "";
        if (starSel) starSel.value = "0";
    } else {
        acc_stars = parseInt(starSel ? starSel.value : 0) || 0;
        acc_current_emblem = ""; 
    }

    if (acc_stars < 10 && starSel) {
        let opt10 = starSel.querySelector('option[value="10"]');
        if (opt10) opt10.remove();
    }

    acc_current_level_attempts = 0;

    if (acc_stars < 10) {
        let inS = document.getElementById('acc-in-s');
        let inM = document.getElementById('acc-in-m');
        let inD = document.getElementById('acc-in-d');
        let inR = document.getElementById('acc-in-r');
        
        if (inS) inS.value = acc_default_probs[acc_stars][0];
        if (inM) inM.value = acc_default_probs[acc_stars][1];
        if (inD) inD.value = acc_default_probs[acc_stars][2];
        if (inR) inR.value = acc_default_probs[acc_stars][3];
    }
    acc_updateUI();
}

function acc_customProbChange() {
    let inS = document.getElementById('acc-in-s');
    if (inS && inS.value !== "") {
        let val = parseFloat(inS.value);
        if (val > 100) {
            inS.value = 100; // 超過 100 強制降回 100
        } else if (val < 0) {
            inS.value = 0;   // 避免玩家輸入負數來搞破壞
        }
    }
    acc_updateUI();
}

function acc_updateUI() {
    let item = acc_items[acc_selected_idx];
    const statDetailElem = document.getElementById('acc-stat-detail');
    const nameDisp = document.getElementById('acc-equip-name-display');
    const matDisp = document.getElementById('acc-mat-name-display'); 
    const lvTextElem = document.getElementById('acc-ui-lv-text'); 

    if (item.isPlaceholder) {
        if (nameDisp) { nameDisp.innerText = "基本"; nameDisp.className = 'equip-name acc-equip-placeholder'; nameDisp.style.color = ''; }
        if (matDisp) { matDisp.innerText = "材料"; matDisp.className = 'equip-name acc-equip-placeholder'; matDisp.style.color = ''; }

        document.getElementById('acc-ui-img-main').src = "";
        document.getElementById('acc-ui-img-mat').src = "";
        
        let starOverlay = document.getElementById('acc-overlay-star');
        if (starOverlay) starOverlay.parentElement.style.display = 'none';
        if (document.getElementById('acc-star-select')) document.getElementById('acc-star-select').value = "0";
        
        if (lvTextElem) lvTextElem.innerHTML = `<span>-</span> <span class="acc-lv-arrow">»</span> <span class="lv-next" style="color: #f3724c;">-</span>`;
        
        if (statDetailElem) {
            statDetailElem.style.removeProperty('flex-direction');
            statDetailElem.style.removeProperty('align-items');
            statDetailElem.style.removeProperty('justify-content');
            statDetailElem.style.removeProperty('gap');
            statDetailElem.innerHTML = `
                <div class="acc-placeholder-text">
                    <div class="acc-placeholder-main">可使用兩個相同的飾品進行星力數值的強化。</div>
                    <div class="acc-placeholder-sub">請在上方選單說明中確認詳細條件。</div>
                </div>`;
        }

        ['s', 'm', 'd', 'r'].forEach(id => {
            if (document.getElementById(`acc-ui-prob-${id}`)) document.getElementById(`acc-ui-prob-${id}`).innerText = "-";
            if (document.getElementById(`acc-in-${id}`)) document.getElementById(`acc-in-${id}`).value = "0";
        });

        if (document.getElementById('btn-acc-action')) document.getElementById('btn-acc-action').disabled = true;
        let statsContainer = document.getElementById('acc-stats-container');
        if (statsContainer) statsContainer.innerHTML = "";
        return; 
    }

    if (nameDisp) { nameDisp.innerText = item.name; nameDisp.classList.remove('acc-equip-placeholder'); }
    if (matDisp) { matDisp.innerHTML = `${item.mat}`; matDisp.classList.remove('acc-equip-placeholder'); }
    
    let starOverlay = document.getElementById('acc-overlay-star');
    if (acc_stars >= 10) {
        document.getElementById('acc-ui-img-main').src = `../assets/equipment/紋章${item.name}.png`;
        if (starOverlay) { starOverlay.parentElement.style.display = 'flex'; starOverlay.innerText = 'M'; }
    } else {
        document.getElementById('acc-ui-img-main').src = `../assets/equipment/${item.name}.png`;
        if (starOverlay) { starOverlay.parentElement.style.display = 'flex'; starOverlay.innerText = acc_stars; }
    }
    
    document.getElementById('acc-ui-img-mat').src = `../assets/equipment/${item.mat}.png`;
    document.getElementById('acc-ui-img-main').style.display = '';
    document.getElementById('acc-ui-img-mat').style.display = '';

    let starSel = document.getElementById('acc-star-select');
    if (starSel) {
        if (acc_stars === 10 && !starSel.querySelector('option[value="10"]')) {
            starSel.insertAdjacentHTML('beforeend', `<option value="10">+ 10</option>`);
        }
        starSel.value = acc_stars;
    }
    
    let nextStarText = acc_stars >= 10 ? "MAX" : `+${acc_stars + 1}`;
    if (lvTextElem) lvTextElem.innerHTML = `+<span id="acc-star-curr">${acc_stars}</span> <span class="acc-lv-arrow">»</span> <span class="lv-next" style="color: #f3724c;"><span id="acc-star-next">${nextStarText}</span></span>`;

    let isCmd = (item.name === "指揮官力量耳環" || item.name === "創世胸章"); 
    let cumulative_normal = [0, 195000, 520000, 1170000, 2340000, 3900000, 5460000, 7020000, 8580000, 10140000, 11700000];
    let cumulative_cmd = [0, 292500, 780000, 1755000, 3510000, 5850000, 8190000, 10530000, 12870000, 15210000, 17550000];
    let inc_normal = [195000, 325000, 650000, 1170000, 1560000, 1560000, 1560000, 1560000, 1560000, 1560000];
    let inc_cmd = [292500, 487500, 975000, 1755000, 2340000, 2340000, 2340000, 2340000, 2340000, 2340000];

    let current_cumulative = isCmd ? cumulative_cmd[acc_stars] : cumulative_normal[acc_stars];
    let increase = (acc_stars < 10) ? (isCmd ? inc_cmd[acc_stars] : inc_normal[acc_stars]) : 0;
    let total_curr = current_cumulative + increase; 
    
    if (statDetailElem) {
        statDetailElem.style.setProperty('flex-direction', 'column', 'important');
        statDetailElem.style.setProperty('align-items', 'flex-start', 'important');
        statDetailElem.style.setProperty('justify-content', 'center', 'important');
        statDetailElem.style.setProperty('gap', '8px', 'important');

        let statHtml = `
            <div style="width: 100%; display: flex; justify-content: space-between; align-items: center;">
                <span class="acc-stat-title">最大傷害</span> 
                <div class="acc-stat-values">
                    <span class="acc-stat-total">${total_curr.toLocaleString()}</span>
                    <span class="acc-stat-base">(${current_cumulative.toLocaleString()} + ${increase.toLocaleString()})</span>
                    ${acc_stars < 10 ? `<span class="acc-stat-up">(▲${increase.toLocaleString()})</span>` : ''}
                </div>
            </div>`;

        if (acc_stars >= 10 && acc_current_emblem) {
            statHtml += `
            <div style="width: 100%; display: flex; justify-content: flex-start; align-items: center;">
                <span class="acc-stat-title" style="color: #4a5468; display: flex; align-items: center;">
                    <svg style="width:16px; height:16px; margin-right:6px;" viewBox="0 0 24 24">
                        <rect x="2" y="2" width="20" height="20" rx="4" fill="#636e82"/>
                        <path d="M12 6.5 L17.5 12 L12 17.5 L6.5 12 Z" fill="none" stroke="#fff" stroke-width="1.8"/>
                        <circle cx="12" cy="12" r="2.5" fill="#fff"/>
                    </svg>
                    ${acc_current_emblem}
                </span> 
            </div>`;
        }
        statDetailElem.innerHTML = statHtml;
    }

    let inS = document.getElementById('acc-in-s');
    let inM = document.getElementById('acc-in-m');
    let inD = document.getElementById('acc-in-d');
    let inR = document.getElementById('acc-in-r');

    let p_s = inS ? parseFloat(inS.value) || 0 : 0;
    let p_m = Math.max(0, 100 - p_s); 
    let p_d = inD ? parseFloat(inD.value) || 0 : 0;
    let p_r = inR ? parseFloat(inR.value) || 0 : 0;

    if (acc_stars >= 10) { p_s = 0; p_m = 0; p_d = 0; p_r = 0; }

    if (inM && acc_stars < 10) inM.value = p_m.toFixed(0); 

    if (document.getElementById('acc-ui-prob-s')) document.getElementById('acc-ui-prob-s').innerText = p_s.toFixed(2) + "%";
    if (document.getElementById('acc-ui-prob-m')) document.getElementById('acc-ui-prob-m').innerText = p_m.toFixed(2) + "%";
    if (document.getElementById('acc-ui-prob-d')) document.getElementById('acc-ui-prob-d').innerText = p_d.toFixed(2) + "%";
    if (document.getElementById('acc-ui-prob-r')) document.getElementById('acc-ui-prob-r').innerText = p_r.toFixed(2) + "%";

    if (document.getElementById('btn-acc-action')) document.getElementById('btn-acc-action').disabled = (acc_stars >= 10 || acc_isAnimating);

    let statsContainer = document.getElementById('acc-stats-container');
    if (statsContainer && !item.isPlaceholder) {
        let statsHtmlContent = `
            <div class="acc-stats-header">
                <div>各星級消耗 <span class="acc-stats-hint">(隱藏未點擊)</span></div>
                <div class="acc-stats-hint-ev">理論期望</div>
            </div>
            <div class="acc-stats-body">
        `;
        
        for (let i = 0; i < 10; i++) {
            let s_rate = acc_default_probs[i][0];
            let ev = s_rate > 0 ? (100 / s_rate).toFixed(2) : "∞";
            let hist = acc_stats_history[i];
            
            if (hist.attempts > 0 || i === acc_stars) {
                let isCurrent = (i === acc_stars) ? 'current-lv' : '';
                
                statsHtmlContent += `
                <div class="acc-stat-hist-row ${isCurrent}">
                    <div class="acc-hist-lv"><span class="lv-num">${i}</span><span class="arr">»</span><span class="lv-next-num">${i+1}</span></div>
                    <div class="acc-hist-main">嘗試 <span class="val-try">${hist.attempts}</span> 次</div>
                    <div class="acc-hist-ev">${ev}</div>
                </div>`;
            }
        }
        statsHtmlContent += `</div>
        <div class="acc-stats-footer">
            <span>總嘗試：<span class="val-try">${acc_attempts}</span></span>
            <span>失敗：<span class="val-fail">${acc_fails}</span></span>
        </div>`;
        
        statsContainer.innerHTML = statsHtmlContent;
    }
}

function acc_executeEnhance() {
    if (acc_items[acc_selected_idx].isPlaceholder || acc_isAnimating || acc_stars >= 10) return;
    acc_isAnimating = true;

    let inS = document.getElementById('acc-in-s');
    let p_s = inS ? parseFloat(inS.value) || 0 : 0;

    let roll = Math.random() * 100;
    let isSuccess = false, isMaintain = false, isDecrease = false, isReset = false;

    if (roll < p_s) { isSuccess = true; }
    else { isMaintain = true; }

    acc_attempts++;
    acc_current_level_attempts++;
    let oldStar = acc_stars;
    
    if (oldStar < 10) {
        acc_stats_history[oldStar].attempts++;
        if (!isSuccess) {
            acc_stats_history[oldStar].fails++;
        }
    }
    
    if (!acc_isMuted) {
        let sfx = isSuccess ? acc_sfxSuccess : acc_sfxFail;
        sfx.currentTime = 0;
        sfx.play().catch(e => console.log("音效未啟用", e));
    }

    let animOverlay = document.getElementById('acc-anim-overlay');
    
    if (animOverlay) {
        animOverlay.style.display = '';
        animOverlay.classList.add('active');

        setTimeout(() => {
            animOverlay.classList.remove('active');
            
            if (isSuccess) { 
                acc_stars++; acc_successes++; 
                if (acc_stars === 10) {
                    acc_current_emblem = acc_emblems[Math.floor(Math.random() * acc_emblems.length)];
                }
            }
            else if (isMaintain) { acc_fails++; }
            
            let statusObj = { isSuccess, isMaintain, isDecrease, isReset };
            acc_showResult(statusObj, oldStar, acc_stars);
        }, 200); 
    } else {
        if (isSuccess) { 
            acc_stars++; acc_successes++; 
            if (acc_stars === 10) acc_current_emblem = acc_emblems[Math.floor(Math.random() * acc_emblems.length)];
        }
        else if (isMaintain) { acc_fails++; }
        
        let statusObj = { isSuccess, isMaintain, isDecrease, isReset };
        acc_showResult(statusObj, oldStar, acc_stars);
    }

    if (typeof gtag === 'function') {
        gtag('event', 'use_simulator', { 'simulator_name': 'acc_enhance' });
    }
}

function acc_showResult(statusObj, oldStar, newStar) {
    let modal = document.getElementById('acc-result-modal');
    if (!modal) return;

    let titleElem = document.getElementById('acc-m-title');
    let colorHex = "#4a5468"; 
    let titleStr = "";

    if (statusObj.isSuccess) { titleStr = "強化成功"; colorHex = "#4a5468"; }
    else if (statusObj.isMaintain) { titleStr = "等級維持"; colorHex = "#4a5468"; }
    else if (statusObj.isDecrease) { titleStr = "強化下降"; colorHex = "#c0392b"; }
    else if (statusObj.isReset) { titleStr = "裝備破壞"; colorHex = "#8e44ad"; }

    titleElem.innerText = titleStr;
    titleElem.style.backgroundColor = colorHex;

    let item = acc_items[acc_selected_idx];
    let isCmd = (item.name === "指揮官力量耳環" || item.name === "創世胸章"); 
    let cumulative_normal = [0, 195000, 520000, 1170000, 2340000, 3900000, 5460000, 7020000, 8580000, 10140000, 11700000];
    let cumulative_cmd = [0, 292500, 780000, 1755000, 3510000, 5850000, 8190000, 10530000, 12870000, 15210000, 17550000];
    let inc_normal = [195000, 325000, 650000, 1170000, 1560000, 1560000, 1560000, 1560000, 1560000, 1560000];
    let inc_cmd = [292500, 487500, 975000, 1755000, 2340000, 2340000, 2340000, 2340000, 2340000, 2340000];

    let emblemHtml = '';
    if (newStar >= 10 && acc_current_emblem) {
        emblemHtml = `
        <div style="width: 100%; display: flex; justify-content: flex-start; align-items: center; margin-top: 8px;">
            <span class="acc-stat-title" style="color: #4a5468; display: flex; align-items: center;">
                <svg style="width:16px; height:16px; margin-right:6px;" viewBox="0 0 24 24">
                    <rect x="2" y="2" width="20" height="20" rx="4" fill="#636e82"/>
                    <path d="M12 6.5 L17.5 12 L12 17.5 L6.5 12 Z" fill="none" stroke="#fff" stroke-width="1.8"/>
                    <circle cx="12" cy="12" r="2.5" fill="#fff"/>
                </svg>
                ${acc_current_emblem}
            </span> 
        </div>`;
    }

    let statHtml = '';
    if (statusObj.isSuccess) {
        let oldCumulative = isCmd ? cumulative_cmd[oldStar] : cumulative_normal[oldStar];
        let increase = isCmd ? inc_cmd[oldStar] : inc_normal[oldStar];
        let newTotal = isCmd ? cumulative_cmd[newStar] : cumulative_normal[newStar];
        
        statHtml = `
            <div class="acc-stat-container acc-modal-stat">
                <div class="acc-stat-wrapper" style="flex-direction: column; align-items: flex-start; gap: 0;">
                    <div style="width: 100%; display: flex; justify-content: space-between; align-items: center;">
                        <span class="acc-stat-title">最大傷害</span> 
                        <div class="acc-stat-values">
                            <span class="acc-stat-total">${newTotal.toLocaleString()}</span>
                            <span class="acc-stat-base">(${oldCumulative.toLocaleString()} + ${increase.toLocaleString()})</span>
                            <span class="acc-stat-up">(▲${increase.toLocaleString()})</span>
                        </div>
                    </div>
                    ${emblemHtml}
                </div>
            </div>`;
    } else {
        let currentCumulative = isCmd ? cumulative_cmd[newStar] : cumulative_normal[newStar];
        
        statHtml = `
            <div class="acc-stat-container acc-modal-stat">
                <div class="acc-stat-wrapper" style="flex-direction: column; align-items: flex-start; gap: 0;">
                    <div style="width: 100%; display: flex; justify-content: space-between; align-items: center;">
                        <span class="acc-stat-title">最大傷害</span> 
                        <div class="acc-stat-values">
                            <span class="acc-stat-total">${currentCumulative.toLocaleString()}</span>
                            <span class="acc-stat-base">(${currentCumulative.toLocaleString()} + 0)</span>
                        </div>
                    </div>
                    ${emblemHtml}
                </div>
            </div>`;
    }
    
    if (document.getElementById('acc-m-white-mid')) document.getElementById('acc-m-white-mid').innerHTML = statHtml;

    let mImg = document.getElementById('acc-m-img');
    let mStarTag = document.getElementById('acc-m-star-tag');

    if (newStar >= 10) {
        if (mImg) mImg.src = `../assets/equipment/紋章${item.name}.png`;
        if (mStarTag) {
            mStarTag.parentElement.style.display = 'flex';
            mStarTag.innerText = 'M';
        }
    } else {
        if (mImg) mImg.src = `../assets/equipment/${item.name}.png`;
        if (mStarTag) {
            mStarTag.parentElement.style.display = 'flex';
            mStarTag.innerText = newStar;
        }
    }
    
    if (mImg) mImg.style.display = ''; 
    if (document.getElementById('acc-m-equip-name')) document.getElementById('acc-m-equip-name').innerText = item.name;
    
    let attemptsElem = document.getElementById('acc-m-attempts-text');
    if (attemptsElem) {
        attemptsElem.innerHTML = `累積強化 <span class="acc-m-attempts-num">${acc_current_level_attempts}</span> 次`;
    }

    if (document.getElementById('acc-m-old-star')) document.getElementById('acc-m-old-star').innerText = oldStar;
    if (document.getElementById('acc-m-new-star')) document.getElementById('acc-m-new-star').innerText = newStar;
    
    let newColor = (statusObj.isSuccess || statusObj.isMaintain) ? "#f3724c" : (statusObj.isDecrease || statusObj.isReset ? "#c0392b" : "#7f8c8d");
    if (document.getElementById('acc-m-new-color')) document.getElementById('acc-m-new-color').style.color = newColor;

    if (oldStar !== newStar) {
        acc_current_level_attempts = 0; 
        if (newStar < 10) {
            let inS = document.getElementById('acc-in-s');
            let inM = document.getElementById('acc-in-m');
            let inD = document.getElementById('acc-in-d');
            let inR = document.getElementById('acc-in-r');
            if(inS) inS.value = acc_default_probs[newStar][0];
            if(inM) inM.value = acc_default_probs[newStar][1];
            if(inD) inD.value = acc_default_probs[newStar][2];
            if(inR) inR.value = acc_default_probs[newStar][3];
        }
    }

    modal.classList.add('active');
    acc_updateUI();
}

function acc_closeResult() {
    let modal = document.getElementById('acc-result-modal');
    if (modal) modal.classList.remove('active');
    acc_isAnimating = false;
    acc_updateUI();
}

function acc_reset() {
    if (acc_isAnimating) return;
    acc_stars = 0;
    acc_attempts = 0;
    acc_successes = 0;
    acc_fails = 0;
    acc_current_emblem = ""; 
    acc_current_level_attempts = 0;
    acc_stats_history = Array.from({length: 10}, () => ({ attempts: 0, fails: 0 }));
    
    let starSel = document.getElementById('acc-star-select');
    if (starSel) {
        let opt10 = starSel.querySelector('option[value="10"]');
        if (opt10) opt10.remove(); 
        starSel.value = "0";
    }
    acc_forceStateChange();
}

document.addEventListener('DOMContentLoaded',()=>{
 window.GMSMSimulatorSettings.decorateTab('acc-enhance');
 window.GMSMAnalytics?.viewMain('acc-enhance');
});
