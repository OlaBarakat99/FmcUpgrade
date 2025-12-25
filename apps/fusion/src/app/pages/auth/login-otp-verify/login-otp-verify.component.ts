import { Component, Injector, OnInit } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { LayoutService } from '@fusionLayout/service/app.layout.service';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';

@Component({
    selector: 'micro-finance-login-otp-verify',
    templateUrl: './login-otp-verify.component.html',
    styleUrls: ['./login-otp-verify.component.scss'],
    standalone: false
})
@UntilDestroy({checkProperties:true})
export class LoginOtpVerifyComponent extends FusionBase implements OnInit {
  otpModelValue: string = '';
  userEmail:string = '';
  currentLanguage: string = '';
  constructor(
    injector: Injector,
    private dialogref: DynamicDialogRef,
    private dialogConfig: DynamicDialogConfig,
    public layoutService:LayoutService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.LOGIN.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAppLanguage();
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
      if(this.dialogConfig.data && this.dialogConfig.data.userEmail){
        this.userEmail = this.dialogConfig.data.userEmail;
      }
  }

  closeDialog() {
    this.dialogref.close({ cancel: true, verify: false });
  }

  verifyOtpCode() {
    this.dialogref.close({
      cancel: false,
      verify: true,
      code: this.otpModelValue,
    });
  }

  onOtpChange(e: any) {
    this.otpModelValue = e;
  }
}
