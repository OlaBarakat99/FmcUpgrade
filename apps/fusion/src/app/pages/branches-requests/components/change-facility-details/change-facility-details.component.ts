import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { AuthService } from '@microSharedLib/services/auth.service';
import { FormArray, FormGroup, Validators } from '@angular/forms';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { ImageUtil } from '@microSharedLib/shared/utils/ImageUtil';
import { BranchesRequestsService } from '@microSharedLib/services/branches-requests.service';
import { BranchRequest } from './facility-details';
import { ApplicationSettingsService } from '@microSharedLib/services/application-settings.service';

@Component({
    selector: 'micro-finance-change-facility-details',
    templateUrl: './change-facility-details.component.html',
    styleUrls: ['./change-facility-details.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class ChangeFacilityDetailsComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  currentSession!: any;
  facilityForm!: FormGroup;
  serviceslist = [];
  refNoList = [];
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
    this.messageTranslationPrefix = 'PAGES.FACILTY-DETAILS-PAGE.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.currentSession = this.authService.getSession();
    this.getAllRefNo();
    this.createfacilityForm();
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
            console.log(this.selectedItem);
            console.log(this.files);
            this.facilityForm.get('rmCode').setValue(this.selectedItem.rmCode);
            this.facilityForm.get('custId').setValue(this.selectedItem.custId);
            this.getCustomerIdViewMode();
            this.facilityForm.get('serviceId').setValue(this.selectedItem.serviceId);
            this.facilityForm.get('custName').setValue(this.selectedItem.custName);
            this.facilityForm.get('refNo1').setValue(this.selectedItem.refNo1);
            this.facilityForm.get('refNote1').setValue(this.selectedItem.refNote1);
            this.facilityForm.get('branchName').setValue(this.selectedItem.branchName);
            this.facilityForm.get('userName').setValue(this.selectedItem.userName);
            this.facilityForm.disable({ emitEvent: true });
            this.facilityForm.get('notes').enable();
            this.facilityForm.get('notes').setValidators([Validators.required]);
          }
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
  getAllRefNo() {
    this.fundingRequestService
      .getRefNo()
      .pipe(untilDestroyed(this))
      .subscribe((res: any) => {
        this.refNoList = res.result;
      });
  }

  createfacilityForm() {
    this.facilityForm = this.getFormBuilder.group({
      rmCode: [{ value: null, disabled: true }, []],
      custId: [null, [Validators.required, CustomValidation.isValidNationalId]],
      serviceId: [null, [Validators.required]],
      custName: [{ value: null, disabled: true }, []],
      orgName: [{ value: null, disabled: true }, []],
      orgAdd: [{ value: null, disabled: true }, []],
      orgDescr: [{ value: null, disabled: true }, []],
      refNo1: [null, [Validators.required]],
      refNote1: [null, [Validators.required, CustomValidation.startWithSpace, CustomValidation.startWithSpecialCharacter]],
      notes: [null],
      prodType: [1, []],
      rmType: [23, []],
      userName: [null],
      branchName: [null],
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
    return this.facilityForm.get('documents') as FormArray;
  }
  getCustomerIdViewMode() {
    this.fundingRequestService
      .getCustomerInformation(this.facilityForm.get('custId').value)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.serviceslist = data.result;
          this.getSinglePaymentOnInit(this.facilityForm.get('serviceId').value);
        }
      });
  }
  getCustomerId() {
    if (this.facilityForm.get('custId').valid) {
      this.fundingRequestService
        .getCustomerInformation(this.facilityForm.get('custId').value)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.serviceslist = data.result;
          }
        });
    }
  }

  getSinglePayment(event: any) {
    const selectedItem = this.serviceslist.filter(
      (ele: any) => ele.serviceId === event.value
    );
    this.facilityForm.get('custName').setValue(selectedItem[0].custName);
    this.facilityForm.get('orgName').setValue(selectedItem[0].orgName);
    this.facilityForm.get('orgAdd').setValue(selectedItem[0].orgAdd);
    this.facilityForm.get('orgDescr').setValue(selectedItem[0].orgDescr);
  }

  getSinglePaymentOnInit(id: any) {
    const selectedItem = this.serviceslist.filter((ele: any) => ele.serviceId === id);
    this.facilityForm.get('orgName').setValue(selectedItem[0].orgName);
    this.facilityForm.get('orgAdd').setValue(selectedItem[0].orgAdd);
    this.facilityForm.get('orgDescr').setValue(selectedItem[0].orgDescr);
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
    const control = (this.facilityForm.get('documents') as FormArray).at(event.index);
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
    console.log(this.facilityForm.value);
    if (this.facilityForm.invalid) {
      this.facilityForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const formValues = this.facilityForm.getRawValue();
      const branchRequest: BranchRequest = {
        prodType: formValues.prodType,
        rmCode: formValues.rmCode,
        rmType: formValues.rmType,
        custId: formValues.custId,
        serviceId: formValues.serviceId,
        refNote1: formValues.refNote1,
        refNo1: formValues.refNo1,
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
    if (this.facilityForm.invalid) {
      this.facilityForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const payload = {
        rmCode: this.selectedItem.rmCode,
        notes: this.facilityForm.get('notes').value,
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
    if (this.facilityForm.invalid) {
      this.facilityForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const payload = {
        rmCode: this.selectedItem.rmCode,
        notes: this.facilityForm.get('notes').value,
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
