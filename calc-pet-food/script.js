(()=>{'use strict';const root=document.documentElement,app=document.getElementById('app'),nf=new Intl.NumberFormat('zh-TW'),routeRevision=1;
const fmt=v=>v==null?'—':nf.format(v);
async function fetchJson(path,signal){const response=await fetch(path,{cache:'no-store',signal});if(!response.ok)throw Error(response.status);return response.json();}
function setNav(){document.getElementById('nav-title').textContent='寵物食品計算機';}
function showLoadError(){app.innerHTML='<p role="alert">寵物食品資料載入失敗，請重新整理頁面。</p>';app.setAttribute('aria-busy','false');}
  function esc(v) {
    return String(v ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function glassLayers() {
    return `<div class="liquid_glass-cover" aria-hidden="true"></div><div class="liquid_glass-sharp" aria-hidden="true"></div><div class="liquid_glass-reflect" aria-hidden="true"></div>`;
  }function syncPageStyles(){
 const G=window.GMSMGlass;
 app.querySelectorAll('.glass-panel,.hero-compact,.data-section,.note-panel,.pet-food-summary-card').forEach(n=>{G.decorate(n);G.setCardRole(n,'info');});
 app.querySelectorAll('.hero-compact').forEach(n=>{n.classList.add('site-content-heading');n.dataset.headingLayout='compact';});
 for(const [selector,shared]of [['.hero-surface-content','site-heading-content'],['.hero-copy','site-heading-copy'],['.hero-actions','site-heading-actions'],['.eyebrow','site-heading-kicker']])app.querySelectorAll(selector).forEach(n=>n.classList.add(shared));
 app.querySelectorAll('.pet-food-settings-title,.pet-food-panel-heading h3,.pet-food-price-reference > .liquid-surface-content > h3').forEach(n=>n.classList.add('site-section-title'));
 app.querySelectorAll('.action-btn').forEach(n=>G.decorateAction(n));G.decorateControls(app);window.GMSMToolShell.spacing(app);
}
  async function renderPetFood(item, revision, controller) {
    const initialView = "calculator";
    const initialTitle = initialView === "calculator" ? "寵物食品計算機" : item.title;
    root.classList.add("is-pet-food-page");
    root.dataset.petFoodView = initialView;
    setNav(initialTitle);
    document.title = `${initialTitle}｜楓之谷M 也許有用的工具`;
    app.innerHTML = `<div class="glass-panel loading">正在載入資料…</div>`;
    syncPageStyles();
    app.setAttribute("aria-busy", "true");
    try {
      const data = await fetchJson(item.data, controller.signal);
      data.food.icon = new URL(data.food.icon, new URL("../game-info/", document.baseURI)).href;
      if (revision !== routeRevision || controller.signal.aborted) return;
      if (!Array.isArray(data.levels) || !data.levels.length ||
          !Number.isSafeInteger(data.food?.experience) || data.food.experience <= 0) throw new Error("找不到寵物等級資料");
      const packSizes = data.food.packSizes;
      if (!Array.isArray(packSizes) || packSizes.length !== 2 || packSizes.some(size => !Number.isSafeInteger(size) || size <= 0)) throw new Error("寵物食品組合包資料不完整");
      const packageCards = packSizes.map(size => `<div class="pet-food-summary-card pet-food-package-card glass-surface">${glassLayers()}<div class="liquid-surface-content"><h3>${fmt(size)} 個兌換券</h3><div class="pet-food-price-field" data-export-exclude><label for="pet-food-pack-${size}-price">每包參考價格</label><input id="pet-food-pack-${size}-price" class="site-field site-glass-field" type="text" inputmode="decimal" maxlength="18" placeholder="請輸入" autocomplete="off" aria-describedby="pet-food-price-note pet-food-pack-${size}-cost"></div><div class="site-stat-content site-stat-value"><img src="${esc(data.food.icon)}" alt=""><span id="pet-food-pack-${size}-count">0 包</span></div><p id="pet-food-pack-${size}-surplus">兌換 0 個，剩餘 0 個</p><p id="pet-food-pack-${size}-cost">尚未輸入價格</p></div></div>`).join("");
      const priceLimitCards = packSizes.map(size => `<div class="pet-food-summary-card glass-surface">${glassLayers()}<div class="liquid-surface-content"><h3>${fmt(size)} 個兌換券</h3><div id="pet-food-pack-${size}-limit" class="site-stat-value">—</div><p>以下可考慮購買</p></div></div>`).join("");
      const firstLevel = data.levels[0].fromLevel;
      const lastLevel = data.levels.at(-1).toLevel;
      if (!Number.isSafeInteger(firstLevel) || data.levels.some((level, index) =>
        level.fromLevel !== firstLevel + index || level.toLevel !== level.fromLevel + 1 ||
        !Number.isSafeInteger(level.experience) || level.experience < 0)) throw new Error("寵物等級資料不完整");
      const levelOptions = selected => Array.from({ length: lastLevel - firstLevel + 1 }, (_, index) => {
        const level = firstLevel + index;
        return `<option value="${level}"${level === selected ? " selected" : ""}>Lv.${level}</option>`;
      }).join("");
      const petFields = Array.from({ length: 3 }, (_, index) => {
        const id = index + 1;
        return `<div class="pet-food-pet-row" data-pet="${id}"><label class="site-toggle-control pet-food-pet-toggle" for="pet-food-pet-${id}-enabled"><input id="pet-food-pet-${id}-enabled" type="checkbox"${index === 0 ? " checked" : ""} aria-label="將寵物 ${id} 加入計算"><span>寵物 ${id}</span></label><div class="pet-food-level-fields"><div><label class="site-sr-only" for="pet-food-pet-${id}-start">寵物 ${id} 起始等級</label><select id="pet-food-pet-${id}-start">${levelOptions(firstLevel)}</select></div><span class="pet-food-level-arrow" aria-hidden="true">→</span><div><label class="site-sr-only" for="pet-food-pet-${id}-target">寵物 ${id} 目標等級</label><select id="pet-food-pet-${id}-target">${levelOptions(lastLevel)}</select></div></div><p class="pet-food-pet-demand" id="pet-food-pet-${id}-demand"></p></div>`;
      }).join("");
      app.innerHTML = `<nav class="pet-food-links site-view-switch" aria-label="寵物食品功能" data-export-exclude><a class="site-view-tab "  href="../game-info/?page=pet-food">需求表</a><a class="site-view-tab is-active" aria-current="page" href="./">計算機</a></nav>
        <section class="hero-compact glass-surface">${glassLayers()}<div class="liquid-surface-content hero-surface-content"><div class="hero-copy"><div class="eyebrow">Growth · Pet Food</div><h2 id="pet-food-page-title">寵物食品計算機</h2></div><div class="hero-actions"><button id="save-table-image" class="action-btn site-important-action" type="button">儲存圖片</button></div></div></section>
        <div id="pet-food-panel-calculator" class="pet-food-view-panel site-tool-flow">
          <section class="data-section glass-surface">${glassLayers()}<div class="liquid-surface-content site-table-frame-content">
            <h3 class="pet-food-settings-title" data-export-exclude>寵物與庫存設定</h3>
            <div class="pet-food-settings-layout">
              <form id="pet-food-calculator-form" class="pet-food-calculator-form" data-export-exclude>
                <div class="pet-food-pet-header" aria-hidden="true"><span>加入計算</span><div class="pet-food-level-header"><span>起始等級</span><span></span><span>目標等級</span></div><span>食品需求</span></div>
                <div class="pet-food-pet-list">${petFields}</div>
              </form>
              <div class="pet-food-inventory-panel">
                <div class="pet-food-stock-field" data-export-exclude><label for="pet-food-owned-food">已持有食品</label><input id="pet-food-owned-food" form="pet-food-calculator-form" class="site-field site-glass-field" type="text" inputmode="numeric" maxlength="20" value="0" placeholder="0" autocomplete="off" aria-describedby="pet-food-stock-error"><span>個</span></div>
                <p id="pet-food-stock-error" class="pet-food-stock-error" role="alert" hidden data-export-exclude>請輸入 0 或正整數。</p>
                <div class="pet-food-settings-summary" role="status" aria-live="polite" aria-atomic="true">
                  <header class="pet-food-panel-heading"><h3 id="pet-food-calculator-range">合計需求（1 隻寵物）</h3><p id="pet-food-stock-balance" class="pet-food-stock-balance"></p></header>
                  <section id="pet-food-calculator-summary" class="pet-food-summary-card glass-surface" aria-label="食品需求與庫存">${glassLayers()}<div class="liquid-surface-content site-stat-content site-stat-value"><img src="${esc(data.food.icon)}" alt="${esc(data.food.name)}"><h3>缺少</h3><span id="pet-food-calculator-food">${fmt(data.totalFoodEquivalent)} 個</span></div></section>
                  <p id="pet-food-selected-ranges" class="pet-food-selected-ranges"></p>
                </div>
              </div>
            </div>
          </div></section>
          <div id="pet-food-calculator-result" class="pet-food-calculator-result site-tool-flow" role="status" aria-live="polite" aria-atomic="true">
            <section class="data-section pet-food-package-options glass-surface">${glassLayers()}<div class="liquid-surface-content site-table-frame-content">
              <header class="pet-food-panel-heading"><h3>組合包需求與價格</h3><p id="pet-food-price-note" class="pet-food-price-note">價格使用相同單位；包數為單買需求，總價僅供參考。</p></header><section class="pet-food-summary site-stat-grid" aria-label="各種組合包單獨購買時的需求包數、剩餘食品與參考總價">${packageCards}</section>
            </div></section>
            <section class="data-section pet-food-price-reference glass-surface">${glassLayers()}<div class="liquid-surface-content site-table-frame-content"><h3>購買價格參考</h3><p id="pet-food-reference-status">請輸入兩種組合包的參考價格。</p><section id="pet-food-price-limits" class="pet-food-summary site-stat-grid" aria-label="各種組合包的單包購買價格上限" hidden>${priceLimitCards}</section><p id="pet-food-reference-detail"></p></div></section>
          </div>
        </div>
        <section class="note-panel site-tool-version site-note-left site-note-compact-mobile glass-surface">${glassLayers()}<div class="liquid-surface-content"><p>遊戲版本 ${esc(data.gameVersion)}</p></div></section>`;
      app.querySelectorAll(".pet-food-level-fields select").forEach(field => window.GMSMGlass.decorateSelect(field, { fitContent: true })?.classList.add("site-select-centered"));
      syncPageStyles();
      const pets = Array.from({ length: 3 }, (_, index) => {
        const id = index + 1;
        return { id, row: app.querySelector(`[data-pet="${id}"]`), enabled: app.querySelector(`#pet-food-pet-${id}-enabled`), start: app.querySelector(`#pet-food-pet-${id}-start`), target: app.querySelector(`#pet-food-pet-${id}-target`), demand: app.querySelector(`#pet-food-pet-${id}-demand`) };
      });
      let selectedPets = [];
      const stockInput = app.querySelector("#pet-food-owned-food");
      let inventory = { owned: 0, required: 0, missing: 0, valid: true };
      const exportButton = app.querySelector("#save-table-image");
      let activeView = "calculator";
      const updateExportTitle = () => {
        const title = activeView === "table" ? data.title : "寵物食品計算機";
        exportButton.dataset.exportTitle = title;
        exportButton.dataset.exportFilename = activeView === "table" ? `${title}_Lv${firstLevel}-${lastLevel}` : `${title}_${selectedPets.length}隻寵物`;
      };
      const priceInputs = new Map(packSizes.map(size => [size, app.querySelector(`#pet-food-pack-${size}-price`)]));
      // Compare unit costs as integer ratios; round purchase limits down to hundredths.
      const formatPrice = cents => {
        const decimal = (cents % 100n).toString().padStart(2, "0").replace(/0+$/, "");
        return fmt(cents / 100n) + (decimal ? "." + decimal : "");
      };
      const readPrice = input => {
        const raw = input.value.trim().replaceAll(",", "");
        if (!raw) return { state: "empty" };
        if (!/^(?:[0-9]+(?:[.][0-9]{0,2})?|[.][0-9]{1,2})$/.test(raw)) return { state: "invalid" };
        const [whole, fraction = ""] = raw.split(".");
        return { state: "valid", cents: BigInt(whole || "0") * 100n + BigInt(fraction.padEnd(2, "0")) };
      };
      const updatePriceComparison = food => {
        const prices = packSizes.map(size => {
          const input = priceInputs.get(size);
          const price = readPrice(input);
          input.setAttribute("aria-invalid", String(price.state === "invalid"));
          const cost = app.querySelector(`#pet-food-pack-${size}-cost`);
          if (price.state === "valid") cost.dataset.petFoodUnitPrice = formatPrice(price.cents);
          else delete cost.dataset.petFoodUnitPrice;
          cost.textContent = food === null ? "請先修正庫存數量" : price.state === "valid"
            ? `單買參考總價 ${formatPrice(BigInt(Math.ceil(food / size)) * price.cents)}`
            : price.state === "empty" ? "尚未輸入價格" : "請輸入非負價格，最多兩位小數。";
          return price;
        });
        const status = app.querySelector("#pet-food-reference-status");
        const limits = app.querySelector("#pet-food-price-limits");
        const detail = app.querySelector("#pet-food-reference-detail");
        limits.hidden = true;
        detail.textContent = "";
        for (const size of packSizes) app.querySelector(`#pet-food-pack-${size}-limit`).textContent = "—";
        if (food === null) {
          status.textContent = "請先修正已持有食品數量。";
          return;
        }
        if (food === 0) {
          status.textContent = !selectedPets.length ? "請先勾選要計算的寵物。" : inventory.required > 0 ? "庫存足夠，不需購買組合包。" : "不需購買組合包。";
          if (selectedPets.length) detail.textContent = `使用 ${fmt(inventory.required)} 個後，庫存剩餘 ${fmt(inventory.owned - inventory.required)} 個。`;
          return;
        }
        if (prices.some(price => price.state !== "valid")) {
          status.textContent = prices.some(price => price.state === "invalid") ? "請修正價格後再比較。" : "請輸入兩種組合包的參考價格。";
          return;
        }
        // Cross multiplication keeps the comparison exact, without rounding the unit price.
        const firstCost = prices[0].cents * BigInt(packSizes[1]);
        const secondCost = prices[1].cents * BigInt(packSizes[0]);
        const baseIndex = firstCost <= secondCost ? 0 : 1;
        const baseSize = BigInt(packSizes[baseIndex]);
        const basePrice = prices[baseIndex].cents;
        for (const size of packSizes) {
          const limit = basePrice * BigInt(size) / baseSize;
          app.querySelector(`#pet-food-pack-${size}-limit`).textContent = formatPrice(limit);
        }
        status.textContent = firstCost === secondCost
          ? "兩種組合包的每個食品成本相同，以此價格換算購買上限。"
          : `以 ${fmt(packSizes[baseIndex])} 個兌換券較低的每個食品成本，換算購買上限。`;
        detail.textContent = "其他賣家的單包價格不超過上述金額，即符合參考成本；請依實際庫存分批購買。";
        limits.hidden = false;
      };
      const updateCalculation = () => {
        selectedPets = [];
        for (const pet of pets) {
          const included = pet.enabled.checked;
          pet.start.disabled = !included;
          pet.target.disabled = !included;
          pet.row.classList.toggle("is-excluded", !included);
          const from = Number(pet.start.value);
          if (Number(pet.target.value) < from) pet.target.value = String(from);
          for (const option of pet.target.options) option.disabled = Number(option.value) < from;
          const to = Number(pet.target.value);
          const experience = data.levels.reduce((sum, level) => sum + (level.fromLevel >= from && level.toLevel <= to ? level.experience : 0), 0);
          const food = Math.ceil(experience / data.food.experience);
          pet.demand.textContent = included ? `${fmt(food)} 個` : "未計入";
          pet.demand.title = included ? `寵物 ${pet.id}：Lv.${from} → Lv.${to}` : "未加入計算";
          if (included) selectedPets.push({ id: pet.id, from, to, food });
        }
        // Round each pet independently: leftover experience cannot be transferred between pets.
        const food = selectedPets.reduce((sum, pet) => sum + pet.food, 0);
        const rawStock = stockInput.value.trim().replaceAll(",", "");
        const owned = rawStock === "" ? 0 : Number(rawStock);
        const validStock = (rawStock === "" || /^[0-9]+$/.test(rawStock)) && Number.isSafeInteger(owned) && owned >= 0;
        stockInput.setAttribute("aria-invalid", String(!validStock));
        app.querySelector("#pet-food-stock-error").hidden = validStock;
        const missing = validStock ? Math.max(0, food - owned) : null;
        inventory = { owned, required: food, missing, valid: validStock };
        for (const size of packSizes) {
          const packs = missing === null ? null : Math.ceil(missing / size);
          const totalFood = packs === null ? null : packs * size;
          app.querySelector(`#pet-food-pack-${size}-count`).textContent = `${fmt(packs)} 包`;
          app.querySelector(`#pet-food-pack-${size}-surplus`).textContent = missing === null ? "請先修正庫存數量" : `兌換 ${fmt(totalFood)} 個，剩餘 ${fmt(Math.max(0, inventory.owned + totalFood - inventory.required))} 個`;
        }
        app.querySelector("#pet-food-calculator-range").textContent = `合計需求（${selectedPets.length} 隻寵物）`;
        app.querySelector("#pet-food-selected-ranges").textContent = selectedPets.map(pet => `寵物 ${pet.id}：Lv.${pet.from} → Lv.${pet.to}`).join("；");
        app.querySelector("#pet-food-calculator-food").textContent = `${fmt(missing)} 個`;
        app.querySelector("#pet-food-stock-balance").textContent = validStock ? `總需求 ${fmt(food)} 個 · 已持有 ${fmt(owned)} 個` : `總需求 ${fmt(food)} 個 · 庫存數量待修正`;
        app.querySelector("#pet-food-calculator-summary").setAttribute("aria-label", `已選 ${selectedPets.length} 隻寵物，食品總需求 ${fmt(food)} 個，${validStock ? `已持有 ${fmt(owned)} 個，缺少 ${fmt(missing)} 個` : "庫存數量待修正"}`);
        updateExportTitle();
        updatePriceComparison(missing);
      };
      stockInput.addEventListener("input", updateCalculation);
      for (const input of priceInputs.values()) input.addEventListener("input", updateCalculation);
      for (const pet of pets) {
        for (const control of [pet.enabled, pet.start, pet.target]) control.addEventListener("change", updateCalculation);
      }
      app.querySelector("#pet-food-calculator-form").addEventListener("submit", event => { event.preventDefault(); updateCalculation(); });
      app.querySelectorAll(".pet-food-view-panel,.pet-food-calculator-result").forEach(panel => window.GMSMToolShell.spacing(panel));
      updateCalculation();
      app.setAttribute("aria-busy", "false");
    } catch (e) {
      if (revision !== routeRevision || controller.signal.aborted) return;
      console.error("寵物食品資料載入失敗", e);
      showLoadError("寵物食品資料", "page");
    }
  }

document.addEventListener('DOMContentLoaded',()=>{renderPetFood({title:'寵物食品需求表',data:'../game-info/data/pet-food.json'},1,new AbortController());window.GMSMAnalytics?.viewMain('pet-food-calculator');});})();
