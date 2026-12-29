import { Component } from '@angular/core';

/** Opens a link in a new tab, safely, and tells screen reader users that it will. */
@Component({
  selector: 'a[appExternalLink]',
  template: `<ng-content /><span class="visually-hidden"> (opens in a new tab)</span>`,
  host: {
    target: '_blank',
    rel: 'noopener noreferrer',
  },
})
export class ExternalLink {}
