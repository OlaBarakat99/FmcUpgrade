import { Component } from '@angular/core';
import { UntilDestroy } from '@ngneat/until-destroy';
import { LayoutService } from './service/app.layout.service';

@Component({
    selector: 'app-footer',
    templateUrl: './app.footer.component.html',
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class AppFooterComponent {
  messageTranslationPrefix: string = '';
  constructor(public layoutService: LayoutService) {
    this.messageTranslationPrefix = 'LAYOUT.FOOTER.';
  }
}
