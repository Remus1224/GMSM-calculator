// Theme initialization is owned by assets/js/site-theme.js.

/* ========================================== */
/* 1. 全域系統與頁籤路由 (已加入 GA4 追蹤)     */
/* ========================================== */

const menuToolBadgeConfig = {
    'calc-efficiency': {elementId:'menu-badge-calc-efficiency',version:'2027-01-02'},
    'hexa-visual': {
        elementId: 'menu-badge-hexa-visual',
        version: '2026-12-02'
    },
    'Crystal-Treasure-Box': {elementId:'menu-badge-Crystal-Treasure-Box',version:'2026-11-25'},
    'pet-food-calculator': {
        elementId: 'menu-badge-pet-food-calculator',
        version: '2026-10-06'
    },
    'game-info': {
        elementId: 'menu-badge-game-info',
        version: '2026-11-12'
    },
    'liberation': {
        elementId: 'menu-badge-liberation',
        version: '2026-11-12'
    },
    'craft': {
        elementId: 'menu-badge-craft',
        version: '2026-08-09'
    },
    'emb-enhance': {
        elementId: 'menu-badge-emb-enhance',
        version: '2026-07-30'
    },
    'hyper-stat': {
        elementId: 'menu-badge-hyper-stat',
        version: '2026-07-30'
    },
    'rune': {
        elementId: 'menu-badge-rune',
        version: '2026-07-30'
    },
    'ignore': {
        elementId: 'menu-badge-ignore',
        version: '2026-09-15'
    },
    '1204': {
        elementId: 'menu-badge-1204',
        version: '2026-09-21'
    },
    'light-sanctum-pray': {
        elementId: 'menu-badge-light-sanctum-pray',
        version: '2026-12-02'
    }
};
const menuToolBadgeStoragePrefix = 'gmsm-menu-badge-seen-v1:';

function updateMenuToolBadges() {
    Object.entries(menuToolBadgeConfig).forEach(([tabId, config]) => {
        const badge = document.getElementById(config.elementId);
        if (!badge) return;

        let seenVersion = '';
        try {
            seenVersion = localStorage.getItem(menuToolBadgeStoragePrefix + tabId) || '';
        } catch (error) {
            console.warn(`無法讀取 ${tabId} 選單標籤狀態：`, error);
        }

        badge.hidden = seenVersion === config.version;
    });
}

function markMenuToolBadgeAsRead(tabId) {
    const config = menuToolBadgeConfig[tabId];
    if (!config) return;

    try {
        localStorage.setItem(menuToolBadgeStoragePrefix + tabId, config.version);
    } catch (error) {
        console.warn(`無法儲存 ${tabId} 選單標籤狀態：`, error);
    }

    const badge = document.getElementById(config.elementId);
    if (badge) badge.hidden = true;
}

const siteDataBackupFormat = 'gmsm-calculator-backup';
const siteDataBackupVersion = 1;

function getSiteDataStorageKeys() {
    return Array.from(new Set([
        'gmsm-calculator-ignore-v1',
        'gmsm-calculator-hexa-reset-v1',
        'gmsm-calculator-hexa-sim-v1',
        'gmsm-calculator-hexa-prog-v1',
        'gmsm-calculator-liberation-v1',
        'gmsm-hyper-stat-calculator-v1',
        'gmsm-rune-calculator-state-v1'
    ]));
}

function setDataBackupStatus(message, state = '') {
    const status = document.getElementById('data-backup-status');
    if (!status) return;

    status.textContent = message;
    if (state) {
        status.dataset.state = state;
    } else {
        delete status.dataset.state;
    }
}

function exportSiteDataBackup() {
    const data = {};

    try {
        getSiteDataStorageKeys().forEach(key => {
            const value = localStorage.getItem(key);
            if (value !== null) data[key] = value;
        });
    } catch (error) {
        console.warn('無法讀取計算機備份資料：', error);
        setDataBackupStatus('無法讀取瀏覽器內的計算資料。', 'error');
        return;
    }

    const savedItemCount = Object.keys(data).length;
    if (savedItemCount === 0) {
        setDataBackupStatus('目前沒有可匯出的計算資料。');
        return;
    }

    const exportedAt = new Date();
    const payload = {
        format: siteDataBackupFormat,
        version: siteDataBackupVersion,
        exportedAt: exportedAt.toISOString(),
        data
    };
    const pad = value => String(value).padStart(2, '0');
    const fileTimestamp = [
        exportedAt.getFullYear(),
        pad(exportedAt.getMonth() + 1),
        pad(exportedAt.getDate())
    ].join('-') + '_' + [
        pad(exportedAt.getHours()),
        pad(exportedAt.getMinutes())
    ].join('-');

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const downloadUrl = URL.createObjectURL(blob);
    const downloadLink = document.createElement('a');
    downloadLink.href = downloadUrl;
    downloadLink.download = `楓之谷M也許有用的工具_備份_${fileTimestamp}.json`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    downloadLink.remove();
    setTimeout(() => URL.revokeObjectURL(downloadUrl), 0);

    setDataBackupStatus(`已匯出 ${savedItemCount} 項計算資料。`, 'success');
}

function openSiteDataBackupImport() {
    const fileInput = document.getElementById('data-backup-file-input');
    if (fileInput) fileInput.click();
}

async function importSiteDataBackup(file) {
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
        setDataBackupStatus('備份檔案過大，請確認是否選到正確檔案。', 'error');
        return;
    }

    let payload;
    try {
        payload = JSON.parse(await file.text());
    } catch (error) {
        setDataBackupStatus('無法讀取檔案，請選擇本站匯出的 JSON 備份。', 'error');
        return;
    }

    if (
        !payload ||
        payload.format !== siteDataBackupFormat ||
        payload.version !== siteDataBackupVersion ||
        !payload.data ||
        typeof payload.data !== 'object' ||
        Array.isArray(payload.data)
    ) {
        setDataBackupStatus('備份格式不正確或版本不支援。', 'error');
        return;
    }

    const allowedKeys = getSiteDataStorageKeys();
    const importedEntries = [];

    try {
        allowedKeys.forEach(key => {
            if (!Object.prototype.hasOwnProperty.call(payload.data, key)) return;

            const value = payload.data[key];
            if (typeof value !== 'string') {
                throw new Error(`Invalid value for ${key}`);
            }
            JSON.parse(value);
            importedEntries.push([key, value]);
        });
    } catch (error) {
        setDataBackupStatus('備份內容損壞，沒有匯入任何資料。', 'error');
        return;
    }

    if (importedEntries.length === 0) {
        setDataBackupStatus('備份內沒有可還原的計算資料。', 'error');
        return;
    }

    const shouldImport = window.confirm(
        `將匯入 ${importedEntries.length} 項計算資料，並覆蓋目前已保存的內容。確定繼續嗎？`
    );
    if (!shouldImport) {
        setDataBackupStatus('已取消匯入。');
        return;
    }

    const previousData = {};
    try {
        allowedKeys.forEach(key => {
            const value = localStorage.getItem(key);
            if (value !== null) previousData[key] = value;
        });

        allowedKeys.forEach(key => localStorage.removeItem(key));
        importedEntries.forEach(([key, value]) => localStorage.setItem(key, value));
    } catch (error) {
        try {
            allowedKeys.forEach(key => localStorage.removeItem(key));
            Object.entries(previousData).forEach(([key, value]) => localStorage.setItem(key, value));
        } catch (rollbackError) {
            console.warn('還原匯入前資料時發生錯誤：', rollbackError);
        }

        console.warn('匯入計算機備份失敗：', error);
        setDataBackupStatus('匯入失敗，原有資料已盡可能保留。', 'error');
        return;
    }

    window.alert('資料匯入完成，頁面將重新載入。');
    window.location.reload();
}

function clearSavedCalculatorData() {
    const shouldClear = window.confirm(
        '確定要清除所有已保存的計算機輸入嗎？'
    );
    if (!shouldClear) return;

    try {
        getSiteDataStorageKeys().forEach(key => localStorage.removeItem(key));
    } catch (error) {
        console.warn('清除計算機資料失敗：', error);
        setDataBackupStatus('無法清除瀏覽器內的計算資料。', 'error');
        return;
    }

    window.alert('計算資料已清除，頁面將重新載入。');
    window.location.reload();
}

function switchTab(tabId) {
    if(tabId==='notice'){
        const entry=new URL('notice/',document.baseURI);
        if(entry.protocol==='file:')entry.pathname+='index.html';
        window.location.assign(entry.href);return;
    }
    if(tabId==='will'){
        const entry=new URL('tool-will/',document.baseURI);
        if(entry.protocol==='file:')entry.pathname+='index.html';
        window.location.assign(entry.href);return;
    }
    if(tabId==='craft'){
        markMenuToolBadgeAsRead(tabId);
        const entry=new URL('sim-craft/',document.baseURI);
        if(entry.protocol==='file:')entry.pathname+='index.html';
        window.location.assign(entry.href);return;
    }
    if(tabId==='transcend'){
        const entry=new URL('sim-transcend/',document.baseURI);
        if(entry.protocol==='file:')entry.pathname+='index.html';
        window.location.assign(entry.href);return;
    }
    if(tabId==='emb-enhance'){
        markMenuToolBadgeAsRead(tabId);
        const entry=new URL('sim-emblem-enhance/',document.baseURI);
        if(entry.protocol==='file:')entry.pathname+='index.html';
        window.location.assign(entry.href);return;
    }
    if(tabId==='acc-enhance'){
        const entry=new URL('sim-accessory-enhance/',document.baseURI);
        if(entry.protocol==='file:')entry.pathname+='index.html';
        window.location.assign(entry.href);return;
    }
    if(tabId==='liberation'){
        markMenuToolBadgeAsRead(tabId);
        const entry=new URL('calc-liberation/',document.baseURI);
        if(entry.protocol==='file:')entry.pathname+='index.html';
        window.location.assign(entry.href);return;
    }
    if(tabId==='hexa-prog'){
        const entry=new URL('hexa-progress/',document.baseURI);
        if(entry.protocol==='file:')entry.pathname+='index.html';
        window.location.assign(entry.href);return;
    }
    if(tabId==='hexa-sim'){
        const entry=new URL('hexa-sim/',document.baseURI);
        if(entry.protocol==='file:')entry.pathname+='index.html';
        window.location.assign(entry.href);return;
    }
    if(tabId==='hexa-reset'){
        const entry=new URL('hexa-reset/',document.baseURI);
        if(entry.protocol==='file:')entry.pathname+='index.html';
        window.location.assign(entry.href);return;
    }
    if(tabId==='hexa-lazy'){
        const entry=new URL('hexa-lazy/',document.baseURI);
        if(entry.protocol==='file:')entry.pathname+='index.html';
        window.location.assign(entry.href);return;
    }
    if(tabId==='ignore'){
        markMenuToolBadgeAsRead(tabId);
        const entry=new URL('calc-ignore/',document.baseURI);
        if(entry.protocol==='file:')entry.pathname+='index.html';
        window.location.assign(entry.href);return;
    }
    if (tabId === 'hyper-stat') {
        markMenuToolBadgeAsRead(tabId);
        const entry = new URL('calc-hyper-stat/', document.baseURI);
        if (entry.protocol === 'file:') entry.pathname += 'index.html';
        window.location.assign(entry.href);
        return;
    }
    if (tabId === 'rune') {
        markMenuToolBadgeAsRead(tabId);
        const entry = new URL('calc-rune/', document.baseURI);
        if (entry.protocol === 'file:') entry.pathname += 'index.html';
        window.location.assign(entry.href);
        return;
    }
    // Legacy deep links also enter the canonical standalone route.
    if (tabId === 'hexa-visual') {
        markMenuToolBadgeAsRead(tabId);
        const entry = new URL('hexa-stat/', document.baseURI);
        if (entry.protocol === 'file:') entry.pathname += 'index.html';
        window.location.assign(entry.href);
        return;
    }
    // 1. 隱藏所有選單按鈕與分頁內容 (單純移除 active，不強制覆蓋 display 屬性，保護你的 CSS 排版)
    document.querySelectorAll('.tab-menu button').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));

    // 2. 顯示目標按鈕與分頁內容
    const targetBtn = document.getElementById('btn-' + tabId);
    if (targetBtn) targetBtn.classList.add('active');

    const targetTab = document.getElementById('tab-' + tabId);
    if (targetTab) targetTab.classList.add('active');

    if (tabId === 'notice') {
        markNoticeAsRead();
    }
    markMenuToolBadgeAsRead(tabId);

    // ==========================================
    // 🌟 頂部導航列動態控制 (保護 Grid 完美排版)
    // ==========================================
    const subPageTitle = document.getElementById('sub-page-title');
    const backBtn = document.getElementById('btn-home');

    if (subPageTitle && backBtn) {
        // 定義每個分頁的專屬副標題
        const titleMap = {
            'home': '主選單',
            'notice': '布告欄',
            'ignore': '無視防禦計算機',
            'hyper-stat': '極限屬性計算機',
            'rune': '符文計算機',
            'transcend': '超越模擬器',
            'craft': '製作模擬器',
            'hexa-prog': '六轉進度計算機',
            'liberation': '創世解放計算機',
            'hexa-visual': 'HEXA屬性模擬器',
            'hexa-lazy': 'HEXA懶人決策表',
            'hexa-reset': 'HEXA重置決策模擬',
            'hexa-sim': 'HEXA目標機率模擬',
            'will': '威爾二階練習機',
            'acc-enhance': '飾品強化模擬器',
            'emb-enhance': '紋章模擬器',
        };

        if (titleMap[tabId]) {
            subPageTitle.innerText = titleMap[tabId];
        }

        // Unified navigation follows title width; home needs no back slot.
        backBtn.hidden = tabId === 'home';
        backBtn.style.removeProperty('visibility');
        document.getElementById('site-navigation')?.classList.toggle('is-home', tabId === 'home');
    }

    window.requestAnimationFrame(updateMobileBackToTopButton);
    window.GMSMAnalytics?.viewMain(tabId);
}

// Initialize homepage badges and navigation.
document.addEventListener('DOMContentLoaded', () => {
    updateNoticeUnreadBadge();
    updateMenuToolBadges();
    switchTab('home');
});
