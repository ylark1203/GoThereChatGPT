globalThis.__GTC_STYLES__ = String.raw`
.gtc-stage {
  --gtc-font: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif;
  --gtc-surface: #fff;
  --gtc-border: rgba(17, 17, 17, 0.075);
  --gtc-shadow: 0 18px 48px rgba(0, 0, 0, 0.14), 0 2px 8px rgba(0, 0, 0, 0.05);
  --gtc-text: #1d1d1f;
  --gtc-text-muted: #8b8b8f;
  --gtc-text-hover: #4b4b50;
  --gtc-dash: #d3d3d6;
  --gtc-dash-active: #1f1f21;
  --gtc-rail-tick: #d7d7da;
  --gtc-rail-active: #1f1f21;
  --gtc-row-hover: rgba(20, 20, 20, 0.045);
  --gtc-row-active: #f0f0f2;
  --gtc-scroll-thumb: rgba(0, 0, 0, 0.18);
  --gtc-accent: #10a37f;
  --gtc-prompt: #1d4ed8;
  --gtc-prompt-hover: #1e40af;
  --gtc-prompt-active-bg: rgba(29, 78, 216, 0.1);
  --gtc-tree-icon: #97979d;
  --gtc-guide: rgba(20, 20, 20, 0.15);
  --gtc-heading-text: #707078;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  pointer-events: auto;
  font-family: var(--gtc-font);
  font-size: 13.5px;
  line-height: 1.4;
  color: var(--gtc-text);
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
  color-scheme: light;
}

.gtc-stage[data-theme='dark'] {
  --gtc-surface: #202022;
  --gtc-border: rgba(255, 255, 255, 0.08);
  --gtc-shadow: 0 22px 52px rgba(0, 0, 0, 0.5), 0 2px 10px rgba(0, 0, 0, 0.25);
  --gtc-text: #f1f1f2;
  --gtc-text-muted: #96969b;
  --gtc-text-hover: #c7c7cc;
  --gtc-dash: #55555b;
  --gtc-dash-active: #f2f2f3;
  --gtc-rail-tick: #5c5c62;
  --gtc-rail-active: #f2f2f3;
  --gtc-row-hover: rgba(255, 255, 255, 0.055);
  --gtc-row-active: #2c2c2f;
  --gtc-scroll-thumb: rgba(255, 255, 255, 0.22);
  --gtc-accent: #7ee2bc;
  --gtc-prompt: #93c5fd;
  --gtc-prompt-hover: #bfdbfe;
  --gtc-prompt-active-bg: rgba(147, 197, 253, 0.16);
  --gtc-tree-icon: #85858c;
  --gtc-guide: rgba(255, 255, 255, 0.2);
  --gtc-heading-text: #b7b7bd;
  color-scheme: dark;
}

.gtc-stage[data-empty='true'] {
  display: none;
}

.gtc-stage[data-single='true'] {
  display: none;
}

.gtc-stage,
.gtc-stage * {
  box-sizing: border-box;
}

/* 收起状态：只有一列小横线 */
.gtc-rail {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  padding: 8px 12px;
  border: 0;
  border-radius: 18px;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
  outline: none;
  appearance: none;
  -webkit-appearance: none;
  -webkit-tap-highlight-color: transparent;
  user-select: none;
  transition: opacity 160ms ease;
}

.gtc-rail:focus-visible {
  outline: 2px solid var(--gtc-accent);
  outline-offset: -2px;
}

.gtc-stage[data-open='true'] .gtc-rail {
  opacity: 0;
  pointer-events: none;
}

.gtc-ticks {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  width: 20px;
  pointer-events: none;
}

.gtc-tick {
  position: relative;
  display: block;
  flex: 0 0 auto;
  width: 20px;
  height: var(--gtc-pitch, 36px);
}

.gtc-tick::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  width: 14px;
  height: 1.5px;
  border-radius: 999px;
  background: var(--gtc-rail-tick);
  transform: translateY(-50%);
  transition: width 180ms ease, height 180ms ease, background-color 180ms ease;
}

.gtc-tick.is-active::before {
  width: 20px;
  height: 2px;
  background: var(--gtc-rail-active);
}

/* 远距离定位时的轻量状态提示 */
.gtc-panel {
  position: absolute;
  top: 50%;
  right: 0;
  z-index: 2;
  display: flex;
  flex-direction: column;
  width: min(320px, calc(100vw - 48px));
  max-height: min(62vh, 500px);
  padding: 8px;
  overflow: hidden;
  border: 1px solid var(--gtc-border);
  border-radius: 20px;
  background: var(--gtc-surface);
  box-shadow: var(--gtc-shadow);
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transform: translateY(-50%) translateX(10px) scale(0.97);
  transform-origin: right center;
  transition:
    opacity 140ms ease,
    transform 200ms cubic-bezier(0.2, 0.8, 0.2, 1),
    visibility 0s linear 200ms;
}

.gtc-stage[data-open='true'] .gtc-panel {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
  transform: translateY(-50%) translateX(0) scale(1);
  transition:
    opacity 140ms ease,
    transform 220ms cubic-bezier(0.2, 0.8, 0.2, 1),
    visibility 0s linear 0s;
}

.gtc-panel::before {
  content: '';
  position: absolute;
  top: 1px;
  left: 18px;
  right: 18px;
  z-index: 3;
  height: 2px;
  border-radius: 999px;
  background: linear-gradient(90deg, transparent, var(--gtc-accent), transparent);
  opacity: 0;
  transform: translateX(-35%);
  pointer-events: none;
  transition: opacity 140ms ease;
}

.gtc-panel[data-loading='true']::before {
  opacity: 0.75;
  animation: gtc-loading 1.25s ease-in-out infinite;
}

@keyframes gtc-loading {
  0% { transform: translateX(-35%); }
  50% { transform: translateX(35%); }
  100% { transform: translateX(-35%); }
}

.gtc-list {
  display: flex;
  flex: 0 1 auto;
  flex-direction: column;
  gap: 0;
  min-height: 0;
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: var(--gtc-scroll-thumb) transparent;
}

.gtc-list[data-fade-top='true'] {
  -webkit-mask-image: linear-gradient(to bottom, transparent 0, #000 12px);
  mask-image: linear-gradient(to bottom, transparent 0, #000 12px);
}

.gtc-list[data-fade-bottom='true'] {
  -webkit-mask-image: linear-gradient(to top, transparent 0, #000 12px);
  mask-image: linear-gradient(to top, transparent 0, #000 12px);
}

.gtc-list[data-fade-top='true'][data-fade-bottom='true'] {
  -webkit-mask-image: linear-gradient(to bottom, transparent 0, #000 12px, #000 calc(100% - 12px), transparent 100%);
  mask-image: linear-gradient(to bottom, transparent 0, #000 12px, #000 calc(100% - 12px), transparent 100%);
}

.gtc-list::-webkit-scrollbar {
  width: 8px;
}

.gtc-list::-webkit-scrollbar-track {
  background: transparent;
}

.gtc-list::-webkit-scrollbar-thumb {
  border: 2px solid transparent;
  border-radius: 999px;
  background: transparent;
  background-clip: padding-box;
}

.gtc-panel:hover .gtc-list::-webkit-scrollbar-thumb {
  background: var(--gtc-scroll-thumb);
  background-clip: padding-box;
}

.gtc-row {
  position: relative;
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-height: 36px;
  margin: 0;
  padding: 0 12px 0 calc(10px + var(--depth, 0) * 12px);
  border: 0;
  border-radius: 12px;
  background: transparent;
  color: var(--gtc-text-muted);
  font: inherit;
  font-size: 13.5px;
  line-height: 1.35;
  text-align: left;
  cursor: pointer;
  outline: none;
  appearance: none;
  -webkit-appearance: none;
  -webkit-tap-highlight-color: transparent;
  transition: background-color 120ms ease, color 120ms ease;
}

.gtc-row-heading {
  min-height: 32px;
  font-size: 13px;
}

.gtc-row-prompt {
  color: var(--gtc-prompt);
  font-weight: 700;
}

.gtc-row-heading.is-parent {
  color: var(--gtc-heading-text);
  font-weight: 500;
}

.gtc-row:hover {
  background: var(--gtc-row-hover);
  color: var(--gtc-text-hover);
}

.gtc-row:focus-visible {
  outline: 2px solid var(--gtc-accent);
  outline-offset: -2px;
}

.gtc-row.is-active,
.gtc-row.is-active:hover {
  background: var(--gtc-row-active);
  color: var(--gtc-text);
  font-weight: 600;
}

.gtc-row-prompt,
.gtc-row-prompt:hover,
.gtc-row-prompt.is-active,
.gtc-row-prompt.is-active:hover {
  color: var(--gtc-prompt);
  font-weight: 700;
}

.gtc-row-prompt.is-active,
.gtc-row-prompt.is-active:hover {
  background: var(--gtc-prompt-active-bg);
}

.gtc-row-prompt .gtc-label {
  letter-spacing: -0.005em;
}

.gtc-dash {
  position: relative;
  flex: 0 0 20px;
  width: 20px;
  height: 20px;
  pointer-events: none;
}

.gtc-tree-icon {
  display: flex;
  flex: 0 0 20px;
  align-items: center;
  justify-content: flex-start;
  width: 20px;
  height: 20px;
  color: var(--gtc-tree-icon);
  pointer-events: none;
}

.gtc-tree-icon svg {
  display: block;
  width: 15px;
  height: 15px;
}

.gtc-row.is-active .gtc-tree-icon {
  color: var(--gtc-dash-active);
}

.gtc-guide {
  position: absolute;
  top: 2px;
  bottom: 2px;
  width: 0;
  border-left: 1px dotted var(--gtc-guide);
  opacity: 0.75;
  pointer-events: none;
}

.gtc-dash::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  width: 14px;
  height: 1.5px;
  border-radius: 999px;
  background: var(--gtc-dash);
  transform: translateY(-50%);
  transition: width 180ms ease, height 180ms ease, background-color 180ms ease;
}

.gtc-row.is-active .gtc-dash::before {
  width: 20px;
  height: 2px;
  background: var(--gtc-dash-active);
}

.gtc-row-prompt.is-active .gtc-dash::before {
  background: var(--gtc-prompt);
}

/* 悬停展开的导航卡片 */
.gtc-status {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  z-index: 4;
  max-width: min(280px, calc(100vw - 48px));
  padding: 8px 12px;
  border: 1px solid var(--gtc-border);
  border-radius: 12px;
  background: var(--gtc-surface);
  box-shadow: var(--gtc-shadow);
  color: var(--gtc-text);
  font-size: 12px;
  line-height: 1.4;
  text-align: center;
  opacity: 0;
  transform: translateY(-4px);
  pointer-events: none;
  transition: opacity 140ms ease, transform 180ms ease;
}

.gtc-status[data-show='true'] {
  opacity: 1;
  transform: translateY(0);
}

.gtc-label {
  display: block;
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  pointer-events: none;
}

@media (max-width: 480px) {
  .gtc-panel {
    width: min(292px, calc(100vw - 42px));
  }
}

@media (prefers-reduced-motion: reduce) {
  .gtc-rail,
  .gtc-panel,
  .gtc-panel::before,
  .gtc-row,
  .gtc-status,
  .gtc-tick::before,
  .gtc-dash::before {
    transition-duration: 1ms !important;
    transition-delay: 0ms !important;
  }

  .gtc-panel[data-loading='true']::before {
    animation: none;
    transform: none;
  }
}
`;
