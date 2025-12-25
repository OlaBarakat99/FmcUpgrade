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
import { BranchRequest } from './dead-customer-proof.interface';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { ImageUtil } from '@microSharedLib/shared/utils/ImageUtil';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { ApplicationSettingsService } from '@microSharedLib/services/application-settings.service';
@Component({
    selector: 'micro-finance-dead-customer-proof',
    templateUrl: './dead-customer-proof.component.html',
    styleUrls: ['./dead-customer-proof.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class DeadCustomerProofComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  currentSession!: any;
  controlsForTab1: basicUiControlsModel[];
  transactionFundingRequestForm: FormGroup;
  // lookuparraylist: basicUiLookupModel;
  functionsObj: basicUiFunctionModel = {};
  isViewMode = false;
  files: any = [];
  selectedItem!: any;
  lookuparraylist: basicUiLookupModel = {
    customerStatus: [],
  };
  constructor(
    injector: Injector,
    private serviceQuery: EndOfDayService,
    private dialogRef: DynamicDialogRef,
    private authService: AuthService,
    private branchesRequestsService: BranchesRequestsService,
    private fundingRequestService: FundingRequestService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.DEAD-CUSTOMER-PROOF-PAGE.MESSAGES.';
  }

  ngOnInit(): void {
    this.currentSession = this.authService.getSession();
    this.getAllLookUps();
    this.populateFunctionObj();
    this.getAppLanguage();
    this.createTransactionFundingRequestForm();
    this.getParamsOnStart();
    this.controlStateToggle();
  }
  controlStateToggle() {
    const controlStates = {
      userName: true,
      branchName: true,
      loCodeName: true,
      serviceId: true,
      issueDate: true,
      lateKstDate: true,
      nextPremiumDate: true,
      customerCrBalance: true,
      offloadingBanknoName: true,
      prodType: false,
      rmType: false,
      rmCode: true,
      custId: false,
      custName: true,
      notes: false,
      refNo1: false,
      refNo2: false,
      refNo3: false,
      refDate: false,
      refDate2: false,
      refNote1: false,
      refNote2: false,
      refNote3: false,
    };
    if (!this.isViewMode) {
      this.transactionFundingRequestForm.disable();
      this.transactionFundingRequestForm.get('custId').enable();
      this.transactionFundingRequestForm.get('documents').enable();
    } else {
      this.transactionFundingRequestForm.enable();
      this.transactionFundingRequestForm.get('custId').disable();
      this.transactionFundingRequestForm.get('documents').disable();
      // Reapply the disabled state based on the initial states
      Object.keys(controlStates).forEach((control) => {
        if (controlStates[control]) {
          this.transactionFundingRequestForm.get(control)?.disable();
        }
      });
    }
  }
  getParamsOnStart() {
    this.getActivatedRoute()
      .params.pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data['mode']) {
          this.isViewMode = true;
          console.log(history);
          const item = history?.state?.data;
          if (item) {
            console.log(item);
            this.transactionFundingRequestForm.patchValue(item);

            this.transactionFundingRequestForm.controls['refDate'].setValue(
              item.refDate1
            );
            this.transactionFundingRequestForm.controls['refNo1'].setValue(
              Number(item.refNo1)
            );
            this.transactionFundingRequestForm.controls['refNote1'].setValue(
              item.refNote1
            );
            this.transactionFundingRequestForm.controls['refNote2'].setValue(
              item.refNote2
            );
            this.transactionFundingRequestForm.controls['refNote3'].setValue(
              item.refNote3
            );
            this.files = item.documents;
            this.selectedItem = item;
            this.fundingRequestService
              .getCustomerInformation(
                this.transactionFundingRequestForm.controls['custId'].value
              )
              .pipe()
              .subscribe((res) => {
                this.transactionFundingRequestForm.patchValue(res.result[0]);
              });
          }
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
    // this.controlsPopulate();
  }
  getAllLookUps() {
    this.lookuparraylist['customerStatus'] = [
      { id: null, nameAr: 'حالة العميل' },
      { id: 1, nameAr: 'مستدات كاملة' },
      { id: 2, nameAr: 'غير كاملة' },
    ];
  }
  createTransactionFundingRequestForm() {
    this.transactionFundingRequestForm = this.getFormBuilder.group({
      userName: [{ value: null, disabled: true }, []],
      branchName: [{ value: null, disabled: true }],
      loCodeName: [{ value: null, disabled: true }],
      serviceId: [{ value: null, disabled: true }],
      issueDate: [{ value: null, disabled: true }],
      lateKstDate: [{ value: null, disabled: true }],
      nextPremiumDate: [{ value: null, disabled: true }],
      customerCrBalance: [{ value: null, disabled: true }],
      offloadingBanknoName: [{ value: null, disabled: true }],
      prodType: [1, []],
      rmType: [21, []],
      rmCode: [{ value: null, disabled: true }, []],
      custId: [null, [Validators.required, CustomValidation.isValidNationalId]],
      custName: [{ value: null, disabled: true }, []],
      notes: [null, []],
      refNo1: [null, [Validators.required]],
      refNo2: [null, []],
      refNo3: [null, []],
      refDate: [null, [Validators.required]],
      refDate2: [null, [Validators.required]],
      refNote1: [null, [Validators.required, CustomValidation.startWithSpace, CustomValidation.isArabicOnly]],
      refNote2: [null, [Validators.required, CustomValidation.startWithSpace, CustomValidation.isArabicOnly]],
      refNote3: [null, [Validators.required, CustomValidation.startWithSpace, CustomValidation.isArabicOnly]],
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
  getCustNameById() {
    const custId = this.transactionFundingRequestForm.controls['custId'].value;
    if (!custId) return;
    if (this.transactionFundingRequestForm.controls['custId'].valid) {
      this.fundingRequestService
        .getCustomerInformation(custId)
        .pipe()
        .subscribe((res) => {
          const customerInfo = res.result[0];
          this.transactionFundingRequestForm.patchValue(res.result[0]);
        });
    }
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
    const control = (this.transactionFundingRequestForm.get('documents') as FormArray).at(
      event.index
    );
    let filebase64 = await ImageUtil.convertBlobToBase64(file);
    control.patchValue({
      fileContentType: file.type,
      fileName: file.name,
      fileContent: filebase64,
    });
  }
  closeDialog() {
    if (!this.isViewMode) this.getRouter().navigate(['/branch-rm/Rm-Makers']);
    else this.getRouter().navigate(['/branch-rm/Rm-Checkers']);
  }

  save() {
    if (this.transactionFundingRequestForm.invalid) {
      this.transactionFundingRequestForm.markAllAsTouched();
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
        refNo1: formValues.refNo1,
        refNo2: formValues.refNo2,
        refNo3: formValues.refNo3,
        refDate: formValues.refDate,
        refDate2: formValues.refDate2,
        refDate3: formValues.refDate3,
        refNote1: formValues.refNote1,
        refNote2: formValues.refNote2,
        refNote3: formValues.refNote3,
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
        functionName: 'getCustNameById',
      },
      {
        id: 'custName',
        translationKey: 'CUSTNAME-ITEM',
        formControlName: 'custName',
        dataType: 'text',
        controlType: controlTypeEnum.Input,
        validationErrorList: [],
        styleWidth: '4',
      },
      {
        id: 'branchName',
        translationKey: 'BRANCH-ITEM',
        formControlName: 'branchName',
        dataType: 'text',
        controlType: controlTypeEnum.Input,
        validationErrorList: [],
        styleWidth: '4',
      },
      {
        id: 'serviceId',
        translationKey: 'SERVICE-CODE-ITEM',
        formControlName: 'serviceId',
        dataType: 'text',
        controlType: controlTypeEnum.Input,
        validationErrorList: [],
        styleWidth: '4',
      },
      {
        id: 'loCodeName',
        translationKey: 'LOAN-OFFICER-NAME',
        formControlName: 'loCodeName',
        dataType: 'text',
        controlType: controlTypeEnum.Input,
        validationErrorList: [],
        styleWidth: '4',
      },
      {
        id: 'issueDate',
        translationKey: 'ISSUEDATE-ITEM',
        formControlName: 'issueDate',
        dataType: 'text',
        controlType: controlTypeEnum.Input,
        validationErrorList: [],
        styleWidth: '4',
      },
      {
        id: 'lateKstDate',
        translationKey: 'LATEKSTDATE-ITEM',
        formControlName: 'lateKstDate',
        dataType: 'text',
        controlType: controlTypeEnum.Input,
        validationErrorList: [],
        styleWidth: '4',
      },
      {
        id: 'nextPremiumDate',
        translationKey: 'KST-DATE-TEXT',
        formControlName: 'nextPremiumDate',
        dataType: 'text',
        controlType: controlTypeEnum.Input,
        validationErrorList: [],
        styleWidth: '4',
      },
      {
        id: 'customerCrBalance',
        translationKey: 'CUSTOMERCRBALANCE-ITEM',
        formControlName: 'customerCrBalance',
        dataType: 'text',
        controlType: controlTypeEnum.Input,
        validationErrorList: [],
        styleWidth: '4',
      },
      {
        id: 'offloadingBanknoName',
        translationKey: 'OFFLOADING-BANK-ITEM',
        formControlName: 'offloadingBanknoName',
        dataType: 'text',
        controlType: controlTypeEnum.Input,
        validationErrorList: [],
        styleWidth: '4',
      },
      {
        id: 'refDate',
        translationKey: 'REF-DATE-ITEM',
        formControlName: 'refDate',
        dataType: 'number',
        controlType: controlTypeEnum.Date,
        validationErrorList: ['required'],
        styleWidth: '4',
        maxDate: this.parseDate(this.currentSession.appDate),
      },
      {
        id: 'refDate2',
        translationKey: 'REF-KNOW-DATE-ITEM',
        formControlName: 'refDate2',
        dataType: 'number',
        controlType: controlTypeEnum.Date,
        validationErrorList: ['required'],
        styleWidth: '4',
        maxDate: this.parseDate(this.currentSession.appDate),
      },
      {
        id: 'refNo1',
        translationKey: 'REF-CUT-STATUS-ITEM',
        formControlName: 'refNo1',
        dataType: 'text',
        controlType: controlTypeEnum.DropDown,
        validationErrorList: ['required'],
        styleWidth: '4',
        optionList: 'customerStatus',
        optionValue: 'id',
      },
      {
        id: 'refNote2',
        translationKey: 'REF-CUT-DEAD-ITEM',
        formControlName: 'refNote2',
        dataType: 'text',
        controlType: controlTypeEnum.Input,
        validationErrorList: ['required', 'startWithSpace','notArabic'],
        styleWidth: '4',
      },
      {
        id: 'refNote1',
        translationKey: 'NOTES-ITEM',
        formControlName: 'refNote1',
        dataType: 'text',
        controlType: controlTypeEnum.Input,
        validationErrorList: ['required', 'startWithSpace','notArabic'],
        styleWidth: '4',
      },
      {
        id: 'refNote3',
        translationKey: 'REF-STATUS-ITEM',
        formControlName: 'refNote3',
        dataType: 'text',
        controlType: controlTypeEnum.Input,
        validationErrorList: ['required', 'startWithSpace','notArabic'],
        styleWidth: '4',
      },
    ];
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
    this.functionsObj['getCustNameById'] = () => {
      this.getCustNameById();
    };
  }

  parseDate(dateString: string): Date | null {
    const [day, month, year] = dateString.split('/').map(Number);
    if (!day || !month || !year) {
      return null;
    }
    return new Date(year, month - 1, day); // month is 0-based in JavaScript Date
  }
  // For view Mode
  confirm() {
    if (this.transactionFundingRequestForm.invalid) {
      this.transactionFundingRequestForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Please fill required fields');
      return;
    }

    const formValues = this.transactionFundingRequestForm.getRawValue();
    const branchRequest: BranchRequest = this.buildBranchRequest(formValues);

    this.branchesRequestsService
      .saveFundRm(branchRequest)
      .pipe(untilDestroyed(this))
      .subscribe(() => this.confirmFundRm());
  }
  temporarySave(){
    if (this.transactionFundingRequestForm.invalid) {
      this.transactionFundingRequestForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Please fill required fields');
      return;
    }

    const formValues = this.transactionFundingRequestForm.getRawValue();
    const branchRequest: BranchRequest = this.buildBranchRequest(formValues);

    this.branchesRequestsService
      .saveFundRm(branchRequest)
      .pipe(untilDestroyed(this))
      .subscribe(() => this.closeDialog());
  }

  private buildBranchRequest(formValues: any): BranchRequest {
    return {
      prodType: formValues.prodType,
      rmCode: formValues.rmCode,
      rmType: formValues.rmType,
      custId: formValues.custId,
      serviceId: formValues.serviceId,
      notes: formValues.notes,
      refNo1: formValues.refNo1,
      refNo2: formValues.refNo2,
      refNo3: formValues.refNo3,
      refDate: formValues.refDate,
      refDate2: formValues.refDate2,
      refDate3: formValues.refDate3,
      refNote1: formValues.refNote1,
      refNote2: formValues.refNote2,
      refNote3: formValues.refNote3,
      documents: formValues.documents,
    };
  }

  private confirmFundRm() {
    const payload = {
      rmCode: this.selectedItem.rmCode,
      notes: this.selectedItem.notes,
    };

    this.branchesRequestsService
      .confirmFundRm(payload)
      .pipe(untilDestroyed(this))
      .subscribe(() => this.closeDialog());
  }

  reject() {
    const formValues = this.transactionFundingRequestForm.getRawValue();

    const payload = {
      rmCode: this.selectedItem.rmCode,
      notes: this.selectedItem.notes,
    };

    this.branchesRequestsService
      .rejectFundRm(payload)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.closeDialog();
      });
  }
  downloadServiceDocument(file: any) {
    this.branchesRequestsService
      .downloadDocumentFiles(file.seq)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        console.log(data);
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
