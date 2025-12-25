import { Component, Injector, OnInit } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { interval, takeWhile } from 'rxjs';
import { EndOfDayService } from '@microSharedLib/services/end-of-day.service';
import { AuthService } from '@microSharedLib/services/auth.service';

@Component({
    selector: 'micro-finance-all-branch-eod-close-item',
    templateUrl: './all-branch-eod-close-item.component.html',
    styleUrls: ['./all-branch-eod-close-item.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class AllBranchEodCloseComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  endOfDayDetails: any = null;
  statusRate: any = 0;
  disableRunBtn: boolean = false;
  constructor(
    injector: Injector,
    private endOfDayService: EndOfDayService,
    private authService: AuthService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.END-OF-DAY-PROCESS-PAGE.MESSAGES.';
  }

  ngOnInit() {
    this.getAppLanguage();
    this.getEndOfDayData();
  }
  override getAppLanguage(): void {
    this.currentLanguage = this.getFusionHelper().getActiveLanguage(
      LocalStorageKeys.APP_LANG
    );
    this.getTranslation()
      .onLangChange.pipe(untilDestroyed(this))
      .subscribe((lang) => {
        this.currentLanguage = lang?.lang;
      });
  }
  getEndOfDayData() {
    this.endOfDayService
      .getInfo()
      .pipe(untilDestroyed(this))
      .subscribe((res: any) => {
        if (res?.result) this.endOfDayDetails = res.result;
      });
  }
  closeAllBranches() {
    this.disableRunBtn = true;
    this.endOfDayService
      .closeAllBranches()
      .pipe(untilDestroyed(this))
      .subscribe((res: any) => {
        this.disableRunBtn = false;
        this.doSignout();
      });
  }

  doSignout() {
    this.authService.setUserLoggedIn(false);
    this.getLocalStorage().removeLocal(LocalStorageKeys.APP_TOKEN_SESSION);
    this.getLocalStorage().removeSession(LocalStorageKeys.APP_TOKEN_SESSION);
    this.getLocalStorage().removeSession(LocalStorageKeys.APP_IS_LOGGED);
    this.getRouter().navigate(['/auth/login']);
  }
  back() {
    this.getRouter().navigate(['/dashboard']);
  }
}
