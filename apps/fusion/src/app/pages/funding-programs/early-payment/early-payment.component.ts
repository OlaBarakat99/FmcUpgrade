import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { CifService } from '@microSharedLib/services/cif.service';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as moment from 'moment';

export enum QueryByPersonOrCompany {
  PERSON = 1,
  COMPANY = 0,
}

@Component({
    selector: 'micro-finance-early-payment',
    templateUrl: './early-payment.component.html',
    styleUrls: ['./early-payment.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class EarlyPaymentComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  earlyPaymentForm!: FormGroup;
  userSession!: LoginResponseModel;
  selectedServiceList: any[] = [];
  paymentExact: number = 0;
  UserCurrBalance: number = 0;
  UserNewBalance: number = 0;
  listcollectedBy: any;
  stateOptions: any = [
    { value: 1, nameAr: 'رقم البطاقة', nameEn: 'ID Number' },
    { value: 0, nameAr: 'سجل تجاري', nameEn: 'Commerical Register' },
  ];

  constructor(
    injector: Injector,
    private fundingRequestService: FundingRequestService,
    private cifService: CifService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.EARLY-PAYMENT-PAGE.MESSAGES.';
  }

  ngOnInit() {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.createEarlyPaymentForm();
    this.getAllCashBox();
    this.fundingRequestService
      .getCollectedBy()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.listcollectedBy = data.result;
        }
      });
    this.setCollectedByValue();
  }

  setCollectedByValue() {
    if (this.userSession.brCode === this.userSession.hq) {
      this.earlyPaymentForm.get('collectedBy').setValidators([Validators.required]);
    } else {
      this.earlyPaymentForm.get('collectedBy').removeValidators(Validators.required);
      this.earlyPaymentForm.get('collectedBy').disable();
      this.earlyPaymentForm.get('collectedBy').setValue(0);
    }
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

  createEarlyPaymentForm() {
    this.earlyPaymentForm = this.getFormBuilder.group({
      custId: [null, [CustomValidation.isValidNationalId, Validators.required]],
      custName: [{ value: null, disabled: true }],
      customerCrBalance: [{ value: 0, disabled: true }],
      serviceId: [null],
      prodType: [null],
      refDate: [moment(new Date()).toDate(), [Validators.required]],
      refNo: ['0', [Validators.required]],
      notes: ['سداد المبكر', [Validators.required]],
      pageId: [355],
      payType: [2],
      earlyPaymentRequired: [{ value: null, disabled: true }],
      customerPindingBalance: [{ value: null, disabled: true }],
      remNoOfKst: [{ value: null, disabled: true }],
      lateKstDate: [{ value: null, disabled: true }],
      earlyIntAmt: [{ value: null, disabled: true }],
      earlyKstIntPayed: [{ value: null, disabled: true }],
      collectedBy: [],
      collectedUserNo: [this.userSession.usrno],
      paymentAmt: [{ value: null, disabled: true }],
      personOrCompany: [QueryByPersonOrCompany.PERSON],
    });
  }
  calcPaymentExact(
    earlyPaymentRequired,
    CustomerCrBalance,
    CustomerPindingBalance
  ): void {
    this.paymentExact =
      Number(earlyPaymentRequired) -
      Number(CustomerCrBalance) +
      Number(CustomerPindingBalance);
  }
  calcUserNewBalance(): void {
    this.UserNewBalance = this.UserCurrBalance + this.paymentExact;
  }
  getAllCashBox() {
    const payload = {
      boxType: 'S',
      brCode: this.userSession.brCode,
      usrNo: this.userSession.usrno,
    };
    this.fundingRequestService
      .getAllCashBox(payload.boxType, payload.brCode, payload.usrNo)
      .pipe(untilDestroyed(this))
      .subscribe((data) => (this.UserCurrBalance = data.result[0].balance));
  }
  getCustomerId() {
    let queryType = this.earlyPaymentForm.get('personOrCompany').value;
    if (queryType === QueryByPersonOrCompany.PERSON) {
      if (this.earlyPaymentForm.get('custId').value) {
        this.cifService
          .getOneCustomerNameById(this.earlyPaymentForm.get('custId').value)
          .pipe(untilDestroyed(this))
          .subscribe((data) => {
            if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
              const cusrName = data.result[0];
              this.earlyPaymentForm.get('custName').setValue(cusrName.fullname);
            }
          });

        this.selectedServiceList = [];
        this.fundingRequestService
          .getServiceByCustId(this.earlyPaymentForm.get('custId').value)
          .pipe(untilDestroyed(this))
          .subscribe((data) => {
            if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
              this.selectedServiceList = data.result;
              this.earlyPaymentForm.patchValue(data.result[0]);
              this.calcPaymentExact(
                data.result[0].earlyPaymentRequired,
                data.result[0].customerCrBalance,
                data.result[0].customerPindingBalance
              );
              this.calcUserNewBalance();
            }
          });
      }
    } else {
      if (this.earlyPaymentForm.get('custId').valid) {
        this.cifService
          .getOneCompanyByRegno(this.earlyPaymentForm.get('custId').value)
          .pipe(untilDestroyed(this))
          .subscribe((data) => {
            const cusrName = data.result[0];
            if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
              this.earlyPaymentForm.get('custName').setValue(cusrName.nameAr);
            } else {
              this.earlyPaymentForm.get('custName').setValue(null);
            }
          });
      }
    }
  }

  selectservice() {
    this.selectedServiceList.forEach((element) => {
      if (element.serviceId == this.earlyPaymentForm.get('serviceId').value) {
        this.earlyPaymentForm.get('paymentAmt').setValue(element.earlyPaymentRequired);
        this.earlyPaymentForm.get('remNoOfKst').setValue(element.remNoOfKst);
        this.earlyPaymentForm.get('lateKstDate').setValue(element.lateKstDate);
        this.earlyPaymentForm
          .get('customerCrBalance')
          .setValue(element.customerCrBalance);
        this.earlyPaymentForm.get('prodType').setValue(element.prodType);
      }
    });
  }
  back() {
    this.getRouter().navigate(['/dashboard']);
  }
  save() {
    if (this.earlyPaymentForm.invalid) {
      this.earlyPaymentForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae Fill Required Fields');
    } else {
      this.earlyPaymentForm
        .get('paymentAmt')
        .patchValue(this.earlyPaymentForm.get('earlyPaymentRequired').value);
      const earlyPaymentData = this.earlyPaymentForm.getRawValue();
      delete earlyPaymentData.customerPindingBalance;
      delete earlyPaymentData.earlyPaymentRequired;
      const finalData = {
        ...earlyPaymentData,
        refDate: earlyPaymentData.refDate
          ? moment(earlyPaymentData.refDate).format('DD/MM/YYYY')
          : null,
      };
      delete finalData.personOrCompany;
      this.fundingRequestService
        .createEarlyPayment(finalData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.earlyPaymentForm.reset();
          }
        });
    }
  }

  onQueryTypeChange(e: any) {
    let val = e.value;
    if (val === QueryByPersonOrCompany.PERSON) {
      this.earlyPaymentForm.get('custId').setValue('');
      this.earlyPaymentForm.get('custId').clearValidators();
      this.earlyPaymentForm.get('custId').setErrors(null);
      this.earlyPaymentForm.get('custId').setValidators([Validators.required]);
      this.earlyPaymentForm.get('custId').setErrors({ required: true });
      this.earlyPaymentForm.get('custName').setValue('');
      this.earlyPaymentForm.get('custId').updateValueAndValidity({ emitEvent: true });
    } else {
      this.earlyPaymentForm.get('custId').setValue('');
      this.earlyPaymentForm.get('custId').clearValidators();
      this.earlyPaymentForm.get('custId').setErrors(null);
      this.earlyPaymentForm.get('custId').setValidators([Validators.required]);
      this.earlyPaymentForm.get('custId').setErrors({ required: true });
      this.earlyPaymentForm.get('custName').setValue('');
      this.earlyPaymentForm.get('custId').updateValueAndValidity({ emitEvent: true });
    }
  }
}
