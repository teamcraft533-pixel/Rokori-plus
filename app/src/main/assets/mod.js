(function () {
  if (window.rkpLoaded) return;
  window.rkpLoaded = true;

  var store = {};
  try {
    store = JSON.parse(localStorage.getItem("rkp") || "{}");
  } catch (e) {
    store = {};
  }
  if (!store.namePicks) store.namePicks = [];

  function save() {
    try {
      localStorage.setItem("rkp", JSON.stringify(store));
    } catch (e) {}
  }

  var check = '<svg viewBox="0 0 24 24" width="1em" height="1em" style="vertical-align:-0.15em">' +
    '<path fill="#1d9bf0" d="M12 1.5l2.6 1.9 3.2-.2 1 3.1 2.6 1.9-1 3.1 1 3.1-2.6 1.9-1 3.1-3.2-.2L12 22.5l-2.6-1.9-3.2.2-1-3.1-2.6-1.9 1-3.1-1-3.1 2.6-1.9 1-3.1 3.2.2z"/>' +
    '<path fill="#fff" d="M10.4 15.6l-3.5-3.5 1.4-1.4 2.1 2.1 5.3-5.3 1.4 1.4z"/></svg>';

  var picking = null;
  var applying = false;

  function inMod(el) {
    return el && el.closest && el.closest("#rkp-panel, #rkp-btn");
  }

  function pathOf(el) {
    var parts = [];
    while (el && el.nodeType === 1 && el !== document.body) {
      if (el.id && !/\d{3,}/.test(el.id)) {
        parts.unshift("#" + CSS.escape(el.id));
        break;
      }
      var tag = el.tagName.toLowerCase();
      var i = 1;
      var sib = el.previousElementSibling;
      while (sib) {
        if (sib.tagName === el.tagName) i++;
        sib = sib.previousElementSibling;
      }
      parts.unshift(tag + ":nth-of-type(" + i + ")");
      el = el.parentElement;
    }
    if (parts.length && parts[0].charAt(0) !== "#") parts.unshift("body");
    return parts.join(" > ");
  }

  function find(sel) {
    try {
      return document.querySelector(sel);
    } catch (e) {
      return null;
    }
  }

  function makeBadge() {
    var b = document.createElement("span");
    b.className = "rkp-badge";
    b.style.cssText = "margin-left:4px;display:inline-block";
    b.innerHTML = check;
    return b;
  }

  function badgeText() {
    var names = (store.name || "").split(",").map(function (s) {
      return s.trim();
    }).filter(function (s) {
      return s.length > 1;
    });
    if (!names.length || !document.body) return;

    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    var hits = [];
    var node;
    while ((node = walker.nextNode())) {
      var p = node.parentElement;
      if (!p || inMod(p)) continue;
      if (/^(SCRIPT|STYLE|TEXTAREA|INPUT|TITLE|OPTION)$/.test(p.tagName)) continue;
      if (p.isContentEditable) continue;
      var low = node.nodeValue.toLowerCase();
      for (var k = 0; k < names.length; k++) {
        if (low.indexOf(names[k].toLowerCase()) !== -1) {
          hits.push([node, names[k]]);
          break;
        }
      }
    }

    hits.forEach(function (h) {
      var n = h[0];
      var next = n.nextSibling;
      if (next && next.className === "rkp-badge") return;
      n.parentNode.insertBefore(makeBadge(), n.nextSibling);
    });
  }

  function badgePicks() {
    store.namePicks.forEach(function (sel) {
      var el = find(sel);
      if (!el || inMod(el)) return;
      if (el.querySelector(".rkp-badge")) return;
      var last = el.lastChild;
      if (last && last.className === "rkp-badge") return;
      el.appendChild(makeBadge());
    });
  }

  function numberNode(el) {
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = walker.nextNode())) {
      if (/\d/.test(n.nodeValue) || n.rkpReal !== undefined) return n;
    }
    return null;
  }

  var coinNode = null;

  function setCoins() {
    if (!store.coinPick) return;
    var el = find(store.coinPick);
    var n = el ? numberNode(el) : null;

    if (coinNode && coinNode !== n && coinNode.rkpReal !== undefined) {
      coinNode.nodeValue = coinNode.rkpReal;
      delete coinNode.rkpReal;
    }
    coinNode = n;
    if (!n) return;

    if (store.coins && store.amount) {
      if (n.nodeValue !== store.amount) {
        n.rkpReal = n.nodeValue;
        n.nodeValue = store.amount;
      }
    } else if (n.rkpReal !== undefined) {
      n.nodeValue = n.rkpReal;
      delete n.rkpReal;
    }
  }

  function apply() {
    if (applying) return;
    applying = true;
    try {
      if (store.verified) {
        badgeText();
        badgePicks();
      }
      setCoins();
    } catch (e) {}
    applying = false;
  }

  function refresh() {
    document.querySelectorAll(".rkp-badge").forEach(function (b) {
      b.remove();
    });
    apply();
  }

  var btn = document.createElement("div");
  btn.id = "rkp-btn";
  btn.textContent = "R+";
  btn.style.cssText = "position:fixed;right:14px;bottom:90px;width:46px;height:46px;border-radius:50%;" +
    "background:#1d9bf0;color:#fff;font:bold 16px sans-serif;display:flex;align-items:center;" +
    "justify-content:center;z-index:2147483647;box-shadow:0 2px 8px rgba(0,0,0,.4);user-select:none";

  var field = "width:100%;box-sizing:border-box;padding:7px;border-radius:6px;border:0;margin-bottom:10px;font-size:14px;color:#000;background:#fff";
  var row = "display:flex;align-items:center;gap:8px;margin-bottom:8px";
  var small = "flex:1;padding:7px 4px;border-radius:6px;border:0;background:#3a3d40;color:#fff;font-size:13px";

  var panel = document.createElement("div");
  panel.id = "rkp-panel";
  panel.style.cssText = "position:fixed;right:14px;bottom:146px;width:250px;background:#232527;color:#fff;" +
    "border-radius:10px;padding:14px;font:14px sans-serif;z-index:2147483647;display:none;" +
    "box-shadow:0 4px 16px rgba(0,0,0,.5);text-align:left";
  panel.innerHTML =
    '<div style="font-weight:bold;font-size:16px;margin-bottom:10px">Rokori+</div>' +
    '<label style="' + row + '"><input type="checkbox" id="rkp-verified">Verified badge</label>' +
    '<div style="margin-bottom:6px;font-size:13px;opacity:.8">Username and display name (comma between)</div>' +
    '<input id="rkp-name" autocomplete="off" autocapitalize="off" placeholder="realpolaris, Polaris" style="' + field + '">' +
    '<div style="display:flex;gap:6px;margin-bottom:12px">' +
    '<button id="rkp-pickname" style="' + small + '">Tap a name</button>' +
    '<button id="rkp-clearname" style="' + small + '">Clear taps</button></div>' +
    '<label style="' + row + '"><input type="checkbox" id="rkp-coins">Custom currency</label>' +
    '<input id="rkp-amount" placeholder="1,000,000" style="' + field + '">' +
    '<button id="rkp-pickcoin" style="' + small + ';width:100%;margin-bottom:10px">Tap your balance</button>' +
    '<div id="rkp-status" style="font-size:12px;opacity:.7"></div>';

  var root = document.body || document.documentElement;
  root.appendChild(panel);
  root.appendChild(btn);

  var nameBox = panel.querySelector("#rkp-name");
  var verBox = panel.querySelector("#rkp-verified");
  var coinBox = panel.querySelector("#rkp-coins");
  var amountBox = panel.querySelector("#rkp-amount");
  var status = panel.querySelector("#rkp-status");

  function showStatus() {
    var bits = [];
    bits.push(store.namePicks.length + " name tap" + (store.namePicks.length === 1 ? "" : "s"));
    bits.push(store.coinPick ? "balance set" : "balance not set");
    status.textContent = bits.join(" · ") + " · only you see this";
  }

  nameBox.value = store.name || "";
  verBox.checked = !!store.verified;
  coinBox.checked = !!store.coins;
  amountBox.value = store.amount || "";
  showStatus();

  btn.addEventListener("click", function () {
    panel.style.display = panel.style.display === "none" ? "block" : "none";
  });

  nameBox.addEventListener("input", function () {
    store.name = nameBox.value;
    save();
    refresh();
  });

  verBox.addEventListener("change", function () {
    store.verified = verBox.checked;
    save();
    refresh();
  });

  coinBox.addEventListener("change", function () {
    store.coins = coinBox.checked;
    save();
    refresh();
  });

  amountBox.addEventListener("input", function () {
    store.amount = amountBox.value;
    save();
    refresh();
  });

  var tip = document.createElement("div");
  tip.style.cssText = "position:fixed;left:50%;top:16px;transform:translateX(-50%);background:#1d9bf0;color:#fff;" +
    "padding:10px 16px;border-radius:20px;font:bold 14px sans-serif;z-index:2147483647;display:none;" +
    "pointer-events:none;top:auto;bottom:150px";
  root.appendChild(tip);

  function startPick(kind, text) {
    picking = kind;
    panel.style.display = "none";
    tip.textContent = text;
    tip.style.display = "block";
  }

  panel.querySelector("#rkp-pickname").addEventListener("click", function () {
    startPick("name", "Tap your name on the page");
  });

  panel.querySelector("#rkp-pickcoin").addEventListener("click", function () {
    startPick("coin", "Tap your balance number");
  });

  panel.querySelector("#rkp-clearname").addEventListener("click", function () {
    store.namePicks = [];
    save();
    refresh();
    showStatus();
  });

  document.addEventListener("click", function (e) {
    if (!picking) return;
    var el = e.target;
    if (inMod(el)) return;
    e.preventDefault();
    e.stopPropagation();

    if (el.classList && el.classList.contains("rkp-badge")) el = el.parentElement;
    if (el.closest && el.closest(".rkp-badge")) el = el.closest(".rkp-badge").parentElement;

    if (picking === "name") {
      var sel = pathOf(el);
      if (store.namePicks.indexOf(sel) === -1) store.namePicks.push(sel);
      if (!store.verified) {
        store.verified = true;
        verBox.checked = true;
      }
    } else {
      store.coinPick = pathOf(el);
      if (!store.coins) {
        store.coins = true;
        coinBox.checked = true;
      }
    }

    var old = el.style.outline;
    el.style.outline = "2px solid #1d9bf0";
    setTimeout(function () {
      el.style.outline = old;
    }, 800);

    picking = null;
    tip.style.display = "none";
    save();
    refresh();
    showStatus();
    panel.style.display = "block";
  }, true);

  var timer = null;
  new MutationObserver(function () {
    if (applying || timer) return;
    timer = setTimeout(function () {
      timer = null;
      apply();
    }, 250);
  }).observe(root, { childList: true, subtree: true, characterData: true });

  setInterval(apply, 1500);
  refresh();
})();
