import { Component, Injector, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { OrganizationModel } from '@microSharedLib/core/models/interfaace/Entity/OrganizationModel.interface';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as moment from 'moment';
import { MenuItem } from 'primeng/api';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { Menu } from 'primeng/menu';
import { Table } from 'primeng/table';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { AuthService } from '@microSharedLib/services/auth.service';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { EndOfDayService } from '@microSharedLib/services/end-of-day.service';
import { FinanceService } from '@microSharedLib/services/finance.service';
import {
  basicUiControlsModel,
  basicUiFunctionModel,
  basicUiLookupModel,
  controlTypeEnum,
} from '@microSharedLib/shared/UI-Components/basic-ui-component/basic-ui.model';
import { CifService } from '@microSharedLib/services/cif.service';
import { ImageUtil } from '@microSharedLib/shared/utils/ImageUtil';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';

@Component({
    selector: 'micro-cancel-clearance-branch-printing',
    templateUrl: './clearance-branch-printing.component.html',
    styleUrls: ['./clearance-branch-printing.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class ClearanceBranchPrintingComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' = 'INSERT';
  editObject: any = {};
  clearanceBranchPrintingForm!: FormGroup;
  userSession!: LoginResponseModel;
  controlsForTab1: basicUiControlsModel[];
  lookuparraylist: basicUiLookupModel = {};
  functionsObj: basicUiFunctionModel = {};

  constructor(
    injector: Injector,
    private cif: CifService,
    private lookupService: ApplicationLookupsService,
    private fundingRequestService: FundingRequestService
  ) {
    super(injector);

    this.messageTranslationPrefix = 'PAGES.CLEARANCE-BRAMCH-PRINTING-PAGE.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAllLookups();
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.createclearanceBranchPrintingForm();
    this.controlsPopulate();
    this.getAppLanguage();
    this.populateFunctionObj();
    // this.getParamsOnStart();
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
  getClosedByCustIdNo() {
    if (this.clearanceBranchPrintingForm.controls['custId'].invalid) return;
    if (!this.clearanceBranchPrintingForm.controls['custId'].value) return;
    const idno = this.clearanceBranchPrintingForm.controls['custId'].value;

    this.fundingRequestService
      .getClosedByCustIdNo(idno)
      .pipe(untilDestroyed(this))
      .subscribe((res: any) => {
        const parsedRes = JSON.parse(res);
        this.clearanceBranchPrintingForm.patchValue(parsedRes.result[0]);
        this.clearanceBranchPrintingForm
          .get('requestedBy')
          .setValue(this.clearanceBranchPrintingForm.get('custName').value);
        const arrayList = parsedRes.result.map((res: any) => {
          return {
            serviceId: res.serviceId,
            nameAr: res.serviceId,
            nameEn: res.serviceId,
          };
        });
        this.lookuparraylist['serviceList'] = arrayList;
      });
  }
  createclearanceBranchPrintingForm() {
    this.clearanceBranchPrintingForm = this.getFormBuilder.group({
      custId: [null, [Validators.required, CustomValidation.isValidNationalId]],
      custName: [{ value: null, disabled: true }],
      serviceId: [null, [Validators.required]],
      oprType: [null, [Validators.required]],
      requestedBy: [null, [Validators.required]],
      expireDate: [{ value: null, disabled: true }],
      highestNoOfDaysLate: [{ value: null, disabled: true }],
      srvStatusName: [{ value: null, disabled: true }],
    });
  }

  closeDialog() {
    this.getRouter().navigate(['/dashboard']);
  }
  getOverviewReport() {
    const payload = {
      pageId: 461,
      getgBrCode: this.userSession.brCode,
      getgUsrNo: this.userSession.usrno,
      lang: this.currentLanguage,
      usrNo: this.userSession.usrno,
      oprNo: null,
      serviceId: this.clearanceBranchPrintingForm.controls['serviceId'].value,
      groupId: null,
    };
    this.fundingRequestService
      .getOverviewReport(payload)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.getAlertToaster().showToastSuccess('', 'File Downloaded succefully');
          this.saveFileAs(
            ImageUtil.base64ToBlob(data.reports[0].base64, 'application/pdf'),
            'file.pdf'
          );
          this.closeDialog();
        }
      });
  }
  save() {
    if (this.clearanceBranchPrintingForm.invalid) {
      this.clearanceBranchPrintingForm.markAllAsTouched();
      console.log(this.clearanceBranchPrintingForm.value);
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const { srvStatusName, highestNoOfDaysLate, expireDate, custName, ...form } =
        this.clearanceBranchPrintingForm.getRawValue();
      this.fundingRequestService
        .addByBranch(form)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (this.clearanceBranchPrintingForm.controls['oprType'].value == 1) {
            this.getOverviewReport();
          } else {
            this.closeDialog();
          }
        });
    }
  }
  getAllLookups() {
    this.lookupService.getClearanceType().subscribe((data) => {
      this.lookuparraylist['ClearanceType'] = data.result;
    });
  }
  controlsPopulate() {
    this.controlsForTab1 = [
      {
        id: 'oprType',
        translationKey: 'OPR-TYPE-ITEM',
        formControlName: 'oprType',
        dataType: 'number',
        controlType: controlTypeEnum.DropDown,
        validationErrorList: ['required'],
        styleWidth: '4',
        optionList: 'ClearanceType',
        optionValue: 'codeId',
      },
      {
        id: 'custId',
        translationKey: 'CUSTID-ITEM',
        formControlName: 'custId',
        dataType: 'string',
        controlType: controlTypeEnum.idNumber,
        validationErrorList: ['required', 'notValidNationalId'],
        styleWidth: '4',
        functionName: 'getClosedByCustIdNo',
      },
      {
        id: 'serviceId',
        translationKey: 'SERVICE-ID-ITEM',
        formControlName: 'serviceId',
        dataType: 'number',
        controlType: controlTypeEnum.DropDown,
        validationErrorList: ['required'],
        styleWidth: '4',
        optionList: 'serviceList',
        optionValue: 'serviceId',
      },
      {
        id: 'custName',
        translationKey: 'CUSTNAME-ITEM',
        formControlName: 'custName',
        dataType: 'string',
        controlType: controlTypeEnum.Input,
        validationErrorList: ['required'],
        styleWidth: '4',
      },
      {
        id: 'requestedBy',
        translationKey: 'requestedBy',
        formControlName: 'requestedBy',
        dataType: 'string',
        controlType: controlTypeEnum.Input,
        validationErrorList: ['required'],
        styleWidth: '4',
      },
      {
        id: 'highestNoOfDaysLate',
        translationKey: 'HIGHESTNOOFDAYSLATE-ITEM',
        formControlName: 'highestNoOfDaysLate',
        dataType: 'number',
        controlType: controlTypeEnum.Input,
        validationErrorList: ['required'],
        styleWidth: '4',
      },
      {
        id: 'srvStatusName',
        translationKey: 'SRVSTATUSNAME-ITEM',
        formControlName: 'srvStatusName',
        dataType: 'string',
        controlType: controlTypeEnum.Input,
        validationErrorList: ['required'],
        styleWidth: '4',
      },
      {
        id: 'expireDate',
        translationKey: 'EXPIREDATE-ITEM',
        formControlName: 'expireDate',
        dataType: 'date',
        controlType: controlTypeEnum.Date,
        validationErrorList: ['required'],
        styleWidth: '4',
      },
    ];
  }
  populateFunctionObj() {
    this.functionsObj['getClosedByCustIdNo'] = () => {
      this.getClosedByCustIdNo();
    };
  }
}
