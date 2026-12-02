let currentSort = { col: 'winRate', asc: false };

function generateLazyTable() {
    const trialsOccur = 100000;
    let occurrences = {};

    for (let i = 0; i < trialsOccur; i++) {
        let a = 0, b = 0, c = 0;
        for (let r = 0; r < 10; r++) {
            if (Math.random() < getHexaProb(a) && a < 10) {
                a++;
            } else {
                if (Math.random() < 0.5) { 
                    if (b < 10) b++; else c++; 
                } else { 
                    if (c < 10) c++; else b++; 
                }
            }
        }
        let maxSub = Math.max(b, c);
        let minSub = Math.min(b, c);
        let key = `${a}_${maxSub}_${minSub}`;
        occurrences[key] = (occurrences[key] || 0) + 1;
    }

    let results = [];
    const trialsWin = 15000;

    for (let key in occurrences) {
        let occProb = (occurrences[key] / trialsOccur) * 100;
        if (occProb > 0.05) {
            let parts = key.split('_');
            let startA = parseInt(parts[0]);
            let startB = parseInt(parts[1]);
            let startC = parseInt(parts[2]);
            let success = 0;
            
            for (let i = 0; i < trialsWin; i++) {
                let a = startA, b = startB, c = startC;
                for (let r = 0; r < 10; r++) {
                    if (Math.random() < getHexaProb(a) && a < 10) {
                        a++;
                    } else {
                        if (Math.random() < 0.5) { 
                            if (b < 10) b++; else c++; 
                        } else { 
                            if (c < 10) c++; else b++; 
                        }
                    }
                }
                if (a >= 8 || b === 10 || c === 10) success++;
            }
            let winRate = (success / trialsWin) * 100;
            if (winRate > 5.0) {
                results.push({ 
                    a: startA, 
                    maxSub: startB, 
                    minSub: startC, 
                    winRate: winRate, 
                    occProb: occProb 
                });
            }
        }
    }

    results.sort((x, y) => {
        let diff = x[currentSort.col] - y[currentSort.col];
        return currentSort.asc ? diff : -diff;
    });

    renderTable(results);
}

let cleanupLazyTableRules = () => {};
function renderTable(results) {
    let arrow = currentSort.asc ? " ▲" : " ▼";
    let html = `
        <table class="lazy-table site-data-table site-table-hover site-table-rules site-table-framed">
            <thead>
                <tr>
                    <th onclick="sortTable('a')" style="cursor:pointer;">主屬性${currentSort.col === 'a' ? arrow : ''}</th>
                    <th>較高附屬</th>
                    <th>較低附屬</th>
                    <th onclick="sortTable('occProb')" style="cursor:pointer;">發生機率${currentSort.col === 'occProb' ? arrow : ''}</th>
                    <th onclick="sortTable('winRate')" style="cursor:pointer;">畢業機率${currentSort.col === 'winRate' ? arrow : ''}</th>
                    <th>建議決策</th>
                </tr>
            </thead>
            <tbody>
    `;

    results.forEach(r => {
        let tagHtml = "";
        if (r.winRate > 50) {
            tagHtml = `<span class="tag tag-green">極佳<span class="desktop-space"> </span><br class="mobile-br">(保留)</span>`;
        } else if (r.winRate > 35) {
            tagHtml = `<span class="tag tag-green">普通<span class="desktop-space"> </span><br class="mobile-br">(保留)</span>`;
        } else if (r.winRate > 15) {
            tagHtml = `<span class="tag tag-yellow">偏弱<span class="desktop-space"> </span><br class="mobile-br">(建議重置)</span>`;
        } else {
            tagHtml = `<span class="tag tag-red">無法達成<span class="desktop-space"> </span><br class="mobile-br">(立刻重置)</span>`;
        }

        html += `<tr>
            <td><strong>${r.a}</strong></td>
            <td>${r.maxSub}</td>
            <td>${r.minSub}</td>
            <td style="color:#7f8c8d;">${r.occProb.toFixed(2)}%</td>
            <td><strong>${r.winRate.toFixed(1)}%</strong></td>
            <td>${tagHtml}</td>
        </tr>`;
    });
    
    html += `</tbody></table>`;
    cleanupLazyTableRules();
    const wrapper = document.getElementById('lazy-table-wrapper');
    wrapper.innerHTML = html;
    cleanupLazyTableRules = window.GMSMToolShell?.tableRules(wrapper) || (() => {});
}

function sortTable(col) {
    if (currentSort.col === col) {
        currentSort.asc = !currentSort.asc;
    } else {
        currentSort.col = col;
        currentSort.asc = false;
    }
    generateLazyTable();
}

document.addEventListener('DOMContentLoaded',()=>{
 decorateLazyPage();
 generateLazyTable();
 window.GMSMAnalytics?.viewMain('hexa-lazy');
});
