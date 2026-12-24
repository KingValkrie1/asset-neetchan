/*:
 * @plugindesc Valkrie box menu for safe resource adjustments.
 * @author Valkrie
 *
 * Adds 10 gold, stamina (capped at the game's configured maximum), or life
 * points. The box button is visible on the map; the menu opens on selection.
 */
(function() {
    "use strict";

    function Window_ValkrieButton() {
        this.initialize.apply(this, arguments);
    }

    Window_ValkrieButton.prototype = Object.create(Window_Command.prototype);
    Window_ValkrieButton.prototype.constructor = Window_ValkrieButton;

    Window_ValkrieButton.prototype.windowWidth = function() {
        return 200;
    };

    Window_ValkrieButton.prototype.numVisibleRows = function() {
        return 1;
    };

    Window_ValkrieButton.prototype.makeCommandList = function() {
        this.addCommand("Valkrie", "open", true);
    };

    Window_ValkrieButton.prototype.itemTextAlign = function() {
        return "center";
    };

    function Window_ValkrieMenu() {
        this.initialize.apply(this, arguments);
    }

    Window_ValkrieMenu.prototype = Object.create(Window_Command.prototype);
    Window_ValkrieMenu.prototype.constructor = Window_ValkrieMenu;

    Window_ValkrieMenu.prototype.windowWidth = function() {
        return 260;
    };

    Window_ValkrieMenu.prototype.numVisibleRows = function() {
        return 4;
    };

    Window_ValkrieMenu.prototype.makeCommandList = function() {
        this.addCommand("+10 Uang", "gold", true);
        this.addCommand("+10 Stamina", "stamina", true);
        this.addCommand("+10 Poin Hidup", "life", true);
        this.addCommand("Tutup", "close", true);
    };

    Scene_Map.prototype.createValkrieWindows = function() {
        var buttonX = Math.max(0, Graphics.boxWidth - 212);
        var menuX = Math.max(0, Graphics.boxWidth - 272);
        this._valkrieButton = new Window_ValkrieButton(buttonX, 12);
        this._valkrieMenu = new Window_ValkrieMenu(menuX, 12 + this._valkrieButton.height);

        this._valkrieButton.setHandler("open", this.openValkrieMenu.bind(this));
        this._valkrieButton.activate();
        this._valkrieMenu.setHandler("gold", this.addValkrieGold.bind(this));
        this._valkrieMenu.setHandler("stamina", this.addValkrieStamina.bind(this));
        this._valkrieMenu.setHandler("life", this.addValkrieLife.bind(this));
        this._valkrieMenu.setHandler("close", this.closeValkrieMenu.bind(this));
        this._valkrieMenu.setHandler("cancel", this.closeValkrieMenu.bind(this));
        this._valkrieMenuOpen = false;
        this._valkrieHiddenForMessage = false;

        this.addWindow(this._valkrieButton);
        this.addWindow(this._valkrieMenu);
        this._valkrieMenu.hide();
        this._valkrieMenu.deactivate();
    };

    Scene_Map.prototype.openValkrieMenu = function() {
        this._valkrieMenuOpen = true;
        this._valkrieButton.deactivate();
        this._valkrieMenu.show();
        this._valkrieMenu.activate();
    };

    Scene_Map.prototype.closeValkrieMenu = function() {
        this._valkrieMenuOpen = false;
        this._valkrieMenu.deactivate();
        this._valkrieMenu.hide();
        this._valkrieButton.activate();
    };

    Scene_Map.prototype.addValkrieGold = function() {
        $gameParty.gainGold(10);
        this._valkrieMenu.activate();
    };

    Scene_Map.prototype.addValkrieStamina = function() {
        var stamina = Number($gameVariables.value(3));
        var maximum = Number($gameVariables.value(4));
        if (isFinite(stamina) && isFinite(maximum) && maximum >= 0 && stamina < maximum) {
            $gameVariables.setValue(3, Math.min(stamina + 10, maximum));
        }
        this._valkrieMenu.activate();
    };

    Scene_Map.prototype.addValkrieLife = function() {
        var life = Number($gameVariables.value(7));
        if (isFinite(life)) {
            $gameVariables.setValue(7, life + 10);
        }
        this._valkrieMenu.activate();
    };

    var _Scene_Map_createAllWindows = Scene_Map.prototype.createAllWindows;
    Scene_Map.prototype.createAllWindows = function() {
        _Scene_Map_createAllWindows.call(this);
        this.createValkrieWindows();
    };

    var _Scene_Map_start = Scene_Map.prototype.start;
    Scene_Map.prototype.start = function() {
        _Scene_Map_start.call(this);
        if (this._valkrieButton && this._valkrieMenu) {
            this._valkrieButton.show();
            if (this._valkrieMenuOpen) {
                this._valkrieMenu.show();
                this._valkrieMenu.activate();
                this._valkrieButton.deactivate();
            } else {
                this._valkrieMenu.hide();
                this._valkrieMenu.deactivate();
                this._valkrieButton.activate();
            }
        }
    };

    var _Scene_Map_update = Scene_Map.prototype.update;
    Scene_Map.prototype.update = function() {
        _Scene_Map_update.call(this);
        if (!this._valkrieButton || !this._valkrieMenu || !$gameMessage) {
            return;
        }
        if ($gameMessage.isBusy()) {
            this._valkrieHiddenForMessage = true;
            this._valkrieButton.hide();
            this._valkrieButton.deactivate();
            this._valkrieMenu.hide();
            this._valkrieMenu.deactivate();
        } else if (this._valkrieHiddenForMessage) {
            this._valkrieHiddenForMessage = false;
            this._valkrieButton.show();
            if (this._valkrieMenuOpen) {
                this._valkrieMenu.show();
                this._valkrieMenu.activate();
            } else {
                this._valkrieMenu.hide();
                this._valkrieButton.activate();
            }
        }
    };
})();
