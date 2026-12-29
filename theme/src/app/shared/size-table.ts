import { Component } from '@angular/core';
import { SIZE_TABLE } from '../core/data/content';

@Component({
  selector: 'an-size-table',
  template: `
    <div tabindex="0" role="region" aria-label="Size table">
      <table>
        <thead>
          <tr>
            @for (h of table.head; track h) {
              <th scope="col">{{ h }}</th>
            }
          </tr>
        </thead>
        <tbody>
          @for (row of table.rows; track row[0]) {
            <tr>
              @for (cell of row; track $index) {
                @if ($first) {
                  <th scope="row">{{ cell }}</th>
                } @else {
                  <td>{{ cell }}</td>
                }
              }
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
  styles: `
    div {
      overflow-x: auto;
    }
    th,
    td {
      padding: 0.8rem 1rem 0.8rem 0;
      border-bottom: 1px solid var(--line);
      text-align: start;
      white-space: nowrap;
      font-variant-numeric: tabular-nums;
    }
    thead th {
      font-size: var(--small);
      font-weight: 400;
      color: var(--soft);
    }
  `,
})
export class SizeTable {
  protected readonly table = SIZE_TABLE;
}
