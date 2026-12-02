const latestNoticeVersion = '2026-12-02';
const noticeReadStorageKey = 'gmsm-notice-last-read';
function updateNoticeUnreadBadge() {
    const badge = document.getElementById('notice-unread-badge');
    if (!badge) return;

    let lastReadVersion = '';
    try {
        lastReadVersion = localStorage.getItem(noticeReadStorageKey) || '';
    } catch (error) {
        console.warn('無法讀取布告欄未讀狀態：', error);
    }

    badge.hidden = lastReadVersion === latestNoticeVersion;
}

function markNoticeAsRead() {
    try {
        localStorage.setItem(noticeReadStorageKey, latestNoticeVersion);
    } catch (error) {
        console.warn('無法儲存布告欄已讀狀態：', error);
    }

    const badge = document.getElementById('notice-unread-badge');
    if (badge) badge.hidden = true;
}

window.addEventListener('pageshow',updateNoticeUnreadBadge);
window.addEventListener('storage',event=>{if(event.key===noticeReadStorageKey||event.key===null)updateNoticeUnreadBadge();});
