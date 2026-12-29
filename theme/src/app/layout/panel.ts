import { afterRenderEffect, Component, ElementRef, input, output, viewChild } from '@angular/core';
import { Icon } from '../shared/icon';

/**
 * Side panel on a native dialog, so focus trapping, Escape and the inert page
 * behind it come from the browser.
 */
@Component({
  selector: 'an-panel',
  imports: [Icon],
  template: `
    <dialog
      #dialog
      [attr.aria-label]="label()"
      [class]="side()"
      (close)="closed.emit()"
      (click)="onClick($event)"
    >
      <div class="sheet">
        <header>
          <h2 class="label">{{ label() }}</h2>
          <button type="button" class="icon-btn" aria-label="Close" (click)="dialog.close()">
            <an-icon name="close" />
          </button>
        </header>
        <ng-content />
      </div>
    </dialog>
  `,
  styleUrl: './panel.scss',
})
export class Panel {
  readonly open = input.required<boolean>();
  readonly label = input.required<string>();
  readonly side = input<'end' | 'top' | 'center'>('end');
  readonly closed = output<void>();
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    afterRenderEffect(() => {
      const el = this.dialog().nativeElement;
      if (this.open() && !el.open) el.showModal();
      if (!this.open() && el.open) el.close();
    });
  }

  protected onClick(e: MouseEvent) {
    // The sheet fills the dialog, so a click on the dialog itself is a click outside.
    if (e.target === this.dialog().nativeElement) this.dialog().nativeElement.close();
  }
}
