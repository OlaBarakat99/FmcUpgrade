import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { PortfolioService } from '@microSharedLib/services/portfolio.service';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';

@Component({
    selector: 'micro-finance-branch-service-transfer',
    templateUrl: './branch-service-transfer.component.html',
    styleUrls: ['./branch-service-transfer.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class BranchServiceTransferComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' = 'INSERT';
  brServiceTransferForm!: FormGroup;
  userSession!: LoginResponseModel;
  branchesList: any;

  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private portfolioService: PortfolioService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.BRANCH-SERVICE-TRANSFER-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAllLookups();
    this.createBrServiceTransferForm();
    await this.getScreenPermissionOnStart();
    this.brServiceTransferForm.valueChanges.subscribe((formData) => {
      if (formData?.fromBrcode == formData?.toBrcode) {
        this.brServiceTransferForm
          .get('toBrcode')
          .setErrors({ required: true }, { emitEvent: true });

        this.getAlertToaster().showToastError(
          '',
          this.getTranslation().instant(
            `${this.messageTranslationPrefix}DIFFERENTTHANANOTHER`
          )
        );
      }
    });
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

  getAllLookups() {
    //get all users
    this.lookupService
      .getAllbranches()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.branchesList = data.result;
      });
  }

  createBrServiceTransferForm() {
    this.brServiceTransferForm = this.getFormBuilder.group({
      fromBrcode: [null, [Validators.required]],
      toBrcode: [null, [Validators.required]],
      notes: [null, [Validators.required]],
    });
  }

  closeDialog() {
    this.getRouter().navigate(['/dashboard']);
  }

  save() {
    if (this.brServiceTransferForm.invalid) {
      this.brServiceTransferForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const branchServiceData = this.brServiceTransferForm.getRawValue();
      this.portfolioService
        .addBranchServiceDataTransfer(branchServiceData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.status == FusionHttpStatus.STATUS_EXCEPTION) {
            this.getAlertToaster().showToastError('', data.messages[0]);
          } else if (data.result?.P_ERR_CODE > 0) {
            this.getAlertToaster().showToastError('', data.result.P_ERR_MSG);
          } else if (data.status == FusionHttpStatus.STATUS_SUCCESS) {
            this.getAlertToaster().showToastSuccess('', 'Branch Added Well');
            this.closeDialog();
          }
        });
    }
  }
}
