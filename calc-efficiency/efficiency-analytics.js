(() => {
  "use strict";
  const root = document.getElementById("gmsm-efficiency-calculator");
  const track = window.GMSMAnalytics?.efficiency;
  if (!root || !track) return;

  const visible = el => Boolean(el?.getClientRects().length && getComputedStyle(el).visibility !== "hidden");
  const percentage = el => visible(el) && /^[+−-]?\d+(?:\.\d+)?%$/.test(el.textContent.trim());
  const selectors = {
    ability_compare: "#quickEfficiencyGrid [data-quick-gain]:not([data-quick-gain='']) .gmsm-quick-result .site-stat-value",
    whole_battle: "#quickEfficiencyGrid [data-quick-whole-value], #equipmentStableGain",
    equipment_compare: "#equipmentUncappedGain, #equipmentCapGain",
    ignore_defense: "#gmsmAdvancedIedResult strong",
    max_damage: "#gmsmAdvancedMaxDamageResult strong",
    hit_cap: "#gmsmBossCapResults dd"
  };

  let active = false;
  let frame = 0;
  function checkResults() {
    frame = 0;
    if (!active) return;
    for (const [feature, selector] of Object.entries(selectors)) {
      const valid = [...root.querySelectorAll(selector)].some(el => feature === "hit_cap"
        ? visible(el) && /^\d[\d,]*$/.test(el.textContent.trim())
        : percentage(el));
      if (!valid) continue;
      track("first_result", feature);
      track("feature", feature);
    }
  }
  function schedule() {
    if (active && !frame) frame = requestAnimationFrame(checkResults);
  }
  function onInteraction(event) {
    if (!event.isTrusted) return;
    if (event.type === "click") {
      const resource = event.target.closest("[data-efficiency-resource]");
      if (resource) track("resource", resource.dataset.efficiencyResource);
    }
    active = true;
    schedule();
  }
  for (const type of ["click", "auxclick", "input", "change"]) root.addEventListener(type, onInteraction);
  new MutationObserver(schedule).observe(root, {
    subtree: true, childList: true, characterData: true, attributes: true,
    attributeFilter: ["hidden", "class", "data-gmsm-view"]
  });
})();
