/*:
 * @plugindesc Valkrie square resource menu.
 * @author Valkrie
 *
 * Adds 10 gold, stamina, or life points (variable 7).
 *
 * @help
 * The square control is placed over the left-middle margin of the game view.
 * It uses the RPG Maker MV map scene and requires no external plugin.
 */
(function() {
    "use strict";

    var buttonId = "valkrie-mod-button";
    var panelId = "valkrie-mod-panel";
    var menuOpen = false;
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
            if (source === "pointer") {
                lastPointerAt = now;
            }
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

    function centerPanel(panel) {
        var viewportWidth = window.innerWidth || document.documentElement.clientWidth;
        var viewportHeight = window.innerHeight || document.documentElement.clientHeight;
        panel.style.left = Math.max(8, Math.round((viewportWidth - panel.offsetWidth) / 2)) + "px";
        panel.style.top = Math.max(8, Math.round((viewportHeight - panel.offsetHeight) / 2)) + "px";
    }

    function makeButton(label, onClick) {
        var element = document.createElement("button");
        element.type = "button";
        element.textContent = label;
        bindPress(element, onClick);
        element.style.boxSizing = "border-box";
        element.style.display = "block";
        element.style.width = "100%";
        element.style.minHeight = "42px";
        element.style.margin = "0 0 8px 0";
        element.style.padding = "8px 10px";
        element.style.border = "2px solid #b8b8b8";
        element.style.borderRadius = "5px";
        element.style.background = "#171717";
        element.style.color = "#fff";
        element.style.font = "bold 16px Arial, sans-serif";
        element.style.textAlign = "center";
        element.style.cursor = "pointer";
        element.style.touchAction = "manipulation";
        return element;
    }

    function setVisible(visible) {
        var button = document.getElementById(buttonId);
        var panel = document.getElementById(panelId);
        if (!button || !panel) {
            return;
        }
        button.style.display = visible ? "block" : "none";
        panel.style.display = visible && menuOpen ? "block" : "none";
        if (visible && menuOpen) {
            centerPanel(panel);
        }
        button.setAttribute("aria-expanded", visible && menuOpen ? "true" : "false");
    }

    function createControls() {
        if (document.getElementById(buttonId) && document.getElementById(panelId)) {
            setVisible(true);
            return;
        }

        var button = document.createElement("button");
        button.id = buttonId;
        button.type = "button";
        button.textContent = "V";
        button.setAttribute("aria-label", "Buka menu mod Valkrie");
        button.setAttribute("aria-expanded", "false");
        bindPress(button, function() {
            menuOpen = !menuOpen;
            setVisible(true);
        });
        button.style.position = "fixed";
        button.style.left = "calc(7.6vw - 22px)";
        button.style.top = "calc(50vh - 22px)";
        button.style.zIndex = "2147483000";
        button.style.boxSizing = "border-box";
        button.style.width = "56px";
        button.style.height = "56px";
        button.style.padding = "0";
        button.style.border = "2px solid #b8b8b8";
        button.style.borderRadius = "5px";
        button.style.background = "#171717";
        button.style.color = "#fff";
        button.style.font = "bold 20px Arial, sans-serif";
        button.style.textAlign = "center";
        button.style.cursor = "pointer";
        button.style.touchAction = "manipulation";

        var panel = document.createElement("div");
        panel.id = panelId;
        panel.setAttribute("role", "dialog");
        panel.setAttribute("aria-label", "Menu mod Valkrie");
        panel.style.position = "fixed";
        panel.style.left = "8px";
        panel.style.top = "8px";
        panel.style.zIndex = "2147482999";
        panel.style.boxSizing = "border-box";
        panel.style.width = "340px";
        panel.style.maxWidth = "calc(100vw - 16px)";
        panel.style.padding = "16px";
        panel.style.border = "2px solid #b8b8b8";
        panel.style.borderRadius = "6px";
        panel.style.background = "rgba(20, 20, 20, 0.97)";
        panel.style.color = "#fff";
        panel.style.font = "16px Arial, sans-serif";
        panel.style.display = "none";

        var title = document.createElement("div");
        title.textContent = "Valkrie";
        title.style.margin = "0 0 10px 0";
        title.style.font = "bold 22px Arial, sans-serif";
        title.style.textAlign = "center";
        panel.appendChild(title);

        panel.appendChild(makeButton("+10 Uang", function() {
            if (!window.$gameVariables) {
                return;
            }
            var money = Number($gameVariables.value(1));
            var increasedMoney = money + 10;
            if (isFinite(money) && isFinite(increasedMoney)) {
                $gameVariables.setValue(1, increasedMoney);
            }
        }));
        panel.appendChild(makeButton("+10 Stamina", function() {
            if (!window.$gameVariables) {
                return;
            }
            var stamina = Number($gameVariables.value(3));
            var increasedStamina = stamina + 10;
            if (isFinite(stamina) && isFinite(increasedStamina)) {
                $gameVariables.setValue(3, increasedStamina);
            }
        }));
        panel.appendChild(makeButton("+10 Poin Hidup", function() {
            if (!window.$gameVariables) {
                return;
            }
            var life = Number($gameVariables.value(7));
            if (isFinite(life)) {
                $gameVariables.setValue(7, life + 10);
            }
        }));
        panel.appendChild(makeButton("Tutup", function() {
            menuOpen = false;
            setVisible(true);
        }));

        document.body.appendChild(panel);
        document.body.appendChild(button);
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
        if (!document.getElementById(buttonId)) {
            return;
        }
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
        if (panel && menuOpen && panel.style.display !== "none") {
            centerPanel(panel);
        }
    });
})();
