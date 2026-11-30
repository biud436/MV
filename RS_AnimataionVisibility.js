//================================================================
// RS_AnimataionVisibility.js
// ---------------------------------------------------------------
// The MIT License
// Copyright (c) 2019 biud436
// ---------------------------------------------------------------
// Free for commercial and non commercial use.
//================================================================
/*:
 * @target MV
 * @plugindesc Hides a map animation when its target character is no longer visible. <RS_AnimataionVisibility>
 * @author biud436
 * @help
 * ================================================================
 * Introduction
 * ================================================================
 * In RPG Maker MV, an animation keeps playing until its last frame
 * even after the target character has disappeared from the screen.
 *
 * This plugin hides the animation, along with its flash and sound
 * effects, as soon as the target character is no longer visible.
 *
 * ◆ The animation is hidden when:
 *   - The event has been erased with "Erase Event".
 *   - None of the event's page conditions are met.
 *   - The character has no graphic. (A tile graphic counts as one.)
 *   - The character is transparent.
 *
 * This plugin only affects animations on map characters
 * (events, the player, followers, and vehicles).
 *
 * ================================================================
 * Version Log
 * ================================================================
 * 2019.03.24 (v1.0.0) - First Release.
 * 2020.09.13 (v1.0.1) :
 * - Fixed an issue where animations played on the player did not work.
 * 2020.09.14 (v1.0.2) :
 * - Fixed a bug where animations were not shown on object characters.
 * 2020.09.17 (v1.0.3) :
 * - Fixed an issue where animations did not work on tile events.
 * 2026.11.30 (v1.1.0) :
 * - Fixed a bug where battle animations and their sound effects were hidden.
 */

(() => {
  'use strict';

  const aliasSpriteAnimationUpdate = Sprite_Animation.prototype.update;
  Sprite_Animation.prototype.update = function () {
    aliasSpriteAnimationUpdate.call(this);
    this.updateVisibility();
  };

  Sprite_Animation.prototype.isTargetReady = function () {
    if (!this._target) {
      return false;
    }
    const isCharacterSprite = this._target instanceof Sprite_Character;
    if (!isCharacterSprite) {
      return true;
    }

    const target = this._target._character;

    let isActivated = false;

    const isGameEvent = target instanceof Game_Event;

    if (isGameEvent) {
      isActivated = target.findProperPageIndex() > -1;
    } else if (target instanceof Game_CharacterBase) {
      isActivated = true;
    } else {
      return false;
    }

    const isTransparent = target.isTransparent();
    let isErased = target._erased;

    if (!isErased) {
      isErased = target.isTile() ? isErased : !target._characterName;
    }

    const isTargetReady = isActivated && !isTransparent && !isErased;

    return isTargetReady;
  };

  Sprite_Animation.prototype.updateVisibility = function () {
    this.visible = this.isTargetReady();
  };

  const aliasSpriteAnimationProcessTimingData =
    Sprite_Animation.prototype.processTimingData;
  Sprite_Animation.prototype.processTimingData = function (timing) {
    if (!this.isTargetReady()) {
      return;
    }

    aliasSpriteAnimationProcessTimingData.call(this, timing);
  };
})();
