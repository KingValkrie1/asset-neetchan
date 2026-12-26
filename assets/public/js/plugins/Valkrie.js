/*:
 * @plugindesc LUST MOD Liquid Glass resource panel for RPG Maker MV.
 * @author Valkrie
 *
 * Adds the original resource amounts to variables 1, 3, and 7.
 *
 * @help
 * Opens a Liquid Glass panel from the map scene. Resource controls add to the
 * same game variables as the previous Valkrie panel. The existing splash art
 * remains at img/system/iiomeko.png.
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
            "#" + panelId + "{position:fixed;left:8px;top:8px;z-index:2147482999;box-sizing:border-box;width:820px;height:620px;max-width:calc(100vw - 24px);max-height:calc(100vh - 24px);overflow:hidden;border:1px solid rgba(255,226,241,.4);border-radius:22px;background:linear-gradient(145deg,rgba(35,32,42,.97),rgba(18,17,24,.98));box-shadow:inset 0 1px 0 rgba(255,255,255,.22),0 22px 58px rgba(0,0,0,.5);color:#fff;font:14px Arial,sans-serif}",
            "#" + panelId + " *{box-sizing:border-box}",
            "#" + panelId + " .lg-header{height:64px;display:flex;align-items:center;gap:12px;padding:10px 16px;background:rgba(255,255,255,.06);border-bottom:1px solid rgba(255,255,255,.12)}",
            "#" + panelId + " .lg-logo{width:86px;height:42px;object-fit:contain;border-radius:7px}",
            "#" + panelId + " .lg-brand-wrap{display:flex;align-items:center;gap:10px;flex:1;min-width:0}",
            "#" + panelId + " .lg-brand{font-size:18px;font-weight:700;letter-spacing:.7px}",
            "#" + panelId + " .lg-version{padding:4px 8px;border:1px solid rgba(255,255,255,.16);border-radius:8px;background:rgba(255,255,255,.08);color:#eee;font-size:11px}",
            "#" + panelId + " .lg-status-badge{color:#f6a9d1;font-size:11px}",
            "#" + panelId + " .lg-icon{width:38px;height:38px;border:1px solid rgba(255,255,255,.22);border-radius:11px;background:rgba(255,255,255,.08);color:#fff;font-size:20px;cursor:pointer;touch-action:manipulation}",
            "#" + panelId + " .lg-layout{display:flex;height:calc(100% - 64px);min-height:0}",
            "#" + panelId + " .lg-sidebar{display:flex;flex:0 0 198px;flex-direction:column;min-height:0;padding:14px 10px 10px;border-right:1px solid rgba(255,255,255,.1);background:rgba(5,5,9,.24)}",
            "#" + panelId + " .lg-nav-title{margin:2px 10px 10px;color:#aaa2ad;font-size:10px;font-weight:700;letter-spacing:1.4px}",
            "#" + panelId + " .lg-nav{display:flex;flex-direction:column;gap:5px}",
            "#" + panelId + " .lg-nav-item{display:flex;align-items:center;gap:11px;min-height:42px;padding:0 11px;border:1px solid transparent;border-radius:11px;background:transparent;color:#ded8e1;text-align:left;font:600 13px Arial,sans-serif;cursor:pointer;touch-action:manipulation}",
            "#" + panelId + " .lg-nav-item[aria-selected=true]{border-color:rgba(244,76,160,.25);background:linear-gradient(90deg,rgba(244,76,160,.24),rgba(244,76,160,.08));color:#fff}",
            "#" + panelId + " .lg-nav-icon{width:21px;color:#f3a8d0;text-align:center;font-size:17px}",
            "#" + panelId + " .lg-profile{display:flex;align-items:center;gap:10px;margin-top:auto;padding:12px 8px 4px;border-top:1px solid rgba(255,255,255,.1)}",
            "#" + panelId + " .lg-avatar{display:grid;place-items:center;flex:0 0 34px;width:34px;height:34px;border:1px solid rgba(255,183,218,.48);border-radius:50%;background:rgba(244,76,160,.16);color:#fff;font-weight:700}",
            "#" + panelId + " .lg-profile-name{overflow:hidden;color:#fff;font-weight:700;text-overflow:ellipsis;white-space:nowrap}",
            "#" + panelId + " .lg-profile-state{margin-top:3px;color:#aaa2ad;font-size:11px}",
            "#" + panelId + " .lg-main{position:relative;flex:1;min-width:0;min-height:0;padding:22px 24px 24px;overflow:hidden}",
            "#" + panelId + " .lg-content{width:100%;height:100%;overflow:auto;padding:0 10px 18px 0;overscroll-behavior:contain}",
            "#" + panelId + " .lg-title{margin:0 0 5px;font-size:22px;font-weight:700}",
            "#" + panelId + " .lg-subtitle{margin:0 0 18px;color:#aaa2ad;font-size:12px;line-height:1.5}",
            "#" + panelId + " .lg-links{display:flex;flex-wrap:wrap;gap:10px;margin:14px 0}",
            "#" + panelId + " .lg-link{display:inline-flex;align-items:center;min-height:42px;padding:0 13px;border:1px solid rgba(255,183,218,.3);border-radius:11px;background:rgba(244,76,160,.12);color:#fff;text-decoration:none;font-weight:700}",
            "#" + panelId + " .lg-copy{margin:0 0 12px;color:#e4d8e2;line-height:1.5}",
            "#" + panelId + " .lg-card{margin:0 0 10px;padding:12px;border:1px solid rgba(255,255,255,.17);border-radius:16px;background:rgba(255,255,255,.075);box-shadow:inset 0 1px 0 rgba(255,255,255,.08)}",
            "#" + panelId + " .lg-label{display:block;margin:0 0 8px;font-weight:700}",
            "#" + panelId + " .lg-input{width:100%;height:44px;padding:0 12px;border:1px solid rgba(255,255,255,.24);border-radius:11px;background:rgba(255,255,255,.1);color:#fff;font:14px Arial,sans-serif}",
            "#" + panelId + " .lg-input::placeholder{color:#cfc1cb}",
            "#" + panelId + " .lg-apply{width:100%;min-height:44px;margin-top:8px;border:1px solid rgba(255,191,221,.5);border-radius:12px;background:linear-gradient(145deg,rgba(244,76,160,.9),rgba(172,45,116,.94));color:#fff;font-weight:700;cursor:pointer;touch-action:manipulation}",
            "#" + panelId + " .lg-status{min-height:20px;margin:8px 0 0;color:#ffd3e9;font-size:12px;line-height:1.4}",
            "#" + panelId + ".lg-minimized .lg-layout{display:none}",
            "@media(max-width:620px){#" + panelId + " .lg-sidebar{flex-basis:154px;padding-left:7px;padding-right:7px}#" + panelId + " .lg-main{padding:18px 14px}#" + panelId + " .lg-nav-item{gap:7px;padding-left:8px;font-size:12px}}",
            "@media(max-width:420px){#" + panelId + "{border-radius:17px}#" + panelId + " .lg-sidebar{flex-basis:116px;padding:10px 5px}#" + panelId + " .lg-nav-item{gap:5px;padding-left:5px;font-size:10px}#" + panelId + " .lg-nav-icon{width:16px;font-size:14px}#" + panelId + " .lg-header{gap:6px;padding:8px}#" + panelId + " .lg-logo{width:58px;height:36px}#" + panelId + " .lg-brand{font-size:14px}#" + panelId + " .lg-version,#" + panelId + " .lg-status-badge{display:none}#" + panelId + " .lg-main{padding:14px 9px}}#" + buttonId + "{left:5.1vw}"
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

    function addExternalLink(container, label, url) {
        var link = make("a", "lg-link", label);
        link.href = url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        container.appendChild(link);
    }

    function playerDisplayName() {
        var party = window.$gameParty;
        if (party && typeof party.leader === "function") {
            var leader = party.leader();
            if (leader && typeof leader.name === "function") {
                var name = String(leader.name()).trim();
                if (name) return name;
            }
        }
        return "Player";
    }

    function renderPage(page) {
        activePage = page;
        var content = document.getElementById("valkrie-mod-content");
        if (!content) return;
        content.textContent = "";
        content.appendChild(make("h2", "lg-title", page));

        if (page === "Beranda") {
            content.appendChild(make("p", "lg-subtitle", "Selamat datang di LUST MOD, " + playerDisplayName() + "."));
            addInfoCard(content, "Status LUST MOD", "Aktif · v1.0.0");
            var links = make("div", "lg-links");
            addExternalLink(links, "Ikuti Saluran Lust", "https://whatsapp.com/channel/0029VbAHLajLo4hjs5gjC43k?utm_source=chatgpt.com");
            addExternalLink(links, "TikTok @zyronex07", "https://www.tiktok.com/@zyronex07?utm_source=chatgpt.com");
            content.appendChild(links);
            addInfoCard(content, "Website", "Sedang dalam Pengembangan.");
            addInfoCard(content, "Profil Player", playerDisplayName() + " · Profil lokal game");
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
            addInfoCard(content, "LUST MOD", "Nama: LUST MOD");
            addInfoCard(content, "Developer", "Lust");
            addInfoCard(content, "Versi", "v1.0.0");
        }

        var tabs = document.querySelectorAll("#" + panelId + " .lg-nav-item");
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
        panel.setAttribute("aria-label", "Panel LUST MOD");

        var header = make("header", "lg-header");
        var brand = make("div", "lg-brand-wrap");
        var logo = make("img", "lg-logo");
        logo.src = "img/system/LustModLogo.png";
        logo.alt = "LUST GAME MOD";
        brand.appendChild(logo);
        brand.appendChild(make("div", "lg-brand", "LUST MOD"));
        brand.appendChild(make("span", "lg-version", "v1.0.0"));
        brand.appendChild(make("span", "lg-status-badge", "● Aktif"));
        header.appendChild(brand);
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

        var layout = make("div", "lg-layout");
        var sidebar = make("aside", "lg-sidebar");
        var navTitle = make("div", "lg-nav-title", "MENU");
        var nav = make("nav", "lg-nav");
        nav.setAttribute("aria-label", "Bagian panel");
        var pageNames = ["Beranda", "Main", "Pengaturan", "Tentang"];
        var pageIcons = ["⌂", "◈", "⚙", "ⓘ"];
        pageNames.forEach(function(page, index) {
            var tab = make("button", "lg-nav-item");
            tab.type = "button";
            tab.setAttribute("aria-selected", "false");
            tab.appendChild(make("span", "lg-nav-icon", pageIcons[index]));
            tab.appendChild(make("span", "lg-nav-label", page));
            bindPress(tab, function() { renderPage(page); });
            nav.appendChild(tab);
        });
        var profile = make("div", "lg-profile");
        var name = playerDisplayName();
        var avatar = make("div", "lg-avatar", name.charAt(0).toUpperCase());
        avatar.setAttribute("aria-hidden", "true");
        var profileText = make("div", "lg-profile-text");
        profileText.appendChild(make("div", "lg-profile-name", name));
        profileText.appendChild(make("div", "lg-profile-state", "Pemain lokal"));
        profile.appendChild(avatar);
        profile.appendChild(profileText);
        sidebar.appendChild(navTitle);
        sidebar.appendChild(nav);
        sidebar.appendChild(profile);
        var main = make("div", "lg-main");
        var content = make("main", "lg-content");
        content.id = "valkrie-mod-content";
        main.appendChild(content);
        layout.appendChild(sidebar);
        layout.appendChild(main);

        panel.appendChild(header);
        panel.appendChild(layout);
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
        button.setAttribute("aria-label", "Buka panel LUST MOD");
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
