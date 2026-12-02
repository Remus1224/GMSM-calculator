/* Pet food calculator export configuration; rendering and file delivery are shared. */
(() => {
  "use strict";
  window.GMSMImageExport.create({
    buttonSelector: "#save-table-image",
    rootSelector: ".shell",
    contentSelector: ".pet-food-calculator-result",
    titleSelector: ".hero-compact h2",
    fallbackTitle: "寵物食品計算機",
    surfaceSelector: ".hero-compact,.data-section,.note-panel,.pet-food-summary-card",
    extraCSS: ".action-btn:disabled{opacity:1;cursor:default} .site-table-scroll{overflow:visible!important} .pet-food-selected-ranges{display:block!important} .pet-food-settings-layout{display:block!important} .pet-food-inventory-panel{display:block!important;border-left:0!important;padding-left:0!important} .pet-food-settings-summary{display:grid!important;grid-template-columns:minmax(0,1fr)!important} .pet-food-settings-summary > *{grid-column:auto!important;grid-row:auto!important}",
    crop: { startSelector: ".hero-compact", endSelector: ".note-panel" },
    async prepare(doc, { button }) {
      const title = button?.dataset.exportTitle;
      if (title) {
        const heading = doc.querySelector(".hero-compact h2");
        heading.textContent = title;
        const grade = doc.querySelector("#secondary-weapon-grade-title .secondary-weapon-grade");
        if (grade && title.endsWith(` - ${grade.textContent}`)) {
          heading.replaceChildren(doc.createTextNode(title.slice(0, -grade.textContent.length)), grade.cloneNode(true));
        }
      }
      doc.querySelector(".hero-actions")?.remove();
      doc.querySelectorAll("[data-pet-food-unit-price]").forEach(cost => {
        cost.textContent = `每包參考價格 ${cost.dataset.petFoodUnitPrice}；${cost.textContent}`;
      });
      // Export uses a different viewport: measure slots in that document's font sizes.
      await doc.fonts.ready;
      window.GMSMToolShell.tableNumberSlots(doc);
      window.GMSMToolShell.tableNumberSlots(doc, "[data-secondary-number]", "data-secondary-number");
    },
    notify: window.GMSMNotify.show
  });
})();
