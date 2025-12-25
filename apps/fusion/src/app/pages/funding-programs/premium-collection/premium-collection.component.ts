import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { CifService } from '@microSharedLib/services/cif.service';
import { FinanceService } from '@microSharedLib/services/finance.service';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { UpdateUserDataService } from '@microSharedLib/services/update-user-data.service';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as moment from 'moment';

export enum QueryByPersonOrCompany {
  PERSON = 1,
  COMPANY = 0,
}

@Component({
    selector: 'micro-finance-premium-collection',
    templateUrl: './premium-collection.component.html',
    styleUrls: ['./premium-collection.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class PremiumCollectionComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  premiumCollectionForm!: FormGroup;
  userSession!: LoginResponseModel;
  list = [];
  listcollectedBy = [];
  listcollectedUserNo = [];
  stateOptions: any = [
    { value: 1, nameAr: 'رقم البطاقة', nameEn: 'ID Number' },
    { value: 0, nameAr: 'سجل تجاري', nameEn: 'Commerical Register' },
  ];
  balanceAmount: any;

  constructor(
    injector: Injector,
    private updateUserDataService: UpdateUserDataService,
    private fundingRequestService: FundingRequestService,
    private financeService: FinanceService,
    private cifService: CifService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.PREMIUM-COLLECTION-PAGE.MESSAGES.';
    this.validationTranslationPrefix = 'PAGES.PREMIUM-COLLECTION-PAGE.VALIDATION.';
  }

  async ngOnInit() {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.createPremiumCollectionForm();
    this.getAllLookups();
    await this.getScreenPermissionOnStart();
    this.validatedLoggedInuser();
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

  createPremiumCollectionForm() {
    this.premiumCollectionForm = this.getFormBuilder.group({
      custId: [null, CustomValidation.isValidNationalId],
      collectedBy: [null, [Validators.required]],
      collectedUserNo: [null, [Validators.required]],
      notes: ['تحصيل أقساط', [Validators.required]],
      pageId: [354],
      payType: [1],
      paymentAmt: [null, [Validators.required]],
      serviceId: [null],
      prodType: [null],
      refDate: [this.userSession.appDate, [Validators.required]],
      refNo: ['0'],
      custName: [{ value: null, disabled: true }],
      payedName: [null, [Validators.required]],
      totalDebts: [{ value: null, disabled: true }],
      debtDues: [{ value: null, disabled: true }],
      customerCrBalance: [{ value: null, disabled: true }],
      customerPindingBalance: [{ value: null, disabled: true }],
      personOrCompany: [QueryByPersonOrCompany.PERSON], // will remove on save
      netDebtRequired: [{ value: null, disabled: true }], // will remove on save
      customerPendingPayment: [{ value: null, disabled: true }], // will remove on save
      customerCurrentBalance: [{ value: null, disabled: true }], // will remove on save
      customerNewBalance: [{ value: null, disabled: true }], // will remove on save
    });
  }
  getAllLookups() {
    this.listcollectedBy = [];
    this.fundingRequestService
      .getCollectedBy()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.listcollectedBy = data.result;
        }
      });
    const UserData = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );

    this.premiumCollectionForm.get('collectedUserNo').setValue(UserData.usrno);

    this.updateUserDataService
      .getAllUsers(UserData.brCode)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.listcollectedUserNo = data.result;
      });
  }

  async getCustomerId() {
    if(this.premiumCollectionForm.get('custId').valid){
      let queryType = this.premiumCollectionForm.get('personOrCompany').value;
      if (queryType === QueryByPersonOrCompany.PERSON) {
        if (this.premiumCollectionForm.get('custId').value) {
          this.cifService
            .getOneCustomerNameById(this.premiumCollectionForm.get('custId').value)
            .pipe(untilDestroyed(this))
            .subscribe((data) => {
              if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
                const custName = data.result[0];
                if (custName) {
                  this.premiumCollectionForm.get('custName').setValue(custName.fullname);
                  this.premiumCollectionForm.get('payedName').setValue(custName.fullname);
                } else {
                  this.premiumCollectionForm.get('custName').setValue(null);
                  this.premiumCollectionForm.get('payedName').setValue(null);
                }
              }
            });
  
          this.list = [];
          this.fundingRequestService
            .getServiceByCustId(this.premiumCollectionForm.get('custId').value)
            .pipe(untilDestroyed(this))
            .subscribe((data) => {
              if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
                this.list = data.result;
              }
            });
        } else {
          this.getAlertToaster().showToastWarn(
            '',
            this.Locz(`${this.messageTranslationPrefix}ENTER-CUSTID-ERROR`)
          );
        }
      } else {
        if (this.premiumCollectionForm.get('custId').value) {
          this.cifService
            .getOneCompanyByRegno(this.premiumCollectionForm.get('custId').value)
            .pipe(untilDestroyed(this))
            .subscribe((data) => {
              const cusrName = data.result[0];
              if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
                this.premiumCollectionForm.get('custName').setValue(cusrName.nameAr);
                this.premiumCollectionForm.get('payedName').setValue(cusrName.nameAr);
              } else {
                this.getAlertToaster().showToastError('', 'An error in regno');
                this.premiumCollectionForm.get('custName').setValue(null);
                this.premiumCollectionForm.get('payedName').setValue(null);
              }
            });
        } else {
          this.getAlertToaster().showToastWarn(
            '',
            this.Locz(`${this.messageTranslationPrefix}ENTER-REGNO-ERROR`)
          );
        }
      }
    }

  
  }

  selectservice(e: any) {
    this.list.forEach((element) => {
      if (element.serviceId == this.premiumCollectionForm.get('serviceId').value) {
        const payAmt = element.debtDues - element.customerCrBalance;
        this.premiumCollectionForm.get('totalDebts').setValue(element.totalDebts);
        this.premiumCollectionForm.get('debtDues').setValue(element.debtDues);
        this.premiumCollectionForm.get('prodType').setValue(element.prodType);
        this.premiumCollectionForm
          .get('customerCrBalance')
          .setValue(element.customerCrBalance);
        this.premiumCollectionForm
          .get('customerPindingBalance')
          .setValue(element.customerPindingBalance);
        if (element.debtDues !== 0) {
          this.premiumCollectionForm.get('paymentAmt').setValue(payAmt > 0 ? payAmt : 0);
        } else {
          this.premiumCollectionForm.get('paymentAmt').setValue(element.kstAmt);
        }
        this.calculateNetDebt();
        this.calculateNewBalance();
      }
    });
  }

  calculateNetDebt() {
    let totalDebts = this.premiumCollectionForm.get('totalDebts').value;
    let customerCrBalance = this.premiumCollectionForm.get('customerCrBalance').value;
    let customerPindingBalance = this.premiumCollectionForm.get(
      'customerPindingBalance'
    ).value;
    this.premiumCollectionForm
      .get('netDebtRequired')
      .setValue(totalDebts - customerCrBalance - customerPindingBalance);
  }

  onCollectByChange(e: any) {
    if (e == 0) {
      this.financeService
        .getBoxBalance('S', this.userSession.brCode, this.userSession.usrno)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
            if (data.result && data.result.length > 0) {
              this.balanceAmount = data.result[0]?.balance;
              this.calculateNewBalance();
            }
          }
        });
    } else {
      this.premiumCollectionForm.get('customerCurrentBalance').setValue('');
      this.premiumCollectionForm.get('customerNewBalance').setValue('');
    }
  }

  calculateNewBalance() {
    this.premiumCollectionForm.get('customerCurrentBalance').setValue(this.balanceAmount);
    if (this.balanceAmount === undefined) {
      this.premiumCollectionForm.get('customerCurrentBalance').setValue('');
      this.premiumCollectionForm.get('customerNewBalance').setValue('');
    } else {
      this.premiumCollectionForm
        .get('customerNewBalance')
        .setValue(
          Number(this.premiumCollectionForm.get('customerCurrentBalance').value) +
            Number(this.premiumCollectionForm.get('paymentAmt').value)
        );
    }
  }

  validatePaymentAmount(e) {
    let collectType = this.premiumCollectionForm.get('collectedBy').value;
      let paymentAmt = e;
      let totalDebts = this.premiumCollectionForm.get('netDebtRequired').value;
      if (paymentAmt > totalDebts) {
        this.premiumCollectionForm.get('paymentAmt').setErrors({ paymentGtTotal: true });
      } else {
        this.premiumCollectionForm.get('paymentAmt').setErrors(null);
        this.calculateNewBalance();
      }
    
  }

  validatedLoggedInuser() {
    if (this.userSession.hq != this.userSession.brCode) {
      this.premiumCollectionForm.get('collectedUserNo').disable();
      this.premiumCollectionForm.get('refNo').disable();
      this.premiumCollectionForm.get('refDate').disable();
      this.premiumCollectionForm.get('collectedBy').setValue(0);
      this.premiumCollectionForm.get('collectedBy').disable();
      this.onCollectByChange(0);
    } else {
      this.premiumCollectionForm.get('collectedUserNo').disable();
    }
  }

  back() {
    this.getRouter().navigate(['/dashboard']);
  }

  save() {
    if (this.premiumCollectionForm.invalid) {
      this.premiumCollectionForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae Fill Required Fields');
    } else {
      const premiumCollectionData = this.premiumCollectionForm.getRawValue();
      const finalData = {
        ...premiumCollectionData,
      };
      console.log(finalData)
      delete finalData.customerPindingBalance;
      delete finalData.customerCurrentBalance;
      delete finalData.customerNewBalance;
      delete finalData.customerPendingPayment;
      delete finalData.custName;
      delete finalData.totalDebts;
      delete finalData.debtDues;
      delete finalData.customerCrBalance;
      delete finalData.personOrCompany;
      delete finalData.netDebtRequired;
      this.fundingRequestService
        .createPremiumCollection(finalData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.getRouter().navigate(['/dashboard']);
          }
        });
    }
  }

  onQueryTypeChange(e: any) {
    let val = e.value;
    if (val === QueryByPersonOrCompany.PERSON) {
      this.premiumCollectionForm.get('custId').setValue('');
      this.premiumCollectionForm.get('custId').clearValidators();
      this.premiumCollectionForm.get('custId').setErrors(null);
      this.premiumCollectionForm.get('custId').setValidators([Validators.required]);
      this.premiumCollectionForm.get('custId').setErrors({ required: true });
      this.premiumCollectionForm.get('custName').setValue('');
      this.premiumCollectionForm.get('payedName').setValue('');
      this.premiumCollectionForm
        .get('custId')
        .updateValueAndValidity({ emitEvent: true });
    } else {
      this.premiumCollectionForm.get('custId').setValue('');
      this.premiumCollectionForm.get('custId').clearValidators();
      this.premiumCollectionForm.get('custId').setErrors(null);
      this.premiumCollectionForm.get('custId').setValidators([Validators.required]);
      this.premiumCollectionForm.get('custId').setErrors({ required: true });
      this.premiumCollectionForm.get('custName').setValue('');
      this.premiumCollectionForm.get('payedName').setValue('');
      this.premiumCollectionForm
        .get('custId')
        .updateValueAndValidity({ emitEvent: true });
    }
  }
}
