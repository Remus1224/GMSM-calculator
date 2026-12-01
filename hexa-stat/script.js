// ==========================================
// 🌙 主題切換系統 (Dark/Light Mode)
// ==========================================
function applyTheme(theme, shouldSave = false) {
    const isDark = theme === 'dark';
    const htmlElement = document.documentElement;
    const themeBtn = document.getElementById('theme-toggle');

    if (isDark) {
        htmlElement.setAttribute('data-theme', 'dark');
    } else {
        htmlElement.removeAttribute('data-theme');
    }

    if (themeBtn) {
        themeBtn.setAttribute('aria-pressed', String(isDark));
        themeBtn.setAttribute('aria-label', isDark ? '切換至日間模式' : '切換至夜間模式');
        themeBtn.title = isDark ? '切換至日間模式' : '切換至夜間模式';
    }

    if (shouldSave) {
        try {
            localStorage.setItem('msm-theme', isDark ? 'dark' : 'light');
        } catch (error) {
            console.warn('無法儲存主題設定：', error);
        }
    }
}

function toggleTheme() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    applyTheme(isDark ? 'light' : 'dark', true);
}

// 網頁載入時，還原使用者先前選擇的模式。
document.addEventListener('DOMContentLoaded', () => {
    let savedTheme = 'light';
    try {
        savedTheme = localStorage.getItem('msm-theme') === 'dark' ? 'dark' : 'light';
    } catch (error) {
        console.warn('無法讀取主題設定：', error);
    }

    applyTheme(savedTheme);
});

function createDeferredAudio(src) { const audio=new Audio(); audio.preload='none'; audio.src=src; return audio; }
// Event rates are scoped to the visual simulator.
function getVisualHexaProb(level) {
    const enabled = document.getElementById('v-event-enabled')?.checked === true;
    return getHexaProb(level) * (enabled && level >= 5 && level < 10 ? 1.2 : 1);
}

function toggleVisualHexaEvent() {
    setVisualHexaEventNotice(document.getElementById('v-event-enabled').checked);
    updateVisualUI();
}

function setVisualHexaEventNotice(show) {
    const enabled = document.getElementById('v-event-enabled').checked;
    const visible = enabled && show;
    document.getElementById('v-event-notice').hidden = !visible;
    document.getElementById('v-event-info').setAttribute('aria-expanded', String(visible));
}

function toggleVisualHexaEventNotice() {
    setVisualHexaEventNotice(document.getElementById('v-event-notice').hidden);
}

let vA = 0;
let vB = 0;
let vC = 0;
let vClicks = 0;
let totalFragmentsUsed = 0;
let isMuted = false;
let resetCountTracker = 0;
const enhanceSound = createDeferredAudio('../assets/audio/HexaCoreEnforcement.mp3');

function initVisualBars() {
    ['a', 'b', 'c'].forEach(type => {
        const container = document.getElementById('vbar-' + type);
        if (!container) return;
        container.innerHTML = '';
        for (let i = 0; i < 10; i++) {
            let segment = document.createElement('div');
            segment.className = 'v-segment';
            container.appendChild(segment);
        }
    });
    updateVisualUI();
}

function formatProb(p) {
    let pct = p * 100;
    return Number.isInteger(pct) ? pct + '%' : pct.toFixed(1) + '%';
}

function updateVisualUI() {
    let levels = { 'a': vA, 'b': vB, 'c': vC };

    ['a', 'b', 'c'].forEach(type => {
        const container = document.getElementById('vbar-' + type);
        if (!container) return;
        const segments = container.children;
        const activeClass = (type === 'a') ? 'active-main' : 'active-sub';

        for (let i = 0; i < 10; i++) {
            if (i < levels[type]) {
                segments[i].classList.add(activeClass);
            } else {
                segments[i].classList.remove(activeClass);
            }
        }
    });

    let probA = getVisualHexaProb(vA);
    let probB = 0;
    let probC = 0;

    if (vA === 10) probA = 0;

    let remProb = 1.0 - probA;
    if (vB === 10 && vC === 10) {
        probB = 0;
        probC = 0;
    } else if (vB === 10) {
        probB = 0;
        probC = remProb;
    } else if (vC === 10) {
        probC = 0;
        probB = remProb;
    } else {
        probB = remProb / 2;
        probC = remProb / 2;
    }

    document.getElementById('vprob-a').innerText = '強化機率：' + (vA < 10 ? formatProb(probA) : 'MAX');
    document.getElementById('vprob-b').innerText = '強化機率：' + (vB < 10 ? formatProb(probB) : 'MAX');
    document.getElementById('vprob-c').innerText = '強化機率：' + (vC < 10 ? formatProb(probC) : 'MAX');

    document.getElementById('v-clicks').innerText = vClicks;

    let resetBtn = document.getElementById('btn-reset-v');
    if (vClicks >= 10) {
        resetBtn.classList.add('highlight');
        resetBtn.disabled = false;
        resetBtn.style.opacity = '1';
        resetBtn.style.cursor = 'pointer';
    } else {
        resetBtn.classList.remove('highlight');
        resetBtn.disabled = true;
        resetBtn.style.opacity = '0.5';
        resetBtn.style.cursor = 'not-allowed';
    }

    let enhance10xBtn = document.getElementById('btn-enhance-10x');
    let enhance1Btn = document.getElementById('btn-enhance-1');
    
    if (vClicks >= 20) {
        enhance10xBtn.style.opacity = '0.5';
        enhance10xBtn.style.cursor = 'not-allowed';
        enhance1Btn.style.opacity = '0.5';
        enhance1Btn.style.cursor = 'not-allowed';
    } else {
        enhance10xBtn.style.opacity = '1';
        enhance10xBtn.style.cursor = 'pointer';
        enhance1Btn.style.opacity = '1';
        enhance1Btn.style.cursor = 'pointer';
    }
}

function toggleMute() {
    isMuted = !isMuted;
    const muteBtn = document.getElementById('btn-mute-v');
    const caption = muteBtn.querySelector('.liquid-surface-content') || muteBtn;
    caption.textContent = isMuted ? '🔇 音效：關閉' : '🔊 音效：開啟';
    muteBtn.classList.toggle('muted', isMuted);
    muteBtn.setAttribute('aria-pressed', String(isMuted));
    if (typeof gtag === 'function') {
        gtag('event', 'toggle_sound', {
            'simulator': 'hexa-visual',
            'sound_status': isMuted ? 'off' : 'on'
        });
    }
}

function clickVisualEnhance() {
    if (vClicks >= 20) return;

    if (!isMuted) {
        enhanceSound.currentTime = 0;
        enhanceSound.play().catch(error => { console.log("音效撥放失敗：", error); });
    }

    let cost = getHexaCost(vA);
    totalFragmentsUsed += cost;
    document.getElementById('v-fragments').innerText = totalFragmentsUsed;

    let probA = getVisualHexaProb(vA);

    if (vA < 10 && Math.random() < probA) {
        vA++;
    } else {
        if (vB < 10 && vC < 10) {
            if (Math.random() < 0.5) vB++; else vC++;
        } else if (vB < 10) {
            vB++;
        } else if (vC < 10) {
            vC++;
        }
    }
    vClicks++;
    updateVisualUI();
}

function clickVisualEnhance10x() {
    if (vClicks >= 20) return;
    let rolls = Math.min(10, 20 - vClicks);

    if (!isMuted) {
        enhanceSound.currentTime = 0;
        enhanceSound.play().catch(error => { console.log("音效撥放失敗：", error); });
    }

    for (let i = 0; i < rolls; i++) {
        let cost = getHexaCost(vA);
        totalFragmentsUsed += cost;
        let probA = getVisualHexaProb(vA);

        if (vA < 10 && Math.random() < probA) {
            vA++;
        } else {
            if (vB < 10 && vC < 10) {
                if (Math.random() < 0.5) vB++; else vC++;
            } else if (vB < 10) {
                vB++;
            } else if (vC < 10) {
                vC++;
            }
        }
        vClicks++;
    }

    document.getElementById('v-fragments').innerText = totalFragmentsUsed;
    updateVisualUI();
}

function resetVisual() {
    if (vClicks < 10) {
        alert("⚠️ 依據真實遊戲設定，必須點滿 10 次才能重置喔！");
        return;
    }
    resetCountTracker++;
    document.getElementById('v-reset-count').innerText = resetCountTracker;
    
    vA = 0;
    vB = 0;
    vC = 0;
    vClicks = 0;
    
    updateVisualUI();
}

function resetFragments() {
    totalFragmentsUsed = 0;
    resetCountTracker = 0;
    document.getElementById('v-fragments').innerText = totalFragmentsUsed;
    document.getElementById('v-reset-count').innerText = resetCountTracker;
}

document.addEventListener('DOMContentLoaded', () => {
    const G=window.GMSMGlass, panel=document.querySelector('.settings-panel');
    if(G) {
        G.decorate(panel); G.setCardRole(panel,'input'); G.decorateControls(panel);
        G.decorateSound(document.getElementById('btn-mute-v'));
        G.decorateAction(document.getElementById('v-event-info'));
        G.decorateAction(panel.querySelector('.btn-reset-tr'),{kind:'danger'});
        G.bindWebsiteInteractions(panel);
    }
    initVisualBars();
    window.GMSMAnalytics?.viewMain('hexa-visual');
});
