import { Component, Injector, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';

@Component({
    selector: 'micro-finance-cancel-booking-insurance-modal',
    templateUrl: './cancel-booking-insurance-modal.component.html',
    styleUrls: ['./cancel-booking-insurance-modal.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class CancelBookingInsuranceModalComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  formInstance: FormGroup;

  constructor(
    injector: Injector,
    private dialogConfig: DynamicDialogConfig,
    private dialogRef: DynamicDialogRef
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.CANCEL-BOOKING-INSURANCE-PAGE.MESSAGES.';
  }

  ngOnInit(): void {
    this.formInstance = this.dialogConfig.data.formInstance;
    this.getAppLanguage();
    this.getScreenPermissionOnStart();
  }

  override getAppLanguage(): void {
    this.currentLanguage = this.getFusionHelper().getActiveLanguage(
      LocalStorageKeys.APP_LANG
    );
    this.getTranslation()
      .onDefaultLangChange.pipe(untilDestroyed(this))
      .subscribe((lang) => {
        this.currentLanguage = lang?.lang;
      });
  }

  closeDialog() {
    this.dialogRef.close({ cancel: true, confirm: false });
  }

  addSlide() {
    if (this.formInstance.invalid) {
      this.formInstance.markAllAsTouched();
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
    } else {
      this.dialogRef.close({ cancel: false, confirm: true });
    }
  }
}
