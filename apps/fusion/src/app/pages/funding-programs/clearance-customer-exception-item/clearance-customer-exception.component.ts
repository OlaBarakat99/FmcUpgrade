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
import { CifService } from '@microSharedLib/services/cif.service';
import {
  basicUiControlsModel,
  basicUiFunctionModel,
  basicUiLookupModel,
  controlTypeEnum,
} from '@microSharedLib/shared/UI-Components/basic-ui-component/basic-ui.model';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';

@Component({
    selector: 'micro-cancel-clearance-customer-exception',
    templateUrl: './clearance-customer-exception.component.html',
    styleUrls: ['./clearance-customer-exception.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class ClearanceCustomerExceptionComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' = 'INSERT';
  editObject: any = {};
  clearanceCustomerExceptionForm!: FormGroup;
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

    this.messageTranslationPrefix = 'PAGES.CLEARANCE-CUSTOMER-EXCEPTION-PAGE.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAllLookups();
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.createclearanceCustomerExceptionForm();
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
    if (this.clearanceCustomerExceptionForm.controls['custId'].invalid) return;
    if (!this.clearanceCustomerExceptionForm.controls['custId'].value) return;
    const idno = this.clearanceCustomerExceptionForm.controls['custId'].value;
    this.fundingRequestService
      .getClosedByCustIdNo(idno)
      .pipe(untilDestroyed(this))
      .subscribe((res: any) => {
        const parsedRes = JSON.parse(res);
        if (parsedRes.result.length) {
          this.clearanceCustomerExceptionForm.patchValue(parsedRes.result[0], {
            emitEvent: false,
          });
          const arrayList = parsedRes.result.map((res: any) => {
            return {
              serviceId: res.serviceId,
              nameAr: res.serviceId,
              nameEn: res.serviceId,
            };
          });
          this.lookuparraylist['serviceList'] = arrayList;
        } else {
          this.clearanceCustomerExceptionForm.reset();
          this.lookuparraylist['serviceList'] = [];
        }
      });
  }
  createclearanceCustomerExceptionForm() {
    this.clearanceCustomerExceptionForm = this.getFormBuilder.group({
      custId: [null, [Validators.required, CustomValidation.isValidNationalId]],
      custName: [{ value: null, disabled: true }],
      serviceId: [null, [Validators.required]],
      expireDate: [{ value: null, disabled: true }],
      highestNoOfDaysLate: [{ value: null, disabled: true }],
      srvStatusName: [{ value: null, disabled: true }],
    });
  }

  back() {
    this.getRouter().navigate(['/dashboard']);
  }

  save() {
    if (this.clearanceCustomerExceptionForm.invalid) {
      this.clearanceCustomerExceptionForm.markAllAsTouched();
      console.log(this.clearanceCustomerExceptionForm.value);
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const { srvStatusName, highestNoOfDaysLate, expireDate, custName, ...form } =
        this.clearanceCustomerExceptionForm.getRawValue();
      console.log(form);
      this.fundingRequestService
        .addCustomerException(form)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.getAlertToaster().showToastSuccess('', data.messages[0]);
          this.back();
        });
    }
  }
  getAllLookups() {
    // this.lookupService.getAllbranches().subscribe((data) => {
    //   this.lookuparraylist['branchsList'] = data.result;
    // });
  }
  controlsPopulate() {
    this.controlsForTab1 = [
      {
        id: 'custId',
        translationKey: 'CUSTID-ITEM',
        formControlName: 'custId',
        dataType: 'string',
        controlType: controlTypeEnum.idNumber,
        validationErrorList: ['required'],
        styleWidth: '4',
        functionName: 'custIdFunctions',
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
        id: 'expireDate',
        translationKey: 'EXPIREDATE-ITEM',
        formControlName: 'expireDate',
        dataType: 'date',
        controlType: controlTypeEnum.Date,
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
    ];
  }
  populateFunctionObj() {
    this.functionsObj['custIdFunctions'] = () => {
      this.getClosedByCustIdNo();
    };
  }
}
