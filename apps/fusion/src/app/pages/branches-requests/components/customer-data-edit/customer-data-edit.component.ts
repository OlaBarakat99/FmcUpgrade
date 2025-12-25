import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormArray, FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { AuthService } from '@microSharedLib/services/auth.service';
import { BranchesRequestsService } from '@microSharedLib/services/branches-requests.service';
import { EndOfDayService } from '@microSharedLib/services/end-of-day.service';
import {
  basicUiControlsModel,
  basicUiFunctionModel,
  basicUiLookupModel,
  controlTypeEnum,
} from '@microSharedLib/shared/UI-Components/basic-ui-component/basic-ui.model';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DynamicDialogRef } from 'primeng/dynamicdialog';
import { BranchRequest } from './customer-data-edit.interface';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { ImageUtil } from '@microSharedLib/shared/utils/ImageUtil';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { ApplicationSettingsService } from '@microSharedLib/services/application-settings.service';
@Component({
    selector: 'micro-finance-customer-data-edit',
    templateUrl: './customer-data-edit.component.html',
    styleUrls: ['./customer-data-edit.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class CustomerDataEditComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  currentSession!: any;
  controlsForTab1: basicUiControlsModel[];
  transactionFundingRequestForm: FormGroup;
  lookuparraylist: basicUiLookupModel;
  functionsObj: basicUiFunctionModel = {};
  isViewMode = false;
  files: any = [];
  selectedItem!: any;
  constructor(
    injector: Injector,
    private authService: AuthService,
    private branchesRequestsService: BranchesRequestsService,
    private fundingRequestService: FundingRequestService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.CUSTOMER-DATA-EDIT-PAGE.MESSAGES.';
  }

  ngOnInit(): void {
    this.populateFunctionObj();
    this.getAppLanguage();
    this.currentSession = this.authService.getSession();
    this.createTransactionFundingRequestForm();
    this.getParamsOnStart();
  }
  getParamsOnStart() {
    this.getActivatedRoute()
      .params.pipe(untilDestroyed(this))
      .subscribe((data) => {
        const item = history?.state?.data;
        if (item) {
          console.log(item);
          this.transactionFundingRequestForm.patchValue(item);
          this.files = item.documents;
          this.selectedItem = item;
          this.getByCustIdNo();
        }
        if (data['mode']) {
          this.isViewMode = true;
          this.transactionFundingRequestForm.disable({ emitEvent: true });
        } else {
          this.isViewMode = false;
        }
        this.controlsPopulate();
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
    this.controlsPopulate();
  }
  createTransactionFundingRequestForm() {
    this.transactionFundingRequestForm = this.getFormBuilder.group({
      userName: [null],
      branchName: [null],
      rmCode: [{ value: null, disabled: true }, [Validators.required]],
      rmType: [20, [Validators.required]],
      custId: [null, [Validators.required, CustomValidation.isValidNationalId]],
      serviceId: [null, []],
      fullname: [{ value: null, disabled: true }, []],
      notes: [null, []],
      refNote1: [null, [Validators.required, CustomValidation.startWith01Validator]],
      refNote2: [null, [CustomValidation.startWith01Validator]],
      refNote3: [null, [CustomValidation.isEmail]],
      refNo1Old: [{ value: null, disabled: true }, []],
      refNo2Old: [{ value: null, disabled: true }, []],
      refNo3Old: [{ value: null, disabled: true }, []],
      refDate: [null, []],
      prodType: [1, []],
      documents: this.getFormBuilder.array([
        this.getFormBuilder.group({
          fileContent: [null],
          fileContentType: [null],
          fileName: [null],
          notes: [null],
        }),
      ]),
    });
  }
  get documents(): FormArray {
    return this.transactionFundingRequestForm.get('documents') as FormArray;
  }
  getByCustIdNo() {
    const custId = this.transactionFundingRequestForm.controls['custId'].value;
    if (this.transactionFundingRequestForm.controls['custId'].valid) {
      this.fundingRequestService
        .getOneCustomerBasicData(custId)
        .pipe()
        .subscribe((res) => {
          this.transactionFundingRequestForm.controls['fullname'].patchValue(
            res.result.info.fullname
          );
          this.transactionFundingRequestForm.controls['refNo1Old'].patchValue(
            res.result.info.phoneNo1
          );
          this.transactionFundingRequestForm.controls['refNo2Old'].patchValue(
            res.result.info.phoneNo2
          );
          this.transactionFundingRequestForm.controls['refNo3Old'].patchValue(
            res.result.info.email
          );
          this.transactionFundingRequestForm.controls['refNote3'].patchValue(
            res.result.info.email
          );
          if (!this.isViewMode) {
            this.transactionFundingRequestForm.controls['refNote1'].patchValue(
              res.result.info.phoneNo1
            );
            this.transactionFundingRequestForm.controls['refNote2'].patchValue(
              res.result.info.phoneNo2
            );
          }
        });
    }
  }

  closeDialog() {
    if (!this.isViewMode) this.getRouter().navigate(['/branch-rm/Rm-Makers']);
    else this.getRouter().navigate(['/branch-rm/Rm-Checkers']);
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
    console.log(file, 'file');
    const control = (this.transactionFundingRequestForm.get('documents') as FormArray).at(
      event.index
    );
    let filebase64 = await ImageUtil.convertBlobToBase64(file);
    control.patchValue({
      fileContentType: file.type,
      fileName: file.name,
      fileContent: filebase64,
    });
    console.log(this.transactionFundingRequestForm.getRawValue());
  }
  save() {
    if (this.transactionFundingRequestForm.invalid) {
      this.transactionFundingRequestForm.markAllAsTouched();
      console.log(this.transactionFundingRequestForm.value);
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const formValues = this.transactionFundingRequestForm.getRawValue();

      const branchRequest: BranchRequest = {
        prodType: formValues.prodType,
        rmCode: formValues.rmCode,
        rmType: formValues.rmType,
        custId: formValues.custId,
        serviceId: formValues.serviceId,
        notes: formValues.notes,
        refNote1: formValues.refNote1,
        refNote2: formValues.refNote2,
        refNote3: formValues.refNote3,
        refDate: formValues.refDate,
        documents: formValues.documents,
      };
      if (!branchRequest.documents[0].fileName) branchRequest.documents = [];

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
  controlsPopulate() {
    this.controlsForTab1 = [
      {
        id: 'rmCode',
        translationKey: 'RMCODE-ITEM',
        formControlName: 'rmCode',
        dataType: 'number',
        controlType: controlTypeEnum.Input,
        validationErrorList: ['required'],
        styleWidth: '4',
      },
      {
        id: 'custId',
        translationKey: 'CUSTID-ITEM',
        formControlName: 'custId',
        dataType: 'text',
        controlType: controlTypeEnum.Input,
        validationErrorList: ['required', 'notValidNationalId'],
        styleWidth: '4',
        functionName: 'getByCustIdNo',
      },
      {
        id: 'fullname',
        translationKey: 'CUSTNAME-ITEM',
        formControlName: 'fullname',
        dataType: 'text',
        controlType: controlTypeEnum.Input,
        validationErrorList: [],
        styleWidth: '4',
      },
      {
        id: 'refNo1Old',
        translationKey: 'REFNO1-OLD-ITEM',
        formControlName: 'refNo1Old',
        dataType: 'text',
        controlType: controlTypeEnum.Input,
        validationErrorList: [],
        styleWidth: '4',
      },
      {
        id: 'refNo2Old',
        translationKey: 'REFNO2-OLD-ITEM',
        formControlName: 'refNo2Old',
        dataType: 'text',
        controlType: controlTypeEnum.Input,
        validationErrorList: [],
        styleWidth: '4',
      },
      {
        id: 'refNo3Old',
        translationKey: 'REFNO3-OLD-ITEM',
        formControlName: 'refNo3Old',
        dataType: 'text',
        controlType: controlTypeEnum.Input,
        validationErrorList: [],
        styleWidth: '4',
      },
      {
        id: 'refNote1',
        translationKey: 'REFNO1-ITEM',
        formControlName: 'refNote1',
        dataType: 'text',
        controlType: controlTypeEnum.Input,
        validationErrorList: ['required', 'invalidPhoneNumberFormat'],
        styleWidth: '4',
        maxLength: 11,
      },
      {
        id: 'refNote2',
        translationKey: 'REFNO2-ITEM',
        formControlName: 'refNote2',
        dataType: 'text',
        controlType: controlTypeEnum.Input,
        validationErrorList: ['invalidPhoneNumberFormat'],
        styleWidth: '4',
        maxLength: 11,
      },
      {
        id: 'refNote3',
        translationKey: 'REFNO3-ITEM',
        formControlName: 'refNote3',
        dataType: 'email',
        controlType: controlTypeEnum.Input,
        validationErrorList: ['required', 'startWithSpace', 'notEmail'],
        styleWidth: '4',
      },
    ];
    //for view mode

    if (this.isViewMode) {
      this.controlsForTab1.push({
        id: 'userName',
        translationKey: 'USER-NAME-ITEM',
        formControlName: 'userName',
        dataType: 'text',
        controlType: controlTypeEnum.Input,
        validationErrorList: [],
        styleWidth: '4',
      });
      this.controlsForTab1.push({
        id: 'branchName',
        translationKey: 'BRANCH-NAME-ITEM',
        formControlName: 'branchName',
        dataType: 'text',
        controlType: controlTypeEnum.Input,
        validationErrorList: [],
        styleWidth: '4',
      });
    }
  }
  populateFunctionObj() {
    this.functionsObj['getByCustIdNo'] = () => {
      this.getByCustIdNo();
    };
    console.log(this.functionsObj);
  }
  // For View Mode
  confirm() {
    if (this.transactionFundingRequestForm.invalid) {
      this.transactionFundingRequestForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const formValues = this.transactionFundingRequestForm.getRawValue();

      const payload = {
        notes: this.selectedItem.notes,
        rmCode: this.selectedItem.rmCode,
      };

      this.branchesRequestsService
        .confirmFundRm(payload)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.getAlertToaster().showToastSuccess('', 'Confirmed Successfully');
          this.closeDialog();
        });
    }
  }
  reject() {
    if (this.transactionFundingRequestForm.invalid) {
      this.transactionFundingRequestForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const formValues = this.transactionFundingRequestForm.getRawValue();

      const payload = {
        notes: this.selectedItem.notes,
        rmCode: this.selectedItem.rmCode,
      };
      this.branchesRequestsService
        .rejectFundRm(payload)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.getAlertToaster().showToastSuccess('', 'Rejected Successfully');
          this.closeDialog();
        });
    }
  }
  downloadServiceDocument(file: any) {
    this.branchesRequestsService
      .downloadDocumentFiles(file.seq)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.getAlertToaster().showToastSuccess('', 'File Downloaded succefully');
          this.saveFileAs(
            ImageUtil.base64ToBlob(data.result, 'application/pdf'),
            'file.pdf'
          );
        }
      });
  }
}
