(() => {
  'use strict';

  const HOST_ATTR = 'data-gtc-nav-host';
  const STYLES = globalThis.__GTC_STYLES__;
  if (!STYLES || document.querySelector(`[${HOST_ATTR}]`)) return;

  const LEGACY_USER_SELECTOR = '[data-message-author-role="user"]';
  const CONTENT_USER_UNIT = '[data-content-search-unit-key$=":user"]';
  const SEARCH_USER_UNIT = '[data-chatgpt-search-unit-key$=":user"]';
  const UNIT_USER_SELECTOR = `${CONTENT_USER_UNIT}, ${SEARCH_USER_UNIT}`;
  const TURN_KEY_SELECTOR = '[data-turn-key]';
  const OCTANE_USER_SELECTOR = '[data-conversation-transcript] [data-message-role="user"]';
  const TESTID_USER_SELECTOR = '[data-testid="user-message"]';
  const BUBBLE_SELECTOR = '[data-user-message-bubble]';
  const TURN_SELECTOR = '[data-testid^="conversation-turn-"]';
  const ASSISTANT_SELECTOR = [
    '[data-message-author-role="assistant"]',
    '[data-content-search-unit-key$=":assistant"]',
    '[data-chatgpt-search-unit-key$=":assistant"]',
    '[data-conversation-transcript] [data-message-role="assistant"]',
  ].join(', ');
  const USER_CONTEXT_SELECTOR = [
    LEGACY_USER_SELECTOR,
    UNIT_USER_SELECTOR,
    OCTANE_USER_SELECTOR,
    TESTID_USER_SELECTOR,
    BUBBLE_SELECTOR,
  ].join(', ');
  const DOM_TIERS = [
    TURN_KEY_SELECTOR,
    CONTENT_USER_UNIT,
    SEARCH_USER_UNIT,
    OCTANE_USER_SELECTOR,
    LEGACY_USER_SELECTOR,
    TESTID_USER_SELECTOR,
    BUBBLE_SELECTOR,
  ];
  const CONTENT_SELECTORS = ['.whitespace-pre-wrap', '[data-message-content]', '.markdown'];
  const STRIP_SELECTOR = 'button, [role="button"], svg, style, script, noscript, [aria-hidden="true"], .sr-only';
  const HEADING_SELECTOR = 'h1, h2, h3, h4, h5, h6';
  const ASSISTANT_UNIT_SELECTOR = [
    '[data-content-search-unit-key$=":assistant"]',
    '[data-chatgpt-search-unit-key$=":assistant"]',
    '[data-message-author-role="assistant"]',
    '[data-message-role="assistant"]',
  ].join(', ');
  const HEADING_CONTEXT_SELECTOR = [
    '[data-message-author-role="assistant"]',
    '[data-content-search-unit-key$=":assistant"]',
    '[data-chatgpt-search-unit-key$=":assistant"]',
    '[data-message-role="assistant"]',
    '[data-markdown-text-style]',
    '.markdown',
  ].join(', ');
  const HEADING_USER_EXCLUDE_SELECTOR = [
    BUBBLE_SELECTOR,
    '[data-message-author-role="user"]',
    CONTENT_USER_UNIT,
    SEARCH_USER_UNIT,
    '[data-message-role="user"]',
  ].join(', ');
  const TRANSCRIPT_ID = 'octane-conversation-transcript';
  const MOBILE_DATA_ID = '__WEB_MOBILE_DATA__';
  const BOOTSTRAP_ID = 'client-bootstrap';
  // Keep targets below ChatGPT's translucent top fade and sticky chrome.
  const NAVIGATION_ROW_OFFSET = 112;
  const NAVIGATION_DOCUMENT_OFFSET = 112;
  const NAVIGATION_TOLERANCE = 12;
  const NAVIGATION_ALIGN_ATTEMPTS = 5;
  const NAVIGATION_SETTLE_TIMEOUT = 1600;
  const NAVIGATION_SETTLE_QUIET = 120;
  const NAVIGATION_STEP_SETTLE_QUIET = 60;
  const HISTORY_MAX_PASSES = 80;
  const HISTORY_CYCLE_MS = 450;
  const HISTORY_LOAD_TIMEOUT_MS = 3200;
  const HISTORY_IDLE_LIMIT = 6;
  const HISTORY_UNRESPONSIVE_LIMIT = 2;
  const NATIVE_HISTORY_TIMEOUT_MS = 3500;
  const NATIVE_HISTORY_NO_REACTION_MS = 420;
  const NATIVE_HISTORY_SETTLE_MS = 180;
  const SHELL_LOAD_TIMEOUT_MS = 1400;
  const SHELL_NO_REACTION_MS = 350;
  const HISTORY_LOADING_RE = /loading\s+(?:earlier|older|previous|past)|加载.*(?:更早|历史|之前|过去)|(?:更早|历史|之前|过去).*加载/i;
  const API_PAGE_SIZE = 100;
  const API_MAX_PAGES = 30;
  const API_TIMEOUT_MS = 20000;
  const API_CACHE_LIMIT = 8;
  const HOST_STYLE = [
    'all: initial !important',
    'position: fixed !important',
    'top: 50% !important',
    'right: 18px !important',
    'transform: translateY(-50%) !important',
    'z-index: 2147483646 !important',
    'pointer-events: none !important',
    'display: block !important',
    'width: auto !important',
    'height: auto !important',
  ].join('; ');
  const FOLDER_ICON = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true" focusable="false"><path d="M1.8 4.4c0-.5.4-.9.9-.9h3l1.2 1.3h6.4c.5 0 .9.4.9.9v6.4c0 .5-.4.9-.9.9H2.7c-.5 0-.9-.4-.9-.9V4.4Z" stroke="currentColor" stroke-width="1.15" stroke-linejoin="round"/></svg>';
  const DOCUMENT_ICON = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true" focusable="false"><path d="M3.6 2h4.9l3 3v9H3.6V2Z" stroke="currentColor" stroke-width="1.15" stroke-linejoin="round"/><path d="M8.5 2.1V5h3" stroke="currentColor" stroke-width="1.15" stroke-linejoin="round"/></svg>';

  const state = {
    turns: [],
    rows: [],
    activeRowIndex: -1,
    activePromptIndex: -1,
    open: false,
    hovering: false,
    hoverSuppressed: false,
    scrollContainer: null,
    scrollContainerMeta: null,
    observerRoot: null,
    keyElementIndex: new Map(),
    indexedRoot: null,
    headingCache: new WeakMap(),
    scanTimer: 0,
    closeTimer: 0,
    activeRaf: 0,
    lastHref: location.href,
    transcriptCache: null,
    mobileCache: null,
    routeKey: null,
    apiKey: null,
    apiPrompts: [],
    apiAttemptedKey: null,
    apiController: null,
    apiSequence: 0,
    apiToken: null,
    apiLoading: false,
    apiCache: new Map(),
    navigationSeq: 0,
    navigation: null,
    nativeUrl: null,
    pinnedLanding: null,
    turnMutationSeq: 0,
    lastTurnMutationAt: 0,
    lastScanMutationSeq: -1,
    lastScanRouteKey: '',
    statusTimer: 0,
    tickPromptIndexes: [],
  };

  const pendingScrollBehavior = new WeakMap();
  let host = null;
  let shadow = null;
  let stage = null;
  let rail = null;
  let panel = null;
  let list = null;
  let tickContainer = null;
  let status = null;

  const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

  boot();

  function boot() {
    if (!document.body) {
      document.addEventListener('DOMContentLoaded', boot, { once: true });
      return;
    }
    mount();
    syncTheme();
    scanConversation();
    observePage();
  }

  function mount() {
    host = document.createElement('div');
    host.setAttribute(HOST_ATTR, '');
    host.style.cssText = HOST_STYLE;

    shadow = host.attachShadow({ mode: 'open' });
    shadow.innerHTML = `
      <div class="gtc-stage" data-open="false" data-empty="true" data-theme="light" data-jumping="false">
        <button class="gtc-rail" type="button" aria-label="展开对话导航" aria-expanded="false">
          <span class="gtc-ticks" aria-hidden="true"></span>
        </button>
        <nav class="gtc-panel" aria-label="对话消息导航" aria-hidden="true">
          <div class="gtc-list"></div>
        </nav>
        <div class="gtc-status" role="status" aria-live="polite"></div>
      </div>
    `;

    try {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(STYLES);
      shadow.adoptedStyleSheets = [sheet];
    } catch {
      const style = document.createElement('style');
      style.textContent = STYLES;
      shadow.appendChild(style);
    }

    stage = shadow.querySelector('.gtc-stage');
    rail = shadow.querySelector('.gtc-rail');
    panel = shadow.querySelector('.gtc-panel');
    list = shadow.querySelector('.gtc-list');
    tickContainer = shadow.querySelector('.gtc-ticks');
    status = shadow.querySelector('.gtc-status');

    stage.addEventListener('mouseenter', onStageEnter);
    stage.addEventListener('mouseleave', onStageLeave);
    stage.addEventListener('focusin', onStageFocusIn);
    stage.addEventListener('focusout', onStageFocusOut);
    rail.addEventListener('click', onRailClick);
    panel.addEventListener('click', onPanelClick);
    panel.addEventListener('keydown', onPanelKeyDown);
    list.addEventListener('scroll', updateListFade, { passive: true });
    window.addEventListener('keydown', onWindowKeyDown, true);
    window.addEventListener('wheel', onUserNavigationIntent, { capture: true, passive: true });
    window.addEventListener('touchstart', onUserNavigationIntent, { capture: true, passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('scroll', scheduleActiveUpdate, { capture: true, passive: true });

    document.documentElement.appendChild(host);
  }

  function observePage() {
    const observerRoot = state.scrollContainer && state.scrollContainer.isConnected
      ? state.scrollContainer
      : (document.querySelector(DOM_TIERS[0])?.parentElement || document.body);
    state.observerRoot = observerRoot;
    const pageObserver = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === 'childList') {
          for (const node of mutation.addedNodes) {
            if (node.nodeType === Node.ELEMENT_NODE) indexElementTree(node);
          }
          const cacheRoot = mutation.target instanceof Element
            ? mutation.target.closest(ASSISTANT_SELECTOR)
            : null;
          if (cacheRoot) state.headingCache.delete(cacheRoot);
        }
        if (mutation.type === 'characterData') {
          const parent = mutation.target.parentElement;
          if (parent && parent.closest(USER_CONTEXT_SELECTOR)) {
            state.turnMutationSeq += 1;
            state.lastTurnMutationAt = performance.now();
            scheduleScan();
            return;
          }
          continue;
        }

        const target = mutation.target.nodeType === Node.ELEMENT_NODE
          ? mutation.target
          : mutation.target.parentElement;
        if (target && target.closest(ASSISTANT_SELECTOR)) {
          const hasHeading = mutation.type === 'childList'
            && Array.from(mutation.addedNodes).some((node) => node.nodeType === Node.ELEMENT_NODE
              && (node.matches?.(HEADING_SELECTOR) || node.querySelector?.(HEADING_SELECTOR)));
          if (!hasHeading) continue;
        }
        state.turnMutationSeq += 1;
        state.lastTurnMutationAt = performance.now();
        scheduleScan();
        return;
      }
    });
    pageObserver.observe(observerRoot, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    const themeObserver = new MutationObserver(syncTheme);
    const themeOptions = {
      attributes: true,
      attributeFilter: ['class', 'data-theme', 'style'],
    };
    themeObserver.observe(document.documentElement, themeOptions);
    themeObserver.observe(document.body, themeOptions);

    if (typeof systemDark.addEventListener === 'function') {
      systemDark.addEventListener('change', syncTheme);
    } else if (typeof systemDark.addListener === 'function') {
      systemDark.addListener(syncTheme);
    }

    window.addEventListener('popstate', () => scheduleScan(0));
    window.addEventListener('hashchange', () => scheduleScan(0));
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) scheduleScan(0);
    });
    window.setInterval(() => {
      if (location.href !== state.lastHref) {
        state.lastHref = location.href;
        scheduleScan(0);
      }
    }, 900);
  }

  function scheduleScan(delay = 160) {
    if (delay === 0 && state.scanTimer) {
      window.clearTimeout(state.scanTimer);
      state.scanTimer = 0;
    }
    if (state.scanTimer) return;
    state.scanTimer = window.setTimeout(() => {
      state.scanTimer = 0;
      scanConversation();
    }, delay);
  }

  function scanConversation() {
    const route = syncRouteState();
    state.lastScanMutationSeq = state.turnMutationSeq;
    state.lastScanRouteKey = route.key;
    applyCachedApi(route);

    const turns = collectTurns();
    const sameTurns = turns.length === state.turns.length
      && turns.every((turn, index) => turn.el === state.turns[index].el
        && turn.text === state.turns[index].text
        && turn.key === state.turns[index].key
        && sameHeadings(turn.headings, state.turns[index].headings));

    const scrollAnchor = turns.find((turn) => turn.el && turn.el.isConnected) || turns[0] || null;
    const scrollContainer = scrollAnchor ? findScrollContainer(scrollAnchor.el) : null;
    state.scrollContainer = scrollContainer;
    if (scrollContainer && !isDocumentScroll(scrollContainer)) {
      const style = window.getComputedStyle(scrollContainer);
      state.scrollContainerMeta = {
        container: scrollContainer,
        reverse: style.display.endsWith('flex') && style.flexDirection === 'column-reverse',
      };
    } else {
      state.scrollContainerMeta = null;
    }
    if (!sameTurns) {
      const previousRows = state.rows;
      state.turns = turns;
      const nextRows = buildOutlineRows(turns);
        const sameOutline = nextRows.length === previousRows.length
          && nextRows.every((row, index) => {
            const previous = previousRows[index];
            return row.kind === previous.kind && row.promptIndex === previous.promptIndex
              && row.level === previous.level
              && row.hasChildren === previous.hasChildren;
          });
      if (sameOutline) {
        state.rows = nextRows;
        updateOutlineRowLabels(nextRows);
        scheduleActiveUpdate();
      } else {
        rebuild(turns, nextRows);
      }
    }

    maybeStartApiLoad(route);
    syncPanelLoading();
  }

  function collectTurns() {
    ensureElementIndex();
    const domTurns = collectDomTurns();
    const lookup = createScanLookup(domTurns, state.turns);
    const transcriptTurns = collectTranscriptTurns(lookup);
    if (transcriptTurns.length) return mergeTranscriptAndDom(transcriptTurns, domTurns);

    if (state.apiKey === state.routeKey && state.apiPrompts.length) {
      const apiTurns = resolveRawTurns(state.apiPrompts, lookup);
      return mergeApiAndDom(apiTurns, domTurns);
    }

    return domTurns;
  }

  function collectDomTurns() {
    for (const selector of DOM_TIERS) {
      const nodes = Array.from(document.querySelectorAll(selector)).filter(isRendered);
      if (!nodes.length) continue;

      const turns = [];
      for (const node of nodes) {
        if (node.closest(`[${HOST_ATTR}]`)) continue;
        const description = describeDomUser(node);
        if (!description || (description.el !== node && !isRendered(description.el))) continue;

        const text = previewOf(description.roleEl);
        if (!text) continue;

        const keys = keysOf(description.el, node);
        turns.push({
          el: description.el,
          roleEl: description.roleEl,
          text,
          key: keys[0] || null,
          keys,
          headings: [],
        });
      }
      if (turns.length) {
        attachDomHeadings(turns);
        return turns;
      }
    }
    return [];
  }

  function describeDomUser(node) {
    if (node.matches(TURN_KEY_SELECTOR)) {
      const userUnit = node.querySelector(CONTENT_USER_UNIT) || node.querySelector(SEARCH_USER_UNIT);
      if (!userUnit) return null;
      return {
        el: userUnit,
        roleEl: userUnit,
      };
    }

    if (node.matches(CONTENT_USER_UNIT) || node.matches(SEARCH_USER_UNIT)) {
      return {
        el: node,
        roleEl: node.querySelector(BUBBLE_SELECTOR) || node,
      };
    }

    if (node.matches(OCTANE_USER_SELECTOR)) {
      return {
        el: node,
        roleEl: node.querySelector(BUBBLE_SELECTOR) || node,
      };
    }

    if (node.matches(LEGACY_USER_SELECTOR)) {
      return {
        el: findLegacyTurnElement(node),
        roleEl: node,
      };
    }

    if (node.matches(TESTID_USER_SELECTOR)) {
      return {
        el: node.closest(`${TURN_SELECTOR}, article`) || node,
        roleEl: node,
      };
    }

    if (node.matches(BUBBLE_SELECTOR)) {
      return {
        el: node.closest(`${UNIT_USER_SELECTOR}, ${OCTANE_USER_SELECTOR}, article, ${TURN_SELECTOR}`) || node,
        roleEl: node,
      };
    }

    return null;
  }

  function findLegacyTurnElement(roleEl) {
    return roleEl.closest(`article${TURN_SELECTOR}`)
      || roleEl.closest(TURN_SELECTOR)
      || roleEl.closest('article')
      || roleEl;
  }

  function keysOf(el, node) {
    const keys = new Set();
    const add = (value) => {
      if (typeof value === 'string' && value) keys.add(value);
    };
    const collect = (candidate) => {
      if (!candidate) return;
      add(candidate.id);
      add(candidate.getAttribute('data-message-id'));
      add(candidate.getAttribute('data-turn-key'));
      const messageIds = candidate.getAttribute('data-chatgpt-search-message-ids');
      if (messageIds) messageIds.split(/\s+/).forEach(add);
    };

    for (const candidate of [el, node]) {
      collect(candidate);
      const wrapper = candidate && candidate.closest
        ? candidate.closest(`${TURN_KEY_SELECTOR}, [data-chatgpt-search-message-ids]`)
        : null;
      collect(wrapper);
      const legacyTurn = candidate && candidate.closest ? candidate.closest(TURN_SELECTOR) : null;
      add(legacyTurn && legacyTurn.getAttribute('data-testid'));
    }

    return [...keys];
  }

  function collectTranscriptTurns(lookup = null) {
    const script = document.getElementById(TRANSCRIPT_ID);
    if (script) {
      let rawTurns = null;
      if (state.transcriptCache
        && state.transcriptCache.href === location.href
        && state.transcriptCache.el === script) {
        rawTurns = state.transcriptCache.turns;
      } else {
        rawTurns = parseTranscript(script);
        state.transcriptCache = {
          href: location.href,
          el: script,
          turns: rawTurns,
        };
      }
      if (rawTurns && rawTurns.length) return resolveRawTurns(rawTurns, lookup);
    }

    const mobileScript = document.getElementById(MOBILE_DATA_ID);
    if (mobileScript) {
      let rawTurns = null;
      if (state.mobileCache
        && state.mobileCache.href === location.href
        && state.mobileCache.el === mobileScript) {
        rawTurns = state.mobileCache.turns;
      } else {
        rawTurns = parseMobileData(mobileScript);
        state.mobileCache = {
          href: location.href,
          el: mobileScript,
          turns: rawTurns,
        };
      }
      return resolveRawTurns(rawTurns, lookup);
    }

    return [];
  }

  function createScanLookup(domTurns, previousTurns) {
    const domByKey = new Map();
    for (const domTurn of domTurns || []) {
      for (const key of domTurn.keys || []) {
        if (!domByKey.has(key)) domByKey.set(key, domTurn);
      }
    }
    const prevByKey = new Map();
    for (const turn of previousTurns || []) {
      if (turn.key && !prevByKey.has(turn.key)) prevByKey.set(turn.key, turn);
      for (const key of turn.keys || []) {
        if (!prevByKey.has(key)) prevByKey.set(key, turn);
      }
    }

    let attrMap = null;
    const messageElements = new Map();
    const containerHeadings = new Map();
    const getAttrMap = () => {
      if (attrMap) return attrMap;
      ensureElementIndex();
      attrMap = state.keyElementIndex;
      return attrMap;
    };

    return {
      domByKey,
      prevByKey,
      getAttrMap,
      getMessageElement(key) {
        if (!key) return null;
        if (messageElements.has(key)) return messageElements.get(key);
        const el = resolveMessageElement(key, this);
        messageElements.set(key, el);
        return el;
      },
      getContainerHeadings(container) {
        if (!container) return [];
        if (containerHeadings.has(container)) return containerHeadings.get(container);
        const list = extractContainerHeadings(container);
        containerHeadings.set(container, list);
        return list;
      },
    };
  }

  function resolveRawTurns(rawTurns, lookup = null) {
    if (!rawTurns || !rawTurns.length) return [];

    const turns = [];
    for (const raw of rawTurns) {
      const domMatch = lookup && raw.key ? lookup.domByKey.get(raw.key) : null;
      const prevTurn = lookup && raw.key ? lookup.prevByKey.get(raw.key) : null;
      let el = null;
      if (domMatch && domMatch.el && domMatch.el.isConnected) {
        el = domMatch.el;
      } else if (prevTurn && prevTurn.el && prevTurn.el.isConnected && isLoadedPromptElement(prevTurn.el)) {
        el = prevTurn.el;
      } else if (raw.key) {
        const resolved = lookup ? lookup.getMessageElement(raw.key) : resolveMessageElement(raw.key);
        el = resolved && isLoadedPromptElement(resolved) ? resolved : null;
      }

      const prevHeadings = prevTurn && Array.isArray(prevTurn.headings) ? prevTurn.headings : null;
      const headings = (raw.headings || []).map((rawHeading, headingIndex) => resolveHeadingWithLookup(
        rawHeading,
        prevHeadings ? prevHeadings[headingIndex] : null,
        lookup,
      ));
      turns.push({
        el,
        roleEl: el,
        text: raw.text,
        key: raw.key,
        keys: raw.key ? [raw.key] : [],
        headings,
      });
    }
    return turns;
  }

  function parseTranscript(script) {
    let data;
    try {
      data = JSON.parse(script.textContent || '');
    } catch {
      return [];
    }
    if (!data || !Array.isArray(data.rows)) return [];

    const turns = [];
    let current = null;
    for (const row of data.rows) {
      const frame = row && row.frame;
      if (!frame) continue;

      if (frame.role === 'user') {
        const text = cleanUserText(frame.text);
        const hasAttachments = (Array.isArray(frame.attachments) && frame.attachments.length > 0)
          || (Array.isArray(frame.fileAttachments) && frame.fileAttachments.length > 0);
        const preview = text || (hasAttachments ? '图片/附件' : '');
        if (!preview) {
          current = null;
          continue;
        }

        current = {
          key: typeof row.key === 'string' && row.key ? row.key : (frame.id || null),
          text: preview,
          headings: [],
        };
        turns.push(current);
        continue;
      }

      if (frame.role === 'assistant' && current) {
        const markdown = row.source && typeof row.source.markdown === 'string'
          ? row.source.markdown
          : '';
        if (markdown) {
          current.headings.push(...parseMarkdownHeadings(
            markdown,
            typeof row.key === 'string' && row.key ? row.key : (frame.id || null),
          ));
        }
      }
    }
    for (const turn of turns) normalizeHeadingLevels(turn.headings);
    return turns;
  }

  function parseMobileData(script) {
    let data;
    try {
      data = JSON.parse(script.textContent || '');
    } catch {
      return [];
    }

    const messages = (data && data.conversation && data.conversation.messages)
      || (data && data.conversationState && data.conversationState.messages)
      || [];
    if (!Array.isArray(messages)) return [];

    const turns = [];
    let current = null;
    for (const message of messages) {
      if (!message) continue;
      if (message.role === 'user') {
        const text = cleanUserText(message.content) || '图片/附件';
        current = {
          key: typeof message.id === 'string' && message.id ? message.id : null,
          text,
          headings: [],
        };
        turns.push(current);
        continue;
      }

      if (message.role === 'assistant' && current) {
        const markdown = typeof message.content === 'string'
          ? message.content
          : (message.source && typeof message.source.markdown === 'string' ? message.source.markdown : '');
        if (markdown) {
          current.headings.push(...parseMarkdownHeadings(
            markdown,
            typeof message.id === 'string' && message.id ? message.id : null,
          ));
        }
      }
    }
    for (const turn of turns) normalizeHeadingLevels(turn.headings);
    return turns;
  }

  function resolveMessageElement(key, lookup = null) {
    if (!key) return null;

    let node = document.getElementById(key);
    if (!node) {
      if (lookup) {
        node = lookup.getAttrMap().get(key) || null;
      } else {
        ensureElementIndex();
        node = state.keyElementIndex.get(key) || null;
      }
      if (!node && !lookup) {
        const escaped = escapeSelectorValue(key);
        try {
          node = document.querySelector([
            `[data-message-id="${escaped}"]`,
            `[data-chatgpt-selection-message-id="${escaped}"]`,
            `[data-turn-id-container="${escaped}"]`,
            `[data-chatgpt-search-message-ids~="${escaped}"]`,
            `[data-turn-key="${escaped}"]`,
          ].join(', '));
        } catch {
          node = null;
        }
      }
    }

    if (!node || !isRendered(node)) return null;

    const nestedUserUnit = node.querySelector(`${CONTENT_USER_UNIT}, ${SEARCH_USER_UNIT}`);
    if (nestedUserUnit) return nestedUserUnit;

    if (node.matches(`${UNIT_USER_SELECTOR}, ${OCTANE_USER_SELECTOR}, [data-message-role="user"], ${ASSISTANT_UNIT_SELECTOR}, article, ${TURN_SELECTOR}`)) {
      return node;
    }

    const assistantUnit = node.closest(ASSISTANT_UNIT_SELECTOR);
    if (assistantUnit) return assistantUnit;

    return node.closest([
      '[data-message-role="user"]',
      '[data-content-search-unit-key$=":user"]',
      '[data-chatgpt-search-unit-key$=":user"]',
      'article',
      TURN_SELECTOR,
    ].join(', ')) || node;
  }

  function indexElementTree(root) {
    if (!root || root.nodeType !== Node.ELEMENT_NODE) return;
    const add = (el, key) => {
      if (key && !state.keyElementIndex.has(key)) state.keyElementIndex.set(key, el);
    };
    const index = (el) => {
      add(el, el.id);
      add(el, el.getAttribute('data-message-id'));
      add(el, el.getAttribute('data-chatgpt-selection-message-id'));
      add(el, el.getAttribute('data-turn-id-container'));
      add(el, el.getAttribute('data-turn-key'));
      const ids = el.getAttribute('data-chatgpt-search-message-ids');
      if (ids) ids.trim().split(/\s+/).forEach((key) => add(el, key));
    };
    index(root);
    if (root.querySelectorAll) {
      root.querySelectorAll('[id], [data-message-id], [data-chatgpt-selection-message-id], [data-turn-id-container], [data-turn-key], [data-chatgpt-search-message-ids]')
        .forEach(index);
    }
  }

  function ensureElementIndex() {
    const root = state.observerRoot && state.observerRoot.isConnected
      ? state.observerRoot
      : document.body;
    if (state.indexedRoot === root && state.keyElementIndex.size) return;
    state.keyElementIndex.clear();
    state.indexedRoot = root;
    indexElementTree(root);
  }

  function mergeTranscriptAndDom(transcriptTurns, domTurns) {
    if (!transcriptTurns.length) return domTurns;

    const merged = transcriptTurns.map((turn) => ({ ...turn }));
    for (const turn of merged) {
      if (!Array.isArray(turn.headings)) turn.headings = [];
    }
    const elIndex = new Map();
    const keyIndex = new Map();

    merged.forEach((turn, index) => {
      if (turn.el) elIndex.set(turn.el, index);
      if (turn.key) {
        if (!keyIndex.has(turn.key)) keyIndex.set(turn.key, []);
        keyIndex.get(turn.key).push(index);
      }
    });

    for (const domTurn of domTurns) {
      if (domTurn.el && elIndex.has(domTurn.el)) continue;

      if (domTurn.key && keyIndex.has(domTurn.key)) {
        const indexes = keyIndex.get(domTurn.key);
        const target = indexes.find((index) => !merged[index].el || !merged[index].el.isConnected);
        if (target !== undefined) {
          merged[target].el = domTurn.el;
          merged[target].roleEl = domTurn.roleEl;
          copyHeadingsIfMissing(merged[target], domTurn);
          elIndex.set(domTurn.el, target);
        }
        continue;
      }

      const textTarget = merged.findIndex((turn) => !turn.el && turn.text === domTurn.text);
      if (textTarget >= 0) {
        merged[textTarget].el = domTurn.el;
        merged[textTarget].roleEl = domTurn.roleEl;
        copyHeadingsIfMissing(merged[textTarget], domTurn);
        elIndex.set(domTurn.el, textTarget);
        continue;
      }

      merged.push({ ...domTurn });
      elIndex.set(domTurn.el, merged.length - 1);
      if (domTurn.key) {
        if (!keyIndex.has(domTurn.key)) keyIndex.set(domTurn.key, []);
        keyIndex.get(domTurn.key).push(merged.length - 1);
      }
    }

    return merged;
  }

  function mergeApiAndDom(apiTurns, domTurns) {
    if (!apiTurns.length) return domTurns;

    const merged = apiTurns.map((turn) => ({ ...turn }));
    for (const turn of merged) {
      if (!Array.isArray(turn.headings)) turn.headings = [];
    }
    if (!domTurns.length) return merged;

    const matches = new Array(domTurns.length).fill(-1);

    const scoreOf = (apiTurn, domTurn) => {
      if (apiTurn.el && domTurn.el && apiTurn.el === domTurn.el) return 4;
      if (apiTurn.key && domTurn.keys && domTurn.keys.includes(apiTurn.key)) return 3;
      if (apiTurn.el && domTurn.el) return 0;
      if (apiTurn.text === domTurn.text) return 1;
      return 0;
    };

    const apiCount = merged.length;
    const domCount = domTurns.length;
    if (apiCount * domCount <= 4000000) {
      const columns = domCount + 1;
      const dp = new Int32Array((apiCount + 1) * columns);

      for (let apiIndex = 1; apiIndex <= apiCount; apiIndex += 1) {
        const row = apiIndex * columns;
        const previousRow = (apiIndex - 1) * columns;
        for (let domIndex = 1; domIndex <= domCount; domIndex += 1) {
          let best = Math.max(dp[previousRow + domIndex], dp[row + domIndex - 1]);
          const score = scoreOf(merged[apiIndex - 1], domTurns[domIndex - 1]);
          if (score) best = Math.max(best, dp[previousRow + domIndex - 1] + score);
          dp[row + domIndex] = best;
        }
      }

      let apiIndex = apiCount;
      let domIndex = domCount;
      while (apiIndex > 0 && domIndex > 0) {
        const score = scoreOf(merged[apiIndex - 1], domTurns[domIndex - 1]);
        if (score && dp[apiIndex * columns + domIndex]
          === dp[(apiIndex - 1) * columns + domIndex - 1] + score) {
          matches[domIndex - 1] = apiIndex - 1;
          apiIndex -= 1;
          domIndex -= 1;
        } else if (dp[(apiIndex - 1) * columns + domIndex] >= dp[apiIndex * columns + domIndex - 1]) {
          apiIndex -= 1;
        } else {
          domIndex -= 1;
        }
      }
    } else {
      let searchFrom = 0;
      for (let domIndex = 0; domIndex < domCount; domIndex += 1) {
        for (let apiIndex = searchFrom; apiIndex < apiCount; apiIndex += 1) {
          if (!scoreOf(merged[apiIndex], domTurns[domIndex])) continue;
          matches[domIndex] = apiIndex;
          searchFrom = apiIndex + 1;
          break;
        }
      }
    }

    for (let domIndex = 0; domIndex < domCount; domIndex += 1) {
      const apiIndex = matches[domIndex];
      if (apiIndex < 0) continue;
      merged[apiIndex].el = domTurns[domIndex].el;
      merged[apiIndex].roleEl = domTurns[domIndex].roleEl;
      copyHeadingsIfMissing(merged[apiIndex], domTurns[domIndex]);
    }

    const insertions = new Map();
    let anchor = merged.length;
    for (let domIndex = domTurns.length - 1; domIndex >= 0; domIndex -= 1) {
      if (matches[domIndex] >= 0) {
        anchor = matches[domIndex];
        continue;
      }
      if (!insertions.has(anchor)) insertions.set(anchor, []);
      insertions.get(anchor).unshift({ ...domTurns[domIndex] });
    }

    const result = [];
    for (let apiIndex = 0; apiIndex <= merged.length; apiIndex += 1) {
      const inserted = insertions.get(apiIndex);
      if (inserted) result.push(...inserted);
      if (apiIndex < merged.length) result.push(merged[apiIndex]);
    }
    return result;
  }

  function getConversationRoute() {
    const parts = location.pathname.split('/').filter(Boolean);
    const search = new URLSearchParams(location.search);
    const ownerId = search.get('owner_user_id') || search.get('conversation_owner_id') || null;
    const shareIndex = parts.lastIndexOf('share');
    const shareId = shareIndex >= 0 ? parts[shareIndex + 1] : '';
    if (shareId && /^[a-z0-9_-]{12,}$/i.test(shareId)) {
      return {
        conversationId: shareId,
        projectId: null,
        ownerId,
        key: `share:${ownerId || 'public'}:${shareId}`,
      };
    }

    const conversationIndex = parts.lastIndexOf('c');
    const conversationId = conversationIndex >= 0 ? parts[conversationIndex + 1] : '';
    if (!conversationId || !/^[a-z0-9_-]{12,}$/i.test(conversationId)) return null;

    const projectIndex = parts.indexOf('g');
    const projectSegment = projectIndex >= 0 ? parts[projectIndex + 1] || '' : '';
    const projectId = projectSegment.match(/^(g-p-[a-f0-9]+)/i)?.[1] || null;

    return {
      conversationId,
      projectId,
      ownerId,
      key: `${projectId || 'personal'}:${ownerId || 'self'}:${conversationId}`,
    };
  }

  function syncRouteState() {
    const route = getConversationRoute();
    const key = route ? route.key : null;
    if (key === state.routeKey) return route;

    state.routeKey = key;
    cancelNavigation();
    stopApiLoad();
    state.transcriptCache = null;
    state.mobileCache = null;
    state.apiKey = null;
    state.apiPrompts = [];
    state.apiAttemptedKey = null;
    state.apiLoading = false;
    return route;
  }

  function stopApiLoad() {
    state.apiSequence += 1;
    if (state.apiController) {
      state.apiController.abort();
      state.apiController = null;
    }
  }

  function applyCachedApi(route) {
    if (!route) return;
    if (state.apiKey === route.key && state.apiPrompts.length) return;

    const cached = state.apiCache.get(route.key);
    if (!cached) return;

    state.apiCache.delete(route.key);
    state.apiCache.set(route.key, cached);
    state.apiKey = route.key;
    state.apiPrompts = cached;
    state.apiAttemptedKey = route.key;
    state.apiLoading = false;
  }

  function storeApiCache(key, prompts) {
    if (!prompts.length) return;
    state.apiCache.delete(key);
    state.apiCache.set(key, prompts.map((prompt) => ({ ...prompt })));
    while (state.apiCache.size > API_CACHE_LIMIT) {
      state.apiCache.delete(state.apiCache.keys().next().value);
    }
  }

  function usesConversationUnitLayout() {
    return Boolean(document.querySelector(
      `${TURN_KEY_SELECTOR}, ${CONTENT_USER_UNIT}, ${SEARCH_USER_UNIT}`,
    ));
  }

  function maybeStartApiLoad(route) {
    if (!route) return;
    if (state.apiAttemptedKey === route.key) return;
    if (!usesConversationUnitLayout()) return;
    if (document.getElementById(TRANSCRIPT_ID) || document.getElementById(MOBILE_DATA_ID)) return;

    state.apiAttemptedKey = route.key;
    state.apiKey = route.key;
    state.apiPrompts = [];
    state.apiLoading = true;
    syncPanelLoading();
    startApiLoad(route);
  }

  async function startApiLoad(route) {
    const sequence = ++state.apiSequence;
    const controller = new AbortController();
    state.apiController = controller;

    try {
      const result = await fetchConversationPrompts(route, controller.signal, (prompts, complete) => {
        if (sequence !== state.apiSequence || controller.signal.aborted) return;
        state.apiPrompts = prompts;
        state.apiLoading = !complete;
        syncPanelLoading();
        scanConversation();
      });

      if (sequence !== state.apiSequence || controller.signal.aborted) return;
      state.apiPrompts = result.prompts;
      state.apiLoading = false;
      if (result.complete) storeApiCache(route.key, result.prompts);
      syncPanelLoading();
      scanConversation();
    } catch {
      if (sequence !== state.apiSequence || controller.signal.aborted) return;
      state.apiLoading = false;
      syncPanelLoading();
    } finally {
      if (sequence === state.apiSequence) state.apiController = null;
    }
  }

  async function fetchConversationPrompts(route, signal, onProgress) {
    let before = null;
    let allMessages = [];
    const base = `/backend-api/conversations/${encodeURIComponent(route.conversationId)}`;

    for (let pageIndex = 0; pageIndex < API_MAX_PAGES; pageIndex += 1) {
      const query = new URLSearchParams({
        include_has_versions: 'true',
        num_turns: String(API_PAGE_SIZE),
      });
      if (before) query.set('before', before);
      const path = before ? `${base}/messages?${query}` : `${base}?${query}`;

      let raw;
      try {
        raw = await requestApiJson(path, route, signal);
      } catch (error) {
        if (pageIndex === 0 && error && [400, 404, 405].includes(error.status)) {
          const legacy = await requestApiJson(
            `/backend-api/conversation/${encodeURIComponent(route.conversationId)}`,
            route,
            signal,
          );
          const prompts = outlineFromLegacyConversation(legacy);
          onProgress(prompts, true);
          return { prompts, complete: true };
        }
        throw error;
      }

      let messages;
      let pageInfo;
      if (raw && Array.isArray(raw.messages)) {
        messages = raw.messages;
        pageInfo = raw.page_info;
      } else if (raw && raw.conversation && Array.isArray(raw.conversation.messages)) {
        messages = raw.conversation.messages;
        pageInfo = raw.conversation.page_info || raw.page_info;
      } else if (raw && raw.mapping) {
        const prompts = outlineFromLegacyConversation(raw);
        onProgress(prompts, true);
        return { prompts, complete: true };
      } else {
        throw new Error('Unsupported conversation response');
      }

      allMessages = messages.concat(allMessages);
      const current = outlineFromApiMessages(allMessages);
      const cursor = pageInfo && pageInfo.has_previous_page ? pageInfo.start_cursor : null;
      if (cursor && typeof cursor !== 'string') {
        throw new Error('Unsupported conversation pagination');
      }
      onProgress(current, !cursor);
      if (!cursor) {
        return { prompts: current, complete: true };
      }
      if (cursor === before) throw new Error('Conversation pagination did not advance');
      before = cursor;
    }

    return { prompts: outlineFromApiMessages(allMessages), complete: false };
  }

  function apiHeaders(route, token) {
    const headers = { Accept: 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;
    if (route.projectId) headers['chatgpt-project-id'] = route.projectId;
    if (route.ownerId) headers['chatgpt-conv-owner-id'] = route.ownerId;
    return headers;
  }

  async function getApiToken(forceRefresh, signal) {
    if (!forceRefresh && state.apiToken) return state.apiToken;

    if (!forceRefresh) {
      const bootstrap = document.getElementById(BOOTSTRAP_ID);
      if (bootstrap) {
        try {
          const data = JSON.parse(bootstrap.textContent || 'null');
          if (typeof data?.session?.accessToken === 'string' && data.session.accessToken) {
            state.apiToken = data.session.accessToken;
            return state.apiToken;
          }
        } catch {
          // Fall back to the first-party session endpoint.
        }
      }
    }

    const response = await fetch('/api/auth/session', {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store',
      headers: { Accept: 'application/json' },
      signal: withTimeout(signal),
    });
    if (!response.ok) {
      const error = new Error('Session read failed');
      error.status = response.status;
      throw error;
    }
    const data = await response.json();
    state.apiToken = typeof data?.accessToken === 'string' && data.accessToken
      ? data.accessToken
      : null;
    return state.apiToken;
  }

  async function requestApiJson(path, route, signal) {
    const token = await getApiToken(false, signal);
    const headers = apiHeaders(route, token);

    let response = await fetch(path, {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store',
      headers,
      signal: withTimeout(signal),
    });

    if (response.status === 401) {
      const refreshed = await getApiToken(true, signal);
      if (refreshed) headers.Authorization = `Bearer ${refreshed}`;
      else delete headers.Authorization;
      response = await fetch(path, {
        method: 'GET',
        credentials: 'include',
        cache: 'no-store',
        headers,
        signal: withTimeout(signal),
      });
    }

    if (!response.ok) {
      const error = new Error(`ChatGPT request failed (${response.status})`);
      error.status = response.status;
      throw error;
    }
    return response.json();
  }

  function withTimeout(signal) {
    if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
      const timeout = AbortSignal.timeout(API_TIMEOUT_MS);
      if (typeof AbortSignal.any === 'function') return AbortSignal.any([signal, timeout]);
    }
    return signal;
  }

  function outlineFromApiMessages(messages) {
    const prompts = [];
    let current = null;
    const seenMessages = new Set();

    for (const record of messages || []) {
      const message = record && record.message && typeof record.message === 'object'
        ? record.message
        : record;
      if (!message || typeof message !== 'object') continue;

      const metadata = message.metadata || {};
      if (metadata.is_visually_hidden_from_conversation || metadata.is_user_system_message) continue;

      const id = typeof message.id === 'string' ? message.id : null;
      if (id) {
        if (seenMessages.has(id)) continue;
        seenMessages.add(id);
      }

      const role = message.author?.role || message.role;
      if (role === 'user') {
        const text = extractApiMessageText(message) || '图片/附件';
        current = { key: id, text, headings: [] };
        prompts.push(current);
        continue;
      }

      if (role === 'assistant' && current) {
        const channel = typeof message.channel === 'string' ? message.channel.toLowerCase() : '';
        if (channel === 'analysis' || channel === 'commentary') continue;
        const contentType = message.content && typeof message.content === 'object'
          ? message.content.content_type
          : null;
        if (contentType && contentType !== 'text' && contentType !== 'multimodal_text') continue;

        const markdown = extractApiMessageMarkdown(message);
        if (markdown) {
          current.headings.push(...parseMarkdownHeadings(markdown, id));
        }
      }
    }

    for (const prompt of prompts) normalizeHeadingLevels(prompt.headings);
    return prompts;
  }

  function extractApiMessageText(message) {
    return normalizeText(collectApiMessageParts(message).join(' '));
  }

  function extractApiMessageMarkdown(message) {
    return collectApiMessageParts(message).join('\n');
  }

  function collectApiMessageParts(message) {
    const content = message?.content;
    const pieces = [];
    const addPart = (part) => {
      if (typeof part === 'string') {
        pieces.push(part);
        return;
      }
      if (!part || typeof part !== 'object') return;
      const kind = String(part.content_type || part.type || '').toLowerCase();
      if ((kind === 'text' || kind === 'input_text') && typeof part.text === 'string') {
        pieces.push(part.text);
      }
    };

    if (Array.isArray(content?.parts)) content.parts.forEach(addPart);
    else if (typeof content?.text === 'string') pieces.push(content.text);
    else if (typeof content === 'string') pieces.push(content);
    else if (typeof content?.transcript === 'string') pieces.push(content.transcript);

    return pieces;
  }

  function outlineFromLegacyConversation(payload) {
    if (!payload) return [];
    if (Array.isArray(payload.messages)) return outlineFromApiMessages(payload.messages);
    if (!payload.mapping || typeof payload.mapping !== 'object') return [];

    const branch = [];
    const visited = new Set();
    let nodeId = payload.current_node;
    while (nodeId && payload.mapping[nodeId] && !visited.has(nodeId)) {
      visited.add(nodeId);
      const node = payload.mapping[nodeId];
      if (node.message) branch.push(node.message);
      nodeId = node.parent;
    }
    branch.reverse();
    return outlineFromApiMessages(branch);
  }

  function setStatus(text, { hideAfter = 0 } = {}) {
    if (!status) return;
    if (state.statusTimer) {
      window.clearTimeout(state.statusTimer);
      state.statusTimer = 0;
    }
    status.textContent = text || '';
    status.dataset.show = text ? 'true' : 'false';
    if (text && hideAfter > 0) {
      state.statusTimer = window.setTimeout(() => {
        state.statusTimer = 0;
        status.textContent = '';
        status.dataset.show = 'false';
      }, hideAfter);
    }
  }

  function cancelNavigation() {
    restoreNativeUrl(state.nativeUrl);
    state.navigationSeq += 1;
    state.navigation = null;
    if (stage) stage.dataset.jumping = 'false';
    setStatus('');
  }

  function isNavigationCurrent(sequence) {
    if (!state.navigation
      || state.navigation.sequence !== sequence
      || state.navigationSeq !== sequence) {
      return false;
    }
    const route = getConversationRoute();
    return Boolean(route && route.key === state.navigation.routeKey);
  }

  function endNavigation(sequence, message = '', hideAfter = 0) {
    if (!isNavigationCurrent(sequence)) return;
    state.navigation = null;
    stage.dataset.jumping = 'false';
    setStatus(message, { hideAfter });
  }

  function currentPromptIndex(descriptor) {
    if (descriptor.promptKey) {
      const index = state.turns.findIndex((turn) => turn.key === descriptor.promptKey
        || (turn.keys || []).includes(descriptor.promptKey));
      if (index >= 0) return index;
    }
    return Number.isInteger(descriptor.promptIndex) ? descriptor.promptIndex : -1;
  }

  function findNavigationRow(descriptor) {
    const rows = state.rows;
    if (!rows.length || !descriptor) return null;

    if (descriptor.kind === 'prompt') {
      if (descriptor.promptKey) {
        const byKey = rows.find((row) => row.kind === 'prompt'
          && row.turn
          && (row.turn.key === descriptor.promptKey
            || (row.turn.keys || []).includes(descriptor.promptKey)));
        if (byKey) return byKey;
      }
      const promptIndex = currentPromptIndex(descriptor);
      return rows.find((row) => row.kind === 'prompt' && row.promptIndex === promptIndex) || null;
    }

    const heading = descriptor.heading;
    if (!heading) return null;

    if (heading.messageKey) {
      const byMessage = rows.find((row) => row.kind === 'heading'
        && row.heading
        && row.heading.messageKey === heading.messageKey
        && row.heading.text === heading.text
        && row.heading.rawLevel === heading.rawLevel);
      if (byMessage) return byMessage;
    }

    if (descriptor.promptKey) {
      const byPrompt = rows.find((row) => row.kind === 'heading'
        && row.turn
        && (row.turn.key === descriptor.promptKey
          || (row.turn.keys || []).includes(descriptor.promptKey))
        && row.heading
        && row.heading.text === heading.text
        && row.heading.rawLevel === heading.rawLevel);
      if (byPrompt) return byPrompt;
    }

    const promptIndex = currentPromptIndex(descriptor);
    if (!Number.isInteger(descriptor.headingIndex)) return null;
    return rows.find((row) => row.kind === 'heading'
      && row.promptIndex === promptIndex
      && row.headingIndex === descriptor.headingIndex
      && row.heading
      && row.heading.text === heading.text
      && row.heading.rawLevel === heading.rawLevel) || null;
  }

  function findNavigationRowIndex(descriptor) {
    const row = findNavigationRow(descriptor);
    return row ? state.rows.indexOf(row) : -1;
  }

  function findPromptElementFor(descriptor) {
    if (!descriptor) return null;
    if (descriptor.promptKey) {
      const byKey = resolveMessageElement(descriptor.promptKey);
      return byKey && isLoadedPromptElement(byKey) ? byKey : null;
    }

    const matches = collectDomTurns().filter((candidate) => candidate.text === descriptor.promptText);
    return matches.length === 1 ? matches[0].el : null;
  }

  function isLoadedPromptElement(el) {
    if (!el || !el.isConnected || !isRendered(el)) return false;
    const roots = [];
    if (el.matches(USER_CONTEXT_SELECTOR)) roots.push(el);
    for (const root of el.querySelectorAll(USER_CONTEXT_SELECTOR)) roots.push(root);
    for (const root of roots) {
      if (!isRendered(root)) continue;
      if (previewOf(root)) return true;
      if (hasMedia(root)) return true;
      for (const preview of root.querySelectorAll('button .line-clamp-3, button [class*="line-clamp-3"]')) {
        if (isRendered(preview) && normalizeText(preview.textContent)) return true;
      }
    }
    return false;
  }

  function findNavigationHeading(descriptor) {
    if (!descriptor || !descriptor.heading) return null;
    const row = findNavigationRow(descriptor);
    if (row && row.heading) {
      const resolved = resolveHeadingElement(row.heading);
      if (resolved && resolved.isConnected) return resolved;
    }

    const heading = descriptor.heading;
    if (heading.messageKey) {
      const container = resolveMessageElement(heading.messageKey);
      if (container) {
        const el = findHeadingElementIn(container, heading);
        if (el) return el;
      }
    }

    const matches = collectDomHeadings().filter((candidate) => candidate.text === heading.text
      && candidate.rawLevel === heading.rawLevel);
    return matches.length === 1 ? matches[0].el : null;
  }

  function getMountedPromptRange() {
    let min = Infinity;
    let max = -1;
    state.turns.forEach((turn, index) => {
      if (!isLoadedPromptElement(turn.el)) return;
      min = Math.min(min, index);
      max = Math.max(max, index);
    });
    return { min, max };
  }

  function ensureHistoryContainer() {
    if (state.scrollContainer && state.scrollContainer.isConnected) return state.scrollContainer;
    const anchor = state.turns.find((turn) => turn.el && turn.el.isConnected);
    state.scrollContainer = findScrollContainer(anchor ? anchor.el : null);
    return state.scrollContainer;
  }

  function isHistoryLoading() {
    const loading = document.querySelectorAll([
      '[role="status"]',
      '[aria-live="polite"]',
      '[aria-live="assertive"]',
      '[aria-label*="加载"]',
      '[aria-label*="loading earlier" i]',
    ].join(', '));
    for (const el of loading) {
      if (!isRendered(el)) continue;
      const label = `${el.getAttribute('aria-label') || ''} ${el.textContent || ''}`;
      if (HISTORY_LOADING_RE.test(label.slice(0, 220))) return true;
    }
    return false;
  }

  async function scrollToHistoryStart(container, sequence) {
    const bounds = getScrollBounds(container);
    const current = getScrollTopOf(container);
    if (Math.abs(current - bounds.start) <= 3) {
      const step = Math.max(180, Math.min(420, getClientHeight(container) * 0.32));
      setScrollTopOf(container, bounds.start + step, 'auto');
      await sleep(40);
      if (!isNavigationCurrent(sequence)) return;
    }
    setScrollTopOf(container, bounds.start, 'auto');
  }

  function captureScrollAnchor(container) {
    const visible = state.turns.find((turn) => {
      if (!turn.el || !turn.el.isConnected || !isRendered(turn.el)) return false;
      const rect = turn.el.getBoundingClientRect();
      const viewport = getClientHeight(container);
      return rect.bottom > 0 && rect.top < viewport;
    });
    if (!visible) return null;
    return { el: visible.el, top: visible.el.getBoundingClientRect().top };
  }

  function restoreScrollAnchor(container, anchor) {
    if (!anchor || !anchor.el || !anchor.el.isConnected) return;
    const delta = anchor.el.getBoundingClientRect().top - anchor.top;
    if (Math.abs(delta) > 1) setScrollTopOf(container, getScrollTopOf(container) + delta, 'auto');
  }

  async function waitForHistoryCycle(container, descriptor, sequence) {
    const baselineMutationSeq = state.turnMutationSeq;
    await sleep(90);
    const started = performance.now();
    let sawLoader = isHistoryLoading();
    let sawChange = sawLoader || state.turnMutationSeq !== baselineMutationSeq;
    let quietSince = performance.now();
    let lastTop = getScrollTopOf(container);
    let lastHeight = getScrollHeightOf(container);

    while (performance.now() - started < HISTORY_LOAD_TIMEOUT_MS) {
      if (!isNavigationCurrent(sequence)) return { progressed: sawChange };
      if (findPromptElementFor(descriptor)) return { progressed: true };

      const loading = isHistoryLoading();
      if (state.turnMutationSeq !== baselineMutationSeq) sawChange = true;
      const top = getScrollTopOf(container);
      const height = getScrollHeightOf(container);
      const now = performance.now();

      if (Math.abs(top - lastTop) > 2 || Math.abs(height - lastHeight) > 2) {
        lastTop = top;
        lastHeight = height;
        sawChange = true;
        quietSince = now;
      }
      if (loading) {
        sawLoader = true;
        sawChange = true;
        quietSince = now;
      } else if (now - quietSince >= (sawLoader ? 180 : HISTORY_CYCLE_MS)) {
        return { progressed: sawChange };
      }
      await sleep(70);
    }
    return { progressed: sawChange };
  }

  async function sweepToPrompt(descriptor, sequence) {
    const container = ensureHistoryContainer();
    if (!container) return null;

    // If a placeholder shell for the target already exists in the DOM, aim at
    // it directly rather than stepping blind screenfuls from the top.
    if (descriptor.promptKey) {
      for (let aim = 0; aim < 5; aim += 1) {
        if (!isNavigationCurrent(sequence)) return null;
        const found = findPromptElementFor(descriptor);
        if (found) return found;
        const shell = resolveMessageElement(descriptor.promptKey);
        if (!shell) break;
        const beforeTop = getScrollTopOf(container);
        scrollToTurn(shell, 'auto');
        await waitForScrollSettled(
          container,
          NAVIGATION_SETTLE_TIMEOUT,
          NAVIGATION_STEP_SETTLE_QUIET,
          sequence,
        );
        if (!isNavigationCurrent(sequence)) return null;
        const hydrated = findPromptElementFor(descriptor);
        if (hydrated) return hydrated;
        if (Math.abs(getScrollTopOf(container) - beforeTop) < 3 && !isHistoryLoading()) break;
      }
    }

    let stalled = 0;
    for (let step = 0; step < 48; step += 1) {
      if (!isNavigationCurrent(sequence)) return null;
      const found = findPromptElementFor(descriptor);
      if (found) return found;

      const bounds = getScrollBounds(container);
      const current = getScrollTopOf(container);
      if (current >= bounds.end - 4) break;

      setScrollTopOf(container,
        Math.min(bounds.end, current + Math.max(220, getClientHeight(container) * 0.8)),
        'auto');
      await waitForScrollSettled(
        container,
        NAVIGATION_SETTLE_TIMEOUT,
        NAVIGATION_STEP_SETTLE_QUIET,
        sequence,
      );
      if (!isNavigationCurrent(sequence)) return null;
      scanConversation();

      const next = getScrollTopOf(container);
      if (Math.abs(next - current) < 3) stalled += 1;
      else stalled = 0;
      if (stalled >= 3) break;
    }
    return findPromptElementFor(descriptor);
  }

  async function loadPromptWithHistory(descriptor, sequence) {
    let idle = 0;
    let unresponsive = 0;
    let lastMin = Infinity;

    let anchored = false;
    let anchor = null;
    for (let pass = 0; pass < HISTORY_MAX_PASSES; pass += 1) {
      if (!isNavigationCurrent(sequence)) return null;
      const existing = findPromptElementFor(descriptor);
      if (existing) return existing;

      const container = ensureHistoryContainer();
      if (!container) return null;
      const mounted = getMountedPromptRange();
      const wanted = currentPromptIndex(descriptor);
      if (mounted.max >= 0 && wanted > mounted.max) {
        return sweepToPrompt(descriptor, sequence);
      }
      if (!anchored) {
        anchor = captureScrollAnchor(container);
        await scrollToHistoryStart(container, sequence);
        anchored = true;
      }
      if (!isNavigationCurrent(sequence)) return null;

      const cycle = await waitForHistoryCycle(container, descriptor, sequence);
      if (!isNavigationCurrent(sequence)) return null;
      scanConversation();
      restoreScrollAnchor(container, anchor);
      const found = findPromptElementFor(descriptor);
      if (found) return found;

      const range = getMountedPromptRange();
      const targetIndex = currentPromptIndex(descriptor);
      if (Number.isFinite(targetIndex) && Number.isFinite(range.min) && range.min <= targetIndex) {
        return sweepToPrompt(descriptor, sequence);
      }

      if (range.min < lastMin) {
        idle = 0;
        unresponsive = 0;
      } else {
        idle += 1;
        if (cycle && cycle.progressed) unresponsive = 0;
        else unresponsive += 1;
      }
      lastMin = Math.min(lastMin, range.min);
      // Exit early only when consecutive top-scroll cycles produced zero reaction.
      if (unresponsive >= HISTORY_UNRESPONSIVE_LIMIT) return null;
      if (idle >= HISTORY_IDLE_LIMIT) return null;
    }
    return findPromptElementFor(descriptor);
  }

  async function loadPromptWithNativeHistory(descriptor, sequence) {
    const messageId = descriptor.promptKey;
    if (!messageId) return null;

    const container = ensureHistoryContainer();
    const baselineTop = container ? getScrollTopOf(container) : 0;
    const baselineHeight = container ? getScrollHeightOf(container) : 0;
    const baselineMutationSeq = state.turnMutationSeq;
    const baselineShell = resolveMessageElement(messageId);

    let originalMessageId = null;
    let hadMessageId = false;
    try {
      const url = new URL(location.href);
      hadMessageId = url.searchParams.has('messageId');
      originalMessageId = url.searchParams.get('messageId');
      const ownership = { sequence, messageId, hadMessageId, originalMessageId, pathname: location.pathname };
      state.nativeUrl = ownership;
      url.searchParams.set('messageId', messageId);
      history.replaceState(history.state, '', url.href);
      window.dispatchEvent(new PopStateEvent('popstate', { state: history.state }));
    } catch {
      if (state.nativeUrl?.sequence === sequence) restoreNativeUrl(state.nativeUrl);
      return null;
    }

    setStatus('正在通过对话历史定位…');
    const started = performance.now();
    let readySince = 0;
    let reacted = false;

    try {
      while (true) {
        if (!isNavigationCurrent(sequence)) return null;
        const elapsed = performance.now() - started;
        const element = findPromptElementFor(descriptor);
        if (element) {
          reacted = true;
          if (!readySince) readySince = performance.now();
          if (performance.now() - readySince >= NATIVE_HISTORY_SETTLE_MS) return element;
        } else {
          readySince = 0;
        }

        if (!reacted) {
          const currentUrl = new URL(location.href);
          const urlConsumed = currentUrl.searchParams.get('messageId') !== messageId;
          const scrollMoved = container
            && (Math.abs(getScrollTopOf(container) - baselineTop) > 2
              || Math.abs(getScrollHeightOf(container) - baselineHeight) > 2);
          if (urlConsumed
            || isHistoryLoading()
            || state.turnMutationSeq !== baselineMutationSeq
            || scrollMoved
            || resolveMessageElement(messageId) !== baselineShell) {
            reacted = true;
          } else if (elapsed >= NATIVE_HISTORY_NO_REACTION_MS) {
            return null;
          }
        }
        if (elapsed >= NATIVE_HISTORY_TIMEOUT_MS) return null;
        await sleep(60);
      }
    } finally {
      if (state.nativeUrl?.sequence === sequence) restoreNativeUrl(state.nativeUrl);
    }
  }

  function restoreNativeUrl(owner) {
    if (!owner || state.nativeUrl !== owner) return;
    state.nativeUrl = null;
    try {
      const url = new URL(location.href);
      if (url.pathname !== owner.pathname || url.searchParams.get('messageId') !== owner.messageId) return;
      if (owner.hadMessageId) url.searchParams.set('messageId', owner.originalMessageId);
      else url.searchParams.delete('messageId');
      history.replaceState(history.state, '', url.href);
    } catch {
      // The page may have navigated while the target was loading.
    }
  }

  // A virtualized page may retain a correctly identified shell even when its
  // content is unmounted. Aim at that shell before paging from the top.
  async function loadPromptAtShell(descriptor, sequence) {
    const shell = resolveMessageElement(descriptor.promptKey);
    if (!shell || isLoadedPromptElement(shell)) return null;

    const container = findScrollContainer(shell) || document.scrollingElement;
    const baselineHeight = container ? getScrollHeightOf(container) : 0;
    const baselineShellHeight = shell.getBoundingClientRect().height;
    const baselineShellChildren = shell.childElementCount;
    const baselineMutationSeq = state.turnMutationSeq;
    scrollToTurn(shell, 'auto');

    const started = performance.now();
    let reacted = false;
    let detachedAt = 0;
    while (performance.now() - started < SHELL_LOAD_TIMEOUT_MS) {
      if (!isNavigationCurrent(sequence)) return null;
      const target = findPromptElementFor(descriptor);
      if (target) return target;

      if (!shell.isConnected) {
        reacted = true;
        const replacement = resolveMessageElement(descriptor.promptKey);
        if (replacement && isLoadedPromptElement(replacement)) return replacement;
        if (!isHistoryLoading()) {
          if (!detachedAt) detachedAt = performance.now();
          else if (performance.now() - detachedAt >= 90) return null;
        } else {
          detachedAt = 0;
        }
      } else if (!reacted) {
        const heightChanged = (container && Math.abs(getScrollHeightOf(container) - baselineHeight) > 2)
          || Math.abs(shell.getBoundingClientRect().height - baselineShellHeight) > 2;
        if (isHistoryLoading()
          || state.turnMutationSeq !== baselineMutationSeq
          || shell.childElementCount !== baselineShellChildren
          || heightChanged) {
          reacted = true;
        } else if (performance.now() - started >= SHELL_NO_REACTION_MS) {
          return null;
        }
      }
      await sleep(70);
    }
    return null;
  }

  function isElementAligned(el, container) {
    const offset = getElementOffsetTop(el, container);
    const desired = isDocumentScroll(container)
      ? NAVIGATION_DOCUMENT_OFFSET
      : NAVIGATION_ROW_OFFSET;
    if (Math.abs(offset - desired) <= NAVIGATION_TOLERANCE) return true;
    if (isNearTop(container)
      && offset >= -NAVIGATION_TOLERANCE
      && offset <= desired + NAVIGATION_TOLERANCE) {
      return true;
    }
    const clientHeight = getClientHeight(container);
    if (isNearBottom(container)
      && offset >= desired - NAVIGATION_TOLERANCE
      && offset <= Math.max(desired + NAVIGATION_TOLERANCE, clientHeight - 24)) {
      return true;
    }
    return false;
  }

  async function alignNavigationElement(resolver, sequence) {
    for (let attempt = 0; attempt < NAVIGATION_ALIGN_ATTEMPTS; attempt += 1) {
      if (!isNavigationCurrent(sequence)) return null;
      const immediate = resolver();
      const el = immediate && immediate.isConnected && isRendered(immediate)
        ? immediate
        : await waitForNavigationTarget(resolver, sequence, attempt === 0 ? 1800 : 900);
      if (!el) continue;
      const container = findScrollContainer(el) || document.scrollingElement;
      if (attempt === 0 && isElementAligned(el, container)) return el;

      const beforeTop = getScrollTopOf(container);
      scrollToTurn(el, 'auto');
      const afterTop = getScrollTopOf(container);
      if (Math.abs(afterTop - beforeTop) > 1 || !isElementAligned(el, container)) {
        await waitForScrollSettled(
          container,
          NAVIGATION_SETTLE_TIMEOUT,
          NAVIGATION_STEP_SETTLE_QUIET,
          sequence,
        );
      }
      if (!isNavigationCurrent(sequence)) return null;

      const freshImmediate = resolver();
      const fresh = freshImmediate && freshImmediate.isConnected && isRendered(freshImmediate)
        ? freshImmediate
        : await waitForNavigationTarget(resolver, sequence, 900);
      if (!fresh) continue;
      const freshContainer = findScrollContainer(fresh) || document.scrollingElement;
      if (isElementAligned(fresh, freshContainer)) return fresh;
    }

    // Do not report success merely because the last recycled node still exists;
    // callers need an element that passed the position verification above.
    return null;
  }

  // Virtualized ChatGPT lists can briefly unmount a target while recycling rows.
  // Treat that as a transient state and re-resolve by message identity instead
  // of failing the whole navigation transaction immediately.
  async function waitForNavigationTarget(resolver, sequence, timeout = 1800) {
    const started = performance.now();
    while (performance.now() - started < timeout) {
      if (!isNavigationCurrent(sequence)) return null;
      const target = resolver();
      if (target && target.isConnected && isRendered(target)) return target;
      await sleep(70);
    }
    return null;
  }

  async function revealHeadingElement(descriptor, sequence) {
    const heading = descriptor.heading;
    if (!heading) return null;
    let alignedMessage = null;

    for (let step = 0; step < 10; step += 1) {
      if (!isNavigationCurrent(sequence)) return null;
      const found = findNavigationHeading(descriptor);
      if (found) return found;

      if (heading.messageKey) {
        const container = resolveMessageElement(heading.messageKey);
        if (container && container !== alignedMessage) {
          alignedMessage = container;
          scrollToTurn(container, 'auto');
          await waitForScrollSettled(
            findScrollContainer(container) || document.scrollingElement,
            NAVIGATION_SETTLE_TIMEOUT,
            NAVIGATION_STEP_SETTLE_QUIET,
            sequence,
          );
          if (!isNavigationCurrent(sequence)) return null;
          const mounted = findNavigationHeading(descriptor);
          if (mounted) return mounted;
        }
      }

      const promptEl = await waitForNavigationTarget(
        () => findPromptElementFor(descriptor),
        sequence,
        900,
      );
      if (!promptEl) return null;
      const scroller = findScrollContainer(promptEl) || document.scrollingElement;
      const bounds = getScrollBounds(scroller);
      const current = getScrollTopOf(scroller);
      if (current >= bounds.end - 4) break;
      setScrollTopOf(scroller,
        Math.min(bounds.end, current + Math.max(220, getClientHeight(scroller) * 0.72)),
        'auto');
      await waitForScrollSettled(
        scroller,
        NAVIGATION_SETTLE_TIMEOUT,
        NAVIGATION_STEP_SETTLE_QUIET,
        sequence,
      );
    }
    return findNavigationHeading(descriptor);
  }

  async function revealDestination(sequence, descriptor) {
    let prompt = findPromptElementFor(descriptor);
    if (!prompt && (isHistoryLoading() || performance.now() - state.lastTurnMutationAt < 250)) {
      prompt = await waitForNavigationTarget(
        () => findPromptElementFor(descriptor),
        sequence,
        500,
      );
    }
    if (!prompt) {
      const routeKey = getConversationRoute()?.key || '';
      setStatus('正在定位消息…');
      if (!routeKey.startsWith('share:')) {
        prompt = await loadPromptWithNativeHistory(descriptor, sequence);
      }
      if (!isNavigationCurrent(sequence)) return;
      if (!prompt) prompt = await loadPromptAtShell(descriptor, sequence);
      if (!isNavigationCurrent(sequence)) return;
      if (!prompt) {
        setStatus('正在加载更早的消息…');
        prompt = await loadPromptWithHistory(descriptor, sequence);
      }
    }
    if (!isNavigationCurrent(sequence)) return;
    if (!prompt) {
      endNavigation(sequence, '没能定位到这条消息，请再试一次。', 5000);
      return;
    }

    if (descriptor.kind === 'heading') {
      const initiallyVisible = Boolean(findNavigationHeading(descriptor));
      if (!initiallyVisible) setStatus('正在定位到小标题…');
      const alignedPrompt = await alignNavigationElement(() => findPromptElementFor(descriptor), sequence);
      if (!isNavigationCurrent(sequence)) return;

      const heading = await revealHeadingElement(descriptor, sequence);
      if (!isNavigationCurrent(sequence)) return;
      if (heading) {
        const aligned = await alignNavigationElement(() => findNavigationHeading(descriptor), sequence);
        if (!isNavigationCurrent(sequence)) return;
        if (!aligned) {
          endNavigation(sequence, '小标题尚未稳定加载，请再试一次。', 5000);
          return;
        }
        scanConversation();
        const rowIndex = findNavigationRowIndex(descriptor);
        if (rowIndex >= 0) {
          setPinnedLanding(rowIndex, aligned);
          applyActiveRow(rowIndex, { reveal: false });
        }
        endNavigation(sequence);
        return;
      }

      scanConversation();
      const promptIndex = findNavigationRowIndex({
        ...descriptor,
        kind: 'prompt',
        heading: null,
      });
      if (promptIndex >= 0) {
        setPinnedLanding(promptIndex, alignedPrompt || prompt);
        applyActiveRow(promptIndex, { reveal: false });
      }
      endNavigation(sequence, '已定位到所属提问，但这个小标题还没加载出来。', 5000);
      return;
    }

    const aligned = await alignNavigationElement(() => findPromptElementFor(descriptor), sequence);
    if (!isNavigationCurrent(sequence)) return;
    if (!aligned) {
      endNavigation(sequence, '消息尚未稳定加载，请再试一次。', 5000);
      return;
    }
    scanConversation();
    const rowIndex = findNavigationRowIndex(descriptor);
    if (rowIndex >= 0) {
      setPinnedLanding(rowIndex, aligned);
      applyActiveRow(rowIndex, { reveal: false });
    }
    endNavigation(sequence);
  }

  function startDestinationNavigation(descriptor) {
    const route = getConversationRoute();
    if (!route) return;

    cancelNavigation();
    const sequence = ++state.navigationSeq;
    state.navigation = {
      sequence,
      routeKey: route.key,
      descriptor,
    };
    stage.dataset.jumping = 'true';
    revealDestination(sequence, descriptor).catch((error) => {
      if (!isNavigationCurrent(sequence)) return;
      console.warn('[GoThere! ChatGPT!] 定位失败', error);
      endNavigation(sequence, '定位失败，请再试一次。', 5000);
    });
  }

  function escapeSelectorValue(value) {
    if (window.CSS && typeof window.CSS.escape === 'function') {
      return window.CSS.escape(value);
    }
    return String(value).replace(/["\\]/g, '\\$&');
  }

  function isRendered(el) {
    if (!el || !el.isConnected) return false;
    if (el.getClientRects().length === 0) return false;
    const style = window.getComputedStyle(el);
    return style.display !== 'none' && style.visibility !== 'hidden';
  }

  function previewOf(roleEl) {
    if (!normalizeText(roleEl.textContent)) {
      return hasMedia(roleEl) ? '图片/附件' : '';
    }
    let text = '';
    for (const selector of CONTENT_SELECTORS) {
      const candidate = roleEl.matches(selector) ? roleEl : roleEl.querySelector(selector);
      if (candidate && isRendered(candidate)) {
        const value = cleanUserText(candidate.textContent);
        if (value) {
          text = value;
          break;
        }
      }
    }

    if (!text) {
      const bubble = roleEl.matches(BUBBLE_SELECTOR) ? roleEl : roleEl.querySelector(BUBBLE_SELECTOR);
      if (bubble) text = textFromClone(bubble);
    }
    if (!text) text = textFromClone(roleEl);

    text = stripUserPrefix(cleanUserText(text));
    if (text) return text;
    if (hasMedia(roleEl)) return '图片/附件';
    return '';
  }

  function textFromClone(root) {
    const clone = root.cloneNode(true);
    clone.querySelectorAll(STRIP_SELECTOR).forEach((node) => node.remove());
    return normalizeText(clone.textContent);
  }

  function hasMedia(root) {
    const bubble = root.matches && root.matches(BUBBLE_SELECTOR)
      ? root
      : root.querySelector && root.querySelector(BUBBLE_SELECTOR);
    if (bubble && bubble.querySelector('img, [role="img"], video')) return true;
    return Boolean(root.querySelector && root.querySelector('img, [role="img"], video'));
  }

  function cleanUserText(value) {
    return stripUserPrefix(normalizeText(value));
  }

  function stripUserPrefix(value) {
    return value.replace(/^(?:you said|你说|您说)\s*[:：]\s*/i, '');
  }

  function normalizeText(value) {
    return (value || '').replace(/\s+/g, ' ').trim();
  }

  function normalizeHeadingText(value) {
    return normalizeText(String(value || '')
      .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/<[^>]*>/g, '')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/\\([\\`*_{}\[\]()#+\-.!])/g, '$1')
      .replace(/[*_~]+/g, ''));
  }

  function parseMarkdownHeadings(markdown, messageKey = null) {
    const headings = [];
    if (typeof markdown !== 'string' || !markdown) return headings;

    let fence = null;
    for (const line of markdown.split(/\r?\n/)) {
      const fenceMatch = line.match(/^\s{0,3}(`{3,}|~{3,})/);
      if (fenceMatch) {
        const marker = fenceMatch[1][0];
        if (!fence) fence = marker;
        else if (fence === marker) fence = null;
        continue;
      }
      if (fence) continue;

      const match = line.match(/^\s{0,3}(#{1,6})[ \t]+(.+?)[ \t]*#*[ \t]*$/);
      if (!match) continue;
      const text = normalizeHeadingText(match[2]);
      if (!text) continue;
      headings.push({
        text,
        rawLevel: match[1].length,
        level: 1,
        el: null,
        messageKey,
      });
    }
    return headings;
  }

  function normalizeHeadingLevels(headings) {
    if (!headings || !headings.length) return;
    const levels = headings.map((heading) => heading.rawLevel)
      .filter((level) => Number.isFinite(level));
    const base = levels.length ? Math.min(...levels) : 1;
    for (const heading of headings) {
      heading.level = Math.max(1, (heading.rawLevel || base) - base + 1);
    }
  }

  function headingLevel(el) {
    const tag = el && el.tagName ? el.tagName.toLowerCase() : '';
    const level = Number(tag.slice(1));
    return Number.isFinite(level) && level >= 1 && level <= 6 ? level : 1;
  }

  function compareDocumentEvents(a, b) {
    if (a.el === b.el) return 0;
    return a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
  }

  function collectDomHeadings() {
    const headings = [];
    for (const el of document.querySelectorAll(HEADING_SELECTOR)) {
      if (!isRendered(el)) continue;
      if (el.closest('[data-conversation-role]')) continue;
      if (el.closest(HEADING_USER_EXCLUDE_SELECTOR)) continue;
      if (el.closest('.sr-only, [aria-hidden="true"]')) continue;
      if (!el.closest(HEADING_CONTEXT_SELECTOR)) continue;

      const text = normalizeHeadingText(el.textContent);
      if (!text) continue;
      headings.push({
        el,
        text,
        rawLevel: headingLevel(el),
        level: 1,
        messageKey: null,
      });
    }
    return headings;
  }

  function attachDomHeadings(turns) {
    for (const turn of turns) {
      if (!Array.isArray(turn.headings)) turn.headings = [];
    }
    if (!turns.length) return;

    const root = turns[0].el && turns[0].el.closest
      ? turns[0].el.closest('main, [role="main"]')
      : null;
    const headings = collectDomHeadings().filter((heading) => {
      if (!root) return true;
      return heading.el.closest('main, [role="main"]') === root;
    });
    if (!headings.length) return;

    const events = turns.map((turn, index) => ({
      type: 'prompt',
      el: turn.el,
      index,
    }));
    for (const heading of headings) {
      events.push({ type: 'heading', el: heading.el, heading });
    }
    events.sort(compareDocumentEvents);

    let current = -1;
    for (const event of events) {
      if (event.type === 'prompt') {
        current = event.index;
        continue;
      }
      if (current < 0) continue;
      turns[current].headings.push({
        text: event.heading.text,
        rawLevel: event.heading.rawLevel,
        level: 1,
        el: event.heading.el,
        messageKey: null,
      });
    }

    for (const turn of turns) normalizeHeadingLevels(turn.headings);
  }

  function findHeadingElementIn(container, heading) {
    if (!container) return null;
    return matchHeadingFromList(extractContainerHeadings(container), heading);
  }

  function extractContainerHeadings(container) {
    if (!container) return [];
    const cached = state.headingCache.get(container);
    if (cached) return cached;
    if (!container.querySelector(HEADING_SELECTOR)) {
      state.headingCache.set(container, []);
      return [];
    }
    const headings = [];
    for (const el of container.querySelectorAll(HEADING_SELECTOR)) {
      if (!isRendered(el)) continue;
      if (el.closest('[data-conversation-role]')) continue;
      if (el.closest(HEADING_USER_EXCLUDE_SELECTOR)) continue;
      if (el.closest('.sr-only, [aria-hidden="true"]')) continue;
      const text = normalizeHeadingText(el.textContent);
      if (!text) continue;
      headings.push({ el, text, rawLevel: headingLevel(el) });
    }
    state.headingCache.set(container, headings);
    return headings;
  }

  function matchHeadingFromList(items, heading) {
    if (!items || !items.length) return null;
    const exact = items.find((item) => item.text === heading.text && item.rawLevel === heading.rawLevel);
    if (exact) return exact.el;
    const fallback = items.find((item) => item.text === heading.text);
    return fallback ? fallback.el : null;
  }

  function resolveHeadingWithLookup(rawHeading, prevHeading, lookup) {
    if (prevHeading
      && prevHeading.text === rawHeading.text
      && prevHeading.rawLevel === rawHeading.rawLevel
      && prevHeading.el
      && prevHeading.el.isConnected
      && isRendered(prevHeading.el)) {
      return { ...rawHeading, el: prevHeading.el };
    }
    const heading = { ...rawHeading, el: null };
    if (!heading.messageKey) return heading;
    const container = lookup ? lookup.getMessageElement(heading.messageKey) : resolveMessageElement(heading.messageKey);
    if (!container) return heading;
    const list = lookup ? lookup.getContainerHeadings(container) : extractContainerHeadings(container);
    heading.el = matchHeadingFromList(list, heading);
    return heading;
  }

  function resolveHeadingElement(heading) {
    if (heading.el && heading.el.isConnected) return heading.el;
    if (!heading.messageKey) return null;

    const container = resolveMessageElement(heading.messageKey);
    if (!container) return null;
    const el = findHeadingElementIn(container, heading);
    if (el) heading.el = el;
    return el;
  }

  function sameHeadings(a, b) {
    if (!a || !b) return (a || []).length === (b || []).length;
    if (a.length !== b.length) return false;
    return a.every((heading, index) => heading.text === b[index].text
      && heading.rawLevel === b[index].rawLevel
      && heading.level === b[index].level
      && heading.el === b[index].el);
  }

  function copyHeadingsIfMissing(target, source) {
    if (!Array.isArray(target.headings)) target.headings = [];
    if (target.headings.length) return;
    if (!source || !Array.isArray(source.headings) || !source.headings.length) return;
    target.headings = source.headings.map((heading) => ({ ...heading }));
  }

  function buildOutlineRows(turns) {
    const rows = [];
    turns.forEach((turn, promptIndex) => {
      const headings = Array.isArray(turn.headings) ? turn.headings : [];
      const promptRowIndex = rows.length;
      rows.push({
        kind: 'prompt',
        promptIndex,
        promptRowIndex,
        level: 0,
        text: turn.text,
        el: turn.el,
        turn,
        heading: null,
        hasChildren: headings.length > 0,
      });

      headings.forEach((heading, headingIndex) => {
        const level = Math.max(1, heading.level || 1);
        const next = headings[headingIndex + 1];
        rows.push({
          kind: 'heading',
          promptIndex,
          promptRowIndex,
          headingIndex,
          level,
          text: heading.text,
          el: heading.el || null,
          turn,
          heading,
          hasChildren: Boolean(next && (next.level || 1) > level),
        });
      });
    });
    return rows;
  }

  function createOutlineRow(row, index) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'gtc-row';
    button.dataset.index = String(index);
    button.dataset.kind = row.kind;
    button.dataset.promptIndex = String(row.promptIndex);

    if (row.kind === 'heading') {
      button.classList.add('gtc-row-heading');
      if (row.hasChildren) button.classList.add('is-parent');
      button.dataset.depth = String(row.level);
      button.style.setProperty('--depth', String(row.level));
      button.setAttribute('aria-level', String(row.level + 1));

      for (let depth = 0; depth < row.level; depth += 1) {
        const guide = document.createElement('span');
        guide.className = 'gtc-guide';
        guide.setAttribute('aria-hidden', 'true');
        guide.style.left = `${10 + depth * 12}px`;
        button.appendChild(guide);
      }

      const icon = document.createElement('span');
      icon.className = 'gtc-tree-icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.innerHTML = row.hasChildren ? FOLDER_ICON : DOCUMENT_ICON;
      button.appendChild(icon);
      button.setAttribute('aria-label', `小标题：${truncate(row.text, 500)}`);
    } else {
      button.classList.add('gtc-row-prompt');
      button.dataset.depth = '0';
      button.setAttribute('aria-level', '1');
      button.setAttribute('aria-label', `第 ${row.promptIndex + 1} 条提问：${truncate(row.text, 500)}`);

      const dash = document.createElement('span');
      dash.className = 'gtc-dash';
      dash.setAttribute('aria-hidden', 'true');
      button.appendChild(dash);
    }

    const label = document.createElement('span');
    label.className = 'gtc-label';
    label.dir = 'auto';
    label.textContent = row.text;
    button.appendChild(label);
    return button;
  }

  function rebuild(turns, rows = buildOutlineRows(turns)) {
    state.pinnedLanding = null;
    const previousFocusRow = shadow.activeElement && shadow.activeElement.classList.contains('gtc-row')
      ? shadow.activeElement
      : null;
    const focusedIndex = previousFocusRow ? previousFocusRow.dataset.index : null;
    const previousScrollTop = list.scrollTop;

    const ticksFragment = document.createDocumentFragment();
    const tickPromptIndexes = getRailPromptIndexes(turns.length);
    tickPromptIndexes.forEach((promptIndex) => {
      const tick = document.createElement('span');
      tick.className = 'gtc-tick';
      tick.dataset.promptIndex = String(promptIndex);
      ticksFragment.appendChild(tick);
    });
    state.tickPromptIndexes = tickPromptIndexes;

    state.rows = rows;
    const rowsFragment = document.createDocumentFragment();
    rows.forEach((row, index) => {
      rowsFragment.appendChild(createOutlineRow(row, index));
    });

    tickContainer.replaceChildren(ticksFragment);
    list.replaceChildren(rowsFragment);
    list.scrollTop = previousScrollTop;

    rail.setAttribute('aria-label', turns.length
      ? `展开对话导航，共 ${turns.length} 条提问，${rows.length - turns.length} 个小标题`
      : '展开对话导航');
    stage.dataset.empty = turns.length ? 'false' : 'true';
    stage.dataset.single = turns.length === 1 ? 'true' : 'false';

    if (!turns.length) {
      state.activeRowIndex = -1;
      state.activePromptIndex = -1;
      state.open = false;
      state.hovering = false;
      state.hoverSuppressed = false;
      stage.dataset.open = 'false';
      rail.setAttribute('aria-expanded', 'false');
      panel.setAttribute('aria-hidden', 'true');
      return;
    }

    updateRailMetrics();

    if (focusedIndex !== null) {
      const replacement = list.querySelector(`.gtc-row[data-index="${focusedIndex}"]`);
      if (replacement) replacement.focus({ preventScroll: true });
    }

    state.activeRowIndex = -1;
    state.activePromptIndex = -1;
    applyActiveRow(computeActiveRowIndex(), { reveal: state.open });
    updateListFade();
    syncOpen();
  }

  function updateOutlineRowLabels(rows) {
    const elements = list ? Array.from(list.children) : [];
    if (elements.length !== rows.length) return;
    rows.forEach((row, index) => {
      const element = elements[index];
      const label = element.querySelector('.gtc-label');
      if (label && label.textContent !== row.text) label.textContent = row.text;
      element.dataset.promptIndex = String(row.promptIndex);
      element.setAttribute('aria-label', row.kind === 'heading'
        ? `小标题：${truncate(row.text, 500)}`
        : `第 ${row.promptIndex + 1} 条提问：${truncate(row.text, 500)}`);
    });
  }

  function updateRailMetrics() {
    const count = state.tickPromptIndexes.length;
    const railMaxHeight = Math.max(160, Math.min(460, (window.innerHeight || 800) * 0.58));
    const available = Math.max(120, railMaxHeight - 16);
    const pitch = count ? Math.max(0.4, Math.min(36, available / count)) : 36;
    rail.style.setProperty('--gtc-pitch', `${pitch}px`);
  }

  function getRailPromptIndexes(count) {
    if (count <= 0) return [];
    if (count <= 10) return Array.from({ length: count }, (_, index) => index);
    return Array.from({ length: 10 }, (_, index) => Math.round(index * (count - 1) / 9));
  }

  function findScrollContainer(el) {
    for (const selector of [
      '.thread-scroll-container',
      '[data-app-action-timeline-scroll]',
      '[data-scroll-root]',
    ]) {
      for (const named of document.querySelectorAll(selector)) {
        if ((!el || named.contains(el)) && named.scrollHeight > named.clientHeight + 4) return named;
      }
    }

    let node = el && el.parentElement;
    while (node && node !== document.body && node !== document.documentElement) {
      const overflowY = window.getComputedStyle(node).overflowY;
      if ((overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay')
        && node.scrollHeight > node.clientHeight + 4) {
        return node;
      }
      node = node.parentElement;
    }
    return document.scrollingElement || document.documentElement;
  }

  function isDocumentScroll(container) {
    return !container || container === document.scrollingElement
      || container === document.documentElement || container === document.body;
  }

  function sleep(ms) {
    return new Promise((resolve) => {
      window.setTimeout(resolve, ms);
    });
  }

  function getScrollTopOf(container) {
    if (isDocumentScroll(container)) return window.scrollY || document.documentElement.scrollTop || 0;
    return container.scrollTop;
  }

  function getClientHeight(container) {
    if (isDocumentScroll(container)) return window.innerHeight;
    return container.clientHeight;
  }

  function getScrollHeightOf(container) {
    if (isDocumentScroll(container)) {
      return Math.max(
        document.documentElement.scrollHeight,
        document.body ? document.body.scrollHeight : 0,
      );
    }
    return container.scrollHeight;
  }

  function isReverseScrollContainer(container) {
    if (isDocumentScroll(container)) return false;
    if (container.scrollTop < -1) return true;
    if (state.scrollContainerMeta && state.scrollContainerMeta.container === container) {
      return state.scrollContainerMeta.reverse;
    }
    const style = window.getComputedStyle(container);
    const reverse = style.display.endsWith('flex') && style.flexDirection === 'column-reverse';
    state.scrollContainerMeta = { container, reverse };
    return reverse;
  }

  function getScrollBounds(container) {
    const range = Math.max(0, getScrollHeightOf(container) - getClientHeight(container));
    if (isReverseScrollContainer(container)) {
      return {
        mode: 'reverse',
        min: -range,
        max: 0,
        start: -range,
        end: 0,
      };
    }
    return {
      mode: 'normal',
      min: 0,
      max: range,
      start: 0,
      end: range,
    };
  }

  function clampScrollTop(value, bounds) {
    return Math.min(bounds.max, Math.max(bounds.min, value));
  }

  function setScrollTopOf(container, top, behavior = 'auto') {
    const bounds = getScrollBounds(container);
    const target = clampScrollTop(top, bounds);

    if (behavior === 'smooth') {
      if (isDocumentScroll(container)) {
        window.scrollTo({ top: target, behavior: 'smooth' });
        return target;
      }
      container.scrollTo({ top: target, behavior: 'smooth' });
      return target;
    }

    const rootEl = isDocumentScroll(container) ? document.documentElement : container;
    if (rootEl && !pendingScrollBehavior.has(rootEl)) {
      pendingScrollBehavior.set(rootEl, rootEl.style.scrollBehavior);
      rootEl.style.scrollBehavior = 'auto';
      window.requestAnimationFrame(() => {
        const original = pendingScrollBehavior.get(rootEl);
        pendingScrollBehavior.delete(rootEl);
        if (rootEl.isConnected && original !== undefined) {
          rootEl.style.scrollBehavior = original;
        }
      });
    }
    if (isDocumentScroll(container)) window.scrollTo(0, target);
    else container.scrollTop = target;
    return target;
  }

  function getElementOffsetTop(el, container) {
    const rect = el.getBoundingClientRect();
    if (isDocumentScroll(container)) return rect.top;
    return rect.top - container.getBoundingClientRect().top;
  }

  async function waitForScrollSettled(container, timeout = 1600, quiet = 120, sequence = 0) {
    const started = performance.now();
    let lastTop = getScrollTopOf(container);
    let lastHeight = getScrollHeightOf(container);
    let stableSince = performance.now();

    while (performance.now() - started < timeout) {
      if (sequence && !isNavigationCurrent(sequence)) return false;
      await sleep(70);
      const top = getScrollTopOf(container);
      const height = getScrollHeightOf(container);
      if (Math.abs(top - lastTop) <= 2 && Math.abs(height - lastHeight) <= 2) {
        if (performance.now() - stableSince >= quiet) return true;
      } else {
        lastTop = top;
        lastHeight = height;
        stableSince = performance.now();
      }
    }
    return false;
  }

  function setPinnedLanding(rowIndex, targetEl) {
    if (rowIndex < 0) return;
    const container = (targetEl ? findScrollContainer(targetEl) : null)
      || state.scrollContainer
      || document.scrollingElement;
    state.pinnedLanding = {
      rowIndex,
      container,
      scrollTop: getScrollTopOf(container),
    };
  }

  function computeActiveRowIndex() {
    if (!state.rows.length) return -1;
    const container = state.scrollContainer || document.scrollingElement;
    if (state.pinnedLanding) {
      if (state.pinnedLanding.container === container
        && Math.abs(getScrollTopOf(container) - state.pinnedLanding.scrollTop) <= 2
        && state.rows[state.pinnedLanding.rowIndex]) {
        return state.pinnedLanding.rowIndex;
      }
      state.pinnedLanding = null;
    }

    const resolvedIndexes = [];
    for (let index = 0; index < state.rows.length; index += 1) {
      const el = state.rows[index].el;
      if (el && el.isConnected) resolvedIndexes.push(index);
    }
    if (!resolvedIndexes.length) return -1;

    if (isNearBottom(container)) return resolvedIndexes[resolvedIndexes.length - 1];

    let probe;
    if (isDocumentScroll(container)) {
      probe = Math.max(
        NAVIGATION_DOCUMENT_OFFSET + 18,
        Math.min(window.innerHeight * 0.1, 110),
      );
    } else {
      const rect = container.getBoundingClientRect();
      probe = rect.top + Math.max(
        NAVIGATION_ROW_OFFSET + 18,
        Math.min(rect.height * 0.08, 96),
      );
    }

    if (resolvedIndexes.length > 8) {
      const firstTop = state.rows[resolvedIndexes[0]].el.getBoundingClientRect().top;
      const lastTop = state.rows[resolvedIndexes[resolvedIndexes.length - 1]].el.getBoundingClientRect().top;
      if (firstTop <= lastTop) {
        if (firstTop > probe) return resolvedIndexes[0];
        if (lastTop <= probe) return resolvedIndexes[resolvedIndexes.length - 1];
        let low = 0;
        let high = resolvedIndexes.length - 1;
        while (low < high) {
          const mid = (low + high + 1) >>> 1;
          if (state.rows[resolvedIndexes[mid]].el.getBoundingClientRect().top <= probe) low = mid;
          else high = mid - 1;
        }
        return resolvedIndexes[low];
      }
    }

    let active = -1;
    for (const index of resolvedIndexes) {
      if (state.rows[index].el.getBoundingClientRect().top <= probe) {
        active = index;
      }
    }
    return active >= 0 ? active : resolvedIndexes[0];
  }

  function isNearTop(container) {
    const bounds = getScrollBounds(container);
    return getScrollTopOf(container) <= bounds.start + 4;
  }

  function isNearBottom(container) {
    const bounds = getScrollBounds(container);
    return getScrollTopOf(container) >= bounds.end - 4;
  }

  function scheduleActiveUpdate() {
    if (state.navigation || state.activeRaf) return;
    state.activeRaf = window.requestAnimationFrame(() => {
      state.activeRaf = 0;
      if (!state.rows.length) return;
      applyActiveRow(computeActiveRowIndex(), { reveal: state.open });
    });
  }

  function applyActiveRow(rowIndex, { reveal = false } = {}) {
    if (rowIndex < 0) return;
    const row = state.rows[rowIndex];
    if (!row) return;
    const promptIndex = row.promptIndex;

    if (state.activeRowIndex !== rowIndex || state.activePromptIndex !== promptIndex) {
      const oldRow = list.children[state.activeRowIndex];
      const oldTick = tickContainer.querySelector(
        `.gtc-tick[data-prompt-index="${state.activePromptIndex}"]`,
      );
      if (oldRow) {
        oldRow.classList.remove('is-active');
        oldRow.removeAttribute('aria-current');
      }
      if (oldTick) oldTick.classList.remove('is-active');
      state.activeRowIndex = rowIndex;
      state.activePromptIndex = promptIndex;
      const tick = tickContainer.querySelector(`.gtc-tick[data-prompt-index="${promptIndex}"]`)
        || findNearestRailTick(promptIndex);
      const active = list.children[rowIndex];
      if (tick) tick.classList.add('is-active');
      if (active) {
        active.classList.add('is-active');
        active.setAttribute('aria-current', 'location');
      }
    }

    if (reveal) revealRow(list.children[rowIndex]);
  }

  function revealRow(row) {
    if (!row) return;
    const listRect = list.getBoundingClientRect();
    const rowRect = row.getBoundingClientRect();
    if (rowRect.top < listRect.top) {
      list.scrollTop -= listRect.top - rowRect.top + 4;
    } else if (rowRect.bottom > listRect.bottom) {
      list.scrollTop += rowRect.bottom - listRect.bottom + 4;
    }
    updateListFade();
  }

  function findNearestRailTick(promptIndex) {
    let nearest = null;
    let distance = Infinity;
    for (const tick of tickContainer.children) {
      const candidate = Number(tick.dataset.promptIndex);
      const nextDistance = Math.abs(candidate - promptIndex);
      if (nextDistance < distance) {
        nearest = tick;
        distance = nextDistance;
      }
    }
    return nearest;
  }

  function updateListFade() {
    const hasOverflow = list.scrollHeight > list.clientHeight + 1;
    list.dataset.fadeTop = String(hasOverflow && list.scrollTop > 2);
    list.dataset.fadeBottom = String(hasOverflow && list.scrollTop + list.clientHeight < list.scrollHeight - 2);
  }

  function syncPanelLoading() {
    if (!panel) return;
    const loading = Boolean(state.apiLoading);
    panel.dataset.loading = loading ? 'true' : 'false';
    panel.setAttribute('aria-busy', loading ? 'true' : 'false');
  }

  function resolveTurnTarget(turn) {
    if (isLoadedPromptElement(turn.el)) return turn.el;

    const byKey = resolveMessageElement(turn.key);
    if (byKey && isLoadedPromptElement(byKey)) {
      turn.el = byKey;
      return byKey;
    }

    // A connected, rendered shell is already a valid mounted landing target.
    // Scroll to it immediately; hydration can continue without entering the
    // expensive history fallback path.
    if (byKey && byKey.isConnected && isRendered(byKey)) {
      turn.el = byKey;
      return byKey;
    }

    const domTurns = collectDomTurns();
    const match = domTurns.find((candidate) => (turn.key && candidate.key === turn.key)
      || candidate.text === turn.text);
    if (match && isLoadedPromptElement(match.el)) {
      turn.el = match.el;
      turn.roleEl = match.roleEl;
      return match.el;
    }

    return null;
  }

  function jumpToRow(rowIndex) {
    const row = state.rows[rowIndex];
    if (!row) return;
    cancelNavigation();
    if (row.kind === 'prompt') {
      jumpToPromptRow(row, rowIndex);
      return;
    }
    jumpToHeadingRow(row, rowIndex);
  }

  function jumpToPromptRow(row, rowIndex) {
    const turn = row.turn;
    if (!turn) return;
    const target = resolveTurnTarget(turn);
    if (!target) {
      if (turn.key) {
        startDestinationNavigation({
          kind: 'prompt',
          promptKey: turn.key,
          promptText: turn.text,
          promptIndex: row.promptIndex,
          heading: null,
          headingIndex: -1,
        });
      }
      return;
    }

    scrollToTurn(target);
    setPinnedLanding(rowIndex, target);
    applyActiveRow(rowIndex, { reveal: state.open });
  }

  function jumpToHeadingRow(row, rowIndex) {
    const heading = row.heading;
    if (!heading) return;
    const promptRow = state.rows[row.promptRowIndex];
    const promptTurn = promptRow ? promptRow.turn : null;

    const target = resolveHeadingElement(heading);
    if (!target) {
      if (promptTurn && promptTurn.key) {
        startDestinationNavigation({
          kind: 'heading',
          promptKey: promptTurn.key,
          promptText: promptTurn.text,
          promptIndex: row.promptIndex,
          heading: {
            text: heading.text,
            messageKey: heading.messageKey || null,
            rawLevel: heading.rawLevel,
          },
          headingIndex: row.headingIndex,
        });
      } else if (promptRow) {
        jumpToPromptRow(promptRow, promptRow.promptRowIndex);
      }
      return;
    }

    scrollToTurn(target);
    setPinnedLanding(rowIndex, target);
    applyActiveRow(rowIndex, { reveal: state.open });
  }

  function scrollToTurn(el, behaviorOverride = null) {
    const container = findScrollContainer(el) || document.scrollingElement;
    const offset = isDocumentScroll(container)
      ? NAVIGATION_DOCUMENT_OFFSET
      : NAVIGATION_ROW_OFFSET;
    const top = getScrollTopOf(container) + getElementOffsetTop(el, container) - offset;
    setScrollTopOf(container, top, behaviorOverride || 'auto');
  }

  function onUserNavigationIntent(event) {
    if (!event.isTrusted) return;
    if (event.composedPath().includes(host)) return;
    state.pinnedLanding = null;
    if (state.navigation) cancelNavigation();
  }

  function onStageEnter() {
    state.hovering = true;
    state.hoverSuppressed = false;
    clearCloseTimer();
    syncOpen();
  }

  function onStageLeave() {
    state.hovering = false;
    state.hoverSuppressed = false;
    clearCloseTimer();
    state.closeTimer = window.setTimeout(() => {
      state.closeTimer = 0;
      syncOpen();
    }, 140);
  }

  function onStageFocusIn() {
    clearCloseTimer();
    syncOpen();
  }

  function onStageFocusOut() {
    window.setTimeout(syncOpen, 0);
  }

  function onRailClick() {
    const row = list.querySelector('.gtc-row.is-active') || list.querySelector('.gtc-row');
    if (row) row.focus({ preventScroll: true });
  }

  function onPanelClick(event) {
    const row = event.target instanceof Element ? event.target.closest('.gtc-row') : null;
    if (!row || !list.contains(row)) return;
    const index = Number(row.dataset.index);
    if (!Number.isInteger(index)) return;

    jumpToRow(index);

    if (event.detail > 0) {
      state.hovering = false;
      state.hoverSuppressed = true;
      if (typeof row.blur === 'function') row.blur();
      syncOpen();
    }
  }

  function onPanelKeyDown(event) {
    const keys = ['ArrowDown', 'ArrowUp', 'Home', 'End'];
    if (!keys.includes(event.key)) return;

    const rows = Array.from(list.children);
    if (!rows.length) return;

    const current = rows.indexOf(shadow.activeElement);
    let next = current < 0 ? 0 : current;
    if (event.key === 'ArrowDown') next = Math.min(rows.length - 1, current + 1);
    if (event.key === 'ArrowUp') next = Math.max(0, current - 1);
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = rows.length - 1;

    event.preventDefault();
    const target = rows[Math.max(0, next)];
    target.focus({ preventScroll: true });
    revealRow(target);
  }

  function onWindowKeyDown(event) {
    if (event.key !== 'Escape' || !state.open) return;
    event.preventDefault();
    event.stopPropagation();
    state.hovering = false;
    state.hoverSuppressed = true;
    if (shadow.activeElement && typeof shadow.activeElement.blur === 'function') {
      shadow.activeElement.blur();
    }
    syncOpen();
  }

  function onResize() {
    updateRailMetrics();
    updateListFade();
    scheduleActiveUpdate();
  }

  function clearCloseTimer() {
    if (state.closeTimer) {
      window.clearTimeout(state.closeTimer);
      state.closeTimer = 0;
    }
  }

  function isFocusWithin() {
    const active = shadow.activeElement;
    return Boolean(active && stage.contains(active));
  }

  function syncOpen() {
    const shouldOpen = state.turns.length > 0
      && ((state.hovering && !state.hoverSuppressed) || isFocusWithin());

    if (state.open === shouldOpen) return;
    state.open = shouldOpen;

    stage.dataset.open = shouldOpen ? 'true' : 'false';
    rail.setAttribute('aria-expanded', shouldOpen ? 'true' : 'false');
    panel.setAttribute('aria-hidden', shouldOpen ? 'false' : 'true');

    if (shouldOpen) {
      window.requestAnimationFrame(() => {
        if (state.open) revealRow(list.querySelector('.gtc-row.is-active'));
      });
    }
  }

  function detectTheme() {
    const html = document.documentElement;
    const body = document.body;

    for (const el of [html, body]) {
      if (!el) continue;
      if (el.classList.contains('dark') || el.getAttribute('data-theme') === 'dark') return 'dark';
      if (el.classList.contains('light') || el.getAttribute('data-theme') === 'light') return 'light';
    }
    return systemDark.matches ? 'dark' : 'light';
  }

  function syncTheme() {
    const theme = detectTheme();
    if (stage.dataset.theme !== theme) stage.dataset.theme = theme;
  }

  function truncate(text, length) {
    return text.length > length ? `${text.slice(0, length - 1)}…` : text;
  }
})();
