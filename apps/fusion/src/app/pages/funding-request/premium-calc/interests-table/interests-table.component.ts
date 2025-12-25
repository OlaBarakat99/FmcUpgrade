import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';

@Component({
    selector: 'micro-finance-interests-table',
    templateUrl: './interests-table.component.html',
    styleUrls: ['./interests-table.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class InterestsTableComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  userSession!: LoginResponseModel;

  ksts: any[] = [];

  constructor(
    injector: Injector,
    private fundingRequestService: FundingRequestService,
    private ref: DynamicDialogRef,
    public config: DynamicDialogConfig
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.PREMIUM-CALCULATION-PAGE.MESSAGES.';
  }

  ngOnInit() {
    this.getAppLanguage();
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    let premiumCalcFormValue = this.config.data;
    this.fundingRequestService
      .getPremiumCalcNumber(premiumCalcFormValue)
      .subscribe((data) => (this.ksts = data.result));
    this.getScreenPermissionOnStart();
  }

  getAppLanguage(): void {
    this.currentLanguage = this.getFusionHelper().getActiveLanguage(
      LocalStorageKeys.APP_LANG
    );
    this.getTranslation()
      .onLangChange.pipe(untilDestroyed(this))
      .subscribe((lang) => {
        this.currentLanguage = lang?.lang;
      });
  }

  closeDialog(selectedKst: any) {
    this.ref.close(selectedKst);
  }
}
