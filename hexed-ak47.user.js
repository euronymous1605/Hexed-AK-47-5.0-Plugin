// ==UserScript==
// @name         Hexed AK-47 Plugin 5.0
// @namespace    https://miplanetgame.com/proxylab
// @version      5.15
// @description  Plug-in for Hexed 4.0 by PrøxyLAB. Play Check, Mini Golf, Farkle overlays, Bartender, Bingo and Room Automation (candy canes, mud, upvotes) in one script, with each game's buttons in the Hexed Game Hub bar.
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
const TAG = "[Hexed AK-47 Plugin 5.0]";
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
      // Hexed 4.0: "Back to floating window" always stays left of every game's buttons.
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

// Session limits for Auto Golf / Auto Bartender: each Auto run stops by itself after
// a random 1h45m–2h15m, and takes 2–5 short pauses (~30s) spread through it, with a
// pop-up while paused so it's clear it isn't broken.
const HX_SESSION = (gameName) => {
  const rand = (a, b) => a + Math.random() * (b - a);
  const fmt = (ms) => { const t = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
  let plan = null;
  let banner = null;

  function showBanner(html) {
    if (!document.getElementById('tm-session-pause-style')) {
      const css = document.createElement('style');
      css.id = 'tm-session-pause-style';
      css.textContent = `
        #tm-session-pause {
          position: fixed; top: 24px; left: 50%; z-index: 2147483647;
          padding: 11px 18px; border-radius: 8px; pointer-events: none;
          background: #1c2330; border: 1px solid #4b8ff0; color: #e3eeff;
          font: 700 14px/1.3 -apple-system, BlinkMacSystemFont, sans-serif; text-align: center;
          box-shadow: 0 10px 24px rgba(0,0,0,.65), 0 0 12px rgba(75,143,240,.45);
          opacity: 0; transform: translate(-50%, -6px); transition: opacity .25s ease, transform .25s ease;
        }
        #tm-session-pause.is-shown { opacity: 1; transform: translate(-50%, 0); }
        #tm-session-pause small { display: block; font-weight: 600; font-size: 12px; opacity: .8; margin-top: 2px; }`;
      (document.head || document.documentElement).appendChild(css);
    }
    if (!banner) {
      banner = document.createElement('div');
      banner.id = 'tm-session-pause';
      banner.setAttribute('role', 'status');
      document.body.appendChild(banner);
      const b = banner;
      requestAnimationFrame(() => b.classList.add('is-shown'));
    }
    banner.innerHTML = html;
  }
  function hideBanner() {
    const b = banner;
    banner = null;
    if (!b) return;
    b.classList.remove('is-shown');
    setTimeout(() => b.remove(), 300);
  }

  return {
    start() {
      const now = Date.now();
      const total = rand(105, 135) * 60000;                 // 1h45m – 2h15m
      const count = 2 + Math.floor(Math.random() * 4);      // 2 – 5 pauses
      const slot = total / (count + 1);
      const pauses = [];
      for (let i = 1; i <= count; i++) {
        pauses.push({ at: now + slot * i + rand(-0.3, 0.3) * slot, len: rand(25, 35) * 1000 });
      }
      plan = { endAt: now + total, pauses };
      console.log(`[Hexed AK-47] Auto-${gameName}: stops after ${Math.round(total / 60000)} min, ${count} pauses.`);
    },
    end() { plan = null; hideBanner(); },
    // Call between actions. Waits out a due pause; returns 'stop' once time is up.
    async checkpoint(isActive) {
      if (!plan) return 'go';
      if (Date.now() >= plan.endAt) return 'stop';
      const due = plan.pauses.find((p) => !p.done && Date.now() >= p.at);
      if (!due) return 'go';
      due.done = true;
      const until = Date.now() + due.len;
      while (isActive() && plan && Date.now() < until) {
        showBanner(`Auto-${gameName} Paused<small>Not broken: short break, starting back up in ${fmt(until - Date.now())}</small>`);
        await new Promise((r) => setTimeout(r, 250));
      }
      hideBanner();
      if (plan && Date.now() >= plan.endAt) return 'stop';
      return 'go';
    },
    _plan: () => plan   // for testing
  };
};

window.__HEXED_AK47__ = { version: '5.14', hubBar: HX_HUBBAR };

// ===== 1. Play Check =====
function akPlayCheck() {
(function () {
  'use strict';

  // Stop ANY older copy (v1.5, v1.6, ...) so two scripts don't click at once.
  Object.keys(window)
    .filter(k => /^__MP_PLAY_CHECK_V\d+__$/.test(k))
    .forEach(k => { try { window[k].disconnect(); } catch (e) {} });

  const VERSION = '1.7';
  const TIMEOUT = 15000;       // was 6000 – too short if the server is slow / waking up
  const SCAN_DELAY = 150;      // throttle, not debounce
  const CLICK_MODE = 'click';  // 'click' or 'pointer' (use 'pointer' if the game listens to pointerdown/up)

  // dialog -> signature of the challenge already handled in this opening
  const handled = new WeakMap();
  const processing = new WeakSet();
  const watched = new WeakSet();

  function normalize(value) {
    return String(value || '')
      .toLowerCase()
      .replace(/[’']/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim()
      .replace(/\s+/g, ' ');
  }

  const ALIASES = {
    pad: 'home',
    buddy: 'friends',
    buddies: 'friends',
    clothing: 'clothes',
    game: 'games',
    reward: 'rewards',
    automation: 'automations'
  };

  function canonical(value) {
    const word = normalize(value);
    return ALIASES[word] || word;
  }

  function getDialogs() {
    return [...document.querySelectorAll('dialog.mp-play-check')];
  }

  function getDialog() {
    return getDialogs().find(d => d.open && d.isConnected) || null;
  }

  function getPromptText(dialog) {
    // Looser than before: any <p> inside the body, not only a direct child.
    const p = dialog.querySelector('.play-check-body p');
    return p ? p.textContent.trim().replace(/\s+/g, ' ') : '';
  }

  function getPrompt(dialog) {
    const match = getPromptText(dialog)
      .match(/(?:choose|select|pick|tap|click)\s+(.+?)\s*,?\s+(?:and\s+)?then\s+(.+?)\s*[.!?]?$/i);
    if (!match) return null;
    return {
      first: match[1].replace(/^(?:the\s+)?["“]?|["”]?$/g, '').trim(),
      second: match[2].replace(/^(?:the\s+)?["“]?|["”]?$/g, '').trim()
    };
  }

  function getButtons(dialog) {
    return [...dialog.querySelectorAll('.play-check-options button')];
  }

  function getButtonLabel(button) {
    const span = button.querySelector('span')?.textContent?.trim();
    return span
      || button.getAttribute('aria-label')
      || button.title
      || button.textContent.trim();
  }

  function labelMatches(button, target) {
    const wanted = canonical(target);
    const label = getButtonLabel(button);
    // Also tolerate labels that gain a suffix after selection, e.g. "Home ✓".
    return canonical(label) === wanted || normalize(label).split(' ')[0] === wanted
      || canonical(normalize(label).split(' ')[0]) === wanted;
  }

  function isUsed(button) {
    return button.disabled
      || button.getAttribute('aria-disabled') === 'true'
      || button.getAttribute('aria-pressed') === 'true'
      || button.getAttribute('aria-selected') === 'true'
      || /\b(selected|active|chosen|done)\b/i.test(button.className);
  }

  function findButton(dialog, target, { allowUsed = false } = {}) {
    const matches = getButtons(dialog).filter(b => labelMatches(b, target));
    const pool = allowUsed ? matches : matches.filter(b => !isUsed(b));
    if (pool.length !== 1) {
      if (!allowUsed) {
        console.warn('[PLAY CHECK] Button match problem:', {
          target,
          matches: matches.length,
          available: pool.length,
          options: getButtons(dialog).map(getButtonLabel)
        });
      }
      return null;
    }
    return pool[0];
  }

  function getStatus(dialog) {
    return normalize(dialog.querySelector('.play-check-status')?.textContent);
  }

  function press(button) {
    if (CLICK_MODE === 'pointer') {
      const opts = { bubbles: true, cancelable: true, composed: true, pointerId: 1, isPrimary: true };
      button.dispatchEvent(new PointerEvent('pointerdown', opts));
      button.dispatchEvent(new PointerEvent('pointerup', opts));
    }
    button.click();
  }

  function waitFor(dialog, condition, timeout = TIMEOUT) {
    return new Promise(resolve => {
      let finished = false;
      const observer = new MutationObserver(check);
      const timer = setTimeout(() => finish(false), timeout);

      function finish(result) {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        observer.disconnect();
        resolve(result);
      }

      function check() {
        try { if (condition()) finish(true); } catch (e) { /* keep waiting */ }
      }

      observer.observe(dialog, { childList: true, subtree: true, characterData: true, attributes: true });
      check();
    });
  }

  function report(dialog, message) {
    console.log('[PLAY CHECK ' + VERSION + ']', message, {
      prompt: dialog.isConnected ? getPromptText(dialog) : null,
      status: dialog.isConnected ? getStatus(dialog) : 'dialog closed',
      buttons: dialog.isConnected
        ? getButtons(dialog).map(b => ({ label: getButtonLabel(b), used: isUsed(b), class: b.className }))
        : []
    });
  }

  function watchClose(dialog) {
    if (watched.has(dialog)) return;
    watched.add(dialog);
    // Each new opening of the same <dialog> is a new challenge.
    dialog.addEventListener('close', () => handled.delete(dialog));
  }

  function signature(dialog) {
    return getPromptText(dialog) + '|' + getButtons(dialog).map(getButtonLabel).join(',');
  }

  async function processDialog(dialog) {
    if (!dialog || processing.has(dialog)) return;
    watchClose(dialog);

    const prompt = getPrompt(dialog);
    if (!prompt) return;

    const sig = signature(dialog);
    if (handled.get(dialog) === sig) return;

    processing.add(dialog);
    handled.set(dialog, sig);

    try {
      console.log('[PLAY CHECK] Challenge detected:', prompt);

      // STEP 1: first option
      const firstButton = findButton(dialog, prompt.first);
      if (!firstButton) return report(dialog, 'FIRST BUTTON NOT FOUND');

      const statusBefore = getStatus(dialog);
      press(firstButton);
      console.log('[PLAY CHECK] First selection submitted:', prompt.first);

      // STEP 2: accept ANY sign the first choice registered
      const firstWords = [normalize(prompt.first), canonical(prompt.first)];
      const accepted = await waitFor(dialog, () => {
        if (!dialog.isConnected || !dialog.open) return true;
        const btn = findButton(dialog, prompt.first, { allowUsed: true });
        const status = getStatus(dialog);
        return (btn && isUsed(btn))
          || (status !== statusBefore && firstWords.some(w => status.includes(w)))
          || (status.includes('now choose') || status.includes('selected'));
      });

      if (!accepted) return report(dialog, 'FIRST SELECTION NOT CONFIRMED');
      if (!dialog.isConnected || !dialog.open) return report(dialog, 'DIALOG CLOSED AFTER FIRST CLICK');

      console.log('[PLAY CHECK] First selection confirmed.');

      // STEP 3: second option (from the live DOM)
      const secondButton = findButton(dialog, prompt.second);
      if (!secondButton) return report(dialog, 'SECOND BUTTON NOT FOUND');

      const statusMid = getStatus(dialog);
      press(secondButton);
      console.log('[PLAY CHECK] Second selection submitted:', prompt.second);

      // STEP 4: wait for completion
      const completed = await waitFor(dialog, () => {
        if (!dialog.isConnected || !dialog.open) return true;
        const btn = findButton(dialog, prompt.second, { allowUsed: true });
        return getStatus(dialog) !== statusMid || (btn && isUsed(btn));
      });

      report(dialog, completed ? 'SECOND SELECTION RESPONSE RECEIVED' : 'SECOND SELECTION SENT; RESULT NOT CONFIRMED');

    } catch (error) {
      console.error('[PLAY CHECK] Error:', error);
    } finally {
      processing.delete(dialog);
      // If it failed and the dialog is still showing the same challenge, allow ONE retry later.
      if (dialog.isConnected && dialog.open && handled.get(dialog) === sig && !dialog.__mpRetried) {
        dialog.__mpRetried = true;
        handled.delete(dialog);
        setTimeout(scan, 1000);
      } else if (!dialog.open) {
        dialog.__mpRetried = false;
      }
    }
  }

  // Throttle (not debounce): a busy page can no longer starve the scanner.
  let scanTimer = null;
  function scan() {
    if (scanTimer) return;
    scanTimer = setTimeout(() => {
      scanTimer = null;
      getDialogs().forEach(d => { if (!d.open) { handled.delete(d); d.__mpRetried = false; } });
      const dialog = getDialog();
      if (dialog) processDialog(dialog);
    }, SCAN_DELAY);
  }

  const observer = new MutationObserver(scan);
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['open', 'disabled', 'hidden', 'class', 'aria-disabled']
  });

  // Safety net in case mutations are missed (e.g. dialog opened inside shadow DOM later).
  const poll = setInterval(scan, 2000);

  window.__MP_PLAY_CHECK_V17__ = {
    disconnect() {
      observer.disconnect();
      clearTimeout(scanTimer);
      clearInterval(poll);
      console.log('[PLAY CHECK] v' + VERSION + ' stopped.');
    },
    version: VERSION
  };

  scan();
  console.log('[PLAY CHECK] Auto-clicker v' + VERSION + ' active.');
})();
}

// ===== 2. Mini Golf =====
function akMiniGolf() {
(() => {
  'use strict';
  const page = typeof unsafeWindow === 'undefined' ? window : unsafeWindow;

  // ------------------------------------------------------------
  // GAME HUB TOP-BAR BUTTONS (v2)
  // Each game gets its own fixed slot in the Game Window top bar, left of "−".
  // Slots are never moved once placed, and which slot shows is decided by CSS
  // straight from the selected game tab, so tab switches are instant.
  // ------------------------------------------------------------
  const HubBar = HX_HUBBAR; // one shared copy for every game

  const standardGreen = [[15,15],[465,15],[465,245],[15,245]];
  const TUNING = {
    sinkingPoolSize: 14,
    missChance: 0,
    missSpreadDeg: 6,
    missPowerJitter: 4,
    shotPowerBoost: 2,
    postPickAngleJitter: 0,
    postPickPowerJitter: 0,
    oneShotBudgetMs: 2500,
    twoShotBudgetMs: 1800,
    fallbackSpreadDeg: 10,
    fallbackPowerJitter: 5,
    minPreShotDelayMs: 450,
    maxPreShotDelayMs: 1350,
    minPostShotDelayMs: 200,
    maxPostShotDelayMs: 650,
  };
  let golfState;

  const originalFetch = page.fetch;
  page.fetch = function (...args) {
    const input = args[0];
    const url = new URL(typeof input === 'string' ? input : input?.url || input, location.href);
    const result = Reflect.apply(originalFetch, this, args);
    if (url.origin === location.origin && /\/golf\/(open|next|putt)\/?$/.test(url.pathname)) {
      result.then(r => r.ok ? r.clone().text() : null).then(body => {
        if (!body) return;
        const state = JSON.parse(body);
        if (state.course?.cup && Array.isArray(state.course.bumpers) && Array.isArray(state.ball)) {
          golfState = state;
        }
      }).catch(() => {});
    }
    return result;
  };

  function golfRails(course) {
    const outline = course.outline || standardGreen;
    return outline.map(([x, y], i) => {
      const [ex, ey] = outline[(i + 1) % outline.length];
      const dx = ex - x, dy = ey - y, ox = Math.sign(dy) * 10, oy = -Math.sign(dx) * 10;
      if (dx) {
        const before = outline[(i + outline.length - 1) % outline.length], after = outline[(i + 2) % outline.length];
        const startCap = Math.sign(y - before[1]) * 10, endCap = Math.sign(after[1] - ey) * 10;
        const a = x + (startCap * dx < 0 ? startCap : 0), b = ex + (endCap * dx > 0 ? endCap : 0);
        return [Math.min(a, b), Math.min(y, y + oy), Math.abs(b - a), Math.abs(oy)];
      }
      return [Math.min(x, x + ox), Math.min(y, ey), Math.abs(ox), Math.abs(dy)];
    });
  }

  function golfGround(course, x) {
    const r = course.ramp;
    if (!r || x <= r[0] || x >= r[3]) return 0;
    if (x < r[1]) return r[4] * (x - r[0]) / (r[1] - r[0]);
    if (x > r[2]) return r[4] * (r[3] - x) / (r[3] - r[2]);
    return r[4];
  }

  function golfSlope(course, x) {
    const r = course.ramp;
    if (!r) return 0;
    if (x > r[0] && x < r[1]) return r[4] / (r[1] - r[0]);
    if (x > r[2] && x < r[3]) return -r[4] / (r[3] - r[2]);
    return 0;
  }

  function onGolfGreen(course, x, y) {
    const outline = course.outline || standardGreen;
    let inside = false;
    for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
      const [ax, ay] = outline[i], [bx, by] = outline[j];
      if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
    }
    return inside;
  }

  function bunkerRadius(angle) {
    return .88 + .10 * Math.cos(3 * angle + .6) + .055 * Math.sin(2 * angle - .8) + .035 * Math.sin(5 * angle + .3);
  }

  function inBunker(bunker, x, y, shaped = true) {
    const [cx, cy, rx, ry] = bunker, u = (x - cx) / rx, v = (y - cy) / ry, r2 = u * u + v * v;
    if (!shaped) return r2 < 1;
    if (r2 > 1.15) return false;
    return r2 < bunkerRadius(Math.atan2(v, u)) ** 2;
  }

  function pointToSegmentDist(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return Math.hypot(px - x1, py - y1);
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  function playGolfStroke(course, walls, start, angle, power) {
    const rad = angle * Math.PI / 180;
    let x = start[0], y = start[1], vx = Math.cos(rad) * power * .09, vy = Math.sin(rad) * power * .09;
    let hitBoundary = false;

    for (let step = 1; step <= 360; step++) {
      const prevX = x, prevY = y;
      // Hills (course.ramp) affect velocity via golfSlope, but are not boundaries.
      vx -= golfSlope(course, x) * .31;
      x += vx; y += vy;

      if (x < 20 || x > 460) {
        x = Math.max(20, Math.min(460, x));
        vx *= -.78;
        hitBoundary = true;
      }
      if (y < 20 || y > 240) {
        y = Math.max(20, Math.min(240, y));
        vy *= -.78;
        hitBoundary = true;
      }

      for (const [cx, cy, radius] of course.bumpers) {
        const dx = x - cx, dy = y - cy, edge = radius + 5;
        if (Math.abs(dx) >= edge || Math.abs(dy) >= edge) continue;
        const dist = Math.hypot(dx, dy);
        if (dist >= edge) continue;
        hitBoundary = true;
        const nx = dist ? dx / dist : 1, ny = dist ? dy / dist : 0;
        x = cx + nx * edge; y = cy + ny * edge;
        const toward = vx * nx + vy * ny;
        if (toward < 0) { vx -= 1.8 * toward * nx; vy -= 1.8 * toward * ny; }
      }

      for (const [left, top, w, h] of walls) {
        const dx = x - Math.max(left, Math.min(left + w, x)), dy = y - Math.max(top, Math.min(top + h, y));
        if (Math.abs(dx) >= 5 || Math.abs(dy) >= 5) continue;
        const dist = Math.hypot(dx, dy);
        if (dist >= 5) continue;
        hitBoundary = true;
        let nx, ny;
        if (dist) { nx = dx / dist; ny = dy / dist; x += nx * (5 - dist); y += ny * (5 - dist); }
        else {
          const side = Math.min(x - left, left + w - x, y - top, top + h - y);
          nx = side === x - left ? -1 : side === left + w - x ? 1 : 0;
          ny = nx ? 0 : side === y - top ? -1 : 1;
          x += nx * (side + 5); y += ny * (side + 5);
        }
        const toward = vx * nx + vy * ny;
        if (toward < 0) { vx -= 1.8 * toward * nx; vy -= 1.8 * toward * ny; }
      }

      const onSand = course.sand?.some(b => inBunker(b, x, y, !!course.outline));
      const friction = onSand ? .95 : .978;
      vx *= friction; vy *= friction;
      const speed = Math.hypot(vx, vy);

      const distToCup = Math.hypot(x - course.cup[0], y - course.cup[1]);
      const straightLineCupDist = !hitBoundary
        ? pointToSegmentDist(course.cup[0], course.cup[1], prevX, prevY, x, y)
        : Infinity;

      if ((distToCup <= 10 && speed <= 4.25) || (!hitBoundary && straightLineCupDist <= 10)) {
        return { sunk: true, ball: course.cup };
      }
      if (speed < .10) break;
    }
    return { sunk: false, ball: [Math.round(x * 100) / 100, Math.round(y * 100) / 100] };
  }

  function targetFrom(course, ball) {
    const points = [...(course.route || []), course.cup];
    for (let i = points.length - 1; i >= 0; i--) {
      const target = points[i], dx = target[0] - ball[0], dy = target[1] - ball[1], n = Math.ceil(Math.hypot(dx, dy) / 6);
      let clear = true;
      for (let j = 1; j <= n && clear; j++) {
        const x = ball[0] + dx * j / n, y = ball[1] + dy * j / n;
        clear = [[0, 5], [0, -5], [5, 0], [-5, 0]].every(([ox, oy]) => onGolfGreen(course, x + ox, y + oy));
      }
      if (clear) return target;
    }
    return points.reduce((a, b) => Math.hypot(b[0] - ball[0], b[1] - ball[1]) < Math.hypot(a[0] - ball[0], a[1] - ball[1]) ? b : a);
  }

  function makeCamera(course, view, ball) {
    const { width: w, height: h } = view, target = targetFrom(course, ball);
    const angle = Math.atan2(target[1] - ball[1], target[0] - ball[0]), ux = Math.cos(angle), uy = Math.sin(angle);
    const scale = Math.min(w / 147, h / (course.ramp ? 90 : 56)), focal = scale * 112;
    const horizon = h * .065, eyeZ = (h * .76 - horizon) / scale + golfGround(course, ball[0]);
    const cameraX = ball[0] - ux * 112, cameraY = ball[1] - uy * 112;
    function project(x, y, z = 0) {
      const d = (x - cameraX) * ux + (y - cameraY) * uy;
      const s = focal / Math.max(10, d);
      const gz = golfGround(course, x) + z;
      return [w * .50 + (-(x - cameraX) * uy + (y - cameraY) * ux) * s, horizon + (eyeZ - gz) * s];
    }
    return { project };
  }

  function randomRange(min, max) {
    return min + Math.random() * (max - min);
  }

  function normalizeAngle(deg) {
    return ((((deg + 180) % 360) + 360) % 360) - 180;
  }

  function findShot(course, ball, minPower, tuning = TUNING, holeNumber = null) {
    const walls = [...(course.outline ? golfRails(course) : []), ...(course.walls || []), ...(course.beds || [])];
    const direct = Math.round(Math.atan2(course.cup[1] - ball[1], course.cup[0] - ball[0]) * 180 / Math.PI);
    const oneShotDeadline = performance.now() + (tuning.oneShotBudgetMs ?? 2500);
    const sinkingPool = [];
    let closest;

    for (let offset = 0; offset < 360; offset++) {
      if ((offset & 15) === 0 && performance.now() > oneShotDeadline) break;
      const deviation = Math.ceil(offset / 2) * (offset % 2 ? 1 : -1);
      const angle = normalizeAngle(direct + deviation);
      for (let power = minPower; power <= 100; power += 2) {
        const res = playGolfStroke(course, walls, ball, angle, power);
        if (res.sunk) {
          sinkingPool.push({ angle, power });
          if (sinkingPool.length >= tuning.sinkingPoolSize) break;
        }
        const dist = Math.hypot(res.ball[0] - course.cup[0], res.ball[1] - course.cup[1]);
        if (!closest || dist < closest.dist) closest = { angle, power, dist, ball: res.ball };
      }
      if (sinkingPool.length >= tuning.sinkingPoolSize) break;
    }

    if (sinkingPool.length > 0) {
      const picked = sinkingPool[Math.floor(Math.random() * sinkingPool.length)];
      const allowMiss = Number(holeNumber) !== 5 && Math.random() < (tuning.missChance ?? 0);
      if (allowMiss) {
        const missAngle = normalizeAngle(picked.angle + randomRange(-(tuning.missSpreadDeg ?? 6), tuning.missSpreadDeg ?? 6));
        const missPower = Math.min(100, Math.max(minPower, Math.round(picked.power + randomRange(-(tuning.missPowerJitter ?? 4), tuning.missPowerJitter ?? 4))));
        return { angle: missAngle, power: missPower, plan: 1, intentionalMiss: true };
      }
      const nudgedAngle = normalizeAngle(picked.angle + randomRange(-(tuning.postPickAngleJitter ?? 0), tuning.postPickAngleJitter ?? 0));
      const nudgedPower = Math.min(100, Math.max(minPower, Math.round(picked.power + randomRange(-(tuning.postPickPowerJitter ?? 0), tuning.postPickPowerJitter ?? 0))));
      return { angle: nudgedAngle, power: nudgedPower, plan: 1 };
    }

    const twoShotDeadline = performance.now() + (tuning.twoShotBudgetMs ?? 1800);
    let bestTwo = null;
    let layupCount = 0;

    for (let a = -180; a < 180; a += 12) {
      for (let p = minPower; p <= 100; p += 12) {
        if ((++layupCount & 7) === 0 && performance.now() > twoShotDeadline) break;
        const layup = playGolfStroke(course, walls, ball, a, p);
        if (!onGolfGreen(course, layup.ball[0], layup.ball[1])) continue;
        if (course.sand?.some(b => inBunker(b, layup.ball[0], layup.ball[1], !!course.outline))) continue;

        const remDist = Math.hypot(layup.ball[0] - course.cup[0], layup.ball[1] - course.cup[1]);
        const toCup = Math.round(Math.atan2(course.cup[1] - layup.ball[1], course.cup[0] - layup.ball[0]) * 180 / Math.PI);
        let sinkCount = 0;

        if (remDist <= 140) {
          for (let da = -12; da <= 12 && sinkCount < 3; da += 6) {
            for (let p2 = minPower; p2 <= 100 && sinkCount < 3; p2 += 14) {
              if (playGolfStroke(course, walls, layup.ball, toCup + da, p2).sunk) {
                sinkCount++;
              }
            }
          }
        }

        const score = (sinkCount > 0 ? 1000 + sinkCount * 25 : 0) - remDist;
        if (!bestTwo || score > bestTwo.score) {
          bestTwo = { angle: a, power: p, score, plan: 2 };
        }
      }
      if (performance.now() > twoShotDeadline) break;
    }

    if (bestTwo) return { angle: bestTwo.angle, power: bestTwo.power, plan: 2 };

    const jitterAngle = normalizeAngle(closest.angle + randomRange(-tuning.fallbackSpreadDeg, tuning.fallbackSpreadDeg));
    const jitterPower = Math.min(100, Math.max(minPower, closest.power + randomRange(-tuning.fallbackPowerJitter, tuning.fallbackPowerJitter)));
    return { angle: jitterAngle, power: jitterPower, plan: 2 };
  }

  function dragPutt(canvas, ball, dx, dy) {
    const rect = canvas.getBoundingClientRect();
    const startX = rect.left + ball.x * rect.width;
    const startY = rect.top + ball.y * rect.height;
    const oldCapture = canvas.setPointerCapture;
    const hadOwnCapture = Object.hasOwn(canvas, 'setPointerCapture');
    canvas.setPointerCapture = () => {};
    try {
      canvas.dispatchEvent(new PointerEvent('pointerdown', {
        pointerType: 'mouse', pointerId: 1, isPrimary: true,
        bubbles: true, cancelable: true, clientX: startX, clientY: startY,
        button: 0, buttons: 1,
      }));

      const steps = 6;
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        const ease = 1 - Math.pow(1 - t, 2);
        const wobble = i < steps ? randomRange(-1.2, 1.2) : 0;
        canvas.dispatchEvent(new PointerEvent('pointermove', {
          pointerType: 'mouse', pointerId: 1, isPrimary: true,
          bubbles: true, cancelable: true,
          clientX: startX + dx * ease + wobble,
          clientY: startY + dy * ease + wobble,
          button: -1, buttons: 1,
        }));
      }

      canvas.dispatchEvent(new PointerEvent('pointerup', {
        pointerType: 'mouse', pointerId: 1, isPrimary: true,
        bubbles: true, cancelable: true,
        clientX: startX + dx, clientY: startY + dy,
        button: 0, buttons: 0,
      }));
    } finally {
      if (hadOwnCapture) canvas.setPointerCapture = oldCapture;
      else delete canvas.setPointerCapture;
    }
  }

  function mount() {
    if (document.querySelector('#mp-golf-controls')) return;
    const host = document.createElement('div');
    host.id = 'mp-golf-controls';
    host.style.cssText = 'display:none;position:fixed;left:0;top:0;transform:translate(-50%,0);z-index:2147483647;pointer-events:none;font:12px/1.2 -apple-system,BlinkMacSystemFont,system-ui,sans-serif';

    const actionBtn = document.createElement('button');
    actionBtn.type = 'button';
    actionBtn.textContent = 'Start';
    actionBtn.style.cssText = 'pointer-events:auto;min-width:74px;padding:6px 16px;border-radius:6px;border:1px solid rgba(255,255,255,.22);background:#98cfa8;color:#14261b;font:600 12.5px/1 inherit;letter-spacing:.01em;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.18);transition:background-color 220ms ease,color 220ms ease,border-color 220ms ease,transform 120ms ease';

    const setButtonActive = isActive => {
      actionBtn.textContent = isActive ? 'Stop' : 'Start';
      actionBtn.style.backgroundColor = isActive ? '#e39a9a' : '#98cfa8';
      actionBtn.style.color = isActive ? '#2d1414' : '#14261b';
      actionBtn.style.borderColor = isActive ? 'rgba(120,30,30,.28)' : 'rgba(25,75,45,.28)';
    };

    let active = null;
    const visible = el => Boolean(el?.getClientRects().length);

    // Auto / Stop in the Game Window top bar (Mini Golf tab only).
    const golfSession = HX_SESSION('Golf');
    const hubButtons = HubBar.autoStop('tm-golf', 'Mini Golf', () => startAuto(), () => stopAuto(true));
    const syncHubButtons = () => hubButtons.sync(Boolean(active));

    const syncVisibilityAndPosition = () => {
      syncHubButtons();
      const panel = document.querySelector('#mp-golf-panel');
      if (!panel || !panel.isConnected) {
        if (active) active = null;
        setButtonActive(false);
        host.style.display = 'none';
        return;
      }
      if (!visible(panel)) {
        setButtonActive(Boolean(active));
        host.style.display = 'none';
        return;
      }
      const rect = panel.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) {
        host.style.display = 'none';
        return;
      }
      setButtonActive(Boolean(active));
      host.style.display = HubBar.bar() ? 'none' : 'inline-flex';
      host.style.left = (rect.left + rect.width * 0.625) + 'px';
      host.style.top = (rect.top + 14) + 'px';
    };

    const syncTimer = setInterval(syncVisibilityAndPosition, 200);
    window.addEventListener('resize', syncVisibilityAndPosition, { passive: true });
    syncVisibilityAndPosition();

    actionBtn.addEventListener('pointerdown', () => { actionBtn.style.transform = 'scale(0.97)'; });
    const resetScale = () => { actionBtn.style.transform = 'scale(1)'; };
    actionBtn.addEventListener('pointerup', resetScale);
    actionBtn.addEventListener('pointerleave', resetScale);

    host.append(actionBtn);
    document.documentElement.append(host);

    const guard = run => {
      if (active !== run) throw Error('Stopped');
      if (!run.panel?.isConnected) throw Error('Golf closed');
      if (document.hidden) throw Error('Keep tab visible');
    };
    const wait = async (run, ms) => {
      guard(run);
      await new Promise(r => setTimeout(r, ms));
      guard(run);
    };

    async function searchShot(run, course, ball, minPower, holeNumber) {
      const code = [
        'const standardGreen = ' + JSON.stringify(standardGreen) + ';',
        'const TUNING = ' + JSON.stringify(TUNING) + ';',
        ...[
          golfRails,
          golfSlope,
          bunkerRadius,
          inBunker,
          onGolfGreen,
          pointToSegmentDist,
          playGolfStroke,
          randomRange,
          normalizeAngle,
          findShot,
        ].map(f => f.toString()),
        'self.onmessage = ({data}) => self.postMessage(findShot(...data));',
      ].join('\n');
      const url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
      const worker = new Worker(url);
      try {
        let shot, err;
        worker.onmessage = e => { shot = e.data; };
        worker.onerror = e => { err = e.message || 'Worker error'; };
        worker.postMessage([course, ball, minPower, TUNING, holeNumber]);
        const end = performance.now() + 15000;
        while (!shot && !err && performance.now() < end) await wait(run, 100);
        if (!shot) throw Error(err || 'Shot search timed out');
        return shot;
      } finally {
        worker.terminate();
        URL.revokeObjectURL(url);
      }
    }

    async function golfLoop(run) {
      const panel = run.panel;
      const canvas = panel.querySelector('#golf-green');
      if (!canvas) throw Error('Wait for green');
      let missing = 0;
      while (true) {
        guard(run);
        // Session limit / short pauses (only between putts).
        if (await golfSession.checkpoint(() => active === run) === 'stop') {
          if (active === run) stopAuto(false);
          HubBar.popup('Auto-Golf Stopped · time limit reached');
          return;
        }
        guard(run);
        const phase = panel.querySelector('.golf-result')?.dataset.phase;
        if (['loading', 'rolling', 'reward'].includes(phase)) { await wait(run, 250); continue; }
        if (phase === 'error') throw Error(panel.querySelector('#golf-message')?.textContent || 'Golf paused');

        const actionEl = panel.querySelector('#golf-result-action');
        if (visible(actionEl)) {
          const label = actionEl.textContent.trim();
          const isReplay = !/^next hole$/i.test(label);
          if (isReplay) golfState = null;
          if (!actionEl.disabled) actionEl.click();
          await wait(run, isReplay ? 1200 : 800);
          continue;
        }

        const text = panel.innerText;
        const hole = text.match(/Hole\s+(\d+)\s+of\s+\d+/i)?.[1];
        const putts = Number(text.match(/(\d+)\s*\/\s*\d+\s*putts/i)?.[1]);
        if (!hole || !Number.isFinite(putts)) throw Error('Score unavailable');

        const state = golfState;
        if (!state || Number(state.hole) !== Number(hole) || Number(state.strokes) !== putts) {
          await wait(run, 250);
          if (++missing >= 20) throw Error('Missing course data');
          continue;
        }
        missing = 0;

        await wait(run, Math.round(randomRange(TUNING.minPreShotDelayMs, TUNING.maxPreShotDelayMs)));

        const view = canvas.getBoundingClientRect();
        const scale = Math.max(48, Math.min(148, view.height * .22, view.width * .34));
        const shot = await searchShot(run, state.course, state.ball, Math.round(500 / scale), Number(hole));
        guard(run);

        const { project } = makeCamera(state.course, view, state.ball);
        const [bx, by] = state.ball;
        const c = project(bx, by), e = project(bx + .2, by), s = project(bx, by + .2);
        const rad = shot.angle * Math.PI / 180;
        const dx = (e[0] - c[0]) * Math.cos(rad) + (s[0] - c[0]) * Math.sin(rad);
        const dy = (e[1] - c[1]) * Math.cos(rad) + (s[1] - c[1]) * Math.sin(rad);
        const len = Math.hypot(dx, dy);
        if (len < 1e-6) throw Error('Projection failed');

        const power = Math.min(100, shot.power + (TUNING.shotPowerBoost ?? 0));
        const pull = Math.max(5.01, power * scale / 100);
        dragPutt(canvas, { x: .5, y: .72 }, -dx * pull / len, -dy * pull / len);

        await wait(run, Math.round(randomRange(TUNING.minPostShotDelayMs, TUNING.maxPostShotDelayMs)));

        const live = panel.querySelector('#golf-live')?.textContent ?? '';
        for (let elapsed = 0; elapsed < 15000; elapsed += 250) {
          await wait(run, 250);
          const p = panel.querySelector('.golf-result')?.dataset.phase;
          const nextLive = panel.querySelector('#golf-live')?.textContent;
          if (p !== 'rolling' && (p !== 'play' || live !== nextLive || text !== panel.innerText)) break;
          if (elapsed === 14750) throw Error('Putt timed out');
        }
      }
    }

    async function startAuto() {
      if (active) return;
      const panel = document.querySelector('#mp-golf-panel');
      if (!visible(panel)) return;
      const run = { panel };
      active = run;
      golfSession.start();
      setButtonActive(true);
      syncHubButtons();
      try {
        await golfLoop(run);
      } catch {
        // Handled cleanly in finally.
      } finally {
        if (active === run) { active = null; golfSession.end(); }
        setButtonActive(false);
        syncHubButtons();
      }
    }

    // Stops right away: the running loop checks `active` before every wait and every putt.
    function stopAuto(emergency) {
      active = null;
      golfSession.end();
      setButtonActive(false);
      syncHubButtons();
      if (emergency) HubBar.popup('Auto-Golf Stopped');
    }

    actionBtn.addEventListener('click', () => {
      if (active) stopAuto(false);
      else startAuto();
    });

    void syncTimer;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true });
  else mount();
})();
}

// ===== 3. Farkle Numerical Overlays =====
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

    /* Miniature physical dice inside the pyramid cells. (Written to outrank
       the number-badge rule above: with lower priority they took its thick
       border, round corners and flex layout and showed as a round blob.) */
    .fk-pyramid ${ALL_DICE_SELECTOR} .${BADGE_CLASS}.${PYRAMID_CLASS} {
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

    .fk-pyramid ${ALL_DICE_SELECTOR} .${BADGE_CLASS}.${PYRAMID_CLASS} span {
      display: block !important;
      width: 62% !important;
      height: auto !important;
      aspect-ratio: 1 !important;
      min-width: 0 !important;
      min-height: 0 !important;
      border-radius: 50% !important;
      background: transparent !important;
      box-shadow: none !important;
    }

    .fk-pyramid ${ALL_DICE_SELECTOR} .${BADGE_CLASS}.${PYRAMID_CLASS} span.miplanet-pip {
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

// ===== 4. Bartender =====
function akBartender() {
(function () {
  'use strict';

  const GAME_SIZE = 720;
  const STIR_CENTRE = { x: 300, y: 372 };
  const STIR_Y_SQUASH = 1.65;
  const SPOON_GRAB = { x: 420, y: 450 };
  const FILL_PER_MS = 0.0002;
  const TILT_TIME = 90;
  const TILT_TO_POUR = 0.82;
  const MAX_FRAME_MS = 50;

  const GOLD = [255, 227, 115];
  const BTN_ID = 'mp-bj-toggle-btn';

  // ------------------------------------------------------------
  // GAME HUB TOP-BAR BUTTONS (v2)
  // Each game gets its own fixed slot in the Game Window top bar, left of "−".
  // Slots are never moved once placed, and which slot shows is decided by CSS
  // straight from the selected game tab, so tab switches are instant.
  // ------------------------------------------------------------
  const HubBar = HX_HUBBAR; // one shared copy for every game


  function deepQuery(selector, root = document) {
    const direct = root.querySelector(selector);
    if (direct) return direct;
    const all = root.querySelectorAll('*');
    for (const el of all) {
      if (el.shadowRoot) {
        const found = deepQuery(selector, el.shadowRoot);
        if (found) return found;
      }
    }
    return null;
  }

  function deepQueryAll(selector, root = document, out = []) {
    out.push(...root.querySelectorAll(selector));
    for (const el of root.querySelectorAll('*')) {
      if (el.shadowRoot) deepQueryAll(selector, el.shadowRoot, out);
    }
    return out;
  }

  const bj = {
    running: false,
    halted: false,   // set by Stop: every wait in the job throws, so it stops mid-drink
    log: [],
    gameOrder: null,
    stepMin: 1000,
    stepMax: 1200,
    breakMin: 1200,
    breakMax: 1800,
    fillTolerance: 0.085,          // the game sends the real value with each order
    messUpChance: 1 / 30,          // how often a pour is deliberately just outside the range (0 = never)

    region: () => deepQuery('[aria-label="Bartender job"]'),
    canvas: () => deepQuery('canvas.bj-canvas'),
    sleep: (ms) => new Promise((r) => setTimeout(r, ms)).then(() => {
      if (bj.halted) throw new Error('Stopped');
    }),
    step() { return this.sleep(this.stepMin + Math.random() * (this.stepMax - this.stepMin)); },
    drinkBreak() { return this.sleep(this.breakMin + Math.random() * (this.breakMax - this.breakMin)); },

    stage() {
      return this.canvas()?.getAttribute('aria-label') || '';
    },

    servedCount() {
      return +((this.region()?.innerText.match(/(\d+) served/i) || [])[1] || 0);
    },

    order() {
      const region = this.region();
      if (!region) return [];
      const parts = [...(region.querySelectorAll('[aria-label="Current order"] span') || [])]
        .map((s) => s.textContent.trim())
        .filter(Boolean);
      if (parts.length >= 6) return parts.slice(0, 6);

      const lines = region.innerText.split('\n').map((s) => s.trim()).filter(Boolean);
      const i = lines.findIndex((s) => /^Order \d+/i.test(s));
      return lines.slice(i + 1, i + 7);
    },

    async waitFor(re, ms = 5000) {
      const start = Date.now();
      while (!re.test(this.stage()) && Date.now() - start < ms) await this.sleep(50);
      return re.test(this.stage());
    },

    click(name) {
      const region = this.region();
      if (!region) return false;
      const button = [...region.querySelectorAll('button')]
        .find((b) => b.textContent.trim().toLowerCase() === name.toLowerCase() || b.textContent.trim().includes(name));
      if (button) {
        button.click();
        return true;
      }
      return false;
    },

    key(type, key, code) {
      const c = this.canvas() || document.body;
      c.focus();
      const eventOpts = { key, code, keyCode: 32, which: 32, bubbles: true, cancelable: true };
      c.dispatchEvent(new KeyboardEvent(type, eventOpts));
      window.dispatchEvent(new KeyboardEvent(type, eventOpts));
    },

    tap(key, code = key) {
      this.key('keydown', key, code);
      this.key('keyup', key, code);
    },

    toScreen(x, y) {
      const c = this.canvas();
      if (!c) return [0, 0];
      const r = c.getBoundingClientRect();
      const scale = Math.min(r.width / GAME_SIZE, r.height / GAME_SIZE);
      return [
        r.left + (r.width - GAME_SIZE * scale) / 2 + x * scale,
        r.top + (r.height - GAME_SIZE * scale) / 2 + y * scale,
      ];
    },

    pointer(type, x, y) {
      const [clientX, clientY] = this.toScreen(x, y);
      const opts = {
        clientX, clientY, bubbles: true,
        pointerId: 1, pointerType: 'mouse', isPrimary: true,
        buttons: type === 'up' ? 0 : 1,
      };
      const c = this.canvas();
      if (!c) return;
      c.dispatchEvent(new PointerEvent('pointer' + type, opts));
      c.dispatchEvent(new MouseEvent('mouse' + type, opts));
    },

    watchOrders() {
      const bridge = window.miPlanetBartenderBridge;
      if (!bridge) return false;
      if (bridge.__bjWatching) return true;
      const request = bridge.request.bind(bridge);
      bridge.request = async (...args) => {
        const reply = await request(...args);
        if (typeof reply?.order?.target === 'number') {
          this.gameOrder = reply.order;
          if (Number.isFinite(reply.fillTolerance)) this.fillTolerance = reply.fillTolerance;
        }
        return reply;
      };
      bridge.__bjWatching = true;
      return true;
    },

    targetFor(bar) {
      const o = this.gameOrder;
      if (!o) return null;
      const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z]/g, '');
      const fruitOk = norm(bar[0]).includes(norm(o.fruit)) || norm(o.fruit).includes(norm(bar[0]));
      const spiritOk = norm(bar[1]) === norm(o.spirit);
      const glassOk = norm(bar[3]).startsWith(norm(o.glass));
      return fruitOk && spiritOk && glassOk ? o.target : null;
    },

    frame: () => new Promise((r) => requestAnimationFrame(r)),

    async shake() {
      let n = 0;
      while (/^Shake/.test(this.stage()) && n < 25) {
        this.tap('ArrowLeft');
        await this.sleep(180);
        this.tap('ArrowRight');
        await this.sleep(180);
        n++;
      }
    },

    async stir() {
      // Each Right-arrow press turns the spoon 1/16 of a circle. The game wants 1.5 turns
      // and 2.5 s of steady motion (gaps under 0.3 s), so a calm 0.11-0.18 s rhythm always passes.
      const deadline = Date.now() + 9000;
      while (/^Stir/.test(this.stage()) && Date.now() < deadline) {
        this.tap('ArrowRight');
        await this.sleep(110 + Math.random() * 70);
      }
      if (/^Stir/.test(this.stage())) await this.stirByDrag();   // backup: circle the spoon with the pointer
    },

    async stirByDrag() {
      const rx = 90, ry = rx / STIR_Y_SQUASH;
      let angle = Math.atan2((SPOON_GRAB.y - STIR_CENTRE.y) * STIR_Y_SQUASH, SPOON_GRAB.x - STIR_CENTRE.x);
      let x = SPOON_GRAB.x, y = SPOON_GRAB.y, t = 0;

      // A simulated pointer can't be "captured" in some browsers, which made the game ignore the grab.
      const cv = this.canvas();
      const hadOwnCapture = cv && Object.hasOwn(cv, 'setPointerCapture');
      const oldCapture = cv && cv.setPointerCapture;
      if (cv) cv.setPointerCapture = () => {};
      this.pointer('down', x, y);
      try {
        await this.sleep(50);
        while (/^Stir/.test(this.stage()) && t < 6000) {
          angle += Math.PI / 16;
          x = STIR_CENTRE.x + rx * Math.cos(angle);
          y = STIR_CENTRE.y + ry * Math.sin(angle);
          this.pointer('move', x, y);
          await this.sleep(40);
          t += 40;
        }
      } finally {
        this.pointer('up', x, y);
        if (cv) { if (hadOwnCapture) cv.setPointerCapture = oldCapture; else delete cv.setPointerCapture; }
      }
    },

    async pour(glass) {
      this.watchOrders();
      await this.sleep(200);

      const order = this.gameOrder;
      if (!order || typeof order.target !== 'number') return this.pourByWatching(glass);
      const finalTarget = order.target;
      const tol = Number.isFinite(this.fillTolerance) && this.fillTolerance > 0 ? this.fillTolerance : 0.085;
      let aim;
      if (Math.random() < this.messUpChance) {
        aim = finalTarget + (Math.random() < 0.5 ? -1 : 1) * tol * (1.15 + Math.random() * 0.3);   // just outside
      } else {
        const spread = (Math.random() + Math.random() + Math.random()) / 1.5 - 1;                    // -1..1, mostly near 0
        aim = finalTarget + spread * tol * 0.5;                                                       // within half the range
      }

      const c = this.canvas();
      const TAIL = 0.001;
      const jitteredTarget = Math.max(0.01, Math.min(1, aim));
      await this.sleep(150);

      let tilt = 0, fill = 0, active = true, last = performance.now();
      const press = () => {
        if (c) c.focus();
        this.key('keydown', ' ', 'Space');
        last = performance.now();
        active = true;
      };

      press();
      for (let frames = 0; fill + TAIL < jitteredTarget && frames < 3500 && !this.halted; frames++) {
        const now = await this.frame();
        const raw = now - last;
        const dt = Math.min(Math.max(raw, 0), MAX_FRAME_MS);
        last = now;
        tilt += ((active ? 1 : 0) - tilt) * (1 - Math.exp(-dt / TILT_TIME));
        if (active && tilt > TILT_TO_POUR) fill = Math.min(1, fill + dt * FILL_PER_MS);
      }

      this.key('keyup', ' ', 'Space');
      await this.sleep(300);
      return `fill ${fill.toFixed(3)} for target ${finalTarget} ±${tol}`;
    },

    maxPour: { 'Short glass': 3000, 'Tall glass': 2600, 'Cocktail glass': 2300 },

    goldLine() {
      const c = this.canvas();
      if (!c) return null;
      const ctx = c.getContext('2d');
      const { width: w, height: h } = c;
      try {
        const d = ctx.getImageData(0, 0, w, h).data;
        let best = null;
        for (let y = 0; y < h; y++) {
          let count = 0, minx = Infinity, maxx = 0;
          for (let x = 0; x < w; x++) {
            const i = (y * w + x) * 4;
            if (Math.abs(d[i] - GOLD[0]) < 45 && Math.abs(d[i + 1] - GOLD[1]) < 50 && Math.abs(d[i + 2] - GOLD[2]) < 60) {
              count++;
              minx = Math.min(minx, x);
              maxx = Math.max(maxx, x);
            }
          }
          if (count > 20 && maxx - minx > 90 && (!best || count > best.count)) {
            best = { y, minx, maxx, count };
          }
        }
        return best;
      } catch (err) {
        return null;
      }
    },

    columns(g) {
      const ctx = this.canvas().getContext('2d');
      const y0 = g.y - 40, H = 400;
      const xs = [0.3, 0.4, 0.5, 0.6, 0.7].map((f) => Math.round(g.minx + (g.maxx - g.minx) * f));
      return { y0, H, data: xs.map((x) => ctx.getImageData(x, y0, 1, H).data) };
    },

    looksLiquid([r, g, b]) {
      const isGold = Math.abs(r - GOLD[0]) < 35 && Math.abs(g - GOLD[1]) < 40 && Math.abs(b - GOLD[2]) < 50;
      return Math.max(r, g, b) - Math.min(r, g, b) > 25 && r > b + 5 && !isGold;
    },

    liquidTop(g, empty) {
      const { y0, H, data } = this.columns(g);
      const hit = (d, e, row) => {
        const i = row * 4;
        if (this.looksLiquid([d[i], d[i + 1], d[i + 2]])) return true;
        if (!e || e[i] + e[i + 1] + e[i + 2] > 300) return false;
        return Math.abs(d[i] - e[i]) + Math.abs(d[i + 1] - e[i + 1]) + Math.abs(d[i + 2] - e[i + 2]) > 40;
      };
      const rowIsLiquid = (row) => data.filter((d, k) => hit(d, empty?.[k], row)).length >= 3;
      for (let row = 0; row < H - 6; row++) {
        if (rowIsLiquid(row) && rowIsLiquid(row + 2)) return y0 + row;
      }
      return null;
    },

    async pourByWatching(glass) {
      const g = this.goldLine();
      const maxMs = this.maxPour[glass] || 2700;

      const pourStartedAt = performance.now();
      this.key('keydown', ' ', 'Space');

      if (!g) {
        try { await this.sleep(maxMs); } finally { this.key('keyup', ' ', 'Space'); }
        await this.sleep(300);
        return `${maxMs}ms blind fallback timer`;
      }

      try {
        const empty = this.columns(g).data;
        let t = 0, streak = 0;
        const stopLineY = g.y + 1.5;

        while (t < maxMs) {
          await this.sleep(25);
          t += 25;
          const top = this.liquidTop(g, empty);
          streak = top !== null && top <= stopLineY ? streak + 1 : 0;
          if (streak >= 2) break;
        }
      } finally {
        this.key('keyup', ' ', 'Space');
      }
      await this.sleep(300);
      return `${(performance.now() - pourStartedAt).toFixed(1)}ms by visual fallback`;
    },

    async serveOne() {
      const order = this.order();
      if (order.length < 6) throw new Error('Could not read order');
      const [fruit, spirit, mixer, glass, ice, mix] = order;

      await this.waitFor(/fresh ingredient/i);
      await this.step();
      if (!this.click(fruit)) {
        const fruitBtn = this.region().querySelector('button');
        if (fruitBtn) fruitBtn.click();
      }

      await this.waitFor(/^(Slice|Crush)/i, 4000);
      await this.step();
      this.tap('Enter');

      const choices = [
        [/spirit/i, spirit],
        [/mixer/i, mixer],
        [/glass/i, glass],
        [/ice/i, ice === 'Ice' ? 'Add ice' : 'No ice'],
      ];
      for (const [stage, name] of choices) {
        if (!(await this.waitFor(stage, 4000))) throw new Error('could not pick ' + name);
        await this.step();
        if (!this.click(name)) throw new Error('could not pick ' + name);
      }

      await this.waitFor(/^(Shake|Stir)/, 4000);
      await this.step();
      if (mix === 'Stir') await this.stir();
      else await this.shake();

      if (!(await this.waitFor(/^Pour/, 4000))) throw new Error('stuck at ' + this.stage().split('.')[0]);
      await this.sleep(400);
      await this.step();
      const pour = await this.pour(glass);

      await this.step();
      this.click('Serve drink');
      this.gameOrder = null;   // the next order brings its own target
      await this.sleep(800);
      await this.waitFor(/fresh ingredient/i, 6000);

      const line = `${order.join(' · ')} (pour ${pour})`;
      this.log.push(line);
      console.log('[bartender]', line);
    },

    async reopen() {
      deepQuery('[aria-label="Close bartender job"]')?.click();
      await this.sleep(1000);
      let card = deepQuery('button.mp-hub-card[aria-label="Bartender"]');
      if (!card?.offsetParent) {
        deepQuery('button.nav-button[aria-label="Games"]')?.click();
        await this.sleep(600);
        card = deepQuery('button.mp-hub-card[aria-label="Bartender"]');
      }
      card?.click();
      return this.waitFor(/fresh ingredient/i, 8000);
    },

    updateButton() {
      hubButtons.sync(this.running);
      const btn = document.getElementById(BTN_ID);
      if (!btn) return;
      btn.textContent = this.running ? 'Stop Auto' : 'Start Auto';
      btn.style.background = this.running ? '#c62828' : '#1b7f4b';
    },

    async start(count = Infinity) {
      if (this.running) return;
      if (!this.region()) return;
      this.watchOrders();
      this.halted = false;
      this.running = true;
      bartenderSession.start();
      this.updateButton();
      let failuresInARow = 0;

      for (let i = 0; i < count && this.running; i++) {
        // Session limit / short pauses (only between drinks).
        if (await bartenderSession.checkpoint(() => this.running && !this.halted) === 'stop') {
          this.stop();
          HubBar.popup('Auto-Bartender Stopped · time limit reached');
          break;
        }
        if (!this.running) break;
        try {
          await this.serveOne();
          failuresInARow = 0;
        } catch (e) {
          if (this.halted) break;
          failuresInARow++;
          this.log.push('reset: ' + e.message);
          if (failuresInARow >= 3 || !(await this.reopen())) {
            break;
          }
        }
        if (this.running && i + 1 < count) {
          try { await this.drinkBreak(); } catch (e) { break; }
        }
      }
      this.running = false;
      bartenderSession.end();
      this.updateButton();
    },

    stop() {
      this.running = false;
      this.halted = true;
      bartenderSession.end();
      this.key('keyup', ' ', 'Space');   // never leave the pour key held down
      this.updateButton();
    },
  };

  // Auto / Stop in the Game Window top bar (Bartender tab only).
  const bartenderSession = HX_SESSION('Bartender');
  const hubButtons = HubBar.autoStop('tm-bartender', 'Bartender',
    () => bj.start(),
    () => {
      bj.stop();
      HubBar.popup('Auto-Bartender Stopped');
    });

  function ensureButton() {
    if (!document.body) return;
    hubButtons.sync(bj.running);
    let btn = document.getElementById(BTN_ID);
    const inJob = Boolean(bj.region());

    if (!inJob) {
      if (bj.running) bj.stop();
      if (btn) btn.remove();
      return;
    }

    if (!btn) {
      btn = document.createElement('button');
      btn.id = BTN_ID;
      btn.type = 'button';
      Object.assign(btn.style, {
        position: 'fixed',
        top: '14px',
        right: '14px',
        zIndex: '2147483647',
        padding: '8px 14px',
        borderRadius: '8px',
        border: '1px solid rgba(255,255,255,0.3)',
        color: '#ffffff',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '13px',
        fontWeight: '600',
        cursor: 'pointer',
        boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
      });
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (bj.running) bj.stop();
        else bj.start();
      });
      document.body.appendChild(btn);
    }

    // The old floating button is only a backup for when the Game Window bar isn't there.
    btn.style.display = HubBar.bar() ? 'none' : '';
    bj.updateButton();
  }

  function init() {
    ensureButton();
    if (!bj.watchOrders()) {
      const poll = setInterval(() => {
        if (bj.watchOrders()) clearInterval(poll);
      }, 500);
      setTimeout(() => clearInterval(poll), 30000);
    }
    setInterval(ensureButton, 400);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
}

// ===== 5. Bingo =====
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

// ===== 6. Room Automation =====
function akRoomAutomation() {
(() => {
    'use strict';

    const LOG = (...a) => console.log('[PadAuto]', ...a);
    const STORE_KEY = 'mpPadAutomationState';

    let isRunning = false;
    let isPopupOpen = false;
    let panelClosedByUser = false;   // X pressed: stay closed (even after self-heal / reload) until you open it
    let runId = 0;              // each loop owns a run id; a new start kills any old loop
    let lastBeat = 0;           // last time the loop showed signs of life
    let runtimeInterval = null;
    let elapsedMs = 0;
    let lastTickTime = 0;
    let candyCount = 0;
    let mudCount = 0;
    // C / U / M switches: Candy canes, Upvotes, Mud. All on by default; remembered.
    const TOGGLE_KEY = 'hexedRoomAutomationToggles';
    const toggles = (() => {
        const t = { candy: true, upvote: true, mud: true, sayRates: true };
        try { Object.assign(t, JSON.parse(localStorage.getItem(TOGGLE_KEY) || '{}')); } catch (_) {}
        return t;
    })();
    let upvoteCount = 0;
    let votedInCurrentRoom = false;
    let lastRoomNameEl = null;
    let lastStopReason = '';
    let lastRoomNote = '';   // what happened in the last room (players seen, chat sent or why not)
    let errorCount = 0;
    let restartCount = 0;

    // --- Persistence (survives page reloads in the same tab) ---
    const saveState = () => {
        try {
            sessionStorage.setItem(STORE_KEY, JSON.stringify({
                running: isRunning,
                savedAt: Date.now(),
                panelClosedByUser,
                candy: candyCount,
                mud: mudCount,
                upvotes: upvoteCount,
                elapsed: getCurrentRuntimeMs()
            }));
        } catch (_) { /* storage unavailable: ignore */ }
    };

    const loadState = () => {
        try {
            const raw = sessionStorage.getItem(STORE_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch (_) {
            return null;
        }
    };

    // --- Background-tab safe sleep ---
    // Chrome throttles setTimeout in hidden tabs (down to once a minute).
    // Worker timers are not throttled the same way. We race both, so if the
    // worker is blocked by the site, the normal timer still resolves.
    const workerSleep = (() => {
        try {
            const src = 'onmessage=(e)=>{setTimeout(()=>postMessage(e.data.id),e.data.ms);};';
            const w = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
            const pending = new Map();
            let nextId = 1;
            w.onmessage = (e) => {
                const r = pending.get(e.data);
                if (r) { pending.delete(e.data); r(); }
            };
            return (ms) => new Promise((res) => {
                const id = nextId++;
                pending.set(id, res);
                w.postMessage({ id, ms });
            });
        } catch (_) {
            return null;
        }
    })();

    const sleep = (ms) => {
        const normal = new Promise((resolve) => setTimeout(resolve, ms));
        if (!workerSleep) return normal;
        return Promise.race([normal, workerSleep(ms)]);
    };

    const formatRuntime = (ms) => {
        const totalSec = Math.floor(ms / 1000);
        const hrs = Math.floor(totalSec / 3600);
        const mins = Math.floor((totalSec % 3600) / 60);
        const secs = totalSec % 60;
        const pad = (n) => String(n).padStart(2, '0');
        return hrs > 0
            ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}`
            : `${pad(mins)}:${pad(secs)}`;
    };

    // --- Floating Control Popup ---
    const popup = document.createElement('div');
    popup.id = 'mp-pad-automation-panel';
    Object.assign(popup.style, {
        position: 'fixed',
        top: '78px',
        left: '4px',
        zIndex: '2147483647',
        display: 'none',
        flexDirection: 'column',
        gap: '8px',
        minWidth: '225px',
        background: '#121218',
        color: '#e6e6fa',
        border: '1px solid #8a2be2',
        borderRadius: '8px',
        padding: '10px 12px',
        fontFamily: 'monospace',
        fontSize: '12px',
        boxShadow: '0 6px 18px rgba(0, 0, 0, 0.75)',
        pointerEvents: 'auto'
    });

    const headerRow = document.createElement('div');
    Object.assign(headerRow.style, {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '10px'
    });

    const titleEl = document.createElement('span');
    titleEl.textContent = 'Room Automation';
    titleEl.style.fontWeight = 'bold';
    titleEl.style.color = '#d8b4fe';

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', 'Close control panel');
    closeBtn.textContent = '×';
    closeBtn.title = 'Close (does not start or stop anything)';
    Object.assign(closeBtn.style, {
        background: 'transparent',
        color: '#e6e6fa',
        border: 'none',
        outline: 'none',
        boxShadow: 'none',
        fontSize: '16px',
        lineHeight: '1',
        cursor: 'pointer',
        padding: '0 4px',
        flexShrink: '0'
    });

    // Fixed size, so the game's own button styles can't stretch the X over anything.
    [['width', '22px'], ['height', '22px'], ['min-width', '22px'], ['min-height', '22px'],
     ['max-width', '22px'], ['max-height', '22px'], ['padding', '0'], ['margin', '0'],
     ['display', 'inline-flex'], ['align-items', 'center'], ['justify-content', 'center'],
     ['line-height', '1'], ['flex', '0 0 22px'], ['position', 'relative'], ['box-sizing', 'border-box']
    ].forEach(([k, v]) => closeBtn.style.setProperty(k, v, 'important'));

    const actionRow = document.createElement('div');
    Object.assign(actionRow.style, {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '10px',
        minHeight: '28px'
    });

    const startStopBtn = document.createElement('button');
    startStopBtn.type = 'button';
    startStopBtn.id = 'mp-room-automation-toggle';
    startStopBtn.dataset.tmHubControl = '1';
    closeBtn.dataset.tmHubControl = '1';
    Object.assign(startStopBtn.style, {
        background: '#22c55e',
        color: '#0b0b0f',
        border: 'none',
        outline: 'none',
        boxShadow: 'none',
        borderRadius: '4px',
        padding: '6px 12px',
        fontWeight: 'bold',
        fontFamily: 'monospace',
        fontSize: '12px',
        lineHeight: '1.1',
        cursor: 'pointer',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: '0',
        whiteSpace: 'nowrap',
        visibility: 'visible',
        opacity: '1'
    });

    const statsEl = document.createElement('span');
    statsEl.style.fontSize = '11px';
    statsEl.style.opacity = '0.9';
    statsEl.style.whiteSpace = 'nowrap';

    const runtimeEl = document.createElement('div');
    runtimeEl.style.fontSize = '11px';
    runtimeEl.style.color = '#a5f3fc';
    runtimeEl.style.whiteSpace = 'nowrap';

    // Shows why it last stopped / how many times it self-healed
    const statusEl = document.createElement('div');
    statusEl.style.fontSize = '10px';
    statusEl.style.color = '#fbbf24';
    statusEl.style.whiteSpace = 'normal';
    statusEl.style.maxWidth = '240px';

    // C U M switch buttons
    const toggleRow = document.createElement('div');
    Object.assign(toggleRow.style, { display: 'flex', gap: '6px' });
    const toggleDefs = [
        ['candy', 'C', 'Candy canes'],
        ['upvote', 'U', 'Upvotes'],
        ['mud', 'M', 'Mud']
    ];
    const toggleBtns = toggleDefs.map(([key, letter, name]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = letter;
        b.dataset.tmHubControl = '1';
        Object.assign(b.style, {
            flex: '1', height: '26px', borderRadius: '4px', cursor: 'pointer',
            fontFamily: 'monospace', fontWeight: 'bold', fontSize: '13px', outline: 'none',
            transition: 'background-color .2s ease, color .2s ease, border-color .2s ease, opacity .2s ease'
        });
        // Center the letter exactly, whatever the game's own button styles say.
        [['display', 'flex'], ['align-items', 'center'], ['justify-content', 'center'],
         ['padding', '0'], ['margin', '0'], ['min-width', '0'], ['min-height', '0'],
         ['line-height', '1'], ['text-align', 'center'], ['text-indent', '0'],
         ['letter-spacing', '0'], ['box-sizing', 'border-box'], ['vertical-align', 'middle']
        ].forEach(([k, v]) => b.style.setProperty(k, v, 'important'));
        const paint = () => {
            const on = toggles[key];
            b.style.background = on ? '#6d28d9' : '#1f1f29';
            b.style.border = `1px solid ${on ? '#a78bfa' : '#3f3f4f'}`;
            b.style.color = on ? '#f5f3ff' : '#6b6b80';
            b.setAttribute('aria-pressed', String(on));
            b.title = `${name}: ${on ? 'ON' : 'OFF'} (click to turn ${on ? 'off' : 'on'})`;
        };
        paint();
        b.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (!e.isTrusted) return;
            toggles[key] = !toggles[key];
            try { localStorage.setItem(TOGGLE_KEY, JSON.stringify(toggles)); } catch (_) {}
            paint();
        });
        toggleRow.append(b);
        return b;
    });

    // "doing rates" message switch (its own row, so C U M stays C U M)
    const sayRow = document.createElement('div');
    Object.assign(sayRow.style, { display: 'flex' });
    const sayBtn = document.createElement('button');
    sayBtn.type = 'button';
    sayBtn.dataset.tmHubControl = '1';
    sayBtn.textContent = 'Say "doing rates"';
    Object.assign(sayBtn.style, {
        flex: '1', height: '24px', borderRadius: '4px', cursor: 'pointer',
        fontFamily: 'monospace', fontWeight: 'bold', fontSize: '11px', outline: 'none',
        transition: 'background-color .2s ease, color .2s ease, border-color .2s ease'
    });
    [['display', 'flex'], ['align-items', 'center'], ['justify-content', 'center'],
     ['padding', '0'], ['margin', '0'], ['min-width', '0'], ['min-height', '0'],
     ['line-height', '1'], ['text-align', 'center'], ['box-sizing', 'border-box']
    ].forEach(([k, v]) => sayBtn.style.setProperty(k, v, 'important'));
    const paintSay = () => {
        const on = toggles.sayRates;
        sayBtn.style.background = on ? '#6d28d9' : '#1f1f29';
        sayBtn.style.border = `1px solid ${on ? '#a78bfa' : '#3f3f4f'}`;
        sayBtn.style.color = on ? '#f5f3ff' : '#6b6b80';
        sayBtn.setAttribute('aria-pressed', String(on));
        sayBtn.title = `Say "doing rates" once when other players are in the room: ${on ? 'ON' : 'OFF'}`;
    };
    paintSay();
    sayBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!e.isTrusted) return;
        toggles.sayRates = !toggles.sayRates;
        try { localStorage.setItem(TOGGLE_KEY, JSON.stringify(toggles)); } catch (_) {}
        paintSay();
    });
    sayRow.append(sayBtn);

    headerRow.append(titleEl, closeBtn);
    actionRow.append(startStopBtn, statsEl);
    popup.append(headerRow, actionRow, toggleRow, sayRow, runtimeEl, statusEl);
    document.body.appendChild(popup);

    const getRoomNameAnchor = () => {
        const candidates = [
            ...document.querySelectorAll(
                '.room-info-name, .room-name, .pad-name, .room-title, .pad-title, [class*="room-name"], [class*="pad-name"], [class*="room-title"]'
            )
        ].filter((el) => {
            if (!el.isConnected) return false;
            const r = el.getBoundingClientRect();
            return r.width > 0 && r.height > 0 && el.textContent && el.textContent.trim().length > 0;
        });

        if (candidates.length > 0) {
            candidates.sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left);
            return candidates[0];
        }

        const scoreEl = document.querySelector('.room-info-score');
        if (scoreEl) {
            const parent = scoreEl.closest('.room-info, .room-info-card, .pad-info, .room-header, .pad-header') || scoreEl.parentElement;
            if (parent) {
                const textNodeEl = [...parent.querySelectorAll('span, div, h1, h2, h3, p')].find((el) => {
                    const r = el.getBoundingClientRect();
                    return r.width > 20 && r.height > 10 && el.textContent.trim().length > 0 && !el.classList.contains('room-info-score');
                });
                if (textNodeEl) return textNodeEl;
                return parent;
            }
        }
        return null;
    };

    const POS_KEY = 'hexedRoomAutomationPos2';   // new key: old dragged positions no longer override the new default
    let userPos = (() => {
        try {
            const p = JSON.parse(localStorage.getItem(POS_KEY) || 'null');
            return p && Number.isFinite(p.left) && Number.isFinite(p.top) ? p : null;
        } catch (_) { return null; }
    })();
    const clampToView = (left, top) => {
        const w = popup.offsetWidth || 225;
        const h = popup.offsetHeight || 90;
        return {
            left: Math.round(Math.min(Math.max(0, left), Math.max(0, window.innerWidth - w))),
            top: Math.round(Math.min(Math.max(0, top), Math.max(0, window.innerHeight - h)))
        };
    };
    const applyUserPos = () => {
        const p = clampToView(userPos.left, userPos.top);
        popup.style.left = `${p.left}px`;
        popup.style.top = `${p.top}px`;
    };

    // Default spot: top-right corner. Its top is level with the top of the HUD cards, and
    // the gap on the right equals the gap above the cards.
    const placePanelTopRight = () => {
        const cards = [...document.querySelectorAll('#top-hud .hud-card, .hud-card')]
            .map((c) => c.getBoundingClientRect())
            .filter((r) => r.width > 0 && r.height > 0);
        const gap = Math.max(0, Math.round(cards.length ? Math.min(...cards.map((r) => r.top)) : 12));
        const w = popup.offsetWidth || 225;
        popup.style.top = `${gap}px`;
        popup.style.left = `${Math.max(0, Math.round(window.innerWidth - w - gap))}px`;
        popup.dataset.mpPlaced = 'true';
    };

    const placePanelUnderRoomName = (force = false) => {
        if (userPos) { applyUserPos(); return; } // the user put it somewhere: keep it there
        placePanelTopRight();
        return;
        const anchor = getRoomNameAnchor();
        if (!anchor) {
            if (force) {
                popup.style.top = '78px';
                popup.style.left = '4px';
            }
            return;
        }

        const rect = anchor.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) return;

        if (!force && anchor === lastRoomNameEl && popup.dataset.mpPlaced === 'true') {
            return;
        }

        lastRoomNameEl = anchor;
        popup.dataset.mpPlaced = 'true';

        const panelWidth = popup.offsetWidth || 225;
        const maxLeft = Math.max(4, window.innerWidth - panelWidth - 4);
        const leftPx = Math.min(Math.max(4, Math.round(rect.left - 12)), maxLeft);
        const topPx = Math.min(
            Math.max(4, Math.round(rect.bottom + 14)),
            Math.max(4, window.innerHeight - 120)
        );

        popup.style.left = `${leftPx}px`;
        popup.style.top = `${topPx}px`;
    };

    const ensurePanelIntegrity = (forcePosition = false) => {
        if (!popup.isConnected) {
            document.body.appendChild(popup);
        }
        if (!headerRow.contains(titleEl)) headerRow.prepend(titleEl);
        if (!headerRow.contains(closeBtn)) headerRow.append(closeBtn);
        if (!actionRow.contains(startStopBtn)) actionRow.prepend(startStopBtn);
        if (!actionRow.contains(statsEl)) actionRow.append(statsEl);
        if (!popup.contains(toggleRow)) actionRow.after(toggleRow);
        if (!popup.contains(sayRow)) toggleRow.after(sayRow);
        if (!popup.contains(runtimeEl)) popup.append(runtimeEl);
        if (!popup.contains(statusEl)) popup.append(statusEl);

        popup.style.display = isPopupOpen ? 'flex' : 'none';
        if (isPopupOpen) {
            placePanelUnderRoomName(forcePosition);
        }
    };

    function getCurrentRuntimeMs() {
        if (!isRunning) return elapsedMs;
        return elapsedMs + (performance.now() - lastTickTime);
    }

    const refreshLabels = () => {
        const nextText = isRunning ? 'STOP' : 'START';
        if (startStopBtn.textContent !== nextText) {
            startStopBtn.textContent = nextText;
        }
        startStopBtn.style.background = isRunning ? '#ef4444' : '#22c55e';
        startStopBtn.setAttribute('aria-pressed', String(isRunning));
        startStopBtn.title = isRunning ? 'Stop Room Automation' : 'Start Room Automation';
        // Never let anything hide the button: STOP must always be clickable.
        startStopBtn.style.setProperty('display', 'inline-flex', 'important');
        startStopBtn.style.setProperty('visibility', 'visible', 'important');
        startStopBtn.style.setProperty('opacity', '1', 'important');
        startStopBtn.style.setProperty('pointer-events', 'auto', 'important');
        statsEl.textContent = `C:${candyCount} | U:${upvoteCount} | M:${mudCount}`;
        runtimeEl.textContent = `Runtime: ${formatRuntime(getCurrentRuntimeMs())}`;

        const bits = [];
        if (lastRoomNote) bits.push(lastRoomNote);
        if (!isRunning && lastStopReason) bits.push(`Stopped: ${lastStopReason}`);
        if (restartCount) bits.push(`Self-heals: ${restartCount}`);
        if (errorCount) bits.push(`Errors: ${errorCount}`);
        statusEl.textContent = bits.join(' | ');
        statusEl.style.display = bits.length ? 'block' : 'none';
    };

    const startRuntimeClock = () => {
        clearInterval(runtimeInterval);
        lastTickTime = performance.now();
        runtimeInterval = setInterval(() => {
            if (!isRunning) return;
            runtimeEl.textContent = `Runtime: ${formatRuntime(getCurrentRuntimeMs())}`;
            saveState();
        }, 1000);
    };

    const stopRuntimeClock = () => {
        clearInterval(runtimeInterval);
        if (isRunning) {
            elapsedMs += performance.now() - lastTickTime;
        }
        lastTickTime = performance.now();
    };

    // The ONLY way the script stops. Every stop is logged with a reason.
    const stopAutomation = (reason = 'unknown') => {
        stopRuntimeClock();
        isRunning = false;
        runId++; // kills the running loop
        lastStopReason = reason;
        LOG('STOPPED:', reason);
        saveState();
        refreshLabels();
        ensurePanelIntegrity(false);
    };

    const startAutomation = () => {
        sentHome = false;
        isRunning = true;
        if (!panelClosedByUser) isPopupOpen = true;
        votedInCurrentRoom = false;
        lastStopReason = '';
        startRuntimeClock();
        saveState();
        refreshLabels();
        ensurePanelIntegrity(true);
        launchLoop();
    };

    // --- Open Panel When "Random Room" Is Clicked ---
    document.addEventListener('click', (e) => {
        if (!e.isTrusted) return;
        if (!(e.target instanceof Element)) return;
        if (e.target.closest('#random-room-button')) {
            panelClosedByUser = false;
            isPopupOpen = true;
            refreshLabels();
            ensurePanelIntegrity(true);
            setTimeout(() => {
                if (isPopupOpen) placePanelUnderRoomName(true);
            }, 400);
        }
    }, true);

    // --- Instant Parallel Event Dispatch ---
    const fireClickFast = (target, clientX, clientY) => {
        if (!target || !target.isConnected) return;

        const opts = {
            bubbles: true,
            cancelable: true,
            composed: true,
            view: window,
            clientX,
            clientY,
            button: 0,
            buttons: 1
        };

        try {
            target.dispatchEvent(new PointerEvent('pointerdown', { ...opts, pointerType: 'mouse' }));
            target.dispatchEvent(new MouseEvent('mousedown', { ...opts, buttons: 1 }));
            target.dispatchEvent(new PointerEvent('pointerup', { ...opts, buttons: 0, pointerType: 'mouse' }));
            target.dispatchEvent(new MouseEvent('mouseup', { ...opts, buttons: 0 }));
            target.dispatchEvent(new MouseEvent('click', { ...opts, buttons: 0 }));
            if (typeof target.click === 'function') {
                target.click();
            }
        } catch (err) {
            errorCount++;
            LOG('click error (ignored):', err);
        }
    };

    const activateCandyButton = (btn) => {
        if (!btn || !btn.isConnected) return;
        const rect = btn.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;

        const img = btn.querySelector('img.mp-christmas-candy-icon, img');
        if (img) fireClickFast(img, cx, cy);
        fireClickFast(btn, cx, cy);
    };

    const countCandy = (btn) => {
        if (btn.dataset.mpCounted === 'true') return;
        btn.dataset.mpCounted = 'true';
        candyCount++;
        refreshLabels();
    };

    const collectAllCandyCanes = () => {
        if (!isRunning || !toggles.candy) return 0;
        const buttons = document.querySelectorAll('button.mp-pad-candy-cane');
        let triggered = 0;

        buttons.forEach((btn) => {
            if (!btn.isConnected) return;

            const now = performance.now();
            const lastTried = Number(btn.dataset.mpLastTried || '0');
            if (now - lastTried < 140) return;

            btn.dataset.mpLastTried = String(now);
            activateCandyButton(btn);
            triggered++;

            setTimeout(() => {
                if (!btn.isConnected) {
                    countCandy(btn);
                    return;
                }
                if (isRunning) {
                    btn.dataset.mpLastTried = String(performance.now());
                    activateCandyButton(btn);
                    setTimeout(() => {
                        if (!btn.isConnected) countCandy(btn);
                    }, 90);
                }
            }, 80);
        });

        return triggered;
    };

    const alive = (myRun) => isRunning && myRun === runId;

    const sweepCandyCanesWindow = async (myRun, durationMs = 1100, stepMs = 150) => {
        const endAt = performance.now() + durationMs;
        while (alive(myRun) && performance.now() < endAt) {
            collectAllCandyCanes();
            lastBeat = Date.now();
            await sleep(stepMs);
        }
        if (alive(myRun)) {
            collectAllCandyCanes();
        }
    };

    // --- Pad sweep: candy canes and mud ("dirt spots") ---
    // Picks things up across the pad's diamond floor: starting at the top corner, down
    // toward the left corner, then working across toward the right corner. (Strips that
    // run along the top-left edge, from that edge toward the right corner; each strip is
    // done from its top end down to its left end.) One at a time, fast: click, wait for the game's
    // answer, short gap, next. Anything the server refuses ("slow down") is retried.
    const STEP_GAP_MS = 110;   // gap between pickups
    const STRIP = 0.12;  // strip width, as a share of the floor (12%)

    // The pad floor's diamond: top, left and right corners, from the layer the game
    // draws the pickups on (it covers the room), or from the pickups themselves.
    const floorBox = (targets) => {
        for (const id of ['mp-pad-cleaning', 'mp-candy-canes']) {
            const el = document.getElementById(id);
            const r = el && !el.hidden ? el.getBoundingClientRect() : null;
            if (r && r.width > 40 && r.height > 40) return r;
        }
        const xs = targets.map((t) => t.r.left + t.r.width / 2), ys = targets.map((t) => t.r.top + t.r.height / 2);
        const left = Math.min(...xs), top = Math.min(...ys);
        return { left, top, width: Math.max(1, Math.max(...xs) - left), height: Math.max(1, Math.max(...ys) - top) };
    };

    const mudSpots = () => {
        const layer = document.getElementById('mp-pad-cleaning');
        if (!layer || layer.hidden) return [];
        return [...layer.querySelectorAll(':scope > button.mp-scuff')];
    };
    const caneButtons = () => [...document.querySelectorAll('button.mp-pad-candy-cane')];
    const isWaiting = (btn) => btn.disabled || btn.hasAttribute('aria-busy') && btn.getAttribute('aria-busy') !== 'false';

    const sweepTargets = (want) => {
        const list = [];
        if (want.candy) caneButtons().forEach((b) => list.push({ btn: b, kind: 'candy' }));
        if (want.mud) mudSpots().forEach((b) => list.push({ btn: b, kind: 'mud' }));
        const items = list
            .filter((t) => t.btn.isConnected)
            .map((t) => ({ ...t, r: t.btn.getBoundingClientRect() }));
        if (!items.length) return items;
        // Diamond coordinates: u runs from the top corner toward the left corner,
        // v from the top corner toward the right corner (0 at top, 1 at the far corner).
        const box = floorBox(items);
        for (const t of items) {
            const px = (t.r.left + t.r.width / 2) - (box.left + box.width / 2);
            const py = (t.r.top + t.r.height / 2) - box.top;
            t.u = py / box.height - px / box.width;
            t.v = py / box.height + px / box.width;
            t.strip = Math.floor(Math.max(0, t.v) / STRIP);
        }
        return items.sort((a, b) => (a.strip - b.strip) || (a.u - b.u));
    };

    // keepGoing(): whether to continue. want: { candy, mud }. minMs: keep watching at
    // least this long (candy canes can pop in late). maxMs: never longer than this.
    const sweepPad = async (keepGoing, want, minMs = 0, maxMs = 8000) => {
        const start = performance.now();
        const refusedAt = new WeakMap();
        let backoffMs = 150;
        while (keepGoing() && performance.now() - start < maxMs) {
            const now = performance.now();
            const all = sweepTargets(want);
            const next = all.find((t) => !isWaiting(t.btn) && !(now - (refusedAt.get(t.btn) || -1e9) < backoffMs));
            if (!next) {
                if (!all.length && now - start >= minMs) return;   // pad is clean
                await sleep(40);                                    // answers on the way / late canes / backoff
                continue;
            }
            const { btn, kind } = next;
            if (kind === 'candy') activateCandyButton(btn); else btn.click();
            lastBeat = Date.now();
            const waitUntil = performance.now() + 3000;
            await sleep(20);
            while (btn.isConnected && isWaiting(btn) && performance.now() < waitUntil) await sleep(25);
            if (!btn.isConnected) {
                if (kind === 'candy') countCandy(btn); else { mudCount++; refreshLabels(); }
                backoffMs = 150;
            } else {
                refusedAt.set(btn, performance.now());               // refused: come back to it shortly
                backoffMs = Math.min(1500, backoffMs * 2);
            }
            await sleep(STEP_GAP_MS);
        }
    };

    // New canes/mud showing up while automation runs: sweep them straight away.
    let sweepBusy = false;
    const kickSweep = () => {
        if (!isRunning || sweepBusy || (!toggles.candy && !toggles.mud)) return;
        const myRun = runId;
        sweepBusy = true;
        sweepPad(() => alive(myRun), { candy: toggles.candy, mud: toggles.mud })
            .finally(() => { sweepBusy = false; });
    };

    // --- Auto-Rate Logic ---
    const isVoteAlreadyActive = (voteBtn) => {
        if (!voteBtn) return false;
        return (
            voteBtn.getAttribute('aria-pressed') === 'true' ||
            voteBtn.classList.contains('active') ||
            voteBtn.classList.contains('voted') ||
            voteBtn.classList.contains('selected') ||
            voteBtn.dataset.voted === 'true'
        );
    };

    const dispatchVoteClick = (voteBtn) => {
        if (!voteBtn || !voteBtn.isConnected) return;
        const rect = voteBtn.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;

        const arrow = voteBtn.querySelector('.room-vote-arrow');
        if (arrow) {
            fireClickFast(arrow, cx, cy);
        }
        fireClickFast(voteBtn, cx, cy);
    };

    const upvoteCurrentPad = async (myRun) => {
        if (votedInCurrentRoom || !toggles.upvote) return false;

        const voteBtn = document.querySelector(
            'button.room-vote-up[data-mp-rate="up"], button.room-vote-up, [data-mp-rate="up"]'
        );
        if (!voteBtn || voteBtn.disabled) return false;

        if (isVoteAlreadyActive(voteBtn)) {
            votedInCurrentRoom = true;
            return false;
        }

        dispatchVoteClick(voteBtn);
        await sleep(140);

        if (alive(myRun) && voteBtn.isConnected && !voteBtn.disabled && !isVoteAlreadyActive(voteBtn)) {
            dispatchVoteClick(voteBtn);
            await sleep(120);
        }

        votedInCurrentRoom = true;
        upvoteCount++;
        refreshLabels();
        return true;
    };

    // Leave: right after a vote the game greys out Random until the vote is saved, so
    // wait for it to be usable, click it, and check the move really started (retry if not).
    const hopToRandomRoom = async (myRun) => {
        for (let attempt = 0; attempt < 3 && alive(myRun); attempt++) {
            let btn = null;
            const until = performance.now() + 6000;
            while (alive(myRun) && performance.now() < until) {
                btn = document.getElementById('random-room-button');
                if (btn && !btn.disabled) break;
                await sleep(80);
            }
            if (!alive(myRun) || !btn || btn.disabled) continue;
            votedInCurrentRoom = false;
            btn.click();
            const check = performance.now() + 2500;
            while (alive(myRun) && performance.now() < check) {
                if (!roomReady() || roomMarker() !== markerBeforeHop) return true;   // on the way
                await sleep(80);
            }
            LOG('Random did not move us, trying again');
        }
        return false;
    };

    // --- Room loading ---
    // A room counts as fully loaded when the game's loading screen is gone, the Random
    // button is usable again, and (after a hop) the room shown has changed.
    const roomMarker = () => {
        const name = document.querySelector('.room-info-name')?.textContent || '';
        const score = document.querySelector('.room-info-score')?.getAttribute('aria-label') || '';
        return name + '|' + score;
    };
    let markerBeforeHop = null;
    const roomReady = () => {
        const loadingEl = document.querySelector('.mp-loading');
        const loadingShown = !!loadingEl && !loadingEl.hidden && loadingEl.getClientRects().length > 0;
        const rnd = document.getElementById('random-room-button');
        return !loadingShown && !!rnd && !rnd.disabled;
    };
    const waitForRoomLoad = async (myRun, maxMs = 12000) => {
        const start = performance.now();
        let sawLoading = false;
        while (alive(myRun) && performance.now() - start < maxMs) {
            lastBeat = Date.now();
            if (!roomReady()) sawLoading = true;
            const changed = markerBeforeHop === null || sawLoading || roomMarker() !== markerBeforeHop;
            if (roomReady() && changed) break;
            await sleep(100);
        }
        markerBeforeHop = null;
        await sleep(500);   // let the room finish settling (avatars, canes, mud)
    };

    // --- "doing rates" (only when at least one other player is in the room) ---
    const RATES_MESSAGE = 'doing rates';
    // Other players' avatars: the game draws each one as .mp-remote in the room.
    const othersInRoom = () => {
        const layer = document.getElementById('furniture-layer');
        const found = new Set((layer || document).querySelectorAll('.mp-remote'));
        return found.size;
    };
    // Returns '' when sent, or the reason it wasn't.
    const sendDoingRates = async () => {
        const form = document.querySelector('.mp-chat-form');
        const input = form && form.querySelector('input');
        if (!form || !input) return 'chat box not found';
        if ((input.getAttribute('aria-label') || '').toLowerCase().includes('private')) return 'you are in a whisper';
        if (input.value.trim()) return 'you have text in the chat box';
        const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
        setter.call(input, RATES_MESSAGE);
        input.dispatchEvent(new Event('input', { bubbles: true }));
        if (typeof form.requestSubmit === 'function') form.requestSubmit();
        else form.querySelector('button[type="submit"]')?.click();
        await sleep(300);
        // The game empties the box once it has sent the message. Still there? Press Send.
        if (input.value === RATES_MESSAGE) {
            form.querySelector('button[type="submit"], button')?.click();
            await sleep(300);
        }
        if (input.value === RATES_MESSAGE) {
            setter.call(input, '');
            input.dispatchEvent(new Event('input', { bubbles: true }));
            return 'the game did not take the message (not connected?)';
        }
        return '';
    };

    // --- One room ---
    // fully load into room > pick up candy canes and mud > pause 3s > send "doing rates"
    // > pause 1s > rate up > leave
    const doOneCycle = async (myRun) => {
        await waitForRoomLoad(myRun);
        if (!alive(myRun)) return;

        // Pick up candy canes and mud (top corner -> left corner -> across to the right corner).
        while (sweepBusy && alive(myRun)) await sleep(40);
        if (toggles.candy || toggles.mud) {
            await sweepPad(() => alive(myRun), { candy: toggles.candy, mud: toggles.mud }, 1100);
        }
        if (!alive(myRun)) return;

        // Someone here: pause 3s > send "doing rates" > pause 1s. Empty room: no pauses.
        const others = othersInRoom();
        const who = others === 1 ? '1 player' : `${others} players`;
        if (others > 0 && toggles.sayRates) {
            await sleep(3000);                               // pause 3 seconds
            if (!alive(myRun)) return;
            const why = await sendDoingRates();
            lastRoomNote = why ? `Last room: ${who} → NOT sent: ${why}` : `Last room: ${who} → said "${RATES_MESSAGE}"`;
            LOG(lastRoomNote);
            refreshLabels();
            await sleep(why ? 0 : 1700);                     // pause 2 seconds (300ms already spent checking)
            if (!alive(myRun)) return;
        } else {
            lastRoomNote = others > 0 ? `Last room: ${who} (Say "doing rates" is off)` : 'Last room: empty';
            refreshLabels();
        }

        await upvoteCurrentPad(myRun);                       // rate up
        await sleep(260);
        if (!alive(myRun)) return;

        markerBeforeHop = roomMarker();                      // leave
        await hopToRandomRoom(myRun);
    };

    // --- Quick clear: click the pad's rating number ---
    // Separate from Room Automation. One press on the rating number collects every candy
    // cane and cleans all the mud (top corner -> left corner -> across to the right corner),
    // then upvotes, in the pad you're in right now only. No box, no styling.
    const quickStyle = document.createElement('style');
    // Invisible: no border, outline, shadow, background or tap flash, in any state.
    quickStyle.textContent = `
        .room-info-score { cursor: pointer !important; user-select: none !important; -webkit-user-select: none !important;
                           pointer-events: auto !important; -webkit-tap-highlight-color: transparent !important; }
        .room-info-score:hover, .room-info-score:active, .room-info-score:focus, .room-info-score:focus-visible {
            outline: none !important; border-color: transparent !important; box-shadow: none !important; background: none !important;
        }
    `;
    (document.head || document.documentElement).appendChild(quickStyle);

    let quickBusy = false;
    const quickClearPad = async () => {
        if (quickBusy) return;
        quickBusy = true;
        try {
            await sweepPad(() => true, { candy: true, mud: true }, 0, 8000);
            const voteBtn = document.querySelector('button.room-vote-up');
            if (voteBtn && voteBtn.isConnected && !voteBtn.disabled && !isVoteAlreadyActive(voteBtn)) {
                voteBtn.click();
            }
        } catch (err) {
            LOG('quick clear error:', err);
        } finally {
            quickBusy = false;
        }
    };

    // Trigger: press and release on the number. The game's top bar can swallow normal
    // clicks (Safari), so the release (pointerup) is used, with click as a backup.
    let scorePressed = false;
    let lastQuickTrigger = -Infinity;
    const onScore = (e) => e.isTrusted && e.target instanceof Element && !!e.target.closest('.room-info-score');
    const triggerQuick = () => {
        if (performance.now() - lastQuickTrigger < 700) return;   // one press = one run
        lastQuickTrigger = performance.now();
        quickClearPad();
    };
    document.addEventListener('pointerdown', (e) => { scorePressed = onScore(e); }, true);
    document.addEventListener('pointerup', (e) => {
        const ok = scorePressed && onScore(e);
        scorePressed = false;
        if (!ok) return;
        e.preventDefault();
        e.stopPropagation();
        triggerQuick();
    }, true);
    document.addEventListener('click', (e) => {
        if (!onScore(e)) return;
        e.preventDefault();
        e.stopPropagation();
        triggerQuick();
    }, true);
    // Undo the role/tabindex an earlier version put on the number (that's what drew the frame).
    const plainScore = () => {
        const score = document.querySelector('.room-info-score');
        if (!score) return;
        if (score.getAttribute('role') === 'button') score.removeAttribute('role');
        if (score.getAttribute('tabindex') === '0') score.removeAttribute('tabindex');
        if (document.activeElement === score) score.blur();
    };
    plainScore();
    setInterval(plainScore, 1000);

    // --- Main loop: an error in one cycle can never kill the loop ---
    const runLoop = async (myRun) => {
        LOG('loop started, run', myRun);
        while (alive(myRun)) {
            lastBeat = Date.now();
            try {
                await doOneCycle(myRun);
            } catch (err) {
                errorCount++;
                refreshLabels();
                LOG('cycle error (loop continues):', err);
            }
            if (!alive(myRun)) break;
            lastBeat = Date.now();
            await sleep(300);   // the next cycle waits for the new room to finish loading
        }
        LOG('loop exited, run', myRun);
    };

    const launchLoop = () => {
        runId++;
        lastBeat = Date.now();
        runLoop(runId);
    };

    // --- "No more rooms": stop and go back to your own pad ---
    // The server's wording comes from the game's message bubble; adjust here if needed.
    const NO_ROOMS_TEXT = /no (more |other |new )?(pads?|rooms?)( left| available| to (visit|rate))?|(rated|visited) (every|all)|nothing (left )?to (visit|rate)|out of (pads|rooms)/i;
    let sentHome = false;
    const goHomePad = () => {
        const home = document.getElementById('home-button');
        if (home) home.click();
        else if (typeof window.goHome === 'function') window.goHome();
    };
    const checkNoRooms = () => {
        if (!isRunning || sentHome) return;
        const msgs = document.querySelectorAll('.mp-toast:not([hidden]), .mp-notification p');
        for (const m of msgs) {
            if (NO_ROOMS_TEXT.test(m.textContent || '')) {
                sentHome = true;
                LOG('no more rooms:', m.textContent.trim());
                stopAutomation('No more rooms');
                goHomePad();
                return;
            }
        }
    };
    new MutationObserver(checkNoRooms).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden'] });

    // --- Watchdog: if the loop goes quiet while it should be running, restart it ---
    setInterval(() => {
        if (!isRunning) return;
        if (Date.now() - lastBeat > 20000) {
            restartCount++;
            LOG('watchdog: loop stalled, restarting');
            refreshLabels();
            launchLoop();
        }
    }, 5000);

    // --- DOM Observer ---
    const observer = new MutationObserver((mutations) => {
        let structuralChange = false;

        for (const mutation of mutations) {
            if (mutation.type !== 'childList') continue;

            for (const node of mutation.addedNodes) {
                if (node.nodeType !== Node.ELEMENT_NODE) continue;
                structuralChange = true;
                if (isRunning && (node.matches?.('button.mp-pad-candy-cane, button.mp-scuff') ||
                                  node.querySelector?.('button.mp-pad-candy-cane, button.mp-scuff'))) {
                    kickSweep();
                }
            }

            if (mutation.removedNodes.length > 0) {
                structuralChange = true;
            }
        }

        if (structuralChange && isPopupOpen) {
            ensurePanelIntegrity(false);
        }
    });

    observer.observe(document.body, { childList: true, subtree: true });

    window.addEventListener('resize', () => {
        if (isPopupOpen) placePanelUnderRoomName(true);
    });

    // --- Popup & Hotkey Controls ---
    // START/STOP only reacts to a press that both began and ended on it.
    let startPressed = false;
    startStopBtn.addEventListener('pointerdown', () => { startPressed = true; });
    window.addEventListener('pointerup', (e) => { if (e.target !== startStopBtn) startPressed = false; }, true);
    startStopBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!e.isTrusted) return; // only a real click can toggle it
        if (e.target !== startStopBtn) return;
        const pressedHere = startPressed || e.detail === 0;   // detail 0 = keyboard (Enter/Space)
        startPressed = false;
        if (!pressedHere) return;
        if (isRunning) {
            stopAutomation('STOP button');
        } else {
            startAutomation();
        }
    });

    // --- Drag the panel by its title row ---
    Object.assign(headerRow.style, { cursor: 'move', touchAction: 'none', userSelect: 'none', webkitUserSelect: 'none' });
    titleEl.style.pointerEvents = 'none';
    let drag = null;
    headerRow.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 || (e.target instanceof Element && e.target.closest('button'))) return;
        e.preventDefault();
        e.stopPropagation();
        const r = popup.getBoundingClientRect();
        drag = { id: e.pointerId, dx: e.clientX - r.left, dy: e.clientY - r.top };
        try { headerRow.setPointerCapture(e.pointerId); } catch (_) {}
    });
    headerRow.addEventListener('pointermove', (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        e.preventDefault();
        userPos = clampToView(e.clientX - drag.dx, e.clientY - drag.dy);
        popup.style.left = `${userPos.left}px`;
        popup.style.top = `${userPos.top}px`;
    });
    const endDrag = (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        drag = null;
        try { if (userPos) localStorage.setItem(POS_KEY, JSON.stringify(userPos)); } catch (_) {}
    };
    headerRow.addEventListener('pointerup', endDrag);
    headerRow.addEventListener('pointercancel', endDrag);
    headerRow.addEventListener('lostpointercapture', endDrag);
    headerRow.addEventListener('dblclick', (e) => {
        if (e.target instanceof Element && e.target.closest('button')) return;
        userPos = null;
        try { localStorage.removeItem(POS_KEY); } catch (_) {}
        popup.dataset.mpPlaced = '';
        placePanelUnderRoomName(true);
    });
    // Clicks on the panel never reach the room behind it.
    ['pointerdown', 'mousedown', 'touchstart', 'pointerup', 'mouseup', 'touchend', 'click', 'dblclick']
        .forEach((t) => popup.addEventListener(t, (e) => e.stopPropagation()));

    // Small "Room Automation running" tag, shown while it runs with the panel closed.
    // Click it to bring the panel (and STOP) back.
    const runningTag = document.createElement('button');
    runningTag.type = 'button';
    runningTag.dataset.tmHubControl = '1';
    runningTag.textContent = '● Room Automation running';
    runningTag.title = 'Show the Room Automation panel';
    Object.assign(runningTag.style, {
        position: 'fixed', top: '4px', right: '4px', zIndex: '2147483647', display: 'none',
        background: '#121218', color: '#d8b4fe', border: '1px solid #8a2be2', borderRadius: '6px',
        padding: '4px 8px', fontFamily: 'monospace', fontSize: '11px', fontWeight: 'bold',
        cursor: 'pointer', boxShadow: '0 3px 10px rgba(0,0,0,.6)'
    });
    ['pointerdown', 'mousedown', 'pointerup', 'mouseup'].forEach((t) => runningTag.addEventListener(t, (e) => e.stopPropagation()));
    runningTag.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!e.isTrusted) return;
        panelClosedByUser = false;
        isPopupOpen = true;
        refreshLabels();
        ensurePanelIntegrity(true);
        saveState();
        syncRunningTag();
    });
    document.body.appendChild(runningTag);
    function syncRunningTag() {
        if (!runningTag.isConnected) document.body.appendChild(runningTag);
        runningTag.style.display = isRunning && !isPopupOpen ? 'block' : 'none';
    }
    setInterval(syncRunningTag, 500);

    // X only closes the panel. It never starts or stops anything.
    const closePanel = (e) => {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        isPopupOpen = false;
        panelClosedByUser = true;
        popup.style.display = 'none';
        closeBtn.blur();
        saveState();
        syncRunningTag();
    };
    closeBtn.addEventListener('click', closePanel);
    closeBtn.addEventListener('pointerdown', (e) => { e.stopPropagation(); });

    // Plain Esc no longer stops it (the game uses Esc to close its own popups).
    // Use Shift+Esc to stop from the keyboard.
    window.addEventListener('keydown', (e) => {
        if (!e.isTrusted) return;
        if (e.key === 'Escape' && e.shiftKey && isRunning) {
            stopAutomation('Shift+Esc');
        }
    });

    window.addEventListener('beforeunload', saveState);

    // --- Resume after a page reload ---
    const saved = loadState();
    if (saved) {
        candyCount = saved.candy || 0;
        mudCount = saved.mud || 0;
        upvoteCount = saved.upvotes || 0;
        elapsedMs = saved.elapsed || 0;
        refreshLabels();
        panelClosedByUser = !!saved.panelClosedByUser;
        const recent = saved.savedAt && Date.now() - saved.savedAt < 60000;
        if (saved.running && !recent) {
            LOG('was running earlier, but not within the last minute: not resuming');
            lastStopReason = 'page reloaded';
            saveState();
            refreshLabels();
        }
        if (saved.running && recent) {
            LOG('page reloaded while running; resuming');
            (async () => {
                // wait for the game UI to come back (up to ~30s)
                for (let i = 0; i < 60 && !document.getElementById('random-room-button'); i++) {
                    await sleep(500);
                }
                restartCount++;
                startAutomation();
            })();
        }
    } else {
        refreshLabels();
    }
})();
}

// Mini Golf starts now so it can read the course data from the very first shot.
run('Mini Golf', akMiniGolf);
const startRest = () => {
  run('Play Check', akPlayCheck);
  run('Farkle', akFarkle);
  run('Bartender', akBartender);
  run('Bingo', akBingo);
  run('Room Automation', akRoomAutomation);
  setTimeout(() => console.log(TAG, root.dataset.hexedRunning ? 'plugged into Hexed 4.0.' : 'running without Hexed 4.0 (each game uses its backup on-screen button).'), 3000);
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(startRest, 0), { once: true });
else setTimeout(startRest, 0);
}

// Run inside the game page (same as Hexed 4.0 does). If the page refuses inline
// scripts, run here instead.
const inject = () => {
  const el = document.createElement('script');
  el.textContent = '(' + hexedAK47.toString() + ')();\n//# sourceURL=hexed-ak47-plugin.js';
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
