/*
  Purelane behaviour. Three custom elements, no init function, no DOMContentLoaded.

  Custom elements are what makes this survive the theme editor: the browser
  upgrades an element the moment it is inserted, so a section added, duplicated
  or reordered wires itself up, and disconnectedCallback tears down its timers
  and observers. Nothing here reaches across section boundaries except the
  backdrop, which re-reads the page on the editor's own events.

  The prototype did all of this in one IIFE bound to the initial DOM, so
  anything the merchant added in the editor came out inert.
*/

const PL_REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)');

const PL_ICON_PAUSE =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9.5 5v14M14.5 5v14"/></svg>';
const PL_ICON_PLAY =
  '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.4v13.2a1 1 0 0 0 1.53.85l10-6.6a1 1 0 0 0 0-1.7l-10-6.6A1 1 0 0 0 8 5.4Z"/></svg>';

/* ------------------------------------------------------------------ *
 * <purelane-stage> — the hero's 1 → 2 → 3 product rotator
 * ------------------------------------------------------------------ */
if (!customElements.get('purelane-stage')) {
  customElements.define(
    'purelane-stage',
    class PurelaneStage extends HTMLElement {
      connectedCallback() {
        this.slides = Array.from(this.querySelectorAll('.pl-hero__slide'));
        this.tabs = Array.from(this.querySelectorAll('[role="tab"]'));
        if (this.slides.length < 2 || this.tabs.length !== this.slides.length) return;

        this.index = this.slides.findIndex((s) => s.classList.contains('is-on'));
        if (this.index < 0) this.index = 0;
        this.delay = (parseFloat(this.dataset.autoplay) || 0) * 1000;

        this.onEnter = () => this.pause();
        this.onLeave = () => this.resume();
        this.onBlockSelect = (event) => {
          if (!this.contains(event.target)) return;
          const i = this.slides.indexOf(event.target);
          if (i > -1) this.select(i);
          this.pause();
        };
        this.onBlockDeselect = () => this.resume();

        this.tabs.forEach((tab, i) => {
          tab.addEventListener('click', () => {
            this.select(i);
            // Matches the prototype: a click reveals that slide and rotation
            // picks up again from there.
            this.restart();
          });
          tab.addEventListener('keydown', (event) => this.onKeydown(event, i));
        });

        this.addEventListener('pointerenter', this.onEnter);
        this.addEventListener('pointerleave', this.onLeave);
        this.addEventListener('focusin', this.onEnter);
        this.addEventListener('focusout', this.onLeave);

        // Nothing rotates off screen.
        this.observer = new IntersectionObserver(
          (entries) => {
            this.visible = entries[0].isIntersecting;
            this.visible ? this.resume() : this.pause();
          },
          { threshold: 0.2 }
        );
        this.observer.observe(this);

        if (window.Shopify && window.Shopify.designMode) {
          document.addEventListener('shopify:block:select', this.onBlockSelect);
          document.addEventListener('shopify:block:deselect', this.onBlockDeselect);
        }
      }

      disconnectedCallback() {
        this.pause();
        if (this.observer) this.observer.disconnect();
        document.removeEventListener('shopify:block:select', this.onBlockSelect);
        document.removeEventListener('shopify:block:deselect', this.onBlockDeselect);
      }

      select(next) {
        this.index = (next + this.slides.length) % this.slides.length;
        this.slides.forEach((slide, i) => {
          const on = i === this.index;
          slide.classList.toggle('is-on', on);
          if (on) {
            slide.removeAttribute('aria-hidden');
          } else {
            slide.setAttribute('aria-hidden', 'true');
          }
        });
        this.tabs.forEach((tab, i) => {
          tab.setAttribute('aria-selected', i === this.index ? 'true' : 'false');
          tab.tabIndex = i === this.index ? 0 : -1;
        });
      }

      onKeydown(event, i) {
        const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 1, ArrowUp: -1 }[event.key];
        let target = null;

        if (step) target = (i + step + this.tabs.length) % this.tabs.length;
        if (event.key === 'Home') target = 0;
        if (event.key === 'End') target = this.tabs.length - 1;
        if (target === null) return;

        event.preventDefault();
        this.select(target);
        this.tabs[target].focus();
        this.restart();
      }

      resume() {
        if (this.timer || !this.delay || PL_REDUCED.matches) return;
        if (this.visible === false) return;
        this.timer = window.setInterval(() => this.select(this.index + 1), this.delay);
      }

      pause() {
        if (!this.timer) return;
        window.clearInterval(this.timer);
        this.timer = null;
      }

      restart() {
        this.pause();
        this.resume();
      }
    }
  );
}

/* ------------------------------------------------------------------ *
 * <purelane-marquee> — the reviews rail
 * ------------------------------------------------------------------ */
if (!customElements.get('purelane-marquee')) {
  customElements.define(
    'purelane-marquee',
    class PurelaneMarquee extends HTMLElement {
      connectedCallback() {
        if (PL_REDUCED.matches) {
          // The CSS has already turned the animation off. Make the overflow
          // reachable from the keyboard instead.
          this.tabIndex = 0;
          this.setAttribute('role', 'group');
          this.setAttribute('aria-label', this.dataset.railLabel || '');
          return;
        }

        this.button = document.createElement('button');
        this.button.type = 'button';
        this.button.className = 'pl-marquee__pause';
        this.button.setAttribute('aria-pressed', 'false');
        this.button.addEventListener('click', () => this.toggle());
        this.render();

        // Sections that have somewhere better to put the control mark it with
        // data-pl-marquee-controls; otherwise it goes inside the rail.
        const host = this.parentElement.querySelector('[data-pl-marquee-controls]') || this;
        host.appendChild(this.button);
      }

      disconnectedCallback() {
        if (this.button) this.button.remove();
      }

      toggle() {
        const paused = this.dataset.paused === 'true';
        this.dataset.paused = paused ? 'false' : 'true';
        this.render();
      }

      render() {
        const paused = this.dataset.paused === 'true';
        this.button.setAttribute('aria-pressed', paused ? 'true' : 'false');
        this.button.setAttribute('aria-label', paused ? this.dataset.playLabel : this.dataset.pauseLabel);
        this.button.innerHTML = paused ? PL_ICON_PLAY : PL_ICON_PAUSE;
      }
    }
  );
}

/* ------------------------------------------------------------------ *
 * <purelane-backdrop> — the fixed water scene behind the page
 * ------------------------------------------------------------------ */
if (!customElements.get('purelane-backdrop')) {
  customElements.define(
    'purelane-backdrop',
    class PurelaneBackdrop extends HTMLElement {
      connectedCallback() {
        this.scenes = Array.from(this.querySelectorAll('.pl-scene'));
        this.depth = 1;

        // A 1px band across the middle of the viewport. Whichever section
        // crosses it owns the backdrop depth. No scroll handler, no offsetTop
        // walking — the prototype recomputed every ancestor offset on every
        // frame of every scroll.
        this.zoneObserver = new IntersectionObserver((entries) => this.onZone(entries), {
          rootMargin: '-50% 0px -50% 0px',
          threshold: 0,
        });
        this.observeZones();

        this.onSectionChange = () => this.observeZones();
        document.addEventListener('shopify:section:load', this.onSectionChange);
        document.addEventListener('shopify:section:unload', this.onSectionChange);
        document.addEventListener('shopify:section:reorder', this.onSectionChange);

        this.startPointerDrift();
      }

      disconnectedCallback() {
        this.zoneObserver.disconnect();
        document.removeEventListener('shopify:section:load', this.onSectionChange);
        document.removeEventListener('shopify:section:unload', this.onSectionChange);
        document.removeEventListener('shopify:section:reorder', this.onSectionChange);
        if (this.driftHandler) window.removeEventListener('pointermove', this.driftHandler);
      }

      observeZones() {
        this.zoneObserver.disconnect();
        document.querySelectorAll('[data-pl-scene]').forEach((zone) => this.zoneObserver.observe(zone));
      }

      onZone(entries) {
        const hit = entries.find((entry) => entry.isIntersecting);
        if (!hit) return;
        this.setDepth(parseInt(hit.target.dataset.plScene, 10) || 1);
      }

      setDepth(depth) {
        if (depth === this.depth) return;
        this.depth = depth;
        this.dataset.depth = String(depth);
        this.scenes.forEach((scene, i) => scene.classList.toggle('is-on', i + 1 === depth));
      }

      /* Pointer parallax on the water layers. Desktop, mouse, motion allowed. */
      startPointerDrift() {
        if (PL_REDUCED.matches) return;
        if (!window.matchMedia('(min-width: 1024px) and (pointer: fine)').matches) return;

        const layers = Array.from(this.querySelectorAll('.pl-water__layer'));
        if (!layers.length) return;

        let frame = null;
        let x = 0;
        let y = 0;

        const paint = () => {
          frame = null;
          layers.forEach((layer, i) => {
            const d = [0.05, 0.09, 0.03, 0.02][i] || 0.05;
            layer.style.setProperty('--pl-px', (x * d * 130).toFixed(1) + 'px');
            layer.style.setProperty('--pl-py', (y * d * 90).toFixed(1) + 'px');
          });
        };

        this.driftHandler = (event) => {
          x = (event.clientX / window.innerWidth - 0.5) * 2;
          y = (event.clientY / window.innerHeight - 0.5) * 2;
          if (!frame) frame = window.requestAnimationFrame(paint);
        };

        window.addEventListener('pointermove', this.driftHandler, { passive: true });
      }
    }
  );
}
