import { Router } from '@angular/router';
import { FusionApps } from '@microSharedLib/core/models/enum/FusionApps.enum';
import { TranslateService } from '@ngx-translate/core';

export class HttpErrorMessage {
  constructor(
    private router: Router,
    private appName: string,
    private lang?: TranslateService
  ) {}

  async handleHttpErrors(httpStatusCode: number | string) {}
}
