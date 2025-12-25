import { Component, Injector, OnInit } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { CifService } from '@microSharedLib/services/cif.service';
import {
  basicUiControlsModel,
  basicUiLookupModel,
  basicUiFunctionModel,
  controlTypeEnum,
} from '@microSharedLib/shared/UI-Components/basic-ui-component/basic-ui.model';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { firstValueFrom, Observable, of, tap } from 'rxjs';

@Component({
    selector: 'micro-finance-add-edit-customer-address.component',
    templateUrl: './add-edit-customer-address.component.html',
    styleUrls: ['./add-edit-customer-address.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class AddEditCustomerAddressComponent extends FusionBase implements OnInit {
  isBasicData: boolean = true;
  userSession!: LoginResponseModel;
  currentLanguage: string = '';
  custAddressForm!: FormGroup;
  controlsForTab1: basicUiControlsModel[];
  lookuparraylist: basicUiLookupModel = {};
  functionsObj: basicUiFunctionModel = {};
  queryItem: any;
  responseObject: any = {};

  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private dialogConfig: DynamicDialogConfig,
    private dialogRef: DynamicDialogRef,
    private cif: CifService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.CUSTOMER-ADDRESS-PAGE.MESSAGES.';
  }
  ngOnInit(): void {
    this.createCustAddressForm();
    this.setupValueChangeHandlers();

    this.getAllLookups();

    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.populateFunctionObj();
    this.populateControlsArray();
    this.getParamsOnStart();

    if (this.dialogConfig.data) {
      this.queryItem = this.dialogConfig.data;
      this.getCollectionAddress();
    }
  }
  setupValueChangeHandlers() {
    this.custAddressForm.controls['stateCode'].valueChanges
      .pipe(untilDestroyed(this))
      .subscribe((res) => {
        this.changeStateCode();
      });
    this.custAddressForm.controls['cityCode'].valueChanges
      .pipe(untilDestroyed(this))
      .subscribe((res) => this.changeCityCode());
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
  createCustAddressForm() {
    this.custAddressForm = this.getFormBuilder.group({
      countryCode: [this.userSession?.countryId],
      stateCode: [null, [Validators.required]],
      cityCode: [null, [Validators.required]],
      villageCode: [null, [Validators.required]],
      street: [null, [Validators.required]],
      buildingNo: [null, [Validators.required]],
      floorNo: [null, [Validators.required]],
      flatno: [null, [Validators.required]],
      addMark: [null, [Validators.required]],
      postCode: [null, []],
      addTxt: [null, [Validators.required]],
    });
  }
  getAllLookups() {
    this.lookupService
      .getAllState(1, 1)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.lookuparraylist['stateCodeList'] = data.result;
      });
  }
  closeDialog() {
    this.dialogRef.close({ cancel: true, confirm: false });
  }
  onChangeStateCode() {
    this.custAddressForm.get('cityCode').reset();
    this.custAddressForm.get('villageCode').reset();
  }
  onChangeCityCode() {
    this.custAddressForm.get('villageCode').reset();
  }
  changeStateCode() {
    this.custAddressForm.get('cityCode').reset();
    this.custAddressForm.get('villageCode').reset();
    const stateCode = this.custAddressForm.get('stateCode').value;
    if (this.lookuparraylist['stateCodeList']) {
      let stateObj = this.lookuparraylist['stateCodeList'].find(
        (x) => x.stateId == stateCode
      );
      this.lookupService
        .getAllCity(stateObj.regionId, 1, stateCode)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.lookuparraylist['cityCodeList'] = data.result;
          this.custAddressForm.get('cityCode').patchValue(this.responseObject?.cityCode);
        });
    }
  }
  changeCityCode() {
    this.custAddressForm.get('villageCode').reset();
    const cityCode = this.custAddressForm.get('cityCode').value;
    if (this.lookuparraylist['cityCodeList']) {
      let cityObj = this.lookuparraylist['cityCodeList'].find(
        (x) => x.cityId == cityCode
      );
      this.lookupService
        .getAllVillage(cityObj.regionId, 1, cityObj.stateId, cityCode)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.lookuparraylist['villageCodeList'] = data.result;
          this.custAddressForm
            .get('villageCode')
            .patchValue(this.responseObject?.villageCode);
        });
    }
  }
  updateCollectionAddress() {
    const payload = {
      ...this.custAddressForm.getRawValue(),
      custno: this.queryItem.custno,
    };

    this.cif
      .updateCollectionAddress(payload)
      .pipe(untilDestroyed(this))
      .subscribe((res) => this.closeDialog());
  }
  getCollectionAddress() {
    this.cif
      .getCollectionAddress(this.queryItem.custno)
      .pipe(untilDestroyed(this))
      .subscribe((res: any) => {
        this.responseObject = res.result;
        this.custAddressForm.patchValue(this.responseObject);
      });
  }

  populateControlsArray() {
    this.controlsForTab1 = [
      {
        id: 'stateCode',
        translationKey: 'STATE-CODE',
        formControlName: 'stateCode',
        dataType: 'text',
        controlType: controlTypeEnum.DropDown,
        validationErrorList: ['required', 'startWithSpace', 'notArabic'],
        styleWidth: '4',
        optionList: 'stateCodeList',
        optionValue: 'stateId',
        functionName: 'onChangeStateCode',
      },
      {
        id: 'cityCode',
        translationKey: 'CITY-CODE',
        formControlName: 'cityCode',
        dataType: 'text',
        controlType: controlTypeEnum.DropDown,
        validationErrorList: ['required', 'startWithSpace', 'notArabic'],
        styleWidth: '4',
        optionList: 'cityCodeList',
        optionValue: 'cityId',
        functionName: 'onChangeCityCode',
      },
      {
        id: 'villageCode',
        translationKey: 'VILLAGE-CODE',
        formControlName: 'villageCode',
        dataType: 'text',
        controlType: controlTypeEnum.DropDown,
        validationErrorList: ['required', 'startWithSpace', 'notArabic'],
        styleWidth: '4',
        optionList: 'villageCodeList',
        optionValue: 'villageId',
      },
      {
        id: 'street',
        translationKey: 'STREET',
        formControlName: 'street',
        dataType: 'text',
        controlType: controlTypeEnum.Input,
        validationErrorList: ['required', 'startWithSpace'],
        styleWidth: '4',
      },
      {
        id: 'buildingNo',
        translationKey: 'BULIDING-NUMBER',
        formControlName: 'buildingNo',
        dataType: 'text',
        controlType: controlTypeEnum.Input,
        validationErrorList: ['required', 'startWithSpace'],
        styleWidth: '4',
      },
      {
        id: 'floorNo',
        translationKey: 'FLOOR-NUMBER',
        formControlName: 'floorNo',
        dataType: 'number',
        controlType: controlTypeEnum.Input,
        validationErrorList: ['required', 'startWithSpace'],
        styleWidth: '4',
      },
      {
        id: 'flatno',
        translationKey: 'FLAT-NUMBER',
        formControlName: 'flatno',
        dataType: 'text',
        controlType: controlTypeEnum.Input,
        validationErrorList: ['required', 'startWithSpace'],
        styleWidth: '4',
      },
      {
        id: 'addMark',
        translationKey: 'ADD-MARK',
        formControlName: 'addMark',
        dataType: 'text',
        controlType: controlTypeEnum.Input,
        validationErrorList: ['required', 'startWithSpace'],
        styleWidth: '4',
      },
      {
        id: 'postCode',
        translationKey: 'POSTAL-CODE',
        formControlName: 'postCode',
        dataType: 'number',
        controlType: controlTypeEnum.Input,
        validationErrorList: ['required', 'startWithSpace'],
        styleWidth: '4',
      },
      {
        id: 'addTxt',
        translationKey: 'ADD-TEXT',
        formControlName: 'addTxt',
        dataType: 'text',
        controlType: controlTypeEnum.Input,
        validationErrorList: ['required', 'startWithSpace'],
        styleWidth: '12',
      },
    ];
  }
  populateFunctionObj() {
    this.functionsObj['onChangeStateCode'] = () => {
      this.onChangeStateCode();
    };
    this.functionsObj['onChangeCityCode'] = () => {
      this.onChangeCityCode();
    };
  }

  async getParamsOnStart() {
    this.getActivatedRoute()
      .params.pipe(untilDestroyed(this))
      .subscribe(async (data: any) => {
        if (data) {
          console.log(data);
        }
      });
  }
}
