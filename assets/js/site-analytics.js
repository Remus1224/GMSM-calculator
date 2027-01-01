(() => {
  "use strict";

  if (window.GMSMAnalytics) return;

  const measurementId = "G-FSW7VLPBYS";
  const allowedActions = new Set(["configure", "action", "simulate"]);
  const allowedSaveMethods = new Set(["download", "long_press"]);
  const mainTools = Object.freeze({
    transcend: ["超越模擬器", "simulator"],
    craft: ["製作模擬器", "simulator"],
    "emb-enhance": ["紋章模擬器", "simulator"],
    "acc-enhance": ["飾品強化模擬器", "simulator"],
    "pet-food-calculator": ["寵物食品計算機", "calculator"],
    ignore: ["無視防禦計算機", "calculator"],
    "hyper-stat": ["極限屬性計算機", "calculator"],
    rune: ["符文計算機", "calculator"],
    liberation: ["創世解放計算機", "calculator"],
    "hexa-prog": ["六轉進度計算機", "hexa"],
    "hexa-visual": ["HEXA屬性模擬器", "hexa"],
    "hexa-lazy": ["HEXA懶人決策表", "hexa"],
    "hexa-reset": ["HEXA重置決策模擬", "hexa"],
    "hexa-sim": ["HEXA目標機率模擬", "hexa"],
    will: ["威爾二階練習機", "practice"],
    notice: ["布告欄", "site"]
  });

  const script = document.currentScript;
  const pageSurface = script?.dataset.siteAnalyticsSurface || "";
  const capturedContexts = new WeakSet();
  let currentTool = null;
  let useRecorded = false;
  let readyRecorded=false,loadErrorRecorded=false;

  function isLocalHost(hostname) {
    const host = String(hostname || "").toLowerCase().replace(/^\[|\]$/g, "");
    return host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") ||
      host === "::1" || host === "0.0.0.0" || host === "::" ||
      /^127(?:\.\d{1,3}){3}$/.test(host) || /^10(?:\.\d{1,3}){3}$/.test(host) ||
      /^192\.168(?:\.\d{1,3}){2}$/.test(host) || /^172\.(?:1[6-9]|2\d|3[01])(?:\.\d{1,3}){2}$/.test(host) ||
      /^169\.254(?:\.\d{1,3}){2}$/.test(host) || /^f[cd][0-9a-f]{2}:/i.test(host) || /^fe[89ab][0-9a-f]:/i.test(host);
  }

  let analyticsEnabled = false;
  try {
    analyticsEnabled = ["http:", "https:"].includes(window.location.protocol) && !isLocalHost(window.location.hostname);
  } catch (_) {}

  function eventBase(tool) {
    return {
      tool_id: tool.tool_id,
      tool_name: tool.tool_name,
      tool_category: tool.tool_category,
      tool_surface: tool.tool_surface
    };
  }

  function send(eventName, params) {
    if (!analyticsEnabled) return false;
    try {
      if (typeof window.gtag !== "function") return false;
      window.gtag("event", eventName, params);
      return true;
    } catch (_) {
      return false;
    }
  }

  const efficiencyFeatures = new Set(["ability_compare", "whole_battle", "equipment_compare", "ignore_defense", "max_damage", "hit_cap"]);
  const efficiencyOcrResults = new Set(["success", "partial", "failure", "cancelled"]);
  const efficiencyResources = new Set(["bahamut", "report_pdf"]);
  const efficiencyRecorded = new Set();
  function efficiency(kind, value) {
    if (pageSurface !== "efficiency") return false;
    let eventName, params = {};
    let dedupe = kind;
    if (kind === "first_result" && efficiencyFeatures.has(value)) {
      eventName = "efficiency_first_result";
      params.feature = value;
    } else if (kind === "feature" && efficiencyFeatures.has(value)) {
      eventName = "efficiency_feature_use";
      params.feature = value;
      dedupe += ":" + value;
    } else if (kind === "ocr" && efficiencyOcrResults.has(value)) {
      eventName = "efficiency_ocr_result";
      params.status = value;
      dedupe += ":" + value;
    } else if (kind === "resource" && efficiencyResources.has(value)) {
      eventName = "efficiency_resource_click";
      params.resource = value;
      dedupe += ":" + value;
    } else return false;

    const key = "gmsm:efficiency:analytics:" + dedupe;
    if (efficiencyRecorded.has(key)) return false;
    try { if (sessionStorage.getItem(key)) return false; } catch (_) {}
    const payload = {tool_id:"calc-efficiency", tool_name:"傷害效益計算機", tool_category:"calculator", tool_surface:"efficiency", ...params};
    if (isLocalHost(location.hostname)) {
      // Local verification only. Never initialize or call GA on a local preview.
      (window.GMSMEfficiencyAnalyticsPreview ||= []).push([eventName, payload]);
    } else if (!send(eventName, payload)) return false;
    efficiencyRecorded.add(key);
    try { sessionStorage.setItem(key, "1"); } catch (_) {}
    return true;
  }

  function clearCurrent() {
    currentTool = null;
    useRecorded = false;
    readyRecorded=false;loadErrorRecorded=false;
  }

  function setCurrent(tool) {
    if (!tool || !tool.tool_id) {
      clearCurrent();
      return false;
    }
    if (currentTool?.tool_id === tool.tool_id) return false;
    currentTool = Object.freeze(tool);
    useRecorded = false;
    readyRecorded=false;loadErrorRecorded=false;
    send("tool_view", eventBase(currentTool));
    return true;
  }

  function viewMain(tabId) {
    try {
      const item = mainTools[String(tabId || "")];
      if (!item) {
        clearCurrent();
        return false;
      }
      return setCurrent({
        tool_id: String(tabId),
        tool_name: item[0],
        tool_category: item[1],
        tool_surface: "main",
        tab_id: String(tabId)
      });
    } catch (_) {
      clearCurrent();
      return false;
    }
  }

  function viewInfo(pageId, title, view) {
    try {
      const id = String(pageId || "");
      if (!id) {
        clearCurrent();
        return false;
      }
      if (id === "home") {
        return setCurrent({ tool_id: "info-home", tool_name: "也許有用的資訊", tool_category: "site", tool_surface: "info", page_id: "home" });
      }
      if (id === "1204-generator") {
        return setCurrent({ tool_id: id, tool_name: "1204 產生器", tool_category: "site", tool_surface: "generator" });
      }
      if(id === "crystal-treasure-box")return setCurrent({tool_id:id,tool_name:"水晶寶箱模擬器",tool_category:"simulator",tool_surface:"crystal-treasure-box"});
      if (id === "light-sanctum-pray") {
        return setCurrent({ tool_id: id, tool_name: "光之聖所祈禱模擬器", tool_category: "simulator", tool_surface: "pray" });
      }
      if (id === "pet-food") {
        const calculator = view === "calculator";
        return setCurrent({
          tool_id: calculator ? "pet-food-calculator" : "pet-food-table",
          tool_name: calculator ? "寵物食品計算機" : String(title || "寵物食品"),
          tool_category: calculator ? "calculator" : "information",
          tool_surface: "info",
          page_id: id
        });
      }
      const safeId = id.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 80);
      if (!safeId) {
        clearCurrent();
        return false;
      }
      return setCurrent({
        tool_id: safeId.startsWith("info-") ? safeId : `info-${safeId}`,
        tool_name: String(title || safeId),
        tool_category: "information",
        tool_surface: "info",
        page_id: safeId
      });
    } catch (_) {
      clearCurrent();
      return false;
    }
  }

  function use(action = "action") {
    try {
      if (!currentTool || useRecorded || !allowedActions.has(action)) return false;
      useRecorded = true;
      return send("tool_use", { ...eventBase(currentTool), action_type: action });
    } catch (_) {
      return false;
    }
  }

  function ready(info={}) {
    if(currentTool?.tool_id!=="crystal-treasure-box"||readyRecorded)return false;
    const ms=Math.round(Number(info.load_time_ms));
    if(!Number.isFinite(ms)||ms<0||ms>600000||!["hit","miss","partial","unavailable"].includes(info.cache_status))return false;
    readyRecorded=true;
    const bucket=ms<2000?"under_2s":ms<5000?"2_5s":ms<10000?"5_10s":ms<20000?"10_20s":"over_20s";
    return send("tool_ready",{...eventBase(currentTool),load_time_ms:ms,load_time_bucket:bucket,cache_status:info.cache_status});
  }
  function loadError(stage) {
    if(currentTool?.tool_id!=="crystal-treasure-box"||loadErrorRecorded||!["bootstrap","assets","movies","effects","timeout"].includes(stage))return false;
    loadErrorRecorded=true;return send("tool_load_error",{...eventBase(currentTool),load_stage:stage});
  }

  // Each payload contains increments, never the page's accumulated totals.
  function drawStats(stats = {}) {
    if (currentTool?.tool_id !== "crystal-treasure-box") return false;
    const keys = ["draw_count", "normal_draws", "fever_draws", "fever_triggers", "gauge_triggers", "lucky_triggers", "item_ancient_crystal", "item_mythic_sub", "item_legendary_sub", "item_chaos", "item_ancient", "item_mythic", "item_legendary", "item_rare", "item_shards5", "item_shards10", "round_count"];
    const values = Object.fromEntries(keys.map(key => [key, stats[key]]));
    if (Object.values(values).some(value => !Number.isSafeInteger(value) || value < 0)) return false;
    if (values.draw_count !== values.normal_draws + values.fever_draws ||
        values.draw_count !== keys.filter(key => key.startsWith("item_")).reduce((sum, key) => sum + values[key], 0) ||
        values.fever_triggers !== values.gauge_triggers + values.lucky_triggers ||
        values.round_count > values.draw_count || values.draw_count > values.round_count * 11 ||
        (!values.draw_count && !values.fever_triggers)) return false;
    return send("tool_draw_stats", { ...eventBase(currentTool), ...values });
  }

  function captureContext() {
    try {
      if (!currentTool) return null;
      const context = Object.freeze(eventBase(currentTool));
      capturedContexts.add(context);
      return context;
    } catch (_) {
      return null;
    }
  }

  function exportImage(context, method) {
    try {
      if (!context || !capturedContexts.has(context) || !allowedSaveMethods.has(method)) return false;
      return send("tool_export", { ...context, save_method: method });
    } catch (_) {
      return false;
    }
  }

  function elementFor(event) {
    const target = event.target;
    return target instanceof Element ? target : target?.parentElement || null;
  }

  const excludedInteraction = [
    ".unified-nav", ".tab-menu", "#btn-home", "#nav-back", ".unified-home",
    ".site-menu-entry", ".site-entry", ".info-row", "[data-site-interaction='entry']",
    "[role='tab']", "[role='tablist']", ".site-view-switch", ".hexa-mode-control",
    "#theme-toggle", ".theme-toggle", ".btn-sound", "#btn-will-bgm", "#btn-mute-v", "#fullscreen-toggle",
    ".fullscreen-toggle", "[data-fullscreen]", "[data-site-export]", "#save-table-image",
    "#download-btn", "[data-export-button]", "[download]",
    "[data-site-analytics-ignore]", "[hidden]"
  ].join(",");

  function currentScope() {
    if (!currentTool) return null;
    if (currentTool.tool_surface === "main") return document.getElementById(`tab-${currentTool.tab_id}`);
    if (currentTool.tool_surface === "info") return document.getElementById("app");
    if (currentTool.tool_surface === "generator" || currentTool.tool_surface === "pray") return document.querySelector("main.container");
    return null;
  }

  function handleInteraction(event) {
    try {
      if (!event.isTrusted || !currentTool) return;
      const element = elementFor(event);
      const scope = currentScope();
      if (!element || !scope || !scope.contains(element) || element.closest(excludedInteraction) || element.closest(":disabled")) return;
      if (currentTool.tool_surface === "main" && !scope.classList.contains("active")) return;
      if (event.type === "click") {
        const button = element.closest("button");
        if (!button || button.disabled) return;
        const requested = button.dataset.siteAnalyticsAction;
        use(allowedActions.has(requested) ? requested : "action");
        return;
      }
      if (!element.matches("input,select,textarea")) return;
      const type = String(element.type || "").toLowerCase();
      if (["button", "submit", "reset", "hidden"].includes(type) || element.disabled) return;
      use("configure");
    } catch (_) {}
  }

  function restoreVisibleView() {
    try {
      if (pageSurface === "main") {
        const active = document.querySelector(".tab-content.active[id^='tab-']");
        viewMain(active ? active.id.slice(4) : "home");
      } else if (["hexa", "rune", "hyper-stat", "ignore", "hexa-lazy", "hexa-reset", "hexa-sim", "hexa-prog", "liberation", "acc-enhance", "emb-enhance", "transcend", "craft", "will", "notice", "pet-food-calculator"].includes(pageSurface)) {
        viewMain(pageSurface === "hexa" ? "hexa-visual" : pageSurface);
      } else if (pageSurface === "info") {
        const currentNav = document.getElementById("nav-title")?.parentElement;
        if (!currentNav?.matches("[aria-current='page']")) {
          if (document.documentElement.classList.contains("is-info-home")) {
            viewInfo("home", "也許有用的資訊");
          } else {
            clearCurrent();
          }
          return;
        }
        const params = new URL(window.location.href).searchParams;
        viewInfo(params.get("page") || "", document.getElementById("nav-title")?.textContent || "", params.get("view"));
      } else if (pageSurface === "generator") {
        viewInfo("1204-generator", "1204 產生器");
      } else if (pageSurface === "crystal-treasure-box") {
        viewInfo("crystal-treasure-box", "水晶寶箱模擬器");
      } else if (pageSurface === "pray") {
        viewInfo("light-sanctum-pray", "光之聖所祈禱模擬器");
      }
    } catch (_) {
      clearCurrent();
    }
  }

  try {
    if (analyticsEnabled) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
      window.gtag("js", new Date());
      window.gtag("config", measurementId);
      const loader = document.createElement("script");
      loader.async = true;
      loader.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
      document.head.append(loader);
    }
  } catch (_) {}

  document.addEventListener("click", handleInteraction, true);
  document.addEventListener("input", handleInteraction, true);
  document.addEventListener("change", handleInteraction, true);
  document.addEventListener("DOMContentLoaded", () => queueMicrotask(restoreVisibleView), { once: true });
  window.addEventListener("pagehide", clearCurrent);
  window.addEventListener("pageshow", event => {
    if (!event.persisted) return;
    clearCurrent();
    queueMicrotask(restoreVisibleView);
  });

  window.GMSMAnalytics = Object.freeze({ viewMain, viewInfo, use, ready, loadError, drawStats, captureContext, exportImage, efficiency });
})();