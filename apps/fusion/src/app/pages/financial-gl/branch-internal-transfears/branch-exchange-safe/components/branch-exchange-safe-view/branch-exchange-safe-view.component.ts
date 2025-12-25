import { Component, Injector, OnInit } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';

@Component({
    selector: 'micro-finance-branch-exchange-safe-view',
    templateUrl: './branch-exchange-safe-view.component.html',
    styleUrls: ['./branch-exchange-safe-view.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class BranchExchangeSafeViewComponent extends FusionBase implements OnInit {
  currentLanguage: string;
  exchangeObj!: any;
  constructor(
    injector: Injector,
    private dialogRef: DynamicDialogRef,
    private dialogConfig: DynamicDialogConfig
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FINANCIAL-BRANCH-EXCHANGE-SAFE.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAppLanguage();
    if (this.dialogConfig.data && this.dialogConfig.data.data) {
      console.log(this.dialogConfig.data.data);
      this.exchangeObj = this.dialogConfig.data.data;
    }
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

  closeDialog() {
    this.dialogRef.close({ cancel: true, confirm: false });
  }
  getLocalizedBranchName() {
  return this.currentLanguage === 'ar' ? 'brNameAr' : 'brNameEn';
}
getLocalizedUserName() {
  return this.currentLanguage === 'ar' ? 'fromUsrNameAr' : 'fromUsrNameEn';
}
getLocalizedToUserName() {
  return this.currentLanguage === 'ar' ? 'toUsrNameAr' : 'toUsrNameEn';
}
}
