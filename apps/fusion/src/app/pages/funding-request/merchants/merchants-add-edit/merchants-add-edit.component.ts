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
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as moment from 'moment';
import { forkJoin, lastValueFrom } from 'rxjs';

@Component({
    selector: 'micro-finance-merchants-add-edit',
    templateUrl: './merchants-add-edit.component.html',
    styleUrls: ['./merchants-add-edit.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class MerchantsAddEditComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'INSERT';
  merchantForm!: FormGroup;
  userSession!: LoginResponseModel;
  companyTypesList: any;
  econCode1List: any;
  econCode2List: any;
  econCode3List: any;
  stateCodeList: any;
  companyCategoryList: any[];
  cityCodeList: any;
  villagecodeList: any;
  nationalitiesList: any;
  branchesList: any;
  projectsList: any;
  productTypesList: any;
  activeIndex: number = 0;
  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private fundingRequestService: FundingRequestService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.MERCHANTS-ADD-EDIT-PAGE.MESSAGES.';
  }
  ngOnInit() {
    this.getAllLookups();
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.createMerchantForm();
    this.getParamsOnStart();
    this.merchantForm.get('econCode1').valueChanges.subscribe((data) => {
      if (data) this.changeEconCode1(data);
    });
    this.merchantForm.get('econCode2').valueChanges.subscribe((data) => {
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
          let allData = (
            await this.fundingRequestService.getOneMerchant(data['id']).toPromise()
          )?.result;
          let merchantData = allData;
          if (data['mode']) {
            this.isEditMode = 'VIEW';
            this.merchantForm.disable({ emitEvent: true });
            this.getStateData(merchantData);
            this.populateBasicData(merchantData);
          } else {
            this.isEditMode = 'UPDATE';
            this.getStateData(merchantData);
            this.populateBasicData(merchantData);
          }
        } else {
          this.isEditMode = 'INSERT';
        }
      });
  }

  getStateData(merchantData: any) {
    forkJoin([
      this.lookupService.getAllState(1, 1),
      this.lookupService.getAllCity(1, 1, merchantData.stateCode),
      this.lookupService.getAllVillage(
        1,
        1,
        merchantData.stateCode,
        merchantData.cityCode
      ),
    ])
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.stateCodeList = data[0].result;
        this.cityCodeList = data[1].result;
        this.villagecodeList = data[2].result;
      });
  }

  populateBasicData(merchantData: any) {
    if (merchantData) {
      this.merchantForm.patchValue(merchantData);
    }
    this.getProductsDataArray().clear();
    if (merchantData.products?.length == 0 || !merchantData?.products) {
      this.addProductUsersDataArrayItem();
    }
    merchantData.products?.forEach((data: any, index: any) => {
      this.getProductsDataArray().push(
        this.getFormBuilder.group({
          prodType: [data.prodType],
          loanType: [data.loanType],
          loanTypesList: [],
        })
      );
      this.getAllLoanType(data.prodType, index);
    });
  }

  createMerchantForm() {
    this.merchantForm = this.getFormBuilder.group({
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
      coType: [null, [Validators.required]],
      merchantCode: [{ value: null, disabled: true }],
      contactEmail: [null, [CustomValidation.isEmail]],
      contactName: [null, [Validators.required]],
      contactPhone: [null, [Validators.required, Validators.maxLength(11)]],
      countEmployees: [0, [Validators.required]],
      companyCategory: [null, [Validators.required]],
      econCode1: [null, [Validators.required]],
      econCode2: [null, [Validators.required]],
      econCode3: [null, [Validators.required]],
      email: [null, [CustomValidation.isEmail]],
      entryDate: [{ value: this.userSession.appDate, disabled: true }],
      nameAr: [null, [Validators.required]],
      nameEn: [null],
      noOfBrs: [0],
      phone1: [null, [Validators.required, Validators.maxLength(11)]],
      phone2: [null, [Validators.maxLength(11)]],
      regExpDate: [null, [Validators.required]],
      regIssueDate: [null, [Validators.required]],
      regNo: [null, [Validators.required]],
      taxFileNo: [null, [Validators.required]],
      branches: [[]],
      products: this.getFormBuilder.array([
        this.getFormBuilder.group({
          prodType: [null],
          loanType: [null],
          loanTypesList: [[]],
        }),
      ]),
      projects: [[]],
    });
  }

  onStateChange(e: any) {
    let stateObj = this.stateCodeList.find((ele) => ele.stateId === e.value);
    this.lookupService
      .getAllCity(1, 1, this.merchantForm.get('stateCode')?.value)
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
        this.merchantForm.get('stateCode')?.value,
        this.merchantForm.get('cityCode')?.value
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
    //companyCategory
    this.lookupService
      .getCompanyCategory()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.companyCategoryList = data.result;
      });
    // companyCategory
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

    //branches List
    this.lookupService
      .getAllBranches()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.branchesList = data.result;
      });
    //branches List

    //projects List
    this.fundingRequestService
      .getMerchantProjects()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.projectsList = data.result.map((x: any) => {
          return {
            ...x,
            codeId: Number(x.codeId),
          };
        });
      });
    //projects List

    //products List
    this.lookupService
      .getAllProduct()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.productTypesList = data.result.map((x) => {
          return {
            ...x,
            prodType: parseInt(x.prodType),
          };
        });
      });
    //products List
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
      let econCode1 = this.merchantForm.get('econCode1').value;
      this.lookupService
        .getAllEconomySectorLevel3WithParam(econCode1, event)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.econCode3List = data.result;
        });
    }
  }

  closeDialog() {
    this.getRouter().navigate(['/funding-requests/merchants']);
  }

  onProductTypeChange(e: any, idx: number) {
    this.getProductsDataArray().at(idx).get('loanType')?.enable();
    this.getProductsDataArray()
      .at(idx)
      .get('loanType')
      ?.addValidators([Validators.required]);
    this.getProductsDataArray().at(idx).updateValueAndValidity();
    this.getAllLoanType(e.value, idx);
  }

  async getAllLoanType(prodId: any, idx: number) {
    try {
      let res = (await lastValueFrom(this.lookupService.getAllLoanTypeByProduct(prodId)))
        .result;
      this.getProductsDataArray()
        .at(idx)
        .get('loanTypesList')
        .setValue(res ?? []);
    } catch (error) {
      this.getProductsDataArray().at(idx).get('loanTypesList').setValue([]);
    }
  }

  // changeProdType(event, i) {
  //   //get loan Types
  //   const value = this.getProductsDataArray().value;

  //   value[i].loanType = null;
  //   this.merchantForm.get('products').setValue([...value]);
  //   if (event) {
  //     let prodArray = [];
  //     value.forEach((z) => {
  //       if (z.prodType === event.value && z.loanType !== null) {
  //         prodArray.push(z.loanType);
  //       }
  //     });
  //     this.lookupService.getAllLoanTypeByProduct(event.value).subscribe((data) => {
  //       let loanTypeListFilterd = data.result.filter((x) => {
  //         if (!prodArray.includes(x.loanType)) return x;
  //       });
  //       this.getProductsDataArray()
  //         .at(i)
  //         .get('loanTypesList')
  //         .setValue(loanTypeListFilterd ?? []);
  //     });
  //   }
  //   //get loan Types
  // }

  getProductsDataArray() {
    return this.merchantForm.get('products') as UntypedFormArray;
  }

  productUsersArrayItem(data?: any) {
    if (data) {
      return this.getFormBuilder.group({
        prodType: [data.prodType],
        loanType: [data.loanType],
        loanTypesList: [data.result],
      });
    } else {
      return this.getFormBuilder.group({
        prodType: [null],
        loanType: [null],
        loanTypesList: [[]],
      });
    }
  }

  addProductUsersDataArrayItem() {
    this.getProductsDataArray().push(this.productUsersArrayItem());
  }

  removeProductUsersDataArrayItem(index: any) {
    this.getProductsDataArray().removeAt(index);
  }
  onActiveIndexChange(e: any) {
    this.activeIndex = e;
  }
  tabValidation() {
    const merchantFormControls = this.merchantForm.controls;

    if (
      merchantFormControls['nameAr'].invalid ||
      merchantFormControls['nameEn'].invalid ||
      merchantFormControls['merchantCode'].invalid ||
      merchantFormControls['entryDate'].invalid ||
      merchantFormControls['coType'].invalid ||
      merchantFormControls['noOfBrs'].invalid ||
      merchantFormControls['econCode1'].invalid ||
      merchantFormControls['econCode2'].invalid ||
      merchantFormControls['econCode3'].invalid
    ) {
      this.activeIndex = 0;
    } else if (
      merchantFormControls['regNo'].invalid ||
      merchantFormControls['regIssueDate'].invalid ||
      merchantFormControls['regExpDate'].invalid ||
      merchantFormControls['taxFileNo'].invalid ||
      merchantFormControls['countEmployees'].invalid
    ) {
      this.activeIndex = 1;
    } else if (
      merchantFormControls['stateCode'].invalid ||
      merchantFormControls['cityCode'].invalid ||
      merchantFormControls['villageCode'].invalid ||
      merchantFormControls['street'].invalid ||
      merchantFormControls['buildingNo'].invalid ||
      merchantFormControls['floorNo'].invalid ||
      merchantFormControls['flatno'].invalid ||
      merchantFormControls['addMark'].invalid ||
      merchantFormControls['postCode'].invalid ||
      merchantFormControls['addTxt'].invalid
    ) {
      this.activeIndex = 2;
    } else if (
      merchantFormControls['phone1'].invalid ||
      merchantFormControls['phone2'].invalid ||
      merchantFormControls['email'].invalid ||
      merchantFormControls['contactName'].invalid ||
      merchantFormControls['contactPhone'].invalid ||
      merchantFormControls['contactEmail'].invalid
    ) {
      this.activeIndex = 3;
    } else if (merchantFormControls['branches'].invalid) {
      this.activeIndex = 4;
    } else if (merchantFormControls['projects'].invalid) {
      this.activeIndex = 5;
    }
  }

  save() {
    if (this.merchantForm.invalid) {
      this.merchantForm.markAllAsTouched();
      this.tabValidation();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const merchantData = this.merchantForm.getRawValue();

      for (const key in merchantData) {
        if (merchantData[key] instanceof Date) {
          merchantData[key] = moment(merchantData[key]).format('DD/MM/YYYY');
        }
      }

      this.fundingRequestService
        .addMerchant(merchantData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.getAlertToaster().showToastSuccess('', 'Merchant Saved Successfully');
          this.closeDialog();
        });
    }
  }

  update() {
    if (this.merchantForm.invalid) {
      this.merchantForm.markAllAsTouched();
      this.tabValidation();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const merchantData = this.merchantForm.getRawValue();

      for (const key in merchantData) {
        if (merchantData[key] instanceof Date) {
          merchantData[key] = moment(merchantData[key]).format('DD/MM/YYYY');
        }
      }
      merchantData.products = merchantData.products.map(
        ({ loanTypesList, ...object }) => object
      );

      merchantData.products = merchantData.products.filter((ele: any) => {
        return ele.prodType !== null;
      });

      this.fundingRequestService
        .updateMerchant(merchantData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.getAlertToaster().showToastSuccess('', 'Merchant updated well');
          this.closeDialog();
        });
    }
  }
}
