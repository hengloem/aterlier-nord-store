import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Catalog } from '../../core/catalog';
import { THEME } from '../../core/theme.config';
import { Ui } from '../../core/ui';
import { Price } from '../../shared/controls';
import { Icon } from '../../shared/icon';
import { Look } from '../../shared/look';

/**
 * The opening stage. The row is a native horizontal scroller, so touch,
 * trackpad, keyboard and screen readers work without extra code. On top of it
 * come mouse dragging, wheel support and the parallax between the two layers.
 */
@Component({
  selector: 'an-lookbook',
  imports: [Icon, Look, Price, RouterLink],
  templateUrl: './lookbook.html',
  styleUrl: './lookbook.scss',
})
export class Lookbook {
  protected readonly looks = inject(Catalog).lookbook();
  protected readonly season = THEME.season;
  protected readonly ui = inject(Ui);
  protected readonly progress = signal(0);
  protected readonly atStart = signal(true);
  protected readonly atEnd = signal(false);

  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');
  private dragged = false;
  private pointer = 0;
  private frame = 0;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const el = this.track().nativeElement;
      const stop = new AbortController();
      const on = <K extends keyof HTMLElementEventMap>(
        type: K,
        fn: (e: HTMLElementEventMap[K]) => void,
        passive = true,
      ) => el.addEventListener(type, fn, { passive, signal: stop.signal });

      on('scroll', () => this.schedule());
      on('wheel', (e) => this.onWheel(e), false);
      on('pointerdown', (e) => this.onDrag(e, stop.signal));
      addEventListener('resize', () => this.schedule(), { signal: stop.signal });
      addEventListener(
        'pointermove',
        (e) => {
          if (e.pointerType !== 'mouse') return;
          this.pointer = e.clientX / innerWidth - 0.5;
          this.schedule();
        },
        { passive: true, signal: stop.signal },
      );
      this.schedule();
      destroyRef.onDestroy(() => {
        stop.abort();
        cancelAnimationFrame(this.frame);
      });
    });
  }

  protected step(direction: 1 | -1) {
    const el = this.track().nativeElement;
    const [a, b] = Array.from(el.children) as HTMLElement[];
    el.scrollBy({ left: direction * (b.offsetLeft - a.offsetLeft), behavior: 'smooth' });
  }

  /** A drag that ends on a card must not open it. */
  protected open(e: Event, slug: string) {
    if (this.dragged) {
      e.preventDefault();
      e.stopImmediatePropagation();
      return;
    }
    this.ui.travelling.set(slug);
  }

  protected async share() {
    const data = { title: document.title, url: location.href };
    try {
      if (navigator.share) await navigator.share(data);
      else {
        await navigator.clipboard.writeText(data.url);
        this.ui.say('Link copied');
      }
    } catch (e) {
      if ((e as DOMException).name !== 'AbortError')
        this.ui.say('Copy the link from the address bar to share it');
    }
  }

  private schedule() {
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(() => this.paint());
  }

  private paint() {
    const el = this.track().nativeElement;
    const max = el.scrollWidth - el.clientWidth;
    const x = el.scrollLeft;
    const middle = x + el.clientWidth / 2;
    for (const card of Array.from(el.children) as HTMLElement[]) {
      const offset = (card.offsetLeft + card.offsetWidth / 2 - middle) / el.clientWidth;
      const shift = Math.max(-1, Math.min(1, offset * 1.3)) + this.pointer * 0.5;
      card.style.setProperty('--shift', shift.toFixed(3));
    }
    const seen = (x + el.clientWidth) / el.scrollWidth;
    this.progress.set(Math.round(Math.min(1, seen) * 1000) / 10);
    this.atStart.set(x < 4);
    this.atEnd.set(x > max - 4);
  }

  private onWheel(e: WheelEvent) {
    if (e.ctrlKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;
    const el = this.track().nativeElement;
    const max = el.scrollWidth - el.clientWidth;
    const next = el.scrollLeft + e.deltaY * (e.deltaMode ? 32 : 1);
    // At either end the page keeps its own scroll.
    if ((next < 0 && el.scrollLeft <= 0) || (next > max && el.scrollLeft >= max - 1)) return;
    e.preventDefault();
    el.scrollLeft = next;
  }

  private onDrag(down: PointerEvent, signal: AbortSignal) {
    this.dragged = false;
    if (down.pointerType !== 'mouse' || down.button !== 0) return;
    const el = this.track().nativeElement;
    const from = el.scrollLeft;
    const end = new AbortController();
    let last = down.clientX;
    let speed = 0;

    const move = (e: PointerEvent) => {
      if (Math.abs(e.clientX - down.clientX) > 6 && !this.dragged) {
        this.dragged = true;
        el.classList.add('dragging');
      }
      if (!this.dragged) return;
      speed = speed * 0.6 + (last - e.clientX) * 0.4;
      last = e.clientX;
      el.scrollLeft = from + down.clientX - e.clientX;
    };
    const up = () => {
      end.abort();
      el.classList.remove('dragging');
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const glide = () => {
        speed *= 0.94;
        if (Math.abs(speed) < 0.4 || signal.aborted) return;
        el.scrollLeft += speed;
        requestAnimationFrame(glide);
      };
      if (this.dragged) glide();
    };
    const opts = { signal: AbortSignal.any([end.signal, signal]) };
    addEventListener('pointermove', move, opts);
    addEventListener('pointerup', up, opts);
    addEventListener('pointercancel', up, opts);
  }
}
