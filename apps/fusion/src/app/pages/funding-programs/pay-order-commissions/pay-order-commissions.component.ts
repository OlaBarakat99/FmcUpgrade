import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { CompanyService } from '@microSharedLib/services/company.service';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as moment from 'moment';

@Component({
    selector: 'micro-finance-pay-order-commissions',
    templateUrl: './pay-order-commissions.component.html',
    styleUrls: ['./pay-order-commissions.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class PayOrderCommissionsComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  payOrderCommissionsForm!: FormGroup;
  userSession!: LoginResponseModel;
  narCodeList = [];
  branchesList = [];
  glNumberList = [];
  currencyList = [];
  TransactionTypeList = [];
  products = [];
  list = [];
  selectedService = [];
  listcollectedBy = [];
  selectedProducts4!: any;
  currBalance = 0;
  newBalance = 0;
  totalAmt = 0;
  constructor(
    injector: Injector,
    private companyService: CompanyService,
    private fundingRequestService: FundingRequestService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.PAY-ORDER-COMMISSIONS-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.createPayOrderCommissionsForm();
    await this.getScreenPermissionOnStart();
    this.getCollectedBy();
    this.payOrderCommissionsForm.controls['collectedBy'].valueChanges
      .pipe(untilDestroyed(this))
      .subscribe((res) => {
        const cashValueEnum = '1';
        if (res === cashValueEnum) {
          this.getAllCashBox();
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

  createPayOrderCommissionsForm() {
    this.payOrderCommissionsForm = this.getFormBuilder.group({
      custId: [null, [Validators.required, CustomValidation.isValidNationalId]],
      custName: [{ value: '', disabled: true }],
      operType: ['I'],
      collectedBy: [null, [Validators.required]],
      services: [null],
      payName: [null],
      serviceId: [null],
      prodType: [1],
      refDate: [moment(new Date()).toDate(), [Validators.required]],
      refNo: ['0', [Validators.required]],
    });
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
      .subscribe((data) => {
        this.currBalance = data.result[0].balance;
        this.calcNewBalance();
      });
  }
  getCollectedBy() {
    this.listcollectedBy = [];
    this.fundingRequestService
      .getCollectedBy()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.listcollectedBy = data.result.map((res) => {
            return {
              ...res,
              name: this.currentLanguage === 'ar' ? res.nameAr : res.nameEn,
            };
          });
        }
      });
  }
  getCustomerId() {
    if (!this.payOrderCommissionsForm.get('custId').valid) return;
    this.companyService
      .getCustomerId(this.payOrderCommissionsForm.get('custId').value)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.payOrderCommissionsForm.get('custName').setValue(data.result.custName);
          this.payOrderCommissionsForm.get('payName').setValue(data.result.custName);
          this.list = data.result.services;
        }
      });
  }

  getservice() {
    this.products = [];
    this.selectedService = [];

    this.list.forEach((element) => {
      if (element.serviceId == this.payOrderCommissionsForm.get('serviceId').value) {
        this.products.push(...element.details);
        this.selectedService = [...element.details];
        this.totalAmt = this.calcTotalAmt(element.details);
        this.calcNewBalance();
      }
    });
  }
  calcTotalAmt(items: any[]) {
    return items.reduce((a, { calcAmount }) => {
      return a + calcAmount;
    }, 0);
  }
  calcNewBalance() {
    this.newBalance = this.totalAmt + this.currBalance;
  }
  back() {
    this.getRouter().navigate(['/dashboard']);
  }

  save() {
    if (this.payOrderCommissionsForm.invalid) {
      this.payOrderCommissionsForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae Fill Required Fields');
    } else if (this.selectedService.length === 0) {
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}SELECT-ROW-ERROR`)
      );
    } else {
      const payOrderCommissions = [];
      this.payOrderCommissionsForm
        .get('refDate')
        .setValue(
          moment(this.payOrderCommissionsForm.get('refDate').value).format('MM/DD/YYYY')
        );
      this.products.forEach((element) => {
        this.selectedService.forEach((ele) => {
          if (ele.seq == element.seq) {
            element.refDate = this.payOrderCommissionsForm.get('refDate').value;
            element.refNo = this.payOrderCommissionsForm.get('refNo').value;
            element.payName = this.payOrderCommissionsForm.get('payName').value;
            element.payedAmount = element.calcAmount;
            element.notes = element.notes == null ? '' : element.notes;
            delete element.code;
            payOrderCommissions.push(element);
          }
        });
      });
      this.payOrderCommissionsForm.get('services').setValue([
        {
          serviceId: this.payOrderCommissionsForm.get('serviceId').value,
          details: payOrderCommissions,
        },
      ]);
      const savePayOrder = this.payOrderCommissionsForm.getRawValue();
      delete savePayOrder.payName;
      delete savePayOrder.serviceId;
      delete savePayOrder.refDate;
      delete savePayOrder.refNo;
      this.companyService
        .createPayOrderCommissions(savePayOrder)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.status == FusionHttpStatus.STATUS_EXCEPTION) {
            this.getAlertToaster().showToastError('', data.errors[0]);
          } else if (data.status == FusionHttpStatus.STATUS_SUCCESS) {
            this.createPayOrderCommissionsForm();
            this.getAlertToaster().showToastSuccess('', 'Created Successfully');
            this.products = [];
            this.selectedService = [];
          }
        });
    }
  }
}
