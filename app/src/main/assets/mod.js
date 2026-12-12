(function () {
  if (window.rkpLoaded) return;
  window.rkpLoaded = true;

  var store = {};
  try {
    store = JSON.parse(localStorage.getItem("rkp") || "{}");
  } catch (e) {
    store = {};
  }

  function save() {
    try {
      localStorage.setItem("rkp", JSON.stringify(store));
    } catch (e) {}
  }

  var check = '<svg viewBox="0 0 24 24" width="1em" height="1em" style="vertical-align:-0.15em">' +
    '<path fill="#1d9bf0" d="M12 1.5l2.6 1.9 3.2-.2 1 3.1 2.6 1.9-1 3.1 1 3.1-2.6 1.9-1 3.1-3.2-.2L12 22.5l-2.6-1.9-3.2.2-1-3.1-2.6-1.9 1-3.1-1-3.1 2.6-1.9 1-3.1 3.2.2z"/>' +
    '<path fill="#fff" d="M10.4 15.6l-3.5-3.5 1.4-1.4 2.1 2.1 5.3-5.3 1.4 1.4z"/></svg>';

  var coinSel = ["#nav-robux-amount", "#nav-robux-balance", ".nav-robux-amount", ".robux-amount"];

  function clearBadges() {
    document.querySelectorAll(".rkp-badge").forEach(function (b) {
      b.remove();
    });
  }

  function addBadges() {
    var name = (store.name || "").trim().toLowerCase();
    if (!store.verified || !name || !document.body) return;
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    var hits = [];
    var node;
    while ((node = walker.nextNode())) {
      var t = node.nodeValue.trim().toLowerCase();
      if (t === name || t === "@" + name) hits.push(node);
    }
    hits.forEach(function (n) {
      var p = n.parentNode;
      if (!p || !p.closest || p.closest("#rkp-panel")) return;
      var next = n.nextSibling;
      if (next && next.className === "rkp-badge") return;
      var b = document.createElement("span");
      b.className = "rkp-badge";
      b.style.marginLeft = "4px";
      b.innerHTML = check;
      p.insertBefore(b, n.nextSibling);
    });
  }

  function setCoins() {
    coinSel.forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (el) {
        if (store.coins && store.amount) {
          if (el.dataset.rkpReal === undefined) el.dataset.rkpReal = el.textContent;
          if (el.textContent !== store.amount) el.textContent = store.amount;
        } else if (el.dataset.rkpReal !== undefined) {
          el.textContent = el.dataset.rkpReal;
          delete el.dataset.rkpReal;
        }
      });
    });
  }

  function refresh() {
    clearBadges();
    addBadges();
    setCoins();
  }

  var btn = document.createElement("div");
  btn.id = "rkp-btn";
  btn.textContent = "R+";
  btn.style.cssText = "position:fixed;right:14px;bottom:90px;width:46px;height:46px;border-radius:50%;" +
    "background:#1d9bf0;color:#fff;font:bold 16px sans-serif;display:flex;align-items:center;" +
    "justify-content:center;z-index:2147483647;box-shadow:0 2px 8px rgba(0,0,0,.4);user-select:none";

  var field = "width:100%;box-sizing:border-box;padding:7px;border-radius:6px;border:0;margin-bottom:10px;font-size:14px";
  var row = "display:flex;align-items:center;gap:8px;margin-bottom:8px";

  var panel = document.createElement("div");
  panel.id = "rkp-panel";
  panel.style.cssText = "position:fixed;right:14px;bottom:146px;width:240px;background:#232527;color:#fff;" +
    "border-radius:10px;padding:14px;font:14px sans-serif;z-index:2147483647;display:none;" +
    "box-shadow:0 4px 16px rgba(0,0,0,.5)";
  panel.innerHTML =
    '<div style="font-weight:bold;font-size:16px;margin-bottom:10px">Rokori+</div>' +
    '<div style="margin-bottom:6px">Your username</div>' +
    '<input id="rkp-name" autocomplete="off" style="' + field + '">' +
    '<label style="' + row + '"><input type="checkbox" id="rkp-verified">Verified badge</label>' +
    '<label style="' + row + '"><input type="checkbox" id="rkp-coins">Custom currency</label>' +
    '<input id="rkp-amount" placeholder="1,000,000" style="' + field + '">' +
    '<div style="opacity:.6;font-size:12px">Only shows on your phone</div>';

  var root = document.body || document.documentElement;
  root.appendChild(panel);
  root.appendChild(btn);

  var nameBox = panel.querySelector("#rkp-name");
  var verBox = panel.querySelector("#rkp-verified");
  var coinBox = panel.querySelector("#rkp-coins");
  var amountBox = panel.querySelector("#rkp-amount");

  nameBox.value = store.name || "";
  verBox.checked = !!store.verified;
  coinBox.checked = !!store.coins;
  amountBox.value = store.amount || "";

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

  var timer = null;
  new MutationObserver(function () {
    if (timer) return;
    timer = setTimeout(function () {
      timer = null;
      addBadges();
      setCoins();
    }, 300);
  }).observe(root, { childList: true, subtree: true, characterData: true });

  refresh();
})();
