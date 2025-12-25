import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormArray, FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { AuthService } from '@microSharedLib/services/auth.service';
import { BranchesRequestsService } from '@microSharedLib/services/branches-requests.service';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { ImageUtil } from '@microSharedLib/shared/utils/ImageUtil';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { BranchRequest } from './rm-cancel-payment-interface';
import { ApplicationSettingsService } from '@microSharedLib/services/application-settings.service';

@Component({
    selector: 'micro-finance-rm-cancel-payment',
    templateUrl: './rm-cancel-payment.component.html',
    styleUrls: ['./rm-cancel-payment.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class RmCancelPaymentComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  currentSession!: any;
  cancelPaymentForm: FormGroup;
  serviceslist = [];
  isViewMode = false;
  files: any = [];
  selectedItem!: any;

  constructor(
    injector: Injector,
    private authService: AuthService,
    private fundingRequestService: FundingRequestService,
    private branchesRequestsService: BranchesRequestsService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.RM-CUSTOMER-CANCELPAYMENT-PAGE.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.currentSession = this.authService.getSession();
    this.createCancelPaymentRequestForm();
    this.getParamsOnStart();
  }

  getParamsOnStart() {
    this.getActivatedRoute()
      .params.pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data['mode']) {
          this.isViewMode = true;

          const item = history?.state?.data;
          if (item) {
            this.files = item.documents;
            this.selectedItem = item;
            this.cancelPaymentForm.patchValue(this.selectedItem);
            this.cancelPaymentForm.get('custId').setValue(this.selectedItem.custId);
            this.cancelPaymentForm.get('payedName').setValue(this.selectedItem.custName);
            this.cancelPaymentForm.get('service').setValue(this.selectedItem.serviceId);
            this.cancelPaymentForm.get('oprAppdate').setValue(this.selectedItem.refDate);
            this.cancelPaymentForm
              .get('branchName')
              .setValue(this.selectedItem.branchName);
            this.cancelPaymentForm.get('userName').setValue(this.selectedItem.userName);
            this.getCustomerId();
          }
          this.cancelPaymentForm.disable({ emitEvent: true });
        } else {
          this.isViewMode = false;
        }
      });
  }

  override getAppLanguage(): void {
    this.currentLanguage = this.getFusionHelper().getActiveLanguage(
      LocalStorageKeys.APP_LANG
    );
    this.getTranslation()
      .onLangChange.pipe(untilDestroyed(this))
      .subscribe((lang) => {
        this.currentLanguage = lang?.lang;
      });
  }

  createCancelPaymentRequestForm() {
    this.cancelPaymentForm = this.getFormBuilder.group({
      prodType: [1, []],
      rmCode: [{ value: null, disabled: true }, []],
      rmType: [22, []],
      custId: [null, [Validators.required, CustomValidation.isValidNationalId]],
      serviceId: [null, [Validators.required]],
      seq: [null, [Validators.required]],
      notes: [null, []],
      refNo1: [null, []],
      refNo2: [null, []],
      refNo3: [null, []],
      refDate: [this.currentSession.appDate, [Validators.required]],
      userName: [null],
      branchName: [null],
      payedName: [{ value: null, disabled: true }],
      collectedByNameAr: [{ value: null, disabled: true }],
      collectedByDescr: [{ value: null, disabled: true }],
      collectedUserNameAr: [{ value: null, disabled: true }],
      collectedUserNo: [{ value: null, disabled: true }],
      oprAppdate: [{ value: null, disabled: true }],
      paymentAmt: [{ value: null, disabled: true }],
      service: [{ value: null, disabled: true }],

      documents: this.getFormBuilder.array([
        this.getFormBuilder.group({
          fileName: [null],
          fileContent: [null],
          fileContentType: [null],
          notes: [null],
        }),
      ]),
    });
  }

  get documents(): FormArray {
    return this.cancelPaymentForm.get('documents') as FormArray;
  }

  getCustomerId() {
    if (this.cancelPaymentForm.get('custId').valid) {
      this.fundingRequestService
        .getCustomerReceivePayment(this.cancelPaymentForm.get('custId').value)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.serviceslist = data.result;
            this.serviceslist = this.serviceslist.map((item) => ({
              ...item,
              displayLabel: `${item.serviceId} -- ${item.paymentAmt} -- ${item.seq}`,
            }));

            if (this.isViewMode == true) {
              const selectedItem = this.serviceslist.filter(
                (ele: any) => ele.seq === Number(this.selectedItem.refNo1)
              );
              console.log(selectedItem);
              this.cancelPaymentForm.patchValue(selectedItem[0]);
              this.cancelPaymentForm
                .get('paymentAmt')
                .setValue(selectedItem[0].paymentAmt);
              this.cancelPaymentForm
                .get('collectedByNameAr')
                .setValue(selectedItem[0].collectedByNameAr);
              this.cancelPaymentForm
                .get('collectedUserNo')
                .setValue(selectedItem[0].collectedUserNo);
            }
          }
        });
    }
  }
  getSinglePayment(event: any) {
    const selectedItem = this.serviceslist.filter((ele: any) => ele.seq === event.value);
    console.log(selectedItem[0]);
    this.cancelPaymentForm.patchValue(selectedItem[0]);
  }

  parseDate(dateString: string): Date | null {
    const [day, month, year] = dateString.split('/').map(Number);
    if (!day || !month || !year) {
      return null;
    }
    return new Date(year, month - 1, day); // month is 0-based in JavaScript Date
  }

  async handleFileUpload(event: { event: Event; index: number }) {
    const file = (event.event.target as HTMLInputElement).files[0];
    if (file.type !== 'application/pdf') {
      this.getAlertToaster().showToastWarn('', 'برجاء تحميل ملف pdf');
      return;
    }
    const maxUploadSizeInMb = ApplicationSettingsService.appSettings.maxUploadFileSize;
    const maxUploadSize = maxUploadSizeInMb * 1024 * 1024;
    if (file.size >= maxUploadSize) {
      this.getAlertToaster().showToastWarn(
        '',
        `برجاء تحميل ملف أصغر من ${maxUploadSizeInMb} ميجابايت.`
      );
      return;
    }
    const control = (this.cancelPaymentForm.get('documents') as FormArray).at(
      event.index
    );
    let filebase64 = await ImageUtil.convertBlobToBase64(file);
    control.patchValue({
      fileContentType: file.type,
      fileName: file.name,
      fileContent: filebase64,
    });
  }
  downloadServiceDocument(file: any) {
    this.branchesRequestsService
      .downloadDocumentFiles(file.seq)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.saveFileAs(
            ImageUtil.base64ToBlob(data.result, 'application/pdf'),
            'file.pdf'
          );
        }
      });
  }

  save() {
    console.log(this.cancelPaymentForm.value);
    if (this.cancelPaymentForm.invalid) {
      this.cancelPaymentForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const formValues = this.cancelPaymentForm.getRawValue();
      const branchRequest: BranchRequest = {
        prodType: formValues.prodType,
        rmCode: formValues.rmCode,
        rmType: formValues.rmType,
        custId: formValues.custId,
        serviceId: formValues.serviceId,
        notes: formValues.notes,
        refNo1: formValues.seq,
        refNo2: formValues.refNo2,
        refNo3: formValues.refNo3,
        refDate: formValues.refDate,
        documents: formValues.documents,
      };

      this.branchesRequestsService
        .saveFundRm(branchRequest)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.status == FusionHttpStatus.STATUS_SUCCESS) {
            this.closeDialog();
          }
        });
    }
  }
  confirm() {
    if (this.cancelPaymentForm.invalid) {
      this.cancelPaymentForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const payload = {
        rmCode: this.selectedItem.rmCode,
        notes: this.cancelPaymentForm.get('notes').value,
      };

      this.branchesRequestsService
        .confirmFundRm(payload)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.closeDialog();
        });
    }
  }

  reject() {
    if (this.cancelPaymentForm.invalid) {
      this.cancelPaymentForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const payload = {
        rmCode: this.selectedItem.rmCode,
        notes: this.cancelPaymentForm.get('notes').value,
      };

      this.branchesRequestsService
        .rejectFundRm(payload)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.closeDialog();
        });
    }
  }
  closeDialog() {
    window.history.back();
  }
}
