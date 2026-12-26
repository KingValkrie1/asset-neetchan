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
    var panelWidth = 820;
    var panelHeight = 620;
    var settingsKey = "lustmod.panel.settings.v1";
    var defaults = { accent: "#F44CA0", scale: 1, transparency: 0.92, customColor: "#23202A", language: "id" };
    var settings = loadSettings();

    var strings = {
        id: { Beranda:"Beranda", Main:"Main", Pengaturan:"Pengaturan", Tentang:"Tentang", welcome:"Selamat datang di LUST MOD.", status:"Status LUST MOD", active:"● Aktif", website:"Website", developing:"Sedang dalam Pengembangan.", money:"Uang", stamina:"Stamina", life:"Poin Kehidupan", add:"TAMBAHKAN", initial:"Nilai awal: +1000 Uang, +100 Stamina, +100 Poin Kehidupan.", accent:"Accent Color", scale:"UI Scale", transparency:"Menu Transparency", custom:"Custom UI Color", save:"Simpan Pengaturan", reset:"Reset ke Default", language:"Bahasa", saved:"Pengaturan tersimpan.", resetDone:"Pengaturan kembali ke default.", name:"Nama: LUST MOD", developer:"Developer", version:"Versi", player:"Pemain lokal", about:"Tentang LUST MOD.", savedUnavailable:"Penyimpanan tidak tersedia." },
        en: { Beranda:"Home", Main:"Main", Pengaturan:"Settings", Tentang:"About", welcome:"Welcome to LUST MOD.", status:"LUST MOD status", active:"● Active", website:"Website", developing:"Under development.", money:"Money", stamina:"Stamina", life:"Life Points", add:"APPLY", initial:"Starting values: +1000 Money, +100 Stamina, +100 Life Points.", accent:"Accent Color", scale:"UI Scale", transparency:"Menu Transparency", custom:"Custom UI Color", save:"Save Settings", reset:"Reset to Default", language:"Language", saved:"Settings saved.", resetDone:"Settings reset to default.", name:"Name: LUST MOD", developer:"Developer", version:"Version", player:"Local player", about:"About LUST MOD.", savedUnavailable:"Storage is unavailable." }
    };

    function tr(key) { return strings[settings.language][key] || key; }

    function validColor(value) { return typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value); }

    function loadSettings() {
        var result = { accent: defaults.accent, scale: defaults.scale, transparency: defaults.transparency, customColor: defaults.customColor, language: defaults.language };
        try {
            var raw = window.localStorage.getItem("lustmod.panel.settings.v1");
            if (!raw) return result;
            var saved = JSON.parse(raw);
            if (!saved || typeof saved !== "object") return result;
            if (validColor(saved.accent)) result.accent = saved.accent;
            if (typeof saved.scale === "number" && isFinite(saved.scale) && saved.scale >= 0.8 && saved.scale <= 1.3) result.scale = saved.scale;
            if (typeof saved.transparency === "number" && isFinite(saved.transparency) && saved.transparency >= 0.5 && saved.transparency <= 1) result.transparency = saved.transparency;
            if (validColor(saved.customColor)) result.customColor = saved.customColor;
            if (saved.language === "id" || saved.language === "en") result.language = saved.language;
        } catch (error) { return result; }
        return result;
    }

    function saveSettings() {
        try { window.localStorage.setItem(settingsKey, JSON.stringify(settings)); return true; }
        catch (error) { return false; }
    }

    function colorWithAlpha(hex, alpha) {
        var value = parseInt(hex.slice(1), 16);
        return "rgba(" + ((value >> 16) & 255) + "," + ((value >> 8) & 255) + "," + (value & 255) + "," + alpha + ")";
    }

    function applyAppearance() {
        var panel = document.getElementById(panelId);
        if (!panel) return;
        panel.style.zoom = String(settings.scale);
        panel.style.background = colorWithAlpha(settings.customColor, settings.transparency);
        centerPanel(panel);
        var css = document.getElementById("valkrie-mod-accent-style");
        if (!css) { css = make("style"); css.id = "valkrie-mod-accent-style"; document.head.appendChild(css); }
        var accent = settings.accent;
        css.textContent = "#" + panelId + " .lg-nav-item[aria-selected=true],#" + panelId + " .lg-apply,#" + panelId + " .lg-link{border-color:" + accent + ";}#" + panelId + " .lg-nav-item[aria-selected=true],#" + panelId + " .lg-apply{background:" + accent + ";}#" + panelId + " .lg-nav-icon,#" + panelId + " .lg-status-badge{color:" + accent + ";}";
    }

    function stopEvent(event) {
        event.preventDefault();
        event.stopPropagation();
    }

    function bindPress(element, action) {
        var lastPointerAt = 0;
        var lastTouchAt = 0;
        var lastActivationAt = 0;

        function activate(event, source) {
            var now = Date.now();
            if (source === "touch" && now - lastPointerAt < 500) {
                event.preventDefault();
                event.stopPropagation();
                return;
            }
            if (source === "pointer" && now - lastTouchAt < 500) {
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
            if (source === "touch") lastTouchAt = now;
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
            "#" + buttonId + "{position:fixed;left:calc(7.6vw - 32px);top:calc(50% - 32px);z-index:2147483000;box-sizing:border-box;width:64px;height:64px;padding:0;border:1px solid rgba(255,220,220,.9);border-radius:16px;background:linear-gradient(145deg,#ff4444,#a1121e);box-shadow:inset 0 1px 0 rgba(255,255,255,.4),0 8px 24px rgba(25,8,22,.48);color:#fff;font:700 24px Arial,sans-serif;cursor:pointer;touch-action:manipulation}",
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
            "#" + panelId + " .lg-resize{position:absolute;right:5px;bottom:4px;z-index:4;width:34px;height:34px;border:1px solid rgba(255,183,218,.5);border-radius:10px;background:rgba(244,76,160,.85);color:#fff;font-size:20px;line-height:1;cursor:nwse-resize;touch-action:none}",
            "#" + panelId + ".lg-minimized .lg-layout{display:none}",
            "@media(max-width:620px){#" + panelId + " .lg-sidebar{flex-basis:154px;padding-left:7px;padding-right:7px}#" + panelId + " .lg-main{padding:18px 14px}#" + panelId + " .lg-nav-item{gap:7px;padding-left:8px;font-size:12px}}",
            "@media(max-width:420px){#" + panelId + "{border-radius:17px}#" + panelId + " .lg-sidebar{flex-basis:116px;padding:10px 5px}#" + panelId + " .lg-nav-item{gap:5px;padding-left:5px;font-size:10px}#" + panelId + " .lg-nav-icon{width:16px;font-size:14px}#" + panelId + " .lg-header{gap:6px;padding:8px}#" + panelId + " .lg-logo{width:58px;height:36px}#" + panelId + " .lg-brand{font-size:14px}#" + panelId + " .lg-version,#" + panelId + " .lg-status-badge{display:none}#" + panelId + " .lg-main{padding:14px 9px}}@media(max-width:420px){#" + buttonId + "{left:0}}"
        ].join("\n");
        document.head.appendChild(style);
    }

    function centerPanel(panel) {
        var viewportWidth = window.innerWidth || document.documentElement.clientWidth;
        var viewportHeight = window.innerHeight || document.documentElement.clientHeight;
        var maxWidth = Math.max(1, (viewportWidth - 16) / settings.scale);
        var maxHeight = Math.max(1, (viewportHeight - 16) / settings.scale);
        panel.style.maxWidth = maxWidth + "px";
        panel.style.maxHeight = maxHeight + "px";
        panel.style.width = Math.min(panelWidth, maxWidth) + "px";
        panel.style.height = Math.min(panelHeight, maxHeight) + "px";
        panel.style.left = Math.max(8, Math.round((viewportWidth - panel.offsetWidth * settings.scale) / 2)) + "px";
        panel.style.top = Math.max(8, Math.round((viewportHeight - panel.offsetHeight * settings.scale) / 2)) + "px";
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
        var apply = make("button", "lg-apply", tr("add"));
        apply.type = "button";
        bindPress(apply, function() {
            var amount = Number(input.value);
            if (!isFinite(amount) || amount <= 0 || Math.floor(amount) !== amount || amount > 9007199254740991) {
                setStatus(settings.language === "id" ? "Masukkan angka bulat positif yang aman untuk game." : "Enter a safe positive whole number.");
                return;
            }
            if (!addVariable(variableId, amount)) {
                setStatus(settings.language === "id" ? "Nilai game belum siap atau sudah melewati batas aman angka." : "Game value is unavailable or would exceed the safe number limit.");
                return;
            }
            setStatus(settings.language === "id" ? name + " bertambah " + amount + "." : name + " increased by " + amount + ".");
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

    function makeSettingRow(container, title, control) {
        var card = make("section", "lg-card");
        card.appendChild(make("label", "lg-label", title));
        card.appendChild(control);
        container.appendChild(card);
    }

    function renderSettings(content) {
        var accent = make("input", "lg-input"); accent.type = "color"; accent.value = settings.accent; accent.setAttribute("aria-label", tr("accent"));
        accent.addEventListener("change", function() { if (!validColor(accent.value)) return; settings.accent = accent.value; applyAppearance(); saveSettings(); });
        makeSettingRow(content, tr("accent"), accent);
        var scale = make("input", "lg-input"); scale.type = "range"; scale.min = "0.8"; scale.max = "1.3"; scale.step = "0.05"; scale.value = String(settings.scale); scale.setAttribute("aria-label", tr("scale"));
        scale.addEventListener("input", function() { var value = Number(scale.value); if (isFinite(value) && value >= 0.8 && value <= 1.3) { settings.scale = value; applyAppearance(); } });
        scale.addEventListener("change", function() { saveSettings(); });
        makeSettingRow(content, tr("scale"), scale);
        var transparency = make("input", "lg-input"); transparency.type = "range"; transparency.min = "0.5"; transparency.max = "1"; transparency.step = "0.01"; transparency.value = String(settings.transparency); transparency.setAttribute("aria-label", tr("transparency"));
        transparency.addEventListener("input", function() { var value = Number(transparency.value); if (isFinite(value) && value >= 0.5 && value <= 1) { settings.transparency = value; applyAppearance(); } });
        transparency.addEventListener("change", function() { saveSettings(); });
        makeSettingRow(content, tr("transparency"), transparency);
        var custom = make("input", "lg-input"); custom.type = "color"; custom.value = settings.customColor; custom.setAttribute("aria-label", tr("custom"));
        custom.addEventListener("change", function() { if (!validColor(custom.value)) return; settings.customColor = custom.value; applyAppearance(); saveSettings(); });
        makeSettingRow(content, tr("custom"), custom);
        var language = make("select", "lg-input");
        var id = make("option", "", "Bahasa Indonesia"); id.value = "id"; language.appendChild(id);
        var en = make("option", "", "English"); en.value = "en"; language.appendChild(en); language.value = settings.language; language.setAttribute("aria-label", tr("language"));
        language.addEventListener("change", function() { settings.language = language.value === "en" ? "en" : "id"; saveSettings(); renderPage("Pengaturan"); });
        makeSettingRow(content, tr("language"), language);
        var actions = make("div", "lg-links");
        var save = make("button", "lg-apply", tr("save")); save.type = "button";
        bindPress(save, function() { setStatus(saveSettings() ? tr("saved") : tr("savedUnavailable")); });
        var reset = make("button", "lg-apply", tr("reset")); reset.type = "button";
        bindPress(reset, function() { settings = { accent: defaults.accent, scale: defaults.scale, transparency: defaults.transparency, customColor: defaults.customColor, language: defaults.language }; saveSettings(); applyAppearance(); renderPage("Pengaturan"); setStatus(tr("resetDone")); });
        actions.appendChild(save); actions.appendChild(reset); content.appendChild(actions);
        var status = make("p", "lg-status"); status.id = statusId; status.setAttribute("aria-live", "polite"); content.appendChild(status);
    }

    function renderPage(page) {
        activePage = page;
        var content = document.getElementById("valkrie-mod-content");
        if (!content) return;
        content.textContent = "";
        content.appendChild(make("h2", "lg-title", tr(page)));

        if (page === "Beranda") {
            content.appendChild(make("p", "lg-subtitle", tr("welcome")));
            addInfoCard(content, tr("status"), "Aktif · v1.0.0");
            var links = make("div", "lg-links");
            addExternalLink(links, "Ikuti Saluran Lust", "https://whatsapp.com/channel/0029VbAHLajLo4hjs5gjC43k?utm_source=chatgpt.com");
            addExternalLink(links, "TikTok @zyronex07", "https://www.tiktok.com/@zyronex07?utm_source=chatgpt.com");
            content.appendChild(links);
            addInfoCard(content, tr("website"), tr("developing"));
        } else if (page === "Main") {
            content.appendChild(makeResourceCard(tr("money"), 1, 1000));
            content.appendChild(makeResourceCard(tr("stamina"), 3, 100));
            content.appendChild(makeResourceCard(tr("life"), 7, 100));
            var status = make("p", "lg-status", tr("initial"));
            status.id = statusId;
            status.setAttribute("aria-live", "polite");
            content.appendChild(status);
        } else if (page === "Pengaturan") {
            renderSettings(content);
        } else {
            addInfoCard(content, tr("Tentang"), tr("name"));
            addInfoCard(content, tr("developer"), "Lust");
            addInfoCard(content, tr("version"), "v1.0.0");
        }

        var tabs = document.querySelectorAll("#" + panelId + " .lg-nav-item");
        for (var i = 0; i < tabs.length; i++) {
            tabs[i].setAttribute("aria-selected", tabs[i].getAttribute("data-page") === page ? "true" : "false");
            if (tabs[i].children[1]) tabs[i].children[1].textContent = tr(tabs[i].getAttribute("data-page"));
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

    function installPanelGestures(panel, header, resizeHandle) {
        function viewport() { return { width: window.innerWidth || document.documentElement.clientWidth, height: window.innerHeight || document.documentElement.clientHeight }; }
        function clampPanel() {
            var view = viewport(), width = panel.offsetWidth * settings.scale, height = panel.offsetHeight * settings.scale;
            var left = parseFloat(panel.style.left) || 0, top = parseFloat(panel.style.top) || 0;
            panel.style.left = Math.max(0, Math.min(left, view.width - width)) + "px";
            panel.style.top = Math.max(0, Math.min(top, view.height - height)) + "px";
        }
        var gesture = null;
        function begin(event, mode) {
            if (mode === "drag") {
                var target = event.target;
                while (target && target !== header) { if (target.tagName === "BUTTON") return; target = target.parentNode || target.parent; }
                if (target !== header) return;
            }
            if (event.button !== undefined && event.button !== 0) return;
            var rect = panel.getBoundingClientRect ? panel.getBoundingClientRect() : { left: parseFloat(panel.style.left) || 0, top: parseFloat(panel.style.top) || 0 };
            gesture = { mode: mode, x: event.clientX, y: event.clientY, left: rect.left, top: rect.top, width: panel.offsetWidth, height: panel.offsetHeight };
            if (event.preventDefault) event.preventDefault();
        }
        function move(event) {
            if (!gesture) return;
            var view = viewport(), dx = (event.clientX - gesture.x) / settings.scale, dy = (event.clientY - gesture.y) / settings.scale;
            if (gesture.mode === "drag") {
                panel.style.left = Math.max(0, Math.min(gesture.left + dx, view.width - panel.offsetWidth * settings.scale)) + "px";
                panel.style.top = Math.max(0, Math.min(gesture.top + dy, view.height - panel.offsetHeight * settings.scale)) + "px";
            } else {
                var maxWidth = Math.max(1, (view.width - (parseFloat(panel.style.left) || 0)) / settings.scale);
                var maxHeight = Math.max(1, (view.height - (parseFloat(panel.style.top) || 0)) / settings.scale);
                panel.style.width = Math.max(Math.min(560, maxWidth), Math.min(maxWidth, gesture.width + dx)) + "px";
                panel.style.height = Math.max(Math.min(420, maxHeight), Math.min(maxHeight, gesture.height + dy)) + "px";
                panelWidth = parseFloat(panel.style.width);
                panelHeight = parseFloat(panel.style.height);
            }
            if (event.preventDefault) event.preventDefault();
        }
        function end() { gesture = null; }
        if (window.PointerEvent) {
            header.addEventListener("pointerdown", function(event) { begin(event, "drag"); });
            resizeHandle.addEventListener("pointerdown", function(event) { begin(event, "resize"); });
            window.addEventListener("pointermove", move);
            window.addEventListener("pointerup", end);
            window.addEventListener("pointercancel", end);
        } else {
            function touchEvent(event) {
                var point = event.touches && event.touches[0] || event.changedTouches && event.changedTouches[0];
                if (!point) return null;
                return { target: event.target, button: 0, clientX: point.clientX, clientY: point.clientY, preventDefault: function() { event.preventDefault(); } };
            }
            header.addEventListener("touchstart", function(event) { var point = touchEvent(event); if (point) begin(point, "drag"); }, { passive: false });
            resizeHandle.addEventListener("touchstart", function(event) { var point = touchEvent(event); if (point) begin(point, "resize"); }, { passive: false });
            window.addEventListener("touchmove", function(event) { var point = touchEvent(event); if (point) move(point); }, { passive: false });
            window.addEventListener("touchend", end);
            window.addEventListener("touchcancel", end);
        }
        window.addEventListener("resize", clampPanel);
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
            tab.setAttribute("data-page", page);
            tab.setAttribute("aria-selected", "false");
            tab.appendChild(make("span", "lg-nav-icon", pageIcons[index]));
            tab.appendChild(make("span", "lg-nav-label", tr(page)));
            bindPress(tab, function() { renderPage(page); });
            nav.appendChild(tab);
        });
        sidebar.appendChild(navTitle);
        sidebar.appendChild(nav);
        var main = make("div", "lg-main");
        var content = make("main", "lg-content");
        content.id = "valkrie-mod-content";
        main.appendChild(content);
        layout.appendChild(sidebar);
        layout.appendChild(main);

        panel.appendChild(header);
        panel.appendChild(layout);
        var resizeHandle = make("button", "lg-resize", "↘");
        resizeHandle.type = "button";
        resizeHandle.setAttribute("aria-label", "Ubah ukuran panel");
        panel.appendChild(resizeHandle);
        document.body.appendChild(panel);
        installPanelGestures(panel, header, resizeHandle);
        applyAppearance();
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
