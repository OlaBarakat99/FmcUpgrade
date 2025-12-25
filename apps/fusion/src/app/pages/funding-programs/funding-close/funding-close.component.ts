import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { CifService } from '@microSharedLib/services/cif.service';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import * as moment from 'moment';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
@Component({
    selector: 'micro-finance-funding-close',
    templateUrl: './funding-close.component.html',
    styleUrls: ['./funding-close.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FundingCloseComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  userSession!: LoginResponseModel;
  fundCloseForm!: FormGroup;
  serviceList: [];

  constructor(
    injector: Injector,
    private cifService: CifService,
    private fundingRequestService: FundingRequestService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUNDING-CLOSE_PAGE.MESSAGES.';
    this.validationTranslationPrefix = 'PAGES.FUNDING-CLOSE_PAGE.VALIDATION.';
  }

  async ngOnInit() {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    console.log(this.userSession);
    this.getAppLanguage();
    this.createFundingCloseForm();
    await this.getScreenPermissionOnStart();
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
  createFundingCloseForm() {
    this.fundCloseForm = this.formBuilder.group({
      custId: [null, [Validators.required, CustomValidation.isValidNationalId]],
      custName: [{ value: null, disabled: true }],
      serviceId: [null, [Validators.required]],
      totalDebts: [{ value: null, disabled: true }],
      customerCrBalance: [{ value: null, disabled: true }],
      refNo: [{ value: 0, disabled: true }],
      refDate: [this.userSession.appDate],
      notes: ['اغلاق تمويل'],
      issueDate: [{ value: null, disabled: true }],
      balValue: [{ value: null, disabled: true }],
      debtDues: [{ value: null, disabled: true }],
      remNoOfKst: [{ value: null, disabled: true }],
      noOfKsts: [{ value: null, disabled: true }],
      lKstDate: [{ value: null, disabled: true }],
      lateKstDate: [{ value: null, disabled: true }],
      loCodeName: [{ value: null, disabled: true }],
      orgEconCode3Descr: [{ value: null, disabled: true }],
      payType: [3],
      prodType: [],
      pageId: [384],
    });
  }

  getCustomerId() {
    this.serviceList = [];
    this.resetidValues();
    if (this.fundCloseForm.get('custId').invalid) return;
    let customerId = this.fundCloseForm.get('custId').value;
    this.cifService
      .getCustomerByIdno(customerId)
      .pipe(untilDestroyed(this))
      .subscribe((res: any) => {
        if (res.status === FusionHttpStatus.STATUS_SUCCESS) {
          const custName = res.result.info.fullname;
          this.fundCloseForm.get('custName').setValue(custName);
          this.fundingRequestService
            .getServiceByCustId(customerId)
            .pipe(untilDestroyed(this))
            .subscribe((res) => {
              if (res.status === FusionHttpStatus.STATUS_SUCCESS) {
                this.serviceList = res.result;
              }
            });
        }
      });
  }
  resetFundCloseValues() {
    this.fundCloseForm.reset();
    this.serviceList = [];
  }
  resetidValues() {
    this.fundCloseForm.get('custName').reset();
    this.serviceList = [];
  }
  selectservice(e: any) {
    this.serviceList.forEach((element: any) => {
      console.log(element);
      const totalDebts = element.totalDebts;
      const customerCrBalance = element.customerCrBalance;
      this.fundCloseForm.get('totalDebts').setValue(totalDebts);
      this.fundCloseForm.get('customerCrBalance').setValue(customerCrBalance);
      this.fundCloseForm.get('issueDate').setValue(element.issueDate);
      this.fundCloseForm.get('balValue').setValue(element.balValue);
      this.fundCloseForm.get('debtDues').setValue(element.debtDues);
      this.fundCloseForm.get('remNoOfKst').setValue(element.remNoOfKst);
      this.fundCloseForm.get('noOfKsts').setValue(element.noOfKsts - element.remNoOfKst);
      this.fundCloseForm.get('lKstDate').setValue(element.lKstDate);
      this.fundCloseForm.get('lateKstDate').setValue(element.lateKstDate);
      this.fundCloseForm.get('orgEconCode3Descr').setValue(element.orgEconCode3Descr);
      this.fundCloseForm.get('loCodeName').setValue(element.loCodeName);
      this.fundCloseForm.get('prodType').setValue(element.prodType);
    });
  }

  save() {
    if (this.fundCloseForm.invalid) {
      this.fundCloseForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'برجاء إدخال الحقول المطلوبة');
    } else {
      const fundCloseData = this.fundCloseForm.value;
      let refDate = this.fundCloseForm.get('refDate').value;
      refDate =
        refDate !== this.userSession.appDate
          ? moment(fundCloseData.refDate).format('DD/MM/YYYY')
          : this.userSession.appDate;
      delete fundCloseData.custName;
      delete fundCloseData.customerCrBalance;
      delete fundCloseData.issueDate;
      delete fundCloseData.balValue;
      delete fundCloseData.debtDues;
      delete fundCloseData.remNoOfKst;
      delete fundCloseData.noOfKsts;
      delete fundCloseData.lKstDate;
      delete fundCloseData.lateKstDate;
      delete fundCloseData.orgEconCode3Descr;
      delete fundCloseData.loCodeName;
      delete fundCloseData.totalDebts;
      const request = {
        ...fundCloseData,
        refDate,
      };
      this.fundingRequestService
        .createPremiumCollection(request)
        .pipe(untilDestroyed(this))
        .subscribe((data: any) => {
          if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.resetFundCloseValues();
          }
        });
    }
  }
  back() {
    this.getRouter().navigate(['/dashboard']);
  }
}
