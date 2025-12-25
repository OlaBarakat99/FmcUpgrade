import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { debounceTime, distinctUntilChanged, shareReplay } from 'rxjs';

@Component({
    selector: 'micro-finance-cancel-payments',
    templateUrl: './cancel-payments.component.html',
    styleUrls: ['./cancel-payments.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class CancelPaymentsComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  cancelPaymentForm!: FormGroup;
  userSession!: LoginResponseModel;
  list = [];
  selectedService: any;
  oldCustId: number;
  constructor(injector: Injector, private fundingRequestService: FundingRequestService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.CANCEL-PAYMENTS-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.createCancelPaymentsForm();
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
  limitLength(event: any): void {
    const originalEvent = event.originalEvent; // Native input event
    const inputElement = originalEvent.target; // Access the underlying input element
    let value = inputElement.value;
    // Trim to 14 characters if necessary
    if (value.length > 14) {
      value = value.slice(0, 14);
      inputElement.value = value; // Update input's visible value
      this.cancelPaymentForm.get('custId')?.patchValue(value, { emitEvent: false }); // Sync with Angular form control
    }
  }
  createCancelPaymentsForm() {
    this.cancelPaymentForm = this.getFormBuilder.group({
      custId: [null, [Validators.required, CustomValidation.isValidNationalId]],
      payedName: [{ value: null, disabled: true }, []],
      serviceId: [null, []],
      notes: [null, [Validators.required]],
      oprAppdate: [{ value: null, disabled: true }, []],
      oprOprno: [{ value: null, disabled: true }, [Validators.required]],
      oprUsrno: [null, []],
      paymentAmt: [{ value: null, disabled: true }, []],
      payTypeNameAr: [{ value: null, disabled: true }, []],
      collectedByNameAr: [{ value: null, disabled: true }, []],
      prodType: [1],
      collectedBy: [null, []],
      collectedUserNo: [{ value: null, disabled: true }, []],
      oprBrcode: [null, []],
      pageId: [null, []],
      payType: [null, []],
      refdate: [null, []],
      refno: [null, []],

      collectedUserNameAr: [null],
      collectedUserNameEn: [null],
      oprUsrNameAr: [null],
      oprUsrNameEn: [null],

      seq: [null],
    });
  }
  getCustomerId() {
    const custId = this.cancelPaymentForm.get('custId').value;
    if (custId.toString().length !== 14) return;
    if (this.oldCustId == custId) return;
    this.oldCustId = this.cancelPaymentForm.get('custId')?.value;
    this.list = [];
    this.fundingRequestService
      .getCustomerReceivePayment(custId)
      .pipe(
        debounceTime(300), // Debounce user input
        distinctUntilChanged(), // Prevent repeated emissions
        untilDestroyed(this)
      )
      .subscribe((data) => {
        if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.list = data.result;
          this.cancelPaymentForm.get('payedName').patchValue(data.result[0]?.custName);
          this.list = this.list.map((item) => ({
            ...item,
            displayLabel: `${item.serviceId} -- ${item.paymentAmt} -- ${item.seq}`,
          }));
        }
      });
  }
  selectServise(event: any) {
    this.selectedService = this.list.filter((ele: any) => ele.seq === event.value);
    this.cancelPaymentForm
      .get('payTypeNameAr')
      .setValue(this.selectedService[0].payTypeDescr);
    this.cancelPaymentForm
      .get('collectedByNameAr')
      .setValue(this.selectedService[0].collectedByDescr);
    this.cancelPaymentForm.get('paymentAmt').setValue(this.selectedService[0].paymentAmt);
    this.cancelPaymentForm.get('oprAppdate').setValue(this.selectedService[0].oprAppdate);
    this.cancelPaymentForm
      .get('collectedUserNo')
      .setValue(this.selectedService[0].collectedUserNameAr);
    this.cancelPaymentForm.get('oprOprno').setValue(this.selectedService[0].oprOprno);
  }
  back() {
    this.getRouter().navigate(['/dashboard']);
  }

  closeDialog() {
    this.getRouter().navigate(['/dashboard']);
  }

  save() {
    if (this.cancelPaymentForm.invalid) {
      this.cancelPaymentForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae Fill Required Fields');
    } else {
      const cancelPayment = {
        oprNo: this.cancelPaymentForm.get('oprOprno').value,
        serviceId: this.selectedService[0].serviceId,
        seq: this.cancelPaymentForm.get('seq').value,
        remarks: this.cancelPaymentForm.get('notes').value,
        prodType: this.cancelPaymentForm.get('prodType').value,
      };
      this.fundingRequestService
        .createCancelPayments(cancelPayment)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.status == FusionHttpStatus.STATUS_EXCEPTION) {
            this.getAlertToaster().showToastError('', data.messages[0]);
          } else if (data.result.P_ERR_CODE > 0) {
            this.getAlertToaster().showToastError('', data.result.P_ERR_MSG);
          } else if (data.status == FusionHttpStatus.STATUS_SUCCESS) {
            this.createCancelPaymentsForm();
            this.closeDialog();
          }
        });
    }
  }
}
