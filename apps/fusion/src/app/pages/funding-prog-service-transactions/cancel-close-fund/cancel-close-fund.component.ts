import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { CifService } from '@microSharedLib/services/cif.service';
import { FundingProgService } from '@microSharedLib/services/funding-prog-service';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as moment from 'moment';

export enum QueryByPersonOrCompany {
  PERSON = 1,
  COMPANY = 0,
}

@Component({
    selector: 'micro-finance-cancel-close-fund',
    templateUrl: './cancel-close-fund.component.html',
    styleUrls: ['./cancel-close-fund.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class CancelCloseFundComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  form!: FormGroup;
  userSession!: LoginResponseModel;
  selectedServiceList: any[] = [];

  constructor(
    injector: Injector,
    private fundingProgService: FundingProgService,
    private cifService: CifService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.CANCEL-CLOSE-FUND-PAGE.MESSAGES.';
  }

  ngOnInit() {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.createform();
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
  createform() {
    this.form = this.getFormBuilder.group({
      custId: [null, [CustomValidation.isValidNationalId, Validators.required]],
      custName: [{ value: null, disabled: true }],
      serviceId: [null, [Validators.required]],
      srvStatusName: [{ value: null, disabled: true }],
      expireDate: [{ value: null, disabled: true }],
      branchName: [{ value: null, disabled: true }],
    });
  }
  getCustomerId() {
    if (this.form.get('custId').value) {
      this.fundingProgService
        .cancelClosedServicesById(this.form.get('custId').value)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
            const cusrName = data.result[0];
            this.selectedServiceList = data.result;
            this.form.get('custName').setValue(cusrName.custName);
          }
        });
    }
  }

  selectService() {
    const selectedService = this.selectedServiceList.find(
      (element) => element.serviceId === this.form.get('serviceId')?.value
    );

    if (selectedService) {
      const { srvStatusName, branchName, expireDate } = selectedService;

      this.form.patchValue({
        srvStatusName,
        branchName,
        expireDate,
      });
    }
  }

  back() {
    this.getRouter().navigate(['/dashboard']);
  }
  save() {
    if (this.form.get('serviceId').invalid) {
      this.form.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae Fill Required Fields');
    } else {
      const finalData = {
        serviceId: this.form.get('serviceId').value,
        idno: this.form.get('custId').value,
      };

      this.fundingProgService
        .saveCancelClosingFund(finalData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.form.reset();
          }
        });
    }
  }
}
