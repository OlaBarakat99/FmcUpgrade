import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormArray, FormGroup, UntypedFormArray, Validators } from '@angular/forms';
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
import { BranchRequest } from './transaction-on-funding-request.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { ImageUtil } from '@microSharedLib/shared/utils/ImageUtil';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { ApplicationSettingsService } from '@microSharedLib/services/application-settings.service';
@Component({
    selector: 'micro-finance-transaction-on-funding-request',
    templateUrl: './transaction-on-funding-request.component.html',
    styleUrls: ['./transaction-on-funding-request.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class TransactionOnFundingRequestComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  currentSession!: any;
  controlsForTab1: basicUiControlsModel[];
  transactionFundingRequestForm: FormGroup;
  lookuparraylist: basicUiLookupModel = {};
  functionsObj: basicUiFunctionModel = {};
  files: any = [];
  isViewMode = false;
  selectedItem!: any;

  constructor(
    injector: Injector,
    private authService: AuthService,
    private branchesRequestsService: BranchesRequestsService,
    private lookupService: ApplicationLookupsService,
    private fundingRequestService: FundingRequestService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.TRANSACTIONFUNDING-PAGE.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAllLookUps();
    this.populateFunctionObj();
    this.getAppLanguage();
    this.currentSession = this.authService.getSession();
    this.createTransactionFundingRequestForm();
    this.getParamsOnStart();
    this.transactionFundingRequestForm.controls['rmType'].valueChanges
      .pipe(untilDestroyed(this))
      .subscribe((res) => {
        this.getByCustIdNo();
      });
  }
  getParamsOnStart() {
    const files = history?.state?.data;
    if (files) {
      this.transactionFundingRequestForm.patchValue(files);
      this.transactionFundingRequestForm
        .get('rmType')
        .patchValue(this.transactionFundingRequestForm.get('rmType').value.toString());

      this.files = files.documents;
      this.selectedItem = files;
    }

    this.getActivatedRoute()
      .params.pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data['mode']) {
          this.isViewMode = true;
          this.transactionFundingRequestForm.disable({ emitEvent: true });
          this.getOneFundService();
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
  }
  getAllLookUps() {
    this.lookupService
      .getAllProductTypes()
      .pipe(untilDestroyed(this))
      .subscribe((res) => {
        this.lookuparraylist['prodType'] = res.result;
        console.log(res.result);
      });
    this.lookupService
      .getRM_TYPE()
      .pipe(untilDestroyed(this))
      .subscribe((res) => {
        this.lookuparraylist['RMTYPE'] = res.result;
        console.log(res.result);
      });
  }
  createTransactionFundingRequestForm() {
    this.transactionFundingRequestForm = this.getFormBuilder.group({
      userName: [null],
      branchName: [null],
      rmCode: [{ value: null, disabled: true }, []],
      rmType: [null, [Validators.required]],
      prodType: [null, [Validators.required]],
      custId: [null, [Validators.required, CustomValidation.isValidNationalId]],
      serviceId: [null, [Validators.required]],
      custName: [{ value: null, disabled: true }, []],
      srvStatusName: [{ value: null, disabled: true }, []],
      balValue: [{ value: null, disabled: true }, []],
      debtDues: [{ value: null, disabled: true }, []],
      totalDebts: [{ value: null, disabled: true }, []],
      earlyPaymentRequired: [{ value: null, disabled: true }, []],
      earlyKstIntPayed: [{ value: null, disabled: true }, []],
      earlyIntAmt: [{ value: null, disabled: true }, []],
      remNoOfKst: [{ value: null, disabled: true }, []],
      notes: [null, []],
      refNo1: [null, []],
      refNo2: [null, []],
      refNo3: [null, []],
      refDate: [null, []],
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
    const rmType = this.transactionFundingRequestForm.controls['rmType'].value;
    const custId = this.transactionFundingRequestForm.controls['custId'].value;
    if (!custId || !rmType) return;
    if (rmType == 3) {
      const payload = {
        brcode: this.currentSession.brCode,
        fromIssueDate: this.currentSession.appDate,
        toIssueDate: this.currentSession.appDate,
        status: 20,
        custIdno: custId,
      };
      this.fundingRequestService
        .findCancelService(payload)
        .pipe()
        .subscribe((res) => {
          const arrayList = res.result.map((res: any) => {
            return {
              serviceId: res.serviceId,
              nameAr: res.serviceId,
              nameEn: res.serviceId,
              activityDesc: res.serviceId,
            };
          });
          this.lookuparraylist['serviceList'] = arrayList;
        });
    } else if (rmType == 4) {
      this.fundingRequestService
        .findCancelClosedService(custId)
        .pipe()
        .subscribe((res) => {
          const arrayList = res.result.map((res: any) => {
            return {
              serviceId: res.serviceId,
              nameAr: res.serviceId,
              nameEn: res.serviceId,
              activityDesc: res.serviceId,
            };
          });
          this.lookuparraylist['serviceList'] = arrayList;
        });
    } else {
      this.branchesRequestsService
        .getByCustIdNo(custId)
        .pipe()
        .subscribe((res) => {
          const arrayList = res.result.map((res: any) => {
            return {
              serviceId: res.serviceId,
              nameAr: res.serviceId,
              nameEn: res.serviceId,
              activityDesc: res.serviceId,
            };
          });
          this.lookuparraylist['serviceList'] = arrayList;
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
        id: 'rmType',
        translationKey: 'RMTYPE-ITEM',
        formControlName: 'rmType',
        dataType: 'text',
        controlType: controlTypeEnum.DropDown,
        validationErrorList: ['required'],
        styleWidth: '4',
        optionList: 'RMTYPE',
        optionValue: 'codeId',
      },
      {
        id: 'prodType',
        translationKey: 'PRODTYPE-ITEM',
        formControlName: 'prodType',
        dataType: 'text',
        controlType: controlTypeEnum.DropDown,
        validationErrorList: ['required'],
        styleWidth: '4',
        optionList: 'prodType',
        optionValue: 'prodType',
        condition: this.isViewMode ? false : true,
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
        id: 'serviceId',
        translationKey: 'SERVICEID-ITEM',
        formControlName: 'serviceId',
        dataType: 'number',
        controlType: this.isViewMode ? controlTypeEnum.Input : controlTypeEnum.DropDown,
        validationErrorList: ['required'],
        styleWidth: '4',
        optionList: 'serviceList',
        optionValue: 'serviceId',
        functionName: 'getOneFundService',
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
        id: 'srvStatusName',
        translationKey: 'SRVSTATUSNAME-ITEM',
        formControlName: 'srvStatusName',
        dataType: 'text',
        controlType: controlTypeEnum.Input,
        validationErrorList: [],
        styleWidth: '4',
      },
      {
        id: 'balValue',
        translationKey: 'BALVALUE-ITEM',
        formControlName: 'balValue',
        dataType: 'number',
        controlType: controlTypeEnum.Input,
        validationErrorList: [],
        styleWidth: '4',
      },
      {
        id: 'debtDues',
        translationKey: 'DEBTDUES-ITEM',
        formControlName: 'debtDues',
        dataType: 'number',
        controlType: controlTypeEnum.Input,
        validationErrorList: [],
        styleWidth: '4',
      },
      {
        id: 'totalDebts',
        translationKey: 'TOTALDEBTS-ITEM',
        formControlName: 'totalDebts',
        dataType: 'number',
        controlType: controlTypeEnum.Input,
        validationErrorList: [],
        styleWidth: '4',
      },
      {
        id: 'earlyPaymentRequired',
        translationKey: 'EARLYPAYMENTREQUIRED-ITEM',
        formControlName: 'earlyPaymentRequired',
        dataType: 'number',
        controlType: controlTypeEnum.Input,
        validationErrorList: [],
        styleWidth: '4',
      },
      {
        id: 'earlyKstIntPayed',
        translationKey: 'EARLYKSTINTPAYED-ITEM',
        formControlName: 'earlyKstIntPayed',
        dataType: 'number',
        controlType: controlTypeEnum.Input,
        validationErrorList: ['required'],
        styleWidth: '4',
      },
      {
        id: 'earlyIntAmt',
        translationKey: 'EARLYINTAMT-ITEM',
        formControlName: 'earlyIntAmt',
        dataType: 'number',
        controlType: controlTypeEnum.Input,
        validationErrorList: ['required'],
        styleWidth: '4',
      },
      {
        id: 'remNoOfKst',
        translationKey: 'REMNOOFKST-ITEM',
        formControlName: 'remNoOfKst',
        dataType: 'number',
        controlType: controlTypeEnum.Input,
        validationErrorList: ['required'],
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
    this.functionsObj['getByCustIdNo'] = () => {
      this.getByCustIdNo();
    };
    this.functionsObj['getOneFundService'] = () => {
      this.getOneFundService();
    };
  }
  // For View Mode
  confirm() {
    const payload = {
      notes: this.selectedItem.notes,
      rmCode: this.selectedItem.rmCode,
    };

    this.branchesRequestsService
      .confirmFundRm(payload)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.closeDialog();
        } else {
          this.closeDialog();
        }
      });
  }
  reject() {
    const payload = {
      notes: this.selectedItem.notes,
      rmCode: this.selectedItem.rmCode,
    };

    this.branchesRequestsService
      .rejectFundRm(payload)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.closeDialog();
        } else {
          this.closeDialog();
        }
      });
  }
  getOneFundService() {
    const serviceId = this.transactionFundingRequestForm.controls['serviceId'].value;

    this.fundingRequestService
      .getOneFundService(serviceId)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.transactionFundingRequestForm.patchValue(data.result);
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
}
