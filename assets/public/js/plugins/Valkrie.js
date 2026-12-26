/*:
 * @plugindesc Valkrie Liquid Glass resource panel for RPG Maker MV.
 * @author Valkrie
 *
 * Adds the original resource amounts to variables 1, 3, and 7.
 *
 * @help
 * Opens a Liquid Glass panel from the map scene. Resource controls add to the
 * same game variables as the previous Valkrie panel. The game splash image is
 * configured through the MadeWithMv plugin in plugins.js.
 */
(function() {
    "use strict";

    var buttonId = "valkrie-mod-button";
    var panelId = "valkrie-mod-panel";
    var minimizeButtonId = "valkrie-mod-minimize";
    var styleId = "valkrie-mod-style";
    var statusId = "valkrie-mod-status";
    var menuOpen = false;
    var minimized = false;
    var activePage = "Beranda";
    var hiddenForMessage = false;

    function stopEvent(event) {
        event.preventDefault();
        event.stopPropagation();
    }

    function bindPress(element, action) {
        var lastPointerAt = 0;
        var lastActivationAt = 0;

        function activate(event, source) {
            var now = Date.now();
            if (source === "touch" && now - lastPointerAt < 500) {
                event.preventDefault();
                event.stopPropagation();
                return;
            }
            if (source === "click" && now - lastActivationAt < 500) {
                event.preventDefault();
                event.stopPropagation();
                return;
            }
            if (source === "pointer") lastPointerAt = now;
            lastActivationAt = now;
            stopEvent(event);
            action();
        }

        element.addEventListener("pointerdown", function(event) {
            event.stopPropagation();
        });
        element.addEventListener("touchstart", function(event) {
            event.stopPropagation();
        }, { passive: true });
        element.addEventListener("pointerup", function(event) {
            activate(event, "pointer");
        });
        element.addEventListener("touchend", function(event) {
            activate(event, "touch");
        });
        element.addEventListener("click", function(event) {
            activate(event, "click");
        });
    }

    function make(tag, className, text) {
        var element = document.createElement(tag);
        if (className) element.className = className;
        if (text !== undefined) element.textContent = text;
        return element;
    }

    function installStyle() {
        if (document.getElementById(styleId)) return;
        var style = make("style");
        style.id = styleId;
        style.textContent = [
            "#" + buttonId + "{position:fixed;left:5.1vw;top:calc(50% - 28px);z-index:2147483000;box-sizing:border-box;width:56px;height:56px;padding:0;border:1px solid rgba(255,220,220,.72);border-radius:16px;background:linear-gradient(145deg,rgba(255,68,68,.98),rgba(161,18,30,.98));box-shadow:inset 0 1px 0 rgba(255,255,255,.4),0 8px 24px rgba(25,8,22,.48);color:#fff;font:700 24px Arial,sans-serif;cursor:pointer;touch-action:manipulation}",
            "#" + panelId + "{position:fixed;left:8px;top:8px;z-index:2147482999;box-sizing:border-box;width:390px;max-width:calc(100vw - 24px);max-height:calc(100vh - 24px);overflow:hidden;border:1px solid rgba(255,226,241,.38);border-radius:24px;background:linear-gradient(145deg,rgba(54,37,52,.96),rgba(24,21,31,.97));box-shadow:inset 0 1px 0 rgba(255,255,255,.22),0 22px 58px rgba(0,0,0,.46);color:#fff;font:14px Arial,sans-serif}",
            "#" + panelId + " *{box-sizing:border-box}",
            "#" + panelId + " .lg-header{display:flex;align-items:center;gap:8px;padding:12px 14px;background:rgba(255,255,255,.075);border-bottom:1px solid rgba(255,255,255,.12)}",
            "#" + panelId + " .lg-brand{flex:1;font-size:17px;font-weight:700;letter-spacing:.5px}",
            "#" + panelId + " .lg-icon{width:40px;height:40px;border:1px solid rgba(255,255,255,.25);border-radius:12px;background:rgba(255,255,255,.09);color:#fff;font-size:20px;cursor:pointer;touch-action:manipulation}",
            "#" + panelId + " .lg-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;padding:10px 10px 6px}",
            "#" + panelId + " .lg-tab{min-height:42px;padding:7px 3px;border:1px solid transparent;border-radius:11px;background:transparent;color:#e8dce5;font-size:11px;cursor:pointer;touch-action:manipulation}",
            "#" + panelId + " .lg-tab[aria-selected=true]{border-color:rgba(255,183,218,.42);background:rgba(244,76,160,.24);color:#fff}",
            "#" + panelId + " .lg-content{max-height:calc(100vh - 150px);overflow:auto;padding:8px 16px 16px;overscroll-behavior:contain}",
            "#" + panelId + " .lg-title{margin:4px 0 12px;font-size:21px;font-weight:700}",
            "#" + panelId + " .lg-copy{margin:0 0 12px;color:#e4d8e2;line-height:1.5}",
            "#" + panelId + " .lg-card{margin:0 0 10px;padding:12px;border:1px solid rgba(255,255,255,.17);border-radius:16px;background:rgba(255,255,255,.075);box-shadow:inset 0 1px 0 rgba(255,255,255,.08)}",
            "#" + panelId + " .lg-label{display:block;margin:0 0 8px;font-weight:700}",
            "#" + panelId + " .lg-input{width:100%;height:44px;padding:0 12px;border:1px solid rgba(255,255,255,.24);border-radius:11px;background:rgba(255,255,255,.1);color:#fff;font:14px Arial,sans-serif}",
            "#" + panelId + " .lg-input::placeholder{color:#cfc1cb}",
            "#" + panelId + " .lg-apply{width:100%;min-height:44px;margin-top:8px;border:1px solid rgba(255,191,221,.5);border-radius:12px;background:linear-gradient(145deg,rgba(244,76,160,.9),rgba(172,45,116,.94));color:#fff;font-weight:700;cursor:pointer;touch-action:manipulation}",
            "#" + panelId + " .lg-status{min-height:20px;margin:8px 0 0;color:#ffd3e9;font-size:12px;line-height:1.4}",
            "#" + panelId + " .lg-minimized .lg-tabs,#" + panelId + " .lg-minimized .lg-content{display:none}",
            "@media(max-width:420px){#" + panelId + "{border-radius:20px}#" + buttonId + "{left:12px;width:52px;height:52px}}"
        ].join("\n");
        document.head.appendChild(style);
    }

    function centerPanel(panel) {
        var viewportWidth = window.innerWidth || document.documentElement.clientWidth;
        var viewportHeight = window.innerHeight || document.documentElement.clientHeight;
        panel.style.left = Math.max(8, Math.round((viewportWidth - panel.offsetWidth) / 2)) + "px";
        panel.style.top = Math.max(8, Math.round((viewportHeight - panel.offsetHeight) / 2)) + "px";
    }

    function setStatus(message) {
        var status = document.getElementById(statusId);
        if (status) status.textContent = message;
    }

    function setMinimized(panel, value) {
        minimized = value;
        panel.classList.toggle("lg-minimized", minimized);
        var button = document.getElementById(minimizeButtonId);
        if (button) {
            button.textContent = minimized ? "+" : "−";
            button.setAttribute("aria-label", minimized ? "Perluas panel" : "Minimalkan panel");
        }
    }

    function addVariable(variableId, amount) {
        var maxSafeInteger = 9007199254740991;
        if (!window.$gameVariables || !isFinite(amount) || amount <= 0 || Math.floor(amount) !== amount || amount > maxSafeInteger) return false;
        var currentValue = Number($gameVariables.value(variableId));
        var nextValue = currentValue + amount;
        if (!isFinite(currentValue) || Math.abs(currentValue) > maxSafeInteger || !isFinite(nextValue) || Math.abs(nextValue) > maxSafeInteger || nextValue === currentValue) return false;
        $gameVariables.setValue(variableId, nextValue);
        return true;
    }

    function makeResourceCard(name, variableId, defaultAmount) {
        var card = make("section", "lg-card");
        var label = make("label", "lg-label", name);
        var input = make("input", "lg-input");
        input.type = "number";
        input.inputMode = "numeric";
        input.min = "1";
        input.step = "1";
        input.value = String(defaultAmount);
        input.setAttribute("aria-label", "Jumlah penambahan " + name);
        var apply = make("button", "lg-apply", "TAMBAHKAN");
        apply.type = "button";
        bindPress(apply, function() {
            var amount = Number(input.value);
            if (!isFinite(amount) || amount <= 0 || Math.floor(amount) !== amount || amount > 9007199254740991) {
                setStatus("Masukkan angka bulat positif yang aman untuk game.");
                return;
            }
            if (!addVariable(variableId, amount)) {
                setStatus("Nilai game belum siap atau sudah melewati batas aman angka.");
                return;
            }
            setStatus(name + " bertambah " + amount + ".");
        });
        card.appendChild(label);
        card.appendChild(input);
        card.appendChild(apply);
        return card;
    }

    function addInfoCard(container, title, description) {
        var card = make("section", "lg-card");
        card.appendChild(make("div", "lg-label", title));
        card.appendChild(make("p", "lg-copy", description));
        container.appendChild(card);
    }

    function renderPage(page) {
        activePage = page;
        var content = document.getElementById("valkrie-mod-content");
        if (!content) return;
        content.textContent = "";
        content.appendChild(make("h2", "lg-title", page));

        if (page === "Beranda") {
            content.appendChild(make("p", "lg-copy", "Selamat datang di panel mod Valkrie."));
            addInfoCard(content, "Liquid Glass", "Panel mod dengan tampilan baru untuk RPG Maker MV.");
            addInfoCard(content, "Kontrol aktif", "Uang, Stamina, dan Poin Hidup memakai variable game yang sama seperti panel sebelumnya.");
        } else if (page === "Main") {
            content.appendChild(makeResourceCard("Uang", 1, 1000));
            content.appendChild(makeResourceCard("Stamina", 3, 100));
            content.appendChild(makeResourceCard("Poin Hidup", 7, 100));
            var status = make("p", "lg-status", "Nilai awal: +1000 Uang, +100 Stamina, +100 Poin Hidup.");
            status.id = statusId;
            status.setAttribute("aria-live", "polite");
            content.appendChild(status);
        } else if (page === "Pengaturan") {
            addInfoCard(content, "Accent Color", "Pink · #F44CA0");
            addInfoCard(content, "UI Scale", "Panel menyesuaikan lebar layar dan konten dapat digulir.");
            addInfoCard(content, "Menu Transparency", "Panel memakai latar kaca gelap agar teks tetap terbaca.");
        } else {
            addInfoCard(content, "VALKRIE MOD", "Panel Liquid Glass untuk Neetchan.");
            addInfoCard(content, "Resource mapping", "Uang: variable 1 · Stamina: variable 3 · Poin Hidup: variable 7.");
        }

        var tabs = document.querySelectorAll("#" + panelId + " .lg-tab");
        for (var i = 0; i < tabs.length; i++) {
            tabs[i].setAttribute("aria-selected", tabs[i].textContent === page ? "true" : "false");
        }
    }

    function setVisible(visible) {
        var button = document.getElementById(buttonId);
        var panel = document.getElementById(panelId);
        if (!button || !panel) return;
        button.style.display = visible ? "block" : "none";
        panel.style.display = visible && menuOpen ? "block" : "none";
        if (visible && menuOpen) centerPanel(panel);
        button.setAttribute("aria-expanded", visible && menuOpen ? "true" : "false");
    }

    function closePanel(panel) {
        menuOpen = false;
        setMinimized(panel, false);
        setVisible(true);
    }

    function createPanel() {
        if (document.getElementById(panelId)) return;
        var panel = make("div");
        panel.id = panelId;
        panel.setAttribute("role", "dialog");
        panel.setAttribute("aria-label", "Panel mod Valkrie");

        var header = make("header", "lg-header");
        header.appendChild(make("div", "lg-brand", "VALKRIE MOD"));
        var minimize = make("button", "lg-icon", "−");
        minimize.id = minimizeButtonId;
        minimize.type = "button";
        minimize.setAttribute("aria-label", "Minimalkan panel");
        bindPress(minimize, function() {
            setMinimized(panel, !minimized);
            centerPanel(panel);
        });
        var close = make("button", "lg-icon", "×");
        close.type = "button";
        close.setAttribute("aria-label", "Tutup panel");
        bindPress(close, function() { closePanel(panel); });
        header.appendChild(minimize);
        header.appendChild(close);

        var tabs = make("nav", "lg-tabs");
        tabs.setAttribute("aria-label", "Bagian panel");
        ["Beranda", "Main", "Pengaturan", "Tentang"].forEach(function(page) {
            var tab = make("button", "lg-tab", page);
            tab.type = "button";
            tab.setAttribute("aria-selected", "false");
            bindPress(tab, function() { renderPage(page); });
            tabs.appendChild(tab);
        });
        var content = make("main", "lg-content");
        content.id = "valkrie-mod-content";

        panel.appendChild(header);
        panel.appendChild(tabs);
        panel.appendChild(content);
        document.body.appendChild(panel);
        renderPage(activePage);
    }

    function createControls() {
        installStyle();
        var button = document.getElementById(buttonId);
        if (button) {
            createPanel();
            setVisible(true);
            return;
        }

        button = make("button", "", "V");
        button.id = buttonId;
        button.type = "button";
        button.setAttribute("aria-label", "Buka panel mod Valkrie");
        button.setAttribute("aria-expanded", "false");
        bindPress(button, function() {
            menuOpen = !menuOpen;
            if (menuOpen) {
                createPanel();
                if (minimized) {
                    var panel = document.getElementById(panelId);
                    if (panel) setMinimized(panel, false);
                }
            }
            setVisible(true);
        });
        document.body.appendChild(button);
        createPanel();
        setVisible(true);
    }

    var _Scene_Map_start = Scene_Map.prototype.start;
    Scene_Map.prototype.start = function() {
        _Scene_Map_start.call(this);
        createControls();
        setVisible(true);
    };

    var _Scene_Map_update = Scene_Map.prototype.update;
    Scene_Map.prototype.update = function() {
        _Scene_Map_update.call(this);
        if (!document.getElementById(buttonId)) return;
        var busy = !!(window.$gameMessage && $gameMessage.isBusy());
        if (busy !== hiddenForMessage) {
            hiddenForMessage = busy;
            setVisible(!busy);
        }
    };

    if (typeof Scene_MenuBase !== "undefined") {
        var _Scene_MenuBase_start = Scene_MenuBase.prototype.start;
        Scene_MenuBase.prototype.start = function() {
            _Scene_MenuBase_start.call(this);
            setVisible(false);
        };
    }

    if (typeof Scene_Battle !== "undefined") {
        var _Scene_Battle_start = Scene_Battle.prototype.start;
        Scene_Battle.prototype.start = function() {
            _Scene_Battle_start.call(this);
            setVisible(false);
        };
    }

    window.addEventListener("resize", function() {
        var panel = document.getElementById(panelId);
        if (panel && menuOpen && panel.style.display !== "none") centerPanel(panel);
    });
})();
