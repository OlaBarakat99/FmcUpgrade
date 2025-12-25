import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { FinanceService } from '@microSharedLib/services/finance.service';
import { FinancialPoliciesService } from '@microSharedLib/services/financial-policies.service';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as moment from 'moment';
import * as validator from 'validator';

@Component({
    selector: 'micro-finance-booking-insurance',
    templateUrl: './booking-insurance.component.html',
    styleUrls: ['./booking-insurance.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class BookingInsuranceComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  bookingInsurnaceForm!: FormGroup;
  userSession!: LoginResponseModel;
  insuranceProductsList: any;
  customerTypesList: any;

  haveOrg: any;

  constructor(
    injector: Injector,
    private fundingRequestService: FundingRequestService,
    private lookupService: ApplicationLookupsService,
    private financeService: FinanceService,
    private financialPoliciesService: FinancialPoliciesService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.BOOKING-INSURANCE-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.createBookingInsuranceForm();
    this.getAllLookups();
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

  createBookingInsuranceForm() {
    this.bookingInsurnaceForm = this.getFormBuilder.group({
      custId: [null, [Validators.required, CustomValidation.isValidNationalId]],
      custType: [1],
      insCode: [null, [Validators.required]],
      noOfDocuments: [1, [Validators.required]],
      notes: ['صرف وثيقة تأميين'],
      refDate: [{ value: this.userSession.appDate, disabled: true }],
      relatedServiceId: [0],
      custName: [{ value: null, disabled: true }, [CustomValidation.isArabicOnly]],
      custAddress: [{ value: null, disabled: true }],
      orgName: [{ value: null, disabled: true }],
      orgDescr: [{ value: null, disabled: true }],
      orgAdd: [{ value: null, disabled: true }],
      custPhone: [
        { value: null, disabled: true },
        [CustomValidation.startWith01Validator],
      ],
      insAmount: [{ value: null, disabled: true }],
      docsAmount: [{ value: null, disabled: true }],

      customerCurrentBalance: [{ value: null, disabled: true }],
      customerNewBalance: [{ value: null, disabled: true }],
    });
  }

  getCustomerId() {
    if (this.bookingInsurnaceForm.get('custId').invalid) return;
    if (!this.bookingInsurnaceForm.get('custId').value) return;
    this.fundingRequestService
      .getCustinsuranceFund(this.bookingInsurnaceForm.get('custId').value)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (
          data.result.fullname != null &&
          data.status === FusionHttpStatus.STATUS_SUCCESS
        ) {
          let custInfo = data.result;
          this.bookingInsurnaceForm.get('custName').setValue(custInfo.fullname);
          this.bookingInsurnaceForm.get('custName').disable();

          this.bookingInsurnaceForm.get('custType').setValue(custInfo.custType);
          this.bookingInsurnaceForm.get('custType').disable();

          this.bookingInsurnaceForm.get('custPhone').setValue(custInfo.phoneNo1);
          this.bookingInsurnaceForm.get('custPhone').disable();

          this.bookingInsurnaceForm.get('custAddress').setValue(custInfo.addTxt);
          this.bookingInsurnaceForm.get('custAddress').disable();

          this.bookingInsurnaceForm.get('orgName').setValue(custInfo.orgName);
          this.bookingInsurnaceForm.get('orgName').disable();

          this.bookingInsurnaceForm.get('orgDescr').setValue(custInfo.orgDescr);
          this.bookingInsurnaceForm.get('orgDescr').disable();

          this.bookingInsurnaceForm.get('orgAdd').setValue(custInfo.orgAdd);
          this.bookingInsurnaceForm.get('orgAdd').disable();
        } else if (data.result.fullname === null && this.haveOrg === 'Y') {
          this.bookingInsurnaceForm
            .get('custName')
            .setValidators([Validators.required, CustomValidation.isArabicOnly]);
          this.bookingInsurnaceForm.get('custName').enable();
          this.bookingInsurnaceForm.get('custName').reset();
          this.bookingInsurnaceForm.get('custName').updateValueAndValidity();

          this.bookingInsurnaceForm.get('custType').setValue(3);
          this.bookingInsurnaceForm.get('custType').disable();

          this.bookingInsurnaceForm.get('custAddress').setValidators(Validators.required);
          this.bookingInsurnaceForm.get('custAddress').enable();
          this.bookingInsurnaceForm.get('custAddress').reset();
          this.bookingInsurnaceForm.get('custAddress').updateValueAndValidity();

          this.bookingInsurnaceForm
            .get('custPhone')
            .setValidators([Validators.required, CustomValidation.startWith01Validator]);
          this.bookingInsurnaceForm.get('custPhone').enable();
          this.bookingInsurnaceForm.get('custPhone').reset();
          this.bookingInsurnaceForm.get('custPhone').updateValueAndValidity();

          this.bookingInsurnaceForm.get('orgName').setValidators(Validators.required);
          this.bookingInsurnaceForm.get('orgName').enable();
          this.bookingInsurnaceForm.get('orgName').reset();
          this.bookingInsurnaceForm.get('custAddress').updateValueAndValidity();

          this.bookingInsurnaceForm.get('orgDescr').setValidators(Validators.required);
          this.bookingInsurnaceForm.get('orgDescr').enable();
          this.bookingInsurnaceForm.get('orgDescr').reset();
          this.bookingInsurnaceForm.get('orgDescr').updateValueAndValidity();

          this.bookingInsurnaceForm.get('orgAdd').setValidators(Validators.required);
          this.bookingInsurnaceForm.get('orgAdd').enable();
          this.bookingInsurnaceForm.get('orgAdd').reset();
          this.bookingInsurnaceForm.get('orgAdd').updateValueAndValidity();
        } else if (data.result.fullname === null && this.haveOrg === 'N') {
          this.bookingInsurnaceForm
            .get('custName')
            .setValidators([Validators.required, CustomValidation.isArabicOnly]);
          this.bookingInsurnaceForm.get('custName').enable();
          this.bookingInsurnaceForm.get('custName').reset();
          this.bookingInsurnaceForm.get('custName').updateValueAndValidity();

          this.bookingInsurnaceForm.get('custType').setValue(3);
          this.bookingInsurnaceForm.get('custType').disable();

          this.bookingInsurnaceForm.get('custAddress').setValidators(Validators.required);
          this.bookingInsurnaceForm.get('custAddress').enable();
          this.bookingInsurnaceForm.get('custAddress').reset();
          this.bookingInsurnaceForm.get('custAddress').updateValueAndValidity();

          this.bookingInsurnaceForm
            .get('custPhone')
            .setValidators([Validators.required, CustomValidation.startWith01Validator]);
          this.bookingInsurnaceForm.get('custPhone').enable();
          this.bookingInsurnaceForm.get('custPhone').reset();
          this.bookingInsurnaceForm.get('custPhone').updateValueAndValidity();

          this.bookingInsurnaceForm.get('orgName').disable();
          this.bookingInsurnaceForm.get('orgName').reset();
          this.bookingInsurnaceForm.get('custAddress').updateValueAndValidity();

          this.bookingInsurnaceForm.get('orgDescr').disable();
          this.bookingInsurnaceForm.get('orgDescr').reset();
          this.bookingInsurnaceForm.get('orgDescr').updateValueAndValidity();

          this.bookingInsurnaceForm.get('orgAdd').disable();
          this.bookingInsurnaceForm.get('orgAdd').reset();
          this.bookingInsurnaceForm.get('orgAdd').updateValueAndValidity();
        }
      });
  }

  setInsAmount(event) {
    this.bookingInsurnaceForm.get('custId').reset();
    let product = this.insuranceProductsList.find((ele) => ele.insCode === event.value);
    this.haveOrg = product.orgFlag;
    if (product) {
      let insTotalAmount = product.insAmount + product.insRev;
      this.bookingInsurnaceForm.get('insAmount').setValue(insTotalAmount);
    }
    this.onChangeNumberOfDocuments();
    // this.calculateCurrentBoxBalance();
  }

  calculateCurrentBoxBalance() {
    this.financeService
      .getBoxBalance('S', this.userSession.brCode, this.userSession.usrno)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
          if (data.result && data.result.length > 0) {
            this.bookingInsurnaceForm
              .get('customerCurrentBalance')
              .setValue(data.result[0]?.balance);
            this.bookingInsurnaceForm
              .get('customerNewBalance')
              .setValue(
                this.bookingInsurnaceForm.get('customerCurrentBalance').value +
                  this.bookingInsurnaceForm.get('docsAmount').value
              );
          }
        }
      });
  }

  onChangeNumberOfDocuments() {
    let insAmount = this.bookingInsurnaceForm.get('insAmount').value;
    let noOfDocuments = this.bookingInsurnaceForm.get('noOfDocuments').value;
    if (insAmount && insAmount) {
      this.bookingInsurnaceForm.get('docsAmount').setValue(insAmount * noOfDocuments);
    }
    this.calculateCurrentBoxBalance();
  }

  getAllLookups() {
    this.financialPoliciesService
      .getActiveFundingInsuranceProducts()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.insuranceProductsList = data.result;
      });

    this.lookupService
      .getDomainSystemCustomerInsuranceType()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.customerTypesList = data.result.map((x) => {
          return {
            ...x,
            codeId: Number(x.codeId),
          };
        });
      });
  }

  closeDialog() {
    this.getRouter().navigate(['/dashboard']);
  }

  save() {
    if (this.bookingInsurnaceForm.invalid) {
      this.bookingInsurnaceForm.markAllAsTouched();
    } else {
      const bookingInsurnaceData = this.bookingInsurnaceForm.getRawValue();
      for (const key in bookingInsurnaceData) {
        if (bookingInsurnaceData[key] instanceof Date) {
          bookingInsurnaceData[key] = moment(bookingInsurnaceData[key]).format(
            'DD/MM/YYYY'
          );
        }
      }
      // delete bookingInsurnaceData.custAddress;
      // delete bookingInsurnaceData.custName;
      // delete bookingInsurnaceData.custPhone;
      delete bookingInsurnaceData.docsAmount;
      delete bookingInsurnaceData.insAmount;
      delete bookingInsurnaceData.customerCurrentBalance;
      delete bookingInsurnaceData.customerNewBalance;
      bookingInsurnaceData.custTele = bookingInsurnaceData.custPhone;
      this.fundingRequestService
        .addBookingInsurance(bookingInsurnaceData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.bookingInsurnaceForm.reset();
            this.createBookingInsuranceForm();
          }
        });
    }
  }
}
