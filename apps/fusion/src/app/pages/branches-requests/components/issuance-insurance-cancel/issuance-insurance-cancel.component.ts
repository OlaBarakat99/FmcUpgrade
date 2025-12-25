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
import { BranchRequest } from './issuabce-insurance';
import { ApplicationSettingsService } from '@microSharedLib/services/application-settings.service';

@Component({
    selector: 'micro-finance-issuance-insurance-cancel',
    templateUrl: './issuance-insurance-cancel.component.html',
    styleUrls: ['./issuance-insurance-cancel.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class IssuanceInsuranceCancelComponent extends FusionBase implements OnInit {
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
    this.messageTranslationPrefix = 'PAGES.RM-CUSTOMER-CANCELINSURANCE-PAGE.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.currentSession = this.authService.getSession();
    this.createCancelPaymentRequestForm();
    this.getParamsOnStart();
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
            this.getCustomerId();
          }
          this.cancelPaymentForm.disable({ emitEvent: true });
        } else {
          this.isViewMode = false;
        }
      });
  }

  createCancelPaymentRequestForm() {
    this.cancelPaymentForm = this.getFormBuilder.group({
      prodType: [1, []],
      rmCode: [{ value: null, disabled: true }, []],
      rmType: [24, []],
      custId: [null, [Validators.required, CustomValidation.isValidNationalId]],
      serviceId: [null, [Validators.required]],
      notes: [null, []],
      refNo1: [null, []],
      refDate: [this.currentSession.appDate, [Validators.required]],
      userName: [null],
      branchName: [null],
      custName: [{ value: null, disabled: true }],
      nameAr: [{ value: null, disabled: true }],
      totalInsAmount: [{ value: null, disabled: true }],
      noOfDocs: [{ value: null, disabled: true }],
      custAddress: [{ value: null, disabled: true }],
      custMobileNo: [{ value: null, disabled: true }],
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
    let custId = this.cancelPaymentForm.get('custId').value;
    if (this.cancelPaymentForm.get('custId').valid) {
      this.branchesRequestsService
        .getQueryInsuranceRM(String(custId))
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.serviceslist = data.result;
            if (this.isViewMode == true) {
              const filterdItem = this.serviceslist.filter(
                (ele: any) => ele.serviceId === this.selectedItem.serviceId
              );
              this.cancelPaymentForm.get('service').setValue(filterdItem[0].serviceId);
              this.cancelPaymentForm.get('nameAr').setValue(filterdItem[0].nameAr);
              this.cancelPaymentForm
                .get('totalInsAmount')
                .setValue(
                  Number(filterdItem[0].totalInsAmount) +
                    Number(filterdItem[0].totalInsRev)
                );
              this.cancelPaymentForm.get('noOfDocs').setValue(filterdItem[0].noOfDocs);
              this.cancelPaymentForm
                .get('custAddress')
                .setValue(filterdItem[0].custAddress);
              this.cancelPaymentForm
                .get('custMobileNo')
                .setValue(filterdItem[0].custMobileNo);
            }
          }
        });
    } else {
      custId = this.cancelPaymentForm.get('custId').value;
      this.cancelPaymentForm.reset();
    }
  }
  getSingleInsurance(event: any) {
    const selectedItem = this.serviceslist.filter(
      (ele: any) => ele.serviceId === event.value
    );
    this.cancelPaymentForm.patchValue(selectedItem[0]);
    this.cancelPaymentForm
      .get('totalInsAmount')
      .setValue(
        Number(selectedItem[0].totalInsAmount) + Number(selectedItem[0].totalInsRev)
      );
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
        refNote1: formValues.custName,
        custId: formValues.custId,
        serviceId: formValues.serviceId,
        notes: formValues.notes,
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
      const formValues = this.cancelPaymentForm.getRawValue();

      const payload = {
        notes: this.selectedItem.notes,
        rmCode: this.selectedItem.rmCode,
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
      const formValues = this.cancelPaymentForm.getRawValue();

      const payload = {
        notes: this.selectedItem.notes,
        rmCode: this.selectedItem.rmCode,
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
