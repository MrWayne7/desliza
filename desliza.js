/*! desliza 1.0.0 | MIT | github.com/MrWayne7/desliza */
(function () {
  'use strict';
  if (typeof window === 'undefined' || !window.customElements || customElements.get('desliza-hint')) return;

  var KEY = 'desliza:seen';
  var CSS =
    ':host{position:fixed;left:50%;bottom:var(--desliza-bottom,calc(22px + env(safe-area-inset-bottom,0px)));z-index:var(--desliza-z,50);' +
    'transform:translateX(-50%);color:var(--desliza-color,currentColor);pointer-events:none}' +
    ':host([hidden]){display:none}' +
    'button{all:unset;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;gap:10px;min-width:44px;min-height:44px;' +
    'padding:6px 12px;cursor:pointer;color:inherit;opacity:0;visibility:hidden;transform:translateY(8px);' +
    'transition:opacity .6s ease,transform .6s ease,visibility 0s .6s;font:var(--desliza-font,500 13px/1.2 inherit)}' +
    ':host([data-on]) button{opacity:var(--desliza-opacity,.8);visibility:visible;transform:none;pointer-events:auto;transition:opacity .6s ease,transform .6s ease}' +
    'button:focus-visible{outline:2px solid currentColor;outline-offset:4px;border-radius:4px}' +
    'span:empty{display:none}' +
    'i{display:block;position:relative}' +
    '.line{width:1px;height:38px;overflow:hidden}' +
    '.line::before{content:"";position:absolute;inset:0;background:currentColor;opacity:.25}' +
    '.line::after{content:"";position:absolute;left:0;top:0;width:100%;height:50%;background:currentColor;animation:l 2.2s cubic-bezier(.6,0,.3,1) infinite}' +
    '.dot{width:20px;height:32px;border:1.5px solid currentColor;border-radius:12px;box-sizing:border-box}' +
    '.dot::after{content:"";position:absolute;left:50%;top:6px;width:3px;height:6px;margin-left:-1.5px;border-radius:2px;background:currentColor;animation:d 2.2s ease infinite}' +
    '.arrow{width:12px;height:12px;border:solid currentColor;border-width:0 1.5px 1.5px 0;transform:rotate(45deg);margin-bottom:6px;animation:a 2.2s ease-in-out infinite}' +
    '@keyframes l{from{transform:translateY(-100%)}to{transform:translateY(200%)}}' +
    '@keyframes d{0%{transform:none;opacity:1}70%,100%{transform:translateY(11px);opacity:0}}' +
    '@keyframes a{50%{transform:translateY(5px) rotate(45deg)}}' +
    '@media(prefers-reduced-motion:reduce){button,:host([data-on]) button{transition:none}i::after,.arrow{animation:none!important}}' +
    '@media print{:host{display:none}}';

  function seen() { try { return sessionStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function remember() { try { sessionStorage.setItem(KEY, '1'); } catch (e) { /* storage blocked */ } }
  function room() { return document.documentElement.scrollHeight - window.innerHeight; }

  class DeslizaHint extends HTMLElement {
    connectedCallback() {
      if (!this.shadowRoot) this._build();
      this._done = false;
      if (this.hasAttribute('once') && seen()) return;
      this._onScroll = () => { if (window.scrollY > this._num('threshold', 40)) this._finish(); };
      window.addEventListener('scroll', this._onScroll, { passive: true });
      this._timer = setTimeout(() => this._try(), this._num('delay', 1500));
    }

    disconnectedCallback() { this._stop(); this.removeAttribute('data-on'); }

    _num(name, fallback) {
      var raw = this.getAttribute(name), n = raw === null || raw === '' ? NaN : Number(raw);
      return Number.isFinite(n) && n >= 0 ? n : fallback;
    }

    _build() {
      var root = this.attachShadow({ mode: 'open' });
      var style = document.createElement('style');
      var button = document.createElement('button');
      var text = document.createElement('span');
      var icon = document.createElement('i');
      var closest = this.closest('[lang]');
      var spanish = /^es\b/i.test(closest ? closest.lang : '');
      var label = this.getAttribute('label');
      var variant = this.getAttribute('variant');
      style.textContent = CSS;
      button.type = 'button';
      text.textContent = label === null ? (spanish ? 'Desliza' : 'Scroll') : label;
      button.setAttribute('aria-label', label || (spanish ? 'Desliza para ver más' : 'Scroll to see more'));
      icon.className = variant === 'dot' || variant === 'arrow' ? variant : 'line';
      icon.setAttribute('aria-hidden', 'true');
      button.append(text, icon);
      button.addEventListener('click', () => this._go());
      root.append(style, button);
    }

    /* Content can grow after load, so a short page is checked again when its size changes. */
    _try() {
      if (this._done) return;
      if (window.scrollY > this._num('threshold', 40)) return this._finish();
      if (room() >= this._num('min', 120)) return this._show();
      if (window.ResizeObserver && !this._ro) {
        this._ro = new ResizeObserver(() => { if (room() >= this._num('min', 120)) this._show(); });
        this._ro.observe(document.body);
      }
    }

    _show() {
      if (this._done || this.hasAttribute('data-on')) return;
      if (this._ro) { this._ro.disconnect(); this._ro = null; }
      this.setAttribute('data-on', '');
      this.dispatchEvent(new CustomEvent('desliza:show', { bubbles: true }));
    }

    _finish() {
      if (this._done) return;
      this._done = true;
      var visible = this.hasAttribute('data-on');
      this._stop();
      this.removeAttribute('data-on');
      if (this.hasAttribute('once')) remember();
      if (visible) this.dispatchEvent(new CustomEvent('desliza:hide', { bubbles: true }));
    }

    _stop() {
      clearTimeout(this._timer);
      window.removeEventListener('scroll', this._onScroll);
      if (this._ro) { this._ro.disconnect(); this._ro = null; }
    }

    _go() {
      var target = null, sel = this.getAttribute('target');
      if (sel) { try { target = document.querySelector(sel); } catch (e) { /* invalid selector */ } }
      var top = target ? target.getBoundingClientRect().top + window.scrollY : window.scrollY + window.innerHeight * 0.85;
      var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: top, behavior: calm ? 'auto' : 'smooth' });
    }
  }

  customElements.define('desliza-hint', DeslizaHint);
})();
