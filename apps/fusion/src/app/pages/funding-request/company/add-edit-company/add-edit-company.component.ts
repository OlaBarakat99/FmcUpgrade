import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import {
  FormArray,
  FormControl,
  FormGroup,
  UntypedFormArray,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { CompanyService } from '@microSharedLib/services/company.service';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as moment from 'moment';
import { forkJoin } from 'rxjs';

@Component({
    selector: 'micro-finance-add-edit-company',
    templateUrl: './add-edit-company.component.html',
    styleUrls: ['./add-edit-company.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class AddEditCompanyComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'INSERT';
  companyForm!: FormGroup;
  userSession!: LoginResponseModel;
  companyTypesList: any;
  econCode1List: any;
  econCode2List: any;
  econCode3List: any;
  stateCodeList: any;
  cityCodeList: any;
  villagecodeList: any;
  nationalitiesList: any;

  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private companyService: CompanyService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.COMPANY-ADD-EDIT-PAGE.MESSAGES.';
  }
  ngOnInit() {
    this.getAllLookups();
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.createCompanyForm();
    this.getParamsOnStart();
    this.companyForm.get('econCode1').valueChanges.subscribe((data) => {
      if (data) this.changeEconCode1(data);
    });
    this.companyForm.get('econCode2').valueChanges.subscribe((data) => {
      if (data) this.changeEconCode2(data);
    });
    this.getScreenPermissionOnStart();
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

  async getParamsOnStart() {
    this.getActivatedRoute()
      .params.pipe(untilDestroyed(this))
      .subscribe(async (data) => {
        if (data && data['id']) {
          let allData = (await this.companyService.getOneCompany(data['id']).toPromise())
            ?.result[0];
          let companyData = allData;
          if (data['mode']) {
            this.isEditMode = 'VIEW';
            this.companyForm.disable({ emitEvent: true });
            this.getStateData(companyData);
            this.populateBasicData(companyData);
            companyData.coPartners.get('coPartners').controls.forEach((ele: any) => {
              ele.disable({ emitEvent: true });
            });
          } else {
            this.isEditMode = 'UPDATE';
            this.getStateData(companyData);
            this.populateBasicData(companyData);
          }
        } else {
          this.isEditMode = 'INSERT';
        }
      });
  }

  getStateData(companyData: any) {
    forkJoin([
      this.lookupService.getAllState(companyData.address.regionId, 1),
      this.lookupService.getAllCity(
        companyData.address.regionId,
        1,
        companyData.address.stateCode
      ),
      this.lookupService.getAllVillage(
        companyData.address.regionId,
        1,
        companyData.address.stateCode,
        companyData.address.cityCode
      ),
    ])
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.stateCodeList = data[0].result;
        this.cityCodeList = data[1].result;
        this.villagecodeList = data[2].result;
      });
  }

  populateBasicData(companyData: any) {
    if (companyData) {
      this.companyForm.patchValue(companyData);
      this.getPartnerArray().removeAt(0);
      companyData.coPartners.forEach((ele: any) => {
        this.getPartnerArray().push(
          this.getFormBuilder.group({
            idno: [ele.idno],
            name: [ele.name],
            nationCode: [ele.nationCode],
            companyCode: [ele.companyCode],
            partnerRatio: [ele.partnerRatio],
            partnerAmt: [ele.partnerAmt],
            role: [ele.role],
            address: [ele.address],
            birthDate: [ele.birthDate],
          })
        );
      });
    }
  }

  createCompanyForm() {
    this.companyForm = this.getFormBuilder.group({
      address: this.getFormBuilder.group({
        addMark: [null, [Validators.required]],
        addTxt: [null, [Validators.required]],
        buildingNo: [null, [Validators.required]],
        cityCode: [null, [Validators.required]],
        countryCode: [this.userSession.countryId],
        flatno: [null, [Validators.required]],
        floorNo: [null, [Validators.required]],
        postCode: [null, [Validators.required]],
        stateCode: [null, [Validators.required]],
        street: [null, [Validators.required]],
        villageCode: 0,
      }),
      coPartners: this.getFormBuilder.array([
        this.getFormBuilder.group({
          idno: [null, [Validators.required]],
          name: [null, [Validators.required]],
          nationCode: [null, [Validators.required]],
          companyCode: [null],
          role: [null, [Validators.required]],
          birthDate: [null, [Validators.required]],
          partnerAmt: [null, [Validators.required]],
          partnerRatio: [null, [Validators.required]],
          address: [null, [Validators.required]],
        }),
      ]),

      coType: [null, [Validators.required]],
      companyCode: [{ value: null, disabled: true }],
      contactEmail: [null, [Validators.required, CustomValidation.isEmail]],
      contactName: [null, [Validators.required]],
      contactPhone: [null, [Validators.required, CustomValidation.ismobilephone]],
      countEmployees: [0, [Validators.required]],
      econCode1: [null, [Validators.required]],
      econCode2: [null, [Validators.required]],
      econCode3: [null, [Validators.required]],
      email: [null, [Validators.required, CustomValidation.isEmail]],
      entryDate: [{ value: this.userSession.appDate, disabled: true }],
      nameAr: [null, [Validators.required]],
      nameEn: [null],
      noOfBrs: [0],
      orgCapital: [null, [Validators.required]],
      phone1: [null, [Validators.required, Validators.maxLength(11)]],
      phone2: [null, [Validators.required, Validators.maxLength(11)]],
      practiceStartDate: [null, [Validators.required]],
      regExpDate: [null, [Validators.required]],
      regIssueDate: [null, [Validators.required]],
      regNo: [null, []],
      taxFileNo: [null, []],
    });
  }

  onStateChange(e: any) {
    let stateObj = this.stateCodeList.find((ele) => ele.stateId === e.value);
    this.lookupService
      .getAllCity(stateObj.regionId, 1, this.companyForm.get('address.stateCode')?.value)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.cityCodeList = data.result;
      });
  }

  onCityChange(e: any) {
    let cityObj = this.cityCodeList.find((ele) => ele.cityId === e.value);
    this.lookupService
      .getAllVillage(
        cityObj.regionId,
        1,
        this.companyForm.get('address.stateCode')?.value,
        this.companyForm.get('address.cityCode')?.value
      )
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.villagecodeList = data.result;
      });
  }

  getAllLookups() {
    //company type
    this.lookupService
      .getOneBasicData('CO_TYPE')
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.companyTypesList = data.result.map((x) => {
          return {
            ...x,
            codeId: parseInt(x.codeId),
          };
        });
      });
    //company type
    //econCode1
    this.lookupService
      .getAllEconomySector()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.econCode1List = data.result;
      });
    //econCode1
    //stateList
    this.lookupService
      .getAllState(1, 1)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.stateCodeList = data.result;
      });
    //stateList
    //nationalities List
    this.lookupService
      .getOneBasicData('CIF_NATION_CODE')
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.nationalitiesList = data.result.map((x) => {
          return {
            ...x,
            codeId: parseInt(x.codeId),
          };
        });
      });
    //nationalities List
  }

  changeEconCode1(event) {
    if (typeof event == 'number') {
      this.lookupService
        .getAllEconomySectorLevel2WithParam(event)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.econCode2List = data.result;
        });
    }
  }

  changeEconCode2(event) {
    if (typeof event == 'number') {
      let econCode1 = this.companyForm.get('econCode1').value;
      this.lookupService
        .getAllEconomySectorLevel3WithParam(econCode1, event)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.econCode3List = data.result;
        });
    }
  }

  partnerArrayItem(data?: any) {
    if (data) {
      return this.getFormBuilder.group({
        idno: [data.idno],
        name: [data.name],
        nationCode: [data.nationCode],
        companyCode: [data.orgId],
        partnerRatio: [data.partnerRatio],
        partnerAmt: [data.partnerAmt],
        role: [data.role],
        birthDate: [data.birthDate],
        address: [data.birthDate],
      });
    } else {
      return this.getFormBuilder.group({
        idno: [null, [Validators.required]],
        name: [null, [Validators.required]],
        nationCode: [null, [Validators.required]],
        companyCode: [null],
        partnerRatio: [null, [Validators.required]],
        partnerAmt: [null, [Validators.required]],
        role: [null, [Validators.required]],
        birthDate: [null, [Validators.required]],
        address: [null, [Validators.required]],
      });
    }
  }

  getPartnerArray() {
    return this.companyForm.get('coPartners') as UntypedFormArray;
  }

  addPartnerArrayItem() {
    this.getPartnerArray().push(this.partnerArrayItem());
  }

  removePartnerArrayItem(idx: number) {
    this.getPartnerArray().removeAt(idx);
  }

  clearPartnetArrayItem() {
    this.getPartnerArray().removeAt(0);
    this.getPartnerArray().push(this.partnerArrayItem());
  }

  closeDialog() {
    this.getRouter().navigate(['/funding-requests/company']);
  }

  save() {
    if (this.companyForm.invalid) {
      this.companyForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const companyData = this.companyForm.getRawValue();

      for (const key in companyData) {
        if (companyData[key] instanceof Date) {
          companyData[key] = moment(companyData[key]).format('DD/MM/YYYY');
        }
      }
      companyData.coPartners.forEach((ele) => {
        for (const key in ele) {
          if (ele[key] instanceof Date) {
            ele[key] = moment(ele[key]).format('DD/MM/YYYY');
          }
        }
      });

      this.companyService
        .addCompany(companyData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.getAlertToaster().showToastSuccess('', 'Company Saved Successfully');
          this.closeDialog();
        });
    }
  }

  update() {
    if (this.companyForm.invalid) {
      this.companyForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
      const companyData = this.companyForm.getRawValue();
      console.log('INVALID !!!! update method : ', companyData);
    } else {
      const companyData = this.companyForm.getRawValue();

      for (const key in companyData) {
        if (companyData[key] instanceof Date) {
          companyData[key] = moment(companyData[key]).format('DD/MM/YYYY');
        }
      }
      companyData.coPartners.forEach((ele) => {
        for (const key in ele) {
          if (ele[key] instanceof Date) {
            ele[key] = moment(ele[key]).format('DD/MM/YYYY');
          }
        }
      });

      console.log('updated : ', companyData);
      this.companyService
        .updateCompany(companyData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.getAlertToaster().showToastSuccess('', 'Company updated well');
          this.closeDialog();
        });
    }
  }
}
