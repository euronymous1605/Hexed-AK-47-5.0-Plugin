// ==UserScript==
// @name         AK-47 Plugin
// @namespace    https://miplanetgame.com/proxylab
// @version      6.4
// @description  Plug-in Euronymous1605. Farkle overlays, Bingo and the Room Copier in one script, with each game's buttons in the Game Hub bar.
// @author       PrøxyLAB
// @match        *://miplanetgame.com/*
// @match        *://*.miplanetgame.com/*
// @grant        none
// @noframes
// @run-at       document-start
// @updateURL    https://raw.githubusercontent.com/euronymous1605/Hexed-AK-47-5.0-Plugin/main/hexed-ak47.user.js
// @downloadURL  https://raw.githubusercontent.com/euronymous1605/Hexed-AK-47-5.0-Plugin/main/hexed-ak47.user.js
// ==/UserScript==

(function () {
'use strict';
if (!/(^|\.)miplanetgame\.com$/i.test(location.hostname)) return;

function hexedAK47() {
'use strict';
const TAG = "[AK-47 Plugin]";
const root = document.documentElement;
if (root.dataset.hexedAk47Running === '1') return;
root.dataset.hexedAk47Running = '1';
const run = (name, part) => { try { part(); } catch (err) { console.error(TAG, name + ' failed to start:', err); } };

// Game Hub bar buttons, shared by every game (one slot per game, left of "−").
  const HX_HUBBAR = (() => {
    const STYLE_ID = 'tm-hubbtn-style-v2';
    const shownCards = new Set();

    function injectStyle() {
      if (document.getElementById(STYLE_ID)) return;
      const css = document.createElement('style');
      css.id = STYLE_ID;
      css.textContent = `
        @property --tm-pulse { syntax: '<number>'; inherits: false; initial-value: 0; }
        @keyframes tmHubPulse { from { --tm-pulse: 0; } to { --tm-pulse: 1; } }

        .tm-gamehub-bar .tm-hubbtn-slot { display: contents; }

        .tm-gamehub-bar .tm-hubbtn {
          all: unset;
          box-sizing: border-box;
          position: relative;
          display: none;
          align-items: center;
          justify-content: center;
          gap: 6px;
          height: 23px;
          padding: 0 11px;
          border-radius: 6px;
          border: 1px solid var(--tm-border);
          background-color: var(--tm-bg);
          color: var(--tm-fg);
          box-shadow: var(--tm-shadow, none);
          font: 700 11.5px/1 -apple-system, BlinkMacSystemFont, sans-serif;
          letter-spacing: .02em;
          white-space: nowrap;
          cursor: pointer;
          user-select: none;
          -webkit-user-select: none;
          transform: translateZ(0) scale(1);
          transition:
            background-color .28s ease,
            border-color .28s ease,
            color .28s ease,
            box-shadow .28s ease,
            transform .28s cubic-bezier(.22, 1, .36, 1);
        }

        /* Glow layer: fades in/out smoothly; the pulse runs on its own and never jumps. */
        .tm-gamehub-bar .tm-hubbtn::after {
          content: "";
          position: absolute;
          inset: -1px;
          border-radius: inherit;
          pointer-events: none;
          opacity: 0;
          transition: opacity .4s ease;
          box-shadow:
            0 0 calc(7px + 8px * var(--tm-pulse)) rgba(var(--tm-glow), calc(.45 + .4 * var(--tm-pulse))),
            inset 0 0 calc(4px + 4px * var(--tm-pulse)) rgba(var(--tm-glow), calc(.18 + .16 * var(--tm-pulse)));
          animation: tmHubPulse 1.2s ease-in-out infinite alternate;
        }
        .tm-gamehub-bar .tm-hubbtn.is-on::after { opacity: 1; }

        .tm-gamehub-bar .tm-hubbtn:hover { background-color: var(--tm-bg-hover); border-color: var(--tm-border-hover); color: var(--tm-fg-hover); }
        .tm-gamehub-bar .tm-hubbtn.is-on { background-color: var(--tm-bg-on); border-color: var(--tm-border-on); color: var(--tm-fg-on); transform: translateZ(0) scale(1.05); }
        .tm-gamehub-bar .tm-hubbtn.is-on:hover { background-color: var(--tm-bg-on-hover); }
        .tm-gamehub-bar .tm-hubbtn:active { transform: translateZ(0) scale(.96); transition-duration: .1s; }

        /* Auto (green) */
        .tm-gamehub-bar .tm-hubbtn-auto {
          --tm-bg: #243829; --tm-border: #3b5e43; --tm-fg: #b8dfc2;
          --tm-bg-hover: #2b4431; --tm-border-hover: #4b7555; --tm-fg-hover: #cdebd4;
          --tm-bg-on: #2f5a3a; --tm-border-on: #5fa872; --tm-fg-on: #eefcf1; --tm-bg-on-hover: #376944;
          --tm-glow: 95, 173, 115;
        }
        .tm-gamehub-bar .tm-hubbtn-auto .tm-auto-dot {
          width: 6px; height: 6px; border-radius: 50%; background: #579968;
          transition: background-color .28s ease, transform .28s ease;
        }
        .tm-gamehub-bar .tm-hubbtn-auto.is-on .tm-auto-dot { background: #8ee0a2; transform: scale(1.25); }

        /* Stop (red) */
        .tm-gamehub-bar .tm-hubbtn-stop {
          --tm-bg: #5c1418; --tm-border: #b8252c; --tm-fg: #ffd6d9;
          --tm-bg-hover: #75181e; --tm-border-hover: #e63946; --tm-fg-hover: #ffffff;
          --tm-bg-on: #6e161b; --tm-border-on: #ff3b3f; --tm-fg-on: #ffecee; --tm-bg-on-hover: #8c1920;
          --tm-glow: 255, 59, 63;
          --tm-shadow: 0 0 8px rgba(214, 40, 40, .45), inset 0 0 4px rgba(255, 110, 110, .2);
          font-weight: 800;
          letter-spacing: .03em;
        }
        .tm-gamehub-bar .tm-hubbtn-stop .tm-stop-beacon {
          width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0;
          background: #ff474d; box-shadow: 0 0 6px #ff3b3f;
        }

        /* Numerical Overlays (yellow) */
        .tm-gamehub-bar .tm-hubbtn-overlay {
          --tm-bg: #38301d; --tm-border: #67552c; --tm-fg: #a99a73;
          --tm-bg-hover: #4a3d1f; --tm-border-hover: #8c7236; --tm-fg-hover: #d9c48e;
          --tm-bg-on: #85651d; --tm-border-on: #f0c34e; --tm-fg-on: #fff5cf; --tm-bg-on-hover: #94711f;
          --tm-glow: 240, 195, 78;
        }
        .tm-gamehub-bar .tm-hubbtn-overlay.is-on { transform: translateZ(0) scale(1); }
        .tm-gamehub-bar .tm-hubbtn-overlay::after { animation: none; --tm-pulse: .3; }

        #tm-emergency-stop-popup {
          position: fixed !important; top: 24px !important; left: 50% !important;
          z-index: 2147483647 !important; padding: 11px 18px !important; border-radius: 8px !important;
          background: #261618 !important; border: 1px solid #c92a32 !important; color: #ffe3e6 !important;
          font: 700 14px/1.3 -apple-system, BlinkMacSystemFont, sans-serif !important;
          box-shadow: 0 10px 24px rgba(0,0,0,.65), 0 0 12px rgba(214,40,40,.5) !important;
          pointer-events: none !important;
          opacity: 0; transform: translate(-50%, -6px);
          transition: opacity .25s ease, transform .25s ease;
        }
        #tm-emergency-stop-popup.is-shown { opacity: 1; transform: translate(-50%, 0); }
      `;
      (document.head || document.documentElement).appendChild(css);
    }

    // Show a game's slot only while that game's tab is selected (pure CSS, no timer lag).
    function showForCard(cardLabel) {
      if (shownCards.has(cardLabel)) return;
      shownCards.add(cardLabel);
      const css = document.createElement('style');
      css.dataset.tmHubbtnCard = cardLabel;
      css.textContent =
        `#mp-game-hub:has(.mp-hub-card[aria-label="${cardLabel}"][aria-pressed="true"]) ` +
        `.tm-gamehub-bar .tm-hubbtn-slot[data-tm-card="${cardLabel}"] > .tm-hubbtn { display: inline-flex; }`;
      (document.head || document.documentElement).appendChild(css);
    }

    function hub() { return document.querySelector('#mp-game-hub'); }

    // The Game Window's top bar (from the Game Window script). Null if it isn't there.
    function bar() {
      const actions = hub()?.querySelector('.tm-gamehub-bar .tm-gamehub-actions');
      const minBtn = actions?.querySelector('#tm-gamehub-min');
      return actions && minBtn ? { actions, minBtn } : null;
    }

    // True while the Games window is open and this game's tab is the selected one.
    function selected(cardLabel) {
      const h = hub();
      if (!h || h.hidden || !h.getClientRects().length) return false;
      const card = h.querySelector(`.mp-hub-card[aria-label="${cardLabel}"]`);
      return card?.getAttribute('aria-pressed') === 'true';
    }

    function button(id, cls, html, title, onClick) {
      let b = document.getElementById(id);
      if (b) return b;
      b = document.createElement('button');
      b.id = id;
      b.type = 'button';
      b.className = 'tm-hubbtn ' + cls;
      b.dataset.tmHubControl = '1';
      b.title = title;
      b.setAttribute('aria-label', title);
      b.innerHTML = html;
      b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); });
      b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); onClick(); });
      return b;
    }

    // Put the buttons in this game's slot. The slot is placed once, left of "−",
    // and is never moved again, so other scripts can't push it around.
    function mount(cardLabel, buttons) {
      injectStyle();
      showForCard(cardLabel);
      const b = bar();
      if (!b) return;
      let slot = b.actions.querySelector(`.tm-hubbtn-slot[data-tm-card="${cardLabel}"]`);
      if (!slot) {
        slot = document.createElement('span');
        slot.className = 'tm-hubbtn-slot';
        slot.dataset.tmCard = cardLabel;
        b.minBtn.insertAdjacentElement('beforebegin', slot);
      }
      // Game Window: "Back to floating window" always stays left of every game's buttons.
      const floatBtn = b.actions.querySelector('#tm-gamehub-float');
      const firstSlot = b.actions.querySelector('.tm-hubbtn-slot');
      if (floatBtn && firstSlot && (firstSlot.compareDocumentPosition(floatBtn) & Node.DOCUMENT_POSITION_FOLLOWING)) {
        firstSlot.insertAdjacentElement('beforebegin', floatBtn);
      }
      buttons.forEach((btn, i) => {
        if (slot.children[i] !== btn) slot.insertBefore(btn, slot.children[i] || null);
      });
    }

    // Auto + Stop pair for one game.
    function autoStop(prefix, cardLabel, onAuto, onStop) {
      injectStyle();
      const auto = button(prefix + '-auto', 'tm-hubbtn-auto',
        '<span class="tm-auto-dot"></span><span class="tm-auto-label">Auto</span>', 'Run Auto', onAuto);
      const stop = button(prefix + '-stop', 'tm-hubbtn-stop',
        '<span class="tm-stop-beacon" aria-hidden="true"></span><span class="tm-stop-label">Stop</span>',
        'Stop', onStop);
      return {
        sync(running) {
          mount(cardLabel, [auto, stop]);
          // Only touch classes when they change, so animations are never restarted.
          if (auto.classList.contains('is-on') !== running) {
            auto.classList.toggle('is-on', running);
            stop.classList.toggle('is-on', running);
            auto.setAttribute('aria-pressed', String(running));
          }
        }
      };
    }

    let popupTimer = null;
    function popup(message) {
      injectStyle();
      let p = document.getElementById('tm-emergency-stop-popup');
      if (!p) {
        p = document.createElement('div');
        p.id = 'tm-emergency-stop-popup';
        p.setAttribute('role', 'status');
        document.body.appendChild(p);
      }
      p.textContent = message;
      requestAnimationFrame(() => p.classList.add('is-shown'));
      clearTimeout(popupTimer);
      popupTimer = setTimeout(() => {
        p.classList.remove('is-shown');
        setTimeout(() => { if (!p.classList.contains('is-shown')) p.remove(); }, 300);
      }, 2600);
    }

    return { injectStyle, bar, selected, button, mount, autoStop, popup };
  })();

window.__HEXED_AK47__ = { version: '6.4', hubBar: HX_HUBBAR };

// ===== 1. Farkle Numerical Overlays =====
function akFarkle() {
(() => {
  'use strict';

  // ------------------------------------------------------------
  // GAME HUB TOP-BAR BUTTONS (v2)
  // Each game gets its own fixed slot in the Game Window top bar, left of "−".
  // Slots are never moved once placed, and which slot shows is decided by CSS
  // straight from the selected game tab, so tab switches are instant.
  // ------------------------------------------------------------
  const HubBar = HX_HUBBAR; // one shared copy for every game

  const VERSION = '5.0';

  // The game gives every Farkle button (Spectate, Join, Forfeit, Bank, Send…) the class
  // "fk-button". Only the dice are "fk-choose" buttons labelled "Die N, value".
  const ALL_DICE_SELECTOR = '.fk-button.fk-choose[aria-label^="Die " i]';

  // Only dice in the landing area participate in scoring.
  const PLAYING_SELECTOR = '.fk-landing .fk-button.fk-choose';

  const BADGE_CLASS = 'miplanet-real-badge';
  const SETTLED_CLASS = 'miplanet-settled';
  const SIDE_CLASS = 'miplanet-side-die';
  const PYRAMID_CLASS = 'miplanet-pyramid-die';
  const STYLE_ID = 'miplanet-farkle-overlay-style';
  const BUCKET_GLOW_ID = 'miplanet-farkle-bucket-glow';

  if (window._miplanetFarkleCleanup) {
    window._miplanetFarkleCleanup();
  }

  let active = true;

  // On/off for the overlays. Remembered between visits; also follows the
  // older Game Window toggle (window.__miplanetNumericalOverlaysEnabled).
  const ENABLED_KEY = 'miplanetFarkleNumericalOverlays';
  let enabled = window.__miplanetNumericalOverlaysEnabled === false
    ? false
    : localStorage.getItem(ENABLED_KEY) !== 'off';
  window.__miplanetNumericalOverlaysEnabled = enabled;
  let interval = null;
  let observer = null;
  let refreshQueued = false;
  let rollInProgress = false;
  let settleTimer = null;

  const groupGlowColors = new Map();

  let playableDiceIds = new Set();
  let currentGroupColors = [];

  // Blue and blue-violet removed.
  const GLOW_PALETTE = [
    'rgb(255, 35, 155)',
    'rgb(205, 35, 245)',
    'rgb(105, 35, 205)',
    'rgb(235, 45, 85)',
    'rgb(245, 95, 185)',
    'rgb(135, 55, 235)',
    'rgb(190, 45, 175)',
    'rgb(115, 65, 180)'
  ];

  // ------------------------------------------------------------
  // STYLE
  // ------------------------------------------------------------

  document.getElementById(STYLE_ID)?.remove();

  const style = document.createElement('style');
  style.id = STYLE_ID;

  style.textContent = `
    ${ALL_DICE_SELECTOR},
    ${ALL_DICE_SELECTOR}:hover,
    ${ALL_DICE_SELECTOR}:active,
    ${ALL_DICE_SELECTOR}:focus,
    ${ALL_DICE_SELECTOR}:focus-visible {
      -webkit-tap-highlight-color: transparent !important;
      outline: none !important;
      background-color: transparent !important;
      filter: none !important;
      transition: none !important;
    }

    ${ALL_DICE_SELECTOR}::before,
    ${ALL_DICE_SELECTOR}::after {
      background-color: transparent !important;
      box-shadow: none !important;
      outline: none !important;
      transition: none !important;
    }

    ${ALL_DICE_SELECTOR} .fk-tumble,
    ${ALL_DICE_SELECTOR} .fk-cube {
      transition: none !important;
      -webkit-tap-highlight-color: transparent !important;
    }

    ${ALL_DICE_SELECTOR} .fk-die {
      visibility: hidden !important;
      opacity: 0 !important;
    }

    ${ALL_DICE_SELECTOR}.${SETTLED_CLASS} .fk-tumble,
    ${ALL_DICE_SELECTOR}.${SETTLED_CLASS} .fk-cube {
      visibility: hidden !important;
      opacity: 0 !important;
    }

    /* Normal numerical overlays in the playing area. */
    ${ALL_DICE_SELECTOR} .${BADGE_CLASS} {
      position: absolute !important;
      inset: 2px !important;
      z-index: 50 !important;

      display: flex !important;
      align-items: center !important;
      justify-content: center !important;

      box-sizing: border-box !important;
      border: 2px solid #080808 !important;
      border-radius: 10px !important;

      background: var(--miplanet-die-color, #777777) !important;

      color: #252525 !important;
      font-family: Arial, Helvetica, sans-serif !important;
      font-size: 23px !important;
      font-weight: 800 !important;
      line-height: 1 !important;

      text-shadow: none !important;
      filter: none !important;
      opacity: 1 !important;
      visibility: visible !important;

      box-shadow:
        0 2px 4px rgba(0, 0, 0, .45),
        inset 0 0 0 1px rgba(0, 0, 0, .12) !important;

      pointer-events: none !important;
      user-select: none !important;
      -webkit-user-select: none !important;

      transition: none !important;
      animation: none !important;
      transform: none !important;
    }

    /* Miniature physical dice inside the pyramid cells. */
    .fk-pyramid .${BADGE_CLASS}.${PYRAMID_CLASS} {
      inset: 0 !important;

      display: grid !important;
      grid-template-columns: repeat(3, 1fr) !important;
      grid-template-rows: repeat(3, 1fr) !important;
      place-items: center !important;

      box-sizing: border-box !important;
      padding: 12% !important;
      gap: 0 !important;

      border: 1px solid #080808 !important;
      border-radius: 2px !important;

      background: var(--miplanet-die-color, #777777) !important;

      color: transparent !important;
      font-size: 0 !important;
      line-height: 0 !important;

      box-shadow:
        0 1px 2px rgba(0, 0, 0, .45),
        inset 0 0 0 1px rgba(0, 0, 0, .12) !important;

      transform: none !important;
    }

    .fk-pyramid .${BADGE_CLASS}.${PYRAMID_CLASS} span {
      display: block !important;
      width: 58% !important;
      height: 58% !important;
      min-width: 0 !important;
      min-height: 0 !important;
      border-radius: 50% !important;
      background: transparent !important;
      box-shadow: none !important;
    }

    .fk-pyramid .${BADGE_CLASS}.${PYRAMID_CLASS} span.miplanet-pip {
      background: #252525 !important;
      box-shadow:
        inset 0 0 0 1px rgba(0, 0, 0, .18) !important;
    }

    /* Scoring glow only applies to playable landing-area dice. */
    ${PLAYING_SELECTOR} .${BADGE_CLASS}.miplanet-scoring {
      box-shadow:
        0 0 4px 1px var(--miplanet-glow-color),
        0 0 11px 2px var(--miplanet-glow-color),
        0 0 16px 3px var(--miplanet-glow-soft),
        0 2px 4px rgba(0, 0, 0, .45),
        inset 0 0 0 1px rgba(0, 0, 0, .12) !important;
    }

    /* Pyramid/held dice never glow. */
    ${ALL_DICE_SELECTOR}.${SIDE_CLASS} .${BADGE_CLASS},
    ${ALL_DICE_SELECTOR}.${SIDE_CLASS} .${BADGE_CLASS}.miplanet-scoring {
      box-shadow:
        0 2px 4px rgba(0, 0, 0, .45),
        inset 0 0 0 1px rgba(0, 0, 0, .12) !important;
    }

    /* Ambient glow around the main playing dice. */
    #${BUCKET_GLOW_ID} {
      position: fixed !important;
      pointer-events: none !important;
      z-index: 40 !important;
      border-radius: 50% !important;
      opacity: .86 !important;
      background: var(--miplanet-bucket-gradient, transparent) !important;
      filter: blur(17px) !important;
      animation: miplanetBucketPulse 3.8s ease-in-out infinite alternate !important;
      transition: none !important;
      transform: translateZ(0) !important;
    }

    @keyframes miplanetBucketPulse {
      0% {
        opacity: .56;
        filter: blur(15px);
      }
      100% {
        opacity: .90;
        filter: blur(21px);
      }
    }
  `;

  document.head.appendChild(style);
  style.disabled = !enabled;   // while off, the real dice show normally

  // ------------------------------------------------------------
  // DIE IDENTIFICATION
  // ------------------------------------------------------------

  function getDieInfo(button) {
    const label = button.getAttribute('aria-label') || '';
    const match = label.match(/Die\s+(\d+)\s*,\s*([1-6])/i);

    if (!match) return null;

    return {
      id: Number(match[1]),
      value: Number(match[2]),
      button
    };
  }

  function getDice(buttons) {
    return buttons
      .map(getDieInfo)
      .filter(Boolean)
      .sort((a, b) => a.id - b.id);
  }

  // ------------------------------------------------------------
  // PLAYABLE DICE DETECTION
  // ------------------------------------------------------------

  function getPlayableDice(dice) {
    const playable = new Set();
    const counts = new Map();

    for (const die of dice) {
      if (!counts.has(die.value)) {
        counts.set(die.value, []);
      }

      counts.get(die.value).push(die);
    }

    if (dice.length === 6) {
      const values = dice
        .map(die => die.value)
        .sort((a, b) => a - b);

      const countGroups = [...counts.values()];

      const straight =
        values.join(',') === '1,2,3,4,5,6';

      const threePairs =
        countGroups.length === 3 &&
        countGroups.every(group => group.length === 2);

      const fourPlusPair =
        countGroups.length === 2 &&
        countGroups.some(group => group.length === 4) &&
        countGroups.some(group => group.length === 2);

      const twoTriples =
        countGroups.length === 2 &&
        countGroups.every(group => group.length === 3);

      if (straight || threePairs || fourPlusPair || twoTriples) {
        dice.forEach(die => playable.add(die.id));
        return playable;
      }
    }

    for (const [value, group] of counts.entries()) {
      if (value === 1 || value === 5) {
        group.forEach(die => playable.add(die.id));
      }
    }

    for (const [value, group] of counts.entries()) {
      if (
        value !== 1 &&
        value !== 5 &&
        group.length >= 3
      ) {
        group.forEach(die => playable.add(die.id));
      }
    }

    return playable;
  }

  // ------------------------------------------------------------
  // GROUP COLOR ASSIGNMENT
  // ------------------------------------------------------------

  function shuffledPalette() {
    const colors = [...GLOW_PALETTE];

    for (let i = colors.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [colors[i], colors[j]] = [colors[j], colors[i]];
    }

    return colors;
  }

  function assignGroupColors(dice, playableIds) {
    const playableValues = [
      ...new Set(
        dice
          .filter(die => playableIds.has(die.id))
          .map(die => die.value)
      )
    ];

    const missingValues = playableValues.filter(
      value => !groupGlowColors.has(value)
    );

    const colors = shuffledPalette();

    missingValues.forEach((value, index) => {
      groupGlowColors.set(
        value,
        colors[index % colors.length]
      );
    });

    currentGroupColors = playableValues
      .map(value => groupGlowColors.get(value))
      .filter(Boolean);
  }

  // ------------------------------------------------------------
  // DIE COLOR
  // ------------------------------------------------------------

  function makeMatteColor(r, g, b) {
    const factor = 0.88;

    return `rgb(${Math.round(r * factor)}, ${Math.round(g * factor)}, ${Math.round(b * factor)})`;
  }

  function getMatteDiceColor(button) {
    const die = button.querySelector('.fk-die');
    if (!die) return '#777777';

    const background = getComputedStyle(die).backgroundImage;

    const matches = [...background.matchAll(
      /rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/gi
    )];

    if (matches.length) {
      let r = 0;
      let g = 0;
      let b = 0;

      for (const match of matches) {
        r += Number(match[1]);
        g += Number(match[2]);
        b += Number(match[3]);
      }

      return makeMatteColor(
        r / matches.length,
        g / matches.length,
        b / matches.length
      );
    }

    const solid = getComputedStyle(die).backgroundColor;
    const match = solid.match(
      /rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/i
    );

    if (match) {
      return makeMatteColor(
        Number(match[1]),
        Number(match[2]),
        Number(match[3])
      );
    }

    return '#777777';
  }

  // ------------------------------------------------------------
  // ROLL DETECTION
  // ------------------------------------------------------------

  function isDieRolling(button) {
    const elements = [
      button,
      ...button.querySelectorAll('.fk-tumble, .fk-cube')
    ];

    for (const element of elements) {
      if (typeof element.getAnimations !== 'function') continue;

      for (const animation of element.getAnimations()) {
        if (animation.playState !== 'running') continue;

        if (
          animation.constructor &&
          animation.constructor.name === 'CSSTransition'
        ) {
          continue;
        }

        return true;
      }
    }

    return false;
  }

  function areAnyDiceRolling(buttons) {
    return buttons.some(isDieRolling);
  }

  // ------------------------------------------------------------
  // BADGE CREATION
  // ------------------------------------------------------------

  function createBadge(button) {
    let badge = button.querySelector(`.${BADGE_CLASS}`);

    if (!badge) {
      badge = document.createElement('div');
      badge.className = BADGE_CLASS;
      badge.setAttribute('aria-hidden', 'true');
      button.appendChild(badge);
    }

    return badge;
  }

  // Pip locations in a 3x3 grid.
  const PIP_LAYOUTS = {
    1: [4],
    2: [0, 8],
    3: [0, 4, 8],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8]
  };

  function renderPyramidDie(badge, value) {
    if (badge.dataset.mode !== 'pyramid') {
      badge.replaceChildren();

      for (let i = 0; i < 9; i++) {
        const pip = document.createElement('span');
        badge.appendChild(pip);
      }

      badge.dataset.mode = 'pyramid';
    }

    const positions = new Set(PIP_LAYOUTS[value] || []);

    [...badge.children].forEach((pip, index) => {
      pip.classList.toggle('miplanet-pip', positions.has(index));
    });

    badge.dataset.face = String(value);
  }

  // ------------------------------------------------------------
  // DIE CLASSIFICATION AND UPDATE
  // ------------------------------------------------------------

  function isSideDie(button) {
    // Held dice in the pyramid are not active scoring dice.
    return (
      Boolean(button.closest('.fk-pyramid')) ||
      !button.matches(PLAYING_SELECTOR)
    );
  }

  function updateButton(button) {
    if (!button.isConnected) return;

    const info = getDieInfo(button);
    if (!info) return;

    const inPyramid = Boolean(button.closest('.fk-pyramid'));
    const sideDie = isSideDie(button);

    button.classList.toggle(SIDE_CLASS, sideDie);

    const badge = createBadge(button);
    const dieColor = getMatteDiceColor(button);

    button.style.setProperty('--miplanet-die-color', dieColor);

    if (inPyramid) {
      badge.classList.add(PYRAMID_CLASS);
      renderPyramidDie(badge, info.value);
    } else {
      badge.classList.remove(PYRAMID_CLASS);

      if (badge.dataset.mode === 'pyramid') {
        badge.replaceChildren();
        delete badge.dataset.mode;
      }

      if (badge.textContent !== String(info.value)) {
        badge.textContent = String(info.value);
      }
    }

    const isPlayable =
      !sideDie && playableDiceIds.has(info.id);

    const glowColor = isPlayable
      ? groupGlowColors.get(info.value)
      : null;

    badge.classList.toggle(
      'miplanet-scoring',
      Boolean(glowColor) && !sideDie
    );

    if (glowColor && !sideDie) {
      badge.style.setProperty('--miplanet-glow-color', glowColor);

      const softColor = glowColor
        .replace('rgb(', 'rgba(')
        .replace(')', ', 0.46)');

      badge.style.setProperty('--miplanet-glow-soft', softColor);
    } else {
      badge.style.removeProperty('--miplanet-glow-color');
      badge.style.removeProperty('--miplanet-glow-soft');
    }
  }

  // ------------------------------------------------------------
  // CONTINUOUS BUCKET GLOW
  // ------------------------------------------------------------

  function getBucketGlowElement() {
    let glow = document.getElementById(BUCKET_GLOW_ID);

    if (!glow) {
      glow = document.createElement('div');
      glow.id = BUCKET_GLOW_ID;
      glow.setAttribute('aria-hidden', 'true');
      document.body.appendChild(glow);
    }

    return glow;
  }

  function findDiceArea(buttons) {
    for (const button of buttons) {
      let parent = button.parentElement;

      while (parent && parent !== document.body) {
        const identity = [
          parent.id || '',
          typeof parent.className === 'string' ? parent.className : ''
        ].join(' ');

        if (/(bucket|dice.?tray|dice.?area|dice.?container)/i.test(identity)) {
          return parent;
        }

        parent = parent.parentElement;
      }
    }

    let candidate = buttons[0]?.parentElement;

    while (candidate && candidate !== document.body) {
      if (buttons.every(button => candidate.contains(button))) {
        return candidate;
      }

      candidate = candidate.parentElement;
    }

    return null;
  }

  function updateBucketGlow(buttons) {
    const glow = getBucketGlowElement();

    if (!buttons.length || !currentGroupColors.length) {
      glow.style.display = 'none';
      return;
    }

    const area = findDiceArea(buttons);
    let rect;

    if (area) {
      rect = area.getBoundingClientRect();
    } else {
      const rects = buttons.map(button =>
        button.getBoundingClientRect()
      );

      const left = Math.min(...rects.map(r => r.left));
      const top = Math.min(...rects.map(r => r.top));
      const right = Math.max(...rects.map(r => r.right));
      const bottom = Math.max(...rects.map(r => r.bottom));

      rect = {
        left,
        top,
        right,
        bottom,
        width: right - left,
        height: bottom - top
      };
    }

    if (!rect || rect.width <= 0 || rect.height <= 0) {
      glow.style.display = 'none';
      return;
    }

    const padX = Math.max(35, rect.width * 0.16);
    const padY = Math.max(30, rect.height * 0.24);

    glow.style.display = 'block';
    glow.style.left = `${rect.left - padX}px`;
    glow.style.top = `${rect.top - padY}px`;
    glow.style.width = `${rect.width + padX * 2}px`;
    glow.style.height = `${rect.height + padY * 2}px`;

    const colors = currentGroupColors.slice(0, 6);

    const positions = [
      '15% 45%',
      '50% 15%',
      '85% 45%',
      '50% 85%',
      '25% 75%',
      '75% 25%'
    ];

    const stops = colors.map((color, index) => {
      return `radial-gradient(ellipse at ${positions[index]}, ${color.replace('rgb(', 'rgba(').replace(')', ', 0.40)')} 0%, transparent 58%)`;
    });

    glow.style.setProperty(
      '--miplanet-bucket-gradient',
      stops.join(',')
    );
  }

  // ------------------------------------------------------------
  // ROLL APPEARANCE
  // ------------------------------------------------------------

  function scheduleSettle() {
    if (settleTimer !== null) {
      clearTimeout(settleTimer);
    }

    settleTimer = setTimeout(() => {
      settleTimer = null;
      if (!active) return;

      const buttons = [
        ...document.querySelectorAll(PLAYING_SELECTOR)
      ];

      if (areAnyDiceRolling(buttons)) return;

      rollInProgress = false;

      buttons.forEach(button => {
        button.classList.add(SETTLED_CLASS);
        updateButton(button);
      });
    }, 220);
  }

  function updateRollAppearance(buttons) {
    const rolling = areAnyDiceRolling(buttons);

    if (rolling) {
      rollInProgress = true;

      if (settleTimer !== null) {
        clearTimeout(settleTimer);
        settleTimer = null;
      }

      buttons.forEach(button => {
        button.classList.remove(SETTLED_CLASS);
      });

      return;
    }

    if (rollInProgress && settleTimer === null) {
      scheduleSettle();
      return;
    }

    if (!rollInProgress) {
      buttons.forEach(button => {
        button.classList.add(SETTLED_CLASS);
      });
    }
  }

  // ------------------------------------------------------------
  // MAIN REFRESH
  // ------------------------------------------------------------

  function refresh() {
    if (!active || !enabled) return;

    const allButtons = [
      ...document.querySelectorAll(ALL_DICE_SELECTOR)
    ];

    const playingButtons = allButtons.filter(button =>
      button.matches(PLAYING_SELECTOR)
    );

    if (!allButtons.length) {
      const oldGlow = document.getElementById(BUCKET_GLOW_ID);
      if (oldGlow) oldGlow.style.display = 'none';
      return;
    }

    const dice = getDice(playingButtons);

    playableDiceIds = getPlayableDice(dice);
    assignGroupColors(dice, playableDiceIds);

    updateRollAppearance(playingButtons);

    // Normal numerical overlays plus pyramid miniature dice.
    allButtons.forEach(updateButton);

    updateBucketGlow(playingButtons);
  }

  function scheduleRefresh() {
    if (refreshQueued) return;

    refreshQueued = true;

    requestAnimationFrame(() => {
      refreshQueued = false;
      refresh();
    });
  }

  // ------------------------------------------------------------
  // GAME HUB TOGGLE
  // ------------------------------------------------------------

  function clearOverlays() {
    document.querySelectorAll(ALL_DICE_SELECTOR).forEach(button => {
      button.querySelector(`.${BADGE_CLASS}`)?.remove();
      button.classList.remove(SETTLED_CLASS, SIDE_CLASS);
      button.style.removeProperty('--miplanet-die-color');
    });
    document.getElementById(BUCKET_GLOW_ID)?.remove();
    if (settleTimer !== null) {
      clearTimeout(settleTimer);
      settleTimer = null;
    }
    playableDiceIds.clear();
    currentGroupColors = [];
    rollInProgress = false;
  }

  function setEnabled(value) {
    enabled = value;
    window.__miplanetNumericalOverlaysEnabled = enabled;
    localStorage.setItem(ENABLED_KEY, enabled ? 'on' : 'off');
    style.disabled = !enabled;
    if (enabled) scheduleRefresh();
    else clearOverlays();
    syncOverlayButton();
  }

  // ------------------------------------------------------------
  // "Numerical Overlays" button in the Game Window bar (Farkle tab only)
  // ------------------------------------------------------------

  HubBar.injectStyle();
  const overlayButton = HubBar.button(
    'tm-farkle-numerical',
    'tm-hubbtn-overlay',
    'Numerical Overlays',
    'Toggle Farkle Numerical Overlays',
    () => setEnabled(!enabled)
  );

  function syncOverlayButton() {
    HubBar.mount('Farkle', [overlayButton]);
    if (overlayButton.classList.contains('is-on') !== enabled) overlayButton.classList.toggle('is-on', enabled);
    overlayButton.setAttribute('aria-pressed', String(enabled));
  }

  const buttonInterval = setInterval(syncOverlayButton, 300);
  syncOverlayButton();

  function onOverlayToggle(event) {
    const wanted = event.detail?.enabled !== false;
    if (wanted !== enabled) {
      setEnabled(wanted);
      return;
    }
    if (event.detail?.enabled === false) {
      document.querySelectorAll(ALL_DICE_SELECTOR).forEach(button => {
        button.querySelector(`.${BADGE_CLASS}`)?.remove();
        button.classList.remove(SETTLED_CLASS, SIDE_CLASS);
        button.style.removeProperty('--miplanet-die-color');
      });

      document.getElementById(BUCKET_GLOW_ID)?.remove();

      if (settleTimer !== null) {
        clearTimeout(settleTimer);
        settleTimer = null;
      }

      playableDiceIds.clear();
      currentGroupColors = [];
      rollInProgress = false;
      return;
    }

    scheduleRefresh();
  }

  window.addEventListener(
    'miplanet:numerical-overlays-change',
    onOverlayToggle
  );

  // ------------------------------------------------------------
  // MUTATION OBSERVER
  // ------------------------------------------------------------

  observer = new MutationObserver(mutations => {
    for (const mutation of mutations) {
      if (
        mutation.target instanceof Element &&
        mutation.target.closest(`.${BADGE_CLASS}`)
      ) {
        continue;
      }

      if (
        mutation.target instanceof Element &&
        mutation.target.id === BUCKET_GLOW_ID
      ) {
        continue;
      }

      scheduleRefresh();
      break;
    }
  });

  observer.observe(document.documentElement, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: [
      'aria-label',
      'aria-pressed',
      'data-selected',
      'class',
      'style'
    ]
  });

  // ------------------------------------------------------------
  // START
  // ------------------------------------------------------------

  refresh();
  interval = setInterval(refresh, 50);

  // ------------------------------------------------------------
  // CLEANUP
  // ------------------------------------------------------------

  window._miplanetFarkleCleanup = () => {
    active = false;
    clearInterval(buttonInterval);
    overlayButton.remove();

    if (interval !== null) {
      clearInterval(interval);
    }

    if (settleTimer !== null) {
      clearTimeout(settleTimer);
    }

    if (observer) {
      observer.disconnect();
    }

    window.removeEventListener(
      'miplanet:numerical-overlays-change',
      onOverlayToggle
    );

    document.getElementById(STYLE_ID)?.remove();
    document.getElementById(BUCKET_GLOW_ID)?.remove();

    document.querySelectorAll(ALL_DICE_SELECTOR).forEach(button => {
      button.querySelector(`.${BADGE_CLASS}`)?.remove();
      button.classList.remove(SETTLED_CLASS, SIDE_CLASS);
      button.style.removeProperty('--miplanet-die-color');
    });

    groupGlowColors.clear();
    playableDiceIds.clear();
    currentGroupColors = [];

    delete window._miplanetFarkleCleanup;
  };

  console.log(`MiPlanet Farkle Numerical Glow v${VERSION} loaded.`);
})();
}

// ===== 2. Bingo =====
function akBingo() {
(function () {
  'use strict';
  if (window.__bingoAutoBuy) { window.__bingoAutoBuy.destroy(); }

  // ------------------------------------------------------------
  // GAME HUB TOP-BAR BUTTONS (v2)
  // Each game gets its own fixed slot in the Game Window top bar, left of "−".
  // Slots are never moved once placed, and which slot shows is decided by CSS
  // straight from the selected game tab, so tab switches are instant.
  // ------------------------------------------------------------
  const HubBar = HX_HUBBAR; // one shared copy for every game

  // ---------- settings ----------
  const TICKETS = '10';                                   // the dropdown choice to select
  const BUY_TEXT = /^(purchase|buy)\b/i;                  // text on the purchase button
  const CONFIRM_TEXT = /^(confirm|yes|ok|buy|purchase)\b/i; // confirm pop-up, if any
  const BACK_TEXT = /^back to bingo\b/i;                  // button that closes the results screen
  const RESULTS_TEXT = /(round complete|your bingo result|bingo results?)/i; // results screen wording
  const CLOSE_TEXT = /^(close|×|✕|x|ok|continue|done)$/i;   // other ways to close that screen
  const CLOSE_RESULTS_WHEN_OFF = false;   // true = close the results screen even while Auto is off
  const CHECK_EVERY_MS = 1000;
  const WAIT_AFTER_CLICK_MS = 4000;       // time to let the game react to a purchase

  // ---------- state ----------
  let on = localStorage.getItem('bingoAutoBuy') === 'on';
  let boughtThisRound = false;   // set after a buy; cleared when the round changes
  let busyUntil = 0;
  let lastRoundKey = null;
  let buyWasVisible = false;
  const pending = new Set();     // timers to cancel on Stop
  const MAX_TICKETS = Number(TICKETS);
  let maxTry = MAX_TICKETS;      // highest count to try; drops by one each time the game refuses a purchase
  let pendingBuy = null;         // { count } while a purchase is waiting for the game's answer
  let lastBalance = null;        // credits, from the game's own replies

  function later(fn, ms) {
    const id = setTimeout(() => { pending.delete(id); fn(); }, ms);
    pending.add(id);
  }

  function setOn(value) {
    on = value;
    localStorage.setItem('bingoAutoBuy', on ? 'on' : 'off');
    boughtThisRound = false;
    busyUntil = 0;
    maxTry = MAX_TICKETS;
    pendingBuy = null;
    if (!on) { for (const id of pending) clearTimeout(id); pending.clear(); }
    render();
    say(on ? 'Watching for the next round…' : 'Stopped.');
  }

  // ---------- Auto / Stop in the Game Window bar (Bingo tab only) ----------
  const hubButtons = HubBar.autoStop('tm-bingo', 'Bingo',
    () => { if (!on) setOn(true); },
    () => {
      setOn(false);
      HubBar.popup('Auto-Bingo Stopped');
    });

  // ---------- backup on-screen button (only shown if the Game Window bar isn't there) ----------
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;right:12px;bottom:90px;z-index:2147483647;font:13px system-ui,sans-serif;' +
    'background:#1b1f2a;color:#fff;border-radius:10px;padding:8px 10px;box-shadow:0 4px 14px #0006;min-width:170px';
  const btn = document.createElement('button');
  btn.style.cssText = 'width:100%;border:0;border-radius:7px;padding:8px;font-weight:700;cursor:pointer;color:#fff';
  const status = document.createElement('div');
  status.style.cssText = 'margin-top:6px;font-size:11px;opacity:.85;max-width:190px';
  box.append(btn, status);
  document.body.append(box);
  ['pointerdown', 'click', 'keydown'].forEach(t => box.addEventListener(t, e => e.stopPropagation()));
  btn.onclick = () => setOn(!on);

  function render() {
    btn.textContent = on ? 'Bingo auto-buy: ON' : 'Bingo auto-buy: OFF';
    btn.style.background = on ? '#2e9e4f' : '#a33';
    const bingoOpen = HubBar.selected('Bingo');
    hubButtons.sync(on);
    box.style.display = HubBar.bar() || !bingoOpen ? 'none' : '';
  }
  let lastSay = '';
  function say(msg) {
    status.textContent = msg;
    if (msg !== lastSay) console.log('[bingo auto-buy]', msg);
    lastSay = msg;
  }
  render();

  // ---------- listen to the game's own bingo traffic ----------
  // Tells us when a round changes and when a ticket purchase went through.
  let wrappedApi = null, originalApi = null;
  function hookApi() {
    const current = window.miPlanetGamesApi;
    if (typeof current !== 'function' || current === wrappedApi) return;
    originalApi = current;
    wrappedApi = async function (path, body, ...rest) {
      let result;
      try {
        result = await originalApi.call(this, path, body, ...rest);
      } catch (err) {
        if (path === '/bingo') { try { buyFailed(err); } catch (e) { /* never break the game */ } }
        throw err;
      }
      try {
        if (result && Number.isFinite(result.balance)) lastBalance = result.balance;
        const round = result && result.round;
        if (round) {
          const key = round.id ?? round.number ?? round.roundId ?? round.startsAt ?? round.startedAt ?? null;
          if (key != null && key !== lastRoundKey) {
            if (lastRoundKey != null) { boughtThisRound = false; maxTry = MAX_TICKETS; if (on) say('New round – buying again.'); }
            lastRoundKey = key;
          }
        }
        if (path === '/bingo' && result && result.cards && result.cards.length) {
          boughtThisRound = true;
          pendingBuy = null;
          maxTry = MAX_TICKETS;
          if (on) say('Bought tickets (' + result.cards.length + ' cards). ' + new Date().toLocaleTimeString());
        }
      } catch (e) { /* never break the game */ }
      return result;
    };
    window.miPlanetGamesApi = wrappedApi;
  }

  // ---------- helpers that look inside the Bingo game frame only ----------
  function gameDoc() {
    if (!HubBar.selected('Bingo')) return null;   // never touch other games or the shop
    const frame = document.querySelector('#mp-game-hub .mp-hub-stage iframe');
    try { return frame && !frame.hidden ? frame.contentDocument : null; } catch (e) { return null; }
  }
  function visible(el) {
    if (!el || el.disabled || el.getAttribute('aria-disabled') === 'true') return false;
    const r = el.getBoundingClientRect();
    const st = el.ownerDocument.defaultView.getComputedStyle(el);
    return r.width > 0 && r.height > 0 && st.visibility !== 'hidden' && st.display !== 'none';
  }
  function find(selector, test, root) {
    root = root || gameDoc();
    if (!root) return null;
    for (const el of root.querySelectorAll(selector)) if (visible(el) && test(el)) return el;
    return null;
  }
  const text = el => (el.textContent || el.value || el.getAttribute('aria-label') || '').trim();
  const BUTTONS = 'button,[role="button"],input[type="button"],input[type="submit"]';
  const findBuy = () => find(BUTTONS, el => BUY_TEXT.test(text(el)));

  // Close the "round complete / your bingo result" screen. Never opens "See round results".
  function closeResults() {
    const back = find(BUTTONS, el => BACK_TEXT.test(text(el)));
    if (back) { back.click(); return true; }
    const doc = gameDoc();
    if (!doc) return false;
    for (const el of doc.querySelectorAll('[role="dialog"],[role="alertdialog"],dialog,section,div')) {
      if (!visible(el) || !RESULTS_TEXT.test(el.textContent || '')) continue;
      if (el.textContent.length > 600) continue;          // only the results card itself, not the whole page
      const close = find(BUTTONS, b => CLOSE_TEXT.test(text(b)) || /close/i.test(b.getAttribute('aria-label') || ''), el);
      if (close) { close.click(); return true; }
    }
    return false;
  }

  // The ticket dropdown: [{ count, cost, disabled }] from options like "7 · 350 credits".
  function ticketOptions() {
    const doc = gameDoc();
    const sel = doc && (doc.querySelector('#quantity') || [...doc.querySelectorAll('select')].find(s => [...s.options].some(o => o.value === TICKETS)));
    if (!sel) return null;
    return [...sel.options].map(o => {
      const count = parseInt(o.value, 10);
      const m = o.text.replace(/[,.\s](?=\d{3}\b)/g, '').match(/(\d+)\s*credits?/i);
      return { count, cost: m ? Number(m[1]) : null, disabled: o.disabled };
    }).filter(o => Number.isFinite(o.count) && o.count > 0);
  }
  function currentBalance() {
    const el = gameDoc()?.querySelector('#balance');
    const digits = el ? el.textContent.replace(/[^0-9]/g, '') : '';
    if (digits) return Number(digits);
    return Number.isFinite(lastBalance) ? lastBalance : null;
  }
  // Most tickets (up to 10, and no more than the last refused count minus one) that you can pay for.
  function chooseCount() {
    const opts = ticketOptions();
    if (!opts) return maxTry;
    const balance = currentBalance();
    const ok = opts.filter(o => o.count <= maxTry && !o.disabled && (balance == null || o.cost == null || o.cost <= balance));
    return ok.length ? Math.max(...ok.map(o => o.count)) : 0;
  }
  // The game says the daily ticket allowance is used up.
  function limitReached() {
    const doc = gameDoc();
    if (!doc) return false;
    const buyBtn = doc.querySelector('#buy');
    if (buyBtn && /limit reached/i.test(buyBtn.textContent || '')) return true;
    const opts = ticketOptions();
    const allowance = doc.querySelector('#bingoAllowance')?.textContent || '';
    return !!opts && opts.length > 0 && opts.every(o => o.disabled) && /^\s*0 of/.test(allowance);
  }
  function selectedCount() {
    const doc = gameDoc();
    const sel = doc && doc.querySelector('#quantity');
    return sel ? Number(sel.value) : null;
  }
  // Stop by itself and say why.
  function autoStop(reason) {
    setOn(false);
    say('Stopped: ' + reason + '.');
    HubBar.popup('Auto-Bingo Stopped · ' + reason);
  }
  // The game refused a purchase.
  function buyFailed(err) {
    if (!on || !pendingBuy) return;
    const attempt = pendingBuy;
    pendingBuy = null;
    const message = String(err && err.message || '');
    if (err && (err.status === 428 || err.status === 429)) {   // Play Check or "please wait": same count again shortly
      busyUntil = Date.now() + 3000;
      say('The game asked to wait – trying again shortly.');
      return;
    }
    if (/limit/i.test(message) && !/credit/i.test(message)) { autoStop('daily ticket limit reached'); return; }
    if (err && (err.rejected || err.status === 402 || /credit|afford|enough|balance|fund/i.test(message))) {
      maxTry = Math.min(maxTry, attempt.count - 1);
      if (maxTry < 1) { autoStop('not enough credits for a ticket'); return; }
      busyUntil = Date.now() + 1200;
      say('Could not buy ' + attempt.count + ' – trying ' + maxTry + '.');
      return;
    }
    busyUntil = Date.now() + 3000;                              // connection problem: try again
    say('Purchase did not go through – trying again.');
  }

  function pickCount(n) {
    const want = String(n);
    // 1) A normal <select> dropdown that has this option.
    const matches = o => !o.disabled && (o.value === want || o.text.trim() === want || o.text.trim().startsWith(want + ' '));
    const sel = find('select', s => [...s.options].some(matches));
    if (sel) {
      const opt = [...sel.options].find(matches);
      if (sel.value !== opt.value) {
        const setter = Object.getOwnPropertyDescriptor(sel.ownerDocument.defaultView.HTMLSelectElement.prototype, 'value').set;
        setter.call(sel, opt.value);
        sel.dispatchEvent(new Event('input', { bubbles: true }));
        sel.dispatchEvent(new Event('change', { bubbles: true }));
      }
      return true;
    }
    // 2) A custom dropdown: an already-open list with this choice.
    const option = find('[role="option"],li,button', el => text(el) === want || text(el).startsWith(want + ' ticket'));
    if (option) { option.click(); return true; }
    // 3) A closed custom dropdown: open it; the next check picks the count.
    const opener = find('[aria-haspopup],[role="combobox"],[role="listbox"]', () => true);
    if (opener) { opener.click(); return false; }
    return false;
  }

  function tick() {
    hookApi();
    render();
    if (!on && !CLOSE_RESULTS_WHEN_OFF) return;
    if (!gameDoc()) { if (on) say('Open the Bingo tab to keep buying.'); return; }

    // When the purchase button disappears (round running) and comes back (next round's
    // sales), re-arm even if the round info didn't change. Checked every second, even while busy.
    let buy = findBuy();
    if (on && buy && !buyWasVisible && boughtThisRound) { boughtThisRound = false; say('Round over – buying for the next one.'); }
    buyWasVisible = !!buy;

    if (Date.now() < busyUntil) return;

    // Results screen in the way? Close it first.
    if (closeResults()) {
      busyUntil = Date.now() + 800;
      if (on) say('Closed the round results.');
      return;
    }
    if (!on) return;
    buy = findBuy();

    if (boughtThisRound) return;   // already have tickets for this round
    if (pendingBuy) return;        // waiting for the game's answer
    if (limitReached()) { autoStop('daily ticket limit reached'); return; }
    if (!buy) { say('Waiting for ticket sales to open…'); return; }

    const count = chooseCount();
    if (count < 1) { autoStop('not enough credits for a ticket'); return; }

    if (!pickCount(count)) { busyUntil = Date.now() + 600; return; }  // give the dropdown a moment

    busyUntil = Date.now() + WAIT_AFTER_CLICK_MS;
    later(() => {
      if (!on) return;
      const b = findBuy();
      if (!b) return;
      const shown = selectedCount();
      if (shown != null && shown !== count) { busyUntil = 0; return; }   // dropdown changed: pick again next check
      const attempt = { count };
      pendingBuy = attempt;
      b.click();
      say('Clicked purchase for ' + count + (count === 1 ? ' ticket…' : ' tickets…'));
      // If the game shows a confirm box, press it.
      later(() => {
        if (!on) return;
        const c = find('[role="dialog"] button,[role="alertdialog"] button,dialog button', el => CONFIRM_TEXT.test(text(el)));
        if (c && c !== b) c.click();
      }, 700);
      // If the game's traffic didn't tell us, assume it worked so we never double-buy;
      // the next round re-arms us.
      later(() => {
        if (on && pendingBuy === attempt && !boughtThisRound) {
          pendingBuy = null;
          boughtThisRound = true;
          say('Purchase sent. Waiting for this round to end…');
        }
      }, 8000);
    }, 350);
  }

  const timer = setInterval(() => { try { tick(); } catch (e) { console.warn('[bingo auto-buy]', e); } }, CHECK_EVERY_MS);

  window.__bingoAutoBuy = {
    destroy() {
      clearInterval(timer);
      for (const id of pending) clearTimeout(id);
      box.remove();
      document.getElementById('tm-bingo-auto')?.remove();
      document.getElementById('tm-bingo-stop')?.remove();
      if (wrappedApi && window.miPlanetGamesApi === wrappedApi) window.miPlanetGamesApi = originalApi;
    }
  };
})();
}

// ===== 3. Room Copier (copy a whole room in Edit mode, paste it into another room) =====
function akRoomCopier() {
/* MiPlanet Room Copier — runs inside the game page.
 * Copy:  reads the room you are looking at (each item's type, x, y, rotation,
 *        depth and stacking, plus floor, walls and colours) and keeps it in
 *        this browser until you copy another room.
 * Paste: in Edit mode, builds the copied items in the editor at the same
 *        spots, skipping items you don't have free in your inventory.
 *        Nothing is saved until you press the game's Save; Cancel undoes it.
 * Uses only the game's public functions (the main game code is private).
 */
(() => {
  if (window.__mpRoomCopier) return;
  window.__mpRoomCopier = true;

  const KEY = 'mpRoomCopier.v1';
  const BASE_KEYS = new Set(['coordinates', 'spawn', 'floor', 'walls', 'items']);
  const loadCopy = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; } };
  const saveCopy = (d) => localStorage.setItem(KEY, JSON.stringify(d));
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() :
    'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); }));
  const nice = t => (typeof inventoryCatalog !== 'undefined' && inventoryCatalog[t]?.name) || t.replace(/-/g, ' ');
  const listItems = items => {
    const c = {};
    for (const i of items) { const t = i.type || i; c[t] = (c[t] || 0) + 1; }
    return Object.entries(c).sort((a, b) => b[1] - a[1]).map(([t, n]) => n + ' × ' + nice(t)).join('\n');
  };
  const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');

  // ----- What the game's server says about pasted items --------------------
  // Each placed item needs a server confirmation before Save. After a paste,
  // the replies are counted and any refusal is shown with the server's own
  // reason (and logged in the console), so a failed Save can be explained.
  const watch = { active: false, ids: new Set(), ok: 0, failed: [], saveError: '' };
  const note = (...a) => { try { console.info('[AK-47 Plugin] Room Copier:', ...a); } catch {} };
  const reasonOf = (j, status) => (j && (j.error || j.message || j.reason)) || ('HTTP ' + status);
  if (!window.__mpRoomCopierFetch) {
    window.__mpRoomCopierFetch = true;
    const origFetch = window.fetch;
    window.fetch = function (input, init) {
      const url = typeof input === 'string' ? input : (input && input.url) || '';
      const p = origFetch.apply(this, arguments);
      if (watch.active && /\/api\/(room\/placement|save)(\?|$)/.test(url)) {
        p.then((res) => {
          let body = {};
          try { body = JSON.parse((init && init.body) || '{}'); } catch {}
          res.clone().json().catch(() => ({})).then((j) => {
            if (/placement/.test(url)) {
              const item = body.item || {};
              if (!watch.ids.has(item.id)) return;
              if (res.ok && j && j.receipt) watch.ok++;
              else { watch.failed.push({ type: item.type, reason: reasonOf(j, res.status) }); note('not confirmed:', item.type, res.status, reasonOf(j, res.status)); }
              showProgress();
            } else if (!res.ok) {
              watch.saveError = reasonOf(j, res.status);
              note('save refused:', res.status, watch.saveError, '| confirmed', watch.ok, 'of', watch.ids.size, 'pasted items');
              showProgress(true);
            }
          });
        }, () => {});
      }
      return p;
    };
  }
  let progressTimer = 0;
  function showProgress(afterSave) {
    clearTimeout(progressTimer);
    progressTimer = setTimeout(() => {
      const total = watch.ids.size;
      if (!total) return;
      let text = 'Confirming pasted items with the game: ' + watch.ok + ' of ' + total + '.';
      if (watch.failed.length) {
        const reasons = {};
        for (const f of watch.failed) (reasons[f.reason] = reasons[f.reason] || []).push(f.type);
        text += '\n\nNot confirmed (' + watch.failed.length + '):\n' +
          Object.entries(reasons).map(([r, ts]) => '• ' + r + '\n' + listItems(ts)).join('\n');
      } else if (watch.ok >= total) text += ' All done: press SAVE.';
      if (afterSave && watch.saveError) text += '\n\nSave refused: ' + watch.saveError;
      say2(text, Boolean(watch.failed.length || (afterSave && watch.saveError)));
    }, afterSave ? 50 : 400);
  }

  // ----- copied from the game's private code (unchanged) -----
  function savedFurnitureOffset(type) {
 const item = HOME_COLLECTION[type];
 if (!item?.originalLayoutWidth) return null;
 if(item.originalFloorPivot)return {
  x:(item.originalLayoutWidth*item.originalFloorPivot[0]-item.width*item.floorPivot[0])*currentRoomScaleFactor,
  y:(item.originalLayoutHeight*item.originalFloorPivot[1]-item.height*item.floorPivot[1])*currentRoomScaleFactor
 };
 const delta = (item.originalLayoutWidth - item.width) * currentRoomScaleFactor;
 const heightDelta=item.originalLayoutHeight?(item.originalLayoutHeight-item.height)*currentRoomScaleFactor:delta;
 return {x:delta * item.floorPivot[0], y:heightDelta * item.floorPivot[1]};
}
function adjustStarterSurfacePositions(items, nodes, spanWidth, spanHeight, saving) {
 if (!items.some(item => item.parent)) return items;
 const byId = new Map(items.map(item => [item.id, item]));
 const scaleOf = item => {
  const art = HOME_COLLECTION[item.type];
  return (item.type.startsWith('first-flat-') || item.type.startsWith('victorian-')) && art?.originalLayoutWidth ? art.width / art.originalLayoutWidth : 1;
 };
 if (!items.some(item => item.parent && byId.has(item.parent) && scaleOf(byId.get(item.parent)) !== 1)) return items;

 const anchors = new Map(), offsets = new Map();
 function anchor(item) {
  if (anchors.has(item.id)) return anchors.get(item.id);
  const node = nodes.get(item.id), art = HOME_COLLECTION[item.type];
  const pivot = art?.floorPivots?.[item.rotation] || art?.floorPivot || [.5, 1];
  const offset = savedFurnitureOffset(item.type);
  const value = {
   x:item.x + ((offset?.x || 0) + parseFloat(node.style.width) * pivot[0]) / spanWidth,
   y:item.y + ((offset?.y || 0) + parseFloat(node.style.height) * pivot[1]) / spanHeight
  };
  anchors.set(item.id, value);
  return value;
 }
 function placementOffset(item) {
  if (offsets.has(item.id)) return offsets.get(item.id);
  const value = {x:0, y:0};
  offsets.set(item.id, value);
  const parent = byId.get(item.parent);
  if (!parent) return value;
  const inherited = placementOffset(parent);
  value.x = inherited.x;
  value.y = inherited.y;
  const scale = scaleOf(parent);
  if (scale !== 1) {
   const childAnchor = anchor(item), parentAnchor = anchor(parent);
   const delta = (saving ? 1 / scale : scale) - 1;
   value.x += delta * (childAnchor.x - parentAnchor.x);
   value.y += delta * (childAnchor.y - parentAnchor.y);
  }
  return value;
 }
 return items.map(item => {
  const delta = placementOffset(item);
  return delta.x || delta.y ? {...item, x:item.x+delta.x, y:item.y+delta.y} : item;
 });
}

  // -----------------------------------------------------------

  const isEditing = () => { try { return editMode === true; } catch { return false; } };
  function ready() {
    try {
      return typeof furnitureLayer !== 'undefined' && typeof getRenderedRoomRect === 'function' &&
        typeof addFourViewFurniture === 'function' && typeof getFurnitureCatalogType === 'function';
    } catch { return false; }
  }
  const colours = () => { try { return window.MiPlanetRoomColours?.get() || {}; } catch { return {}; } };
  const furnitureNodes = () => [...furnitureLayer.querySelectorAll('.furniture')];
  function countTypes(nodes) {
    const c = Object.create(null);
    for (const n of nodes) { const t = getFurnitureCatalogType(n); c[t] = (c[t] || 0) + 1; }
    return c;
  }
  function roomLimitInfo(domCount) {
    // The game shows "Room items: X / Y"; Y is this room's limit.
    const m = (document.getElementById('room-item-count-used')?.textContent || '').match(/(\d+)\s*\/\s*(\d+)/);
    const limit = m ? +m[2] : 150, used = m ? +m[1] : domCount;
    return { limit, reserved: Math.max(0, used - domCount) };
  }

  // ----- COPY: same as the game's own save format -----
  function readLayout() {
    const rect = getRenderedRoomRect();
    const furniture = furnitureNodes();
    const ids = new Map(furniture.map(i => [i.id, i.id.startsWith('mp-item-') ? i.id : 'mp-item-' + uuid()]));
    const nodes = new Map(furniture.map(i => [ids.get(i.id), i]));
    const items = furniture.map(i => {
      const type = getFurnitureCatalogType(i), offset = savedFurnitureOffset(type);
      return {
        id: ids.get(i.id), type,
        x: (parseFloat(i.style.left) - rect.left - (offset?.x || 0)) / rect.width,
        y: (parseFloat(i.style.top) - rect.top - (offset?.y || 0)) / rect.height,
        rotation: Number(i.dataset.rotation || 0),
        depth: getFurnitureDepthLevel(i),
        parent: ids.get(i.dataset.surfaceParent) || null,
        surface: i.dataset.placeOnSurface === 'true'
      };
    });
    return {
      coordinates: 'room-v1', floor: floorImage.dataset.design, walls: wallImage.dataset.design, ...colours(),
      items: adjustStarterSurfacePositions(items, nodes, rect.width, rect.height, true)
    };
  }

  function copyRoom() {
    if (!ready()) return say2('The game is still loading. Try again in a moment.', true);
    let layout;
    try { layout = readLayout(); } catch (e) { return say2('Copy failed: ' + e.message, true); }
    if (!layout.items.length) return say2('This room has no items to copy.', true);
    const name = document.querySelector('#room-panel-title, .room-title')?.textContent?.trim() || 'room';
    saveCopy({ format: 'mp-room-copier', version: 2, copiedAt: Date.now(), fromName: name, layout });
    say2('Copied ' + plural(layout.items.length, 'item') + ':\n' + listItems(layout.items) +
      '\n\nGo to the other room, press Edit, then Paste.');
  }

  // ----- PASTE: rebuild items the way the game's room loader does -----
  function createItem(d) {
    const ctors = {
      'eball': addEBall, 'square-glass-table': addSquareGlassTable, 'tudor-side-table': addTudorSideTable,
      'golden-lava-lamp': addGoldenLavaLamp, 'glass-fireplace': addGlassFireplace, 'dance-floor': addDanceFloor,
      'blue-fall': addBlueFall, 'fusion-fire': addFusionFire
    };
    if (ctors[d.type]) return ctors[d.type](0, 0, true);
    if (d.type.startsWith('modern-coffee-table-')) return addModernCoffeeTable(d.type.endsWith('white') ? 'white' : 'black', 0, 0, true);
    return addFourViewFurniture(d.type, 0, 0, d.rotation, true);
  }

  function buildItems(list, replace) {
    const rect = getRenderedRoomRect();
    const old = furnitureNodes();
    const created = [], map = new Map();
    const prevSelect = typeof selectFurniture === 'function' ? selectFurniture : null;
    try { if (prevSelect) selectFurniture = () => {}; } catch {}
    try {
      for (const d of list) { const i = createItem(d); i.id = d.id; created.push(i); map.set(d.id, i); }
      for (const [i, w, h] of created.map(i => [i, i.offsetWidth, i.offsetHeight])) {
        if (!i.dataset.roomBaseWidth) { i.dataset.roomBaseWidth = w; i.dataset.roomBaseHeight = h; }
      }
      for (const i of created) prepareFurnitureForCurrentRoomScale(i);
      for (const i of created) {
        switch (getFurnitureCatalogType(i)) {
          case 'eball': setEballFrame(i.querySelector('.eball-image'), currentEballFrame); break;
          case 'dance-floor': setDanceFloorFrame(i.querySelector('.dance-floor-image'), currentDanceFloorFrame); break;
          case 'golden-lava-lamp': setLavaLampFrame(i.querySelector('.golden-lava-lamp-image'), currentLavaLampFrame); break;
          case 'glass-fireplace': setGlassFireplaceFrame(i.querySelector('.glass-fireplace-fire'), currentGlassFireplaceFrame); break;
        }
      }
    } catch (e) {
      for (const i of created) { try { unregisterFurnitureRuntime(i); } catch {} i.remove(); }
      throw e;
    } finally { try { if (prevSelect) selectFurniture = prevSelect; } catch {} }

    if (replace) for (const i of old) { try { unregisterFurnitureRuntime(i); } catch {} i.remove(); }

    const restored = adjustStarterSurfacePositions(list, map, rect.width, rect.height, false);
    for (const d of restored) {
      const i = map.get(d.id), offset = savedFurnitureOffset(d.type);
      i.style.left = (rect.left + d.x * rect.width + (offset?.x || 0)) + 'px';
      i.style.top = (rect.top + d.y * rect.height + (offset?.y || 0)) + 'px';
      i.dataset.rotation = d.rotation;
      i.dataset.placeOnSurface = String(!!d.surface);
      i.dataset.depth = String(Number.isInteger(d.depth) ? Math.max(-10, Math.min(10, d.depth)) : 0);
      if (HOME_COLLECTION[d.type]?.wallDrop) {
        const mount = fitWallMount(i, parseFloat(i.style.left));
        if (mount) { i.style.left = mount.x + 'px'; i.style.top = mount.y + 'px'; i.dataset.placeOnSurface = 'false'; }
      }
      try { applyFurnitureItemState(i, d); } catch {}
      delete i.dataset.doorRoom; // door links aren't copied between rooms
      if (i.querySelector('.four-view-furniture-image')) updateFourViewFurnitureRotation(i);
      else if (d.type.startsWith('modern-coffee-table-')) updateModernCoffeeTableRotation(i);
      else if (d.type === 'fusion-fire') resetFusionFireVisual(i, currentFusionFireFrame, d.rotation);
      else if (d.type === 'blue-fall') setBlueFallFrame(i.querySelector('.blue-fall-image'), currentBlueFallFrame, d.rotation);
      registerFurnitureRuntime(i, false);
      invalidateFurnitureGeometry(i);
    }
    for (const d of list) if (d.parent && map.has(d.parent)) attachToSurface(map.get(d.id), map.get(d.parent), true);
  }

  function paste(mode) {
    const data = loadCopy();
    if (!data) return say2('Nothing copied yet. Go to a room and press Copy room first.', true);
    if (!ready()) return say2('The game is still loading. Try again in a moment.', true);
    if (!isEditing()) return say2('Open Edit mode first, then press Paste.', true);
    if (document.getElementById('save-edit-button')?.disabled) return say2('Wait for the pad to finish saving.', true);
    try { if (typeof finishFurnitureDrag === 'function') finishFurnitureDrag(); } catch {}
    try { if (playerState?.seatedOn) standUpFromSeat(); } catch {}

    // What you can still place: the editor's inventory, plus whatever this paste removes.
    try { window.refreshMiPlanetVisibleInventory?.(); } catch {}
    const current = furnitureNodes();
    const avail = Object.assign(Object.create(null), ownedInventory);
    if (mode === 'replace') for (const [t, n] of Object.entries(countTypes(current))) avail[t] = (avail[t] || 0) + n;
    const keepCount = mode === 'add' ? current.length : 0;
    const { limit, reserved } = roomLimitInfo(current.length);
    const space = Math.max(0, limit - reserved);

    const idMap = new Map(), skipped = {};
    let notOwned = 0, full = 0, used = keepCount;
    for (const it of data.layout.items) {
      if (!((avail[it.type] || 0) > 0)) { notOwned++; skipped[it.type] = (skipped[it.type] || 0) + 1; continue; }
      if (used >= space) { full++; skipped[it.type] = (skipped[it.type] || 0) + 1; continue; }
      avail[it.type]--; used++;
      idMap.set(it.id, 'mp-item-' + uuid());
    }
    const list = data.layout.items.filter(i => idMap.has(i.id)).map(i => ({
      ...i, id: idMap.get(i.id), parent: i.parent && idMap.has(i.parent) ? idMap.get(i.parent) : null
    }));

    try { buildItems(list, mode === 'replace'); }
    catch (e) { return say2('Paste failed: ' + e.message + '. Press Cancel to restore the room.', true); }

    // Floor, walls and colours (only ones you own)
    const keptFinish = [];
    if (mode === 'replace') {
      for (const [slot, img, set] of [['floor', floorImage, setRoomFloor], ['walls', wallImage, setRoomWall]]) {
        const d = data.layout[slot];
        if (!d || d === img.dataset.design) continue;
        if (typeof ownsEditFinish === 'function' && ownsEditFinish(d, slot)) { try { set(d); } catch {} }
        else keptFinish.push(slot);
      }
      const col = {};
      for (const k of Object.keys(data.layout)) if (!BASE_KEYS.has(k)) col[k] = data.layout[k];
      try { if (Object.keys(col).length) window.MiPlanetRoomColours?.load({ ...colours(), ...col }); } catch {}
    }

    for (const fn of ['updateAllDepth', 'positionPlayer', 'updateEditControls', 'syncSelectedRoomDesigns']) {
      try { const f = (0, eval)(fn); if (typeof f === 'function') f(); } catch {}
    }
    try { window.MiPlanetRoomColours?.sync(); } catch {}
    try { window.refreshMiPlanetVisibleInventory?.(); } catch {}
    // The game confirms every placed item with its server (a receipt per item,
    // asked for when you drop it by hand); Save is refused for items without
    // one. Pasted items ask for theirs the same way.
    // The game only asks for a receipt when a drag ends (finishFurnitureDrag),
    // so each pasted item "finishes a drag" where it already is. Its surface
    // snapping is paused for that moment so nothing moves; items sitting on
    // other items get theirs through the item underneath, as in the game.
    Object.assign(watch, { active: true, ids: new Set(list.map(i => i.id)), ok: 0, failed: [], saveError: '' });
    note('pasted', list.length, 'items; asking the game to confirm them');
    try {
      if (typeof finishFurnitureDrag === 'function' && typeof draggingFurniture !== 'undefined') {
        const pasted = new Set(list.map(i => i.id));
        for (const it of list) {
          if (it.parent && pasted.has(it.parent)) continue;
          const n = document.getElementById(it.id);
          if (!n) continue;
          const snap = n.dataset.placeOnSurface;
          if (snap !== undefined) delete n.dataset.placeOnSurface;
          try { draggingFurniture = n; finishFurnitureDrag(); }
          finally { if (snap !== undefined) n.dataset.placeOnSurface = snap; if (draggingFurniture === n) draggingFurniture = null; }
        }
      }
    } catch {}

    let text = 'Pasted ' + plural(list.length, 'item') + (mode === 'add' ? ' (added to what was here)' : '') + '.';
    if (notOwned) text += ' Skipped ' + notOwned + ' not in your inventory.';
    if (full) text += ' Skipped ' + full + ' over the room limit.';
    if (keptFinish.length) text += ' Kept your own ' + keptFinish.join(' & ') + ' (copied one not owned).';
    if (list.length) text += '\n\nPasted:\n' + listItems(list);
    const skippedTypes = Object.entries(skipped).flatMap(([t, n]) => Array(n).fill(t));
    if (skippedTypes.length) text += '\n\nSkipped:\n' + listItems(skippedTypes);
    text += '\n\nPress SAVE to keep it, or Cancel to undo.';
    say2(text);
  }

  // ----- UI: Copy and Paste buttons in the Edit Pad bar, after "Clear furniture" -----
  const style = document.createElement('style');
  style.textContent = `
  #game #edit-room-tools #mprc-copy{border-left:1px solid #d3dfe6;border-radius:0}
  #game #edit-room-tools #mprc-paste:disabled{opacity:.45;cursor:default}
  @media(max-width:740px){
   #game #edit-room-tools{justify-content:space-between;gap:0;overflow:hidden}
   #game #edit-room-tools button{flex:1 1 auto;min-width:0;padding:2px 3px;font-size:11.5px}
  }
  @media(max-width:400px){
   #game #edit-room-tools button{padding:2px 2px;font-size:10.5px;letter-spacing:-.2px}
  }
  #mprc-toast{position:fixed;z-index:2147483600;width:236px;max-width:calc(100vw - 12px);overflow:hidden;
   color:#eee;background:rgba(24,25,27,.97);border:1px solid #505257;border-radius:10px;
   box-shadow:0 5px 20px rgba(0,0,0,.35);font:12px/1.4 -apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;user-select:none}
  #mprc-toast *{box-sizing:border-box}
  #mprc-toast[hidden]{display:none}
  #mprc-head{display:flex;align-items:center;justify-content:space-between;height:32px;padding:0 9px;background:#242424;font-weight:700;overflow:hidden}
  #mprc-head>span{white-space:nowrap}
  #mprc-toast #mprc-x{all:unset;color:#fff;font-size:16px;line-height:1;cursor:pointer;padding:0 3px;flex-shrink:0}
  #mprc-body{padding:8px 10px;max-height:150px;overflow-y:auto;white-space:pre-wrap;-webkit-overflow-scrolling:touch}
  #mprc-toast.err #mprc-body{color:#ffb3b6}`;
  document.head.append(style);

  const copyBtn = document.createElement('button'); copyBtn.id = 'mprc-copy'; copyBtn.type = 'button'; copyBtn.textContent = 'Copy';
  const pasteBtn = document.createElement('button'); pasteBtn.id = 'mprc-paste'; pasteBtn.type = 'button'; pasteBtn.textContent = 'Paste';
  const toast = document.createElement('div'); toast.id = 'mprc-toast'; toast.hidden = true;
  document.body.append(toast);
  for (const ev of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'touchstart', 'touchend'])
    toast.addEventListener(ev, e => e.stopPropagation());
  const safe = fn => () => { try { fn(); } catch (e) { say2('Something went wrong: ' + e.message, true); } };
  copyBtn.onclick = safe(copyRoom);
  pasteBtn.onclick = safe(() => paste('replace'));

  function placeToast() {
    // Sit just above the Edit Pad bar, lined up with its left edge.
    const bar = document.getElementById('edit-bar')?.getBoundingClientRect();
    toast.style.left = Math.max(6, bar ? bar.left : 6) + 'px';
    toast.style.bottom = (bar && bar.height ? window.innerHeight - bar.top + 6 : 10) + 'px';
  }
  // Popup window: header (with the PrøxyLAB banner) + short scrolling body.
  toast.innerHTML = '<div id="mprc-head"><span>Room Copier</span><button id="mprc-x" type="button" title="Close">×</button></div><div id="mprc-body"></div>';
  const title = toast.querySelector('#mprc-head > span'), body = toast.querySelector('#mprc-body');
  toast.querySelector('#mprc-x').onclick = () => { toast.hidden = true; };

  const BANNER_TEXT = '🇺🇸 Made by PrøxyLAB';
  const bannerStyle = { display: 'inline-block', width: 'fit-content', maxWidth: '100%', padding: '4px 8.5px', color: '#FFFFFF',
    background: '#242424', border: '1px solid #555555', borderRadius: '6px', fontSize: '11px', lineHeight: '1', fontWeight: '700' };
  let bannerRun = 0;
  function showBanner() {
    const run = ++bannerRun;
    title.removeAttribute('style');
    title.style.transition = 'none'; title.style.opacity = '0'; title.style.transform = 'translateY(-2px)';
    title.textContent = BANNER_TEXT; Object.assign(title.style, bannerStyle);
    requestAnimationFrame(() => {
      if (run !== bannerRun) return;
      title.style.transition = 'opacity 250ms ease, transform 250ms ease'; title.style.opacity = '1'; title.style.transform = 'translateY(0)';
    });
    setTimeout(() => {
      if (run !== bannerRun) return;
      title.style.opacity = '0'; title.style.transform = 'translateY(-2px)';
      setTimeout(() => {
        if (run !== bannerRun) return;
        title.removeAttribute('style'); title.textContent = 'Room Copier';
        title.style.opacity = '0'; title.style.transition = 'opacity 250ms ease';
        requestAnimationFrame(() => { if (run === bannerRun) title.style.opacity = '1'; });
      }, 200);
    }, 1500);
  }

  function say2(text, err = false) {
    body.textContent = text; body.scrollTop = 0;
    toast.className = err ? 'err' : ''; toast.hidden = false;
    placeToast(); refresh();
    showBanner();
  }
  function refresh() {
    const data = loadCopy();
    pasteBtn.disabled = !data;
    pasteBtn.title = data ? 'Paste ' + plural(data.layout.items.length, 'item') : 'Copy a room first';
    copyBtn.title = 'Copy every item in this room';
  }
  function install() {
    const tools = document.getElementById('edit-room-tools');
    if (!tools) return false;
    if (!tools.contains(copyBtn)) tools.append(copyBtn, pasteBtn);
    refresh();
    return true;
  }
  if (!install()) { const t = setInterval(() => { if (install()) clearInterval(t); }, 1000); }
  // Hide the message when leaving Edit mode; refresh Paste when entering it.
  new MutationObserver(() => { if (document.body.classList.contains('room-editing')) { install(); } else toast.hidden = true; })
    .observe(document.body, { attributes: true, attributeFilter: ['class'] });
  window.addEventListener('resize', () => { if (!toast.hidden) placeToast(); });
  window.addEventListener('storage', e => { if (e.key === KEY) refresh(); });
})();

}

const startRest = () => {
  run('Farkle', akFarkle);
  run('Bingo', akBingo);
  run('Room Copier', akRoomCopier);
  setTimeout(() => console.log(TAG, root.dataset.hexedRunning ? 'plugged into the Game Window.' : 'running without the Game Window (each game uses its backup on-screen button).'), 3000);
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(startRest, 0), { once: true });
else setTimeout(startRest, 0);
}

// Run inside the game page (same as the Game Window does). If the page refuses inline
// scripts, run here instead.
const inject = () => {
  const el = document.createElement('script');
  el.textContent = '(' + hexedAK47.toString() + ')();\n//# sourceURL=ak47-plugin.js';
  (document.head || document.documentElement).appendChild(el);
  el.remove();
  if (document.documentElement.dataset.hexedAk47Running !== '1') hexedAK47();
};
// At document-start the page may not have its <html> element yet: wait for it.
if (document.documentElement) inject();
else {
  const mo = new MutationObserver(() => { if (document.documentElement) { mo.disconnect(); inject(); } });
  mo.observe(document, { childList: true });
}
})();
