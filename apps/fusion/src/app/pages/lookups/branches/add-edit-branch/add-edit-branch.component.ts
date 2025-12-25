import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormGroup, UntypedFormArray, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { BranchModel } from '@microSharedLib/core/models/interfaace/Entity/BranchModel.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { PortfolioService } from '@microSharedLib/services/portfolio.service';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { forkJoin, lastValueFrom } from 'rxjs';

@Component({
    selector: 'micro-finance-add-edit-branch',
    templateUrl: './add-edit-branch.component.html',
    styleUrls: ['./add-edit-branch.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class AddEditBranchComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'INSERT';
  editObject: any = {};
  branchForm!: FormGroup;
  riskForm!: FormGroup;
  activeIndex: number = 0;
  activeTabIndex: number = 0;
  regionList: any = [];
  countryList: any = [];
  stateList: any = [];
  cityList: any = [];
  villageList: any = [];
  productTypeList: any[] = [];
  loanTypeList: any[] = [];

  entryMethodList: any[] = [];
  loanRenewList: any[] = [];
  branchClosedList: any[] = [];
  branchRiskReasonList: any[] = [];

  yesNoList = [
    { key: 'Y', nameAr: 'نعم', nameEn: 'Yes' },
    { key: 'N', nameAr: 'لا', nameEn: 'No' },
  ];
  branchStatusList = [
    { key: 'Y', nameAr: 'مفتوح', nameEn: 'Open' },
    { key: 'N', nameAr: 'مغلق', nameEn: 'Closed' },
  ];
  userSession!: LoginResponseModel;
  accordionAxtiveIdx = 0;
  tabIndex: any;
  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private portfolioService: PortfolioService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.BRANCHES-ADD-EDIT-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.createBranchForm();
    this.createRiskForm();

    this.getAllRegions();
    this.getAllCountry(1);
    // this.onRegionChange();
    this.getParamsOnStart();
    await this.getScreenPermissionOnStart();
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
            await lastValueFrom(this.lookupService.getOnebranches(data['id']))
          )?.result;
          let branchData = allData;
          if (data['mode']) {
            this.isEditMode = 'VIEW';
            this.branchForm.disable({ emitEvent: true });
            this.getAllCountry(branchData['regionalId']);
            this.getDataOnStart(allData);
            branchData.branchForm.get('productsBr').controls.forEach((ele: any) => {
              ele.disable({ emitEvent: true });
            });
            // this.branchForm.disable();
          } else {
            this.isEditMode = 'UPDATE';
            this.enableControlsOnUpdate();
            this.getAllCountry(branchData['regionalId']);
            this.getDataOnStart(allData);
          }
        } else {
          this.isEditMode = 'INSERT';
          this.getAllProductType();
        }
      });
  }
  getDataOnStart(branchData: any) {
    this.getAllProductType();
    forkJoin([
      this.lookupService.getAllState(branchData.regionalId, branchData.countryId),
      this.lookupService.getAllCity(
        branchData.regionalId,
        branchData.countryId,
        branchData.stateId
      ),
      this.lookupService.getAllVillage(
        branchData.regionalId,
        branchData.countryId,
        branchData.stateId,
        branchData.cityId
      ),
      this.lookupService.getDomainSystemAllEntry(),
      this.lookupService.getDomainSystemLoanStatus(),
      this.lookupService.getDomainSystemBranchRisk(),
      this.lookupService.getDomainSystemBranchReason(),
    ])
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.stateList = data[0].result;
        this.cityList = data[1].result;
        this.villageList = data[2].result;
        this.entryMethodList = data[3].result;
        this.loanRenewList = data[4].result;
        this.branchClosedList = data[5].result;
        this.branchRiskReasonList = data[6].result;
        this.enableControlsOnUpdate();
        this.populateBranchData(branchData);
      });
  }
  enableControlsOnUpdate() {
    this.branchForm.get('branchAddress.countryId')?.enable();
    this.branchForm.get('branchAddress.stateId')?.enable();
    this.branchForm.get('branchAddress.cityId')?.enable();
    this.branchForm.get('branchAddress.villageId')?.enable();
    this.branchForm.get('branchAddress.Loan_type')?.enable();
  }

  closeDialog() {
    this.getRouter().navigate(['/lookups/branches']);
  }

  createBranchForm() {
    this.branchForm = this.getFormBuilder.group({
      branchInfo: this.getFormBuilder.group({
        brcode: [{ value: null, disabled: true }],
        nameAr: [
          '',
          [
            Validators.required,
            CustomValidation.isArabicOnly,
            CustomValidation.startWithSpace,
          ],
        ],
        nameEn: [
          '',
          [
            Validators.required,
            CustomValidation.isEnglishOnly,
            CustomValidation.startWithSpace,
          ],
        ],
        eodStatus: ['Y', [Validators.required]],
        licenseNo: ['', [Validators.maxLength(20),CustomValidation.isnumericpattern]],
        newRequestStatus: ['Y', []],
        collectionStatus: ['Y', []],
        collectionBrsStatus: ['Y', []],
        erpMapping: [
          '',
          [Validators.required, Validators.maxLength(5), CustomValidation.isnumeric],
        ],
        closedBranch: ['Y', Validators.required],
        mcCode: [this.userSession.mcCode, [Validators.required]],
      }),
      branchAddress: this.getFormBuilder.group({
        regionalId: [1, [Validators.required]],
        countryId: [{ value: null, disabled: false }, [Validators.required]],
        stateId: [{ value: null, disabled: true }, [Validators.required]],
        cityId: [{ value: null, disabled: true }, [Validators.required]],
        villageId: [{ value: null, disabled: true }, [Validators.required]],
        address: ['', [Validators.required, CustomValidation.startWithSpace]],
      }),
      branchContact: this.getFormBuilder.group({
        tele1: ['', [Validators.required, CustomValidation.startWith01Validator]],
        tele2: ['', [CustomValidation.startWith01Validator]],
        tele3: ['', [CustomValidation.startWith01Validator]],
        email: ['', [Validators.required, CustomValidation.isEmail]],
      }),

      productsBr: this.getFormBuilder.array([]),
      // riskBrData: this.getFormBuilder.array([]),
    });
  }

  createRiskForm() {
    this.riskForm = this.getFormBuilder.group({
      riskBrData: this.getFormBuilder.array([]),
    });
  }

  getProductArray() {
    return this.branchForm.get('productsBr') as UntypedFormArray;
  }

  productArrayItem(data?: any) {
    if (data) {
      return this.getFormBuilder.group({
        prodType: [data.prodType, [Validators.required]],
        loanType: [data.loanType, [Validators.required]],
        selectedItems: [[]],
      });
    } else {
      return this.getFormBuilder.group({
        prodType: [null, [Validators.required]],
        loanType: [null, [Validators.required]],
        selectedItems: [null],
      });
    }
  }

  addProductArrayItem() {
    if (this.getProductArray().length > 0) {
      let { prodType, loanType } = this.getProductArray()
        .at(this.getProductArray().length - 1)
        .getRawValue();
      if (!prodType && !loanType) {
        this.getProductArray().markAllAsTouched();
        this.getAlertToaster().showToastWarn(
          '',
          this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
        );
      } else {
        this.getProductArray().push(this.productArrayItem());
      }
    } else {
      this.getProductArray().push(this.productArrayItem());
    }
  }

  removeProductArrayItem(idx: number) {
    this.getProductArray().removeAt(idx);
  }

  // risk array and add with delete
  getRiskArray() {
    return this.riskForm.get('riskBrData') as UntypedFormArray;
  }

  getAllRegions() {
    this.lookupService
      .getAllRegions()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.regionList = data.result;
      });
  }

  getAllCountry(regionCode: number) {
    this.lookupService
      .getAllCountry(regionCode)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.countryList = data.result;
      });
  }

  onCountryChange(e: any) {
    this.branchForm.get('branchAddress.stateId')?.enable();
    this.lookupService
      .getAllState(
        this.branchForm.get('branchAddress.regionalId')?.value,
        this.branchForm.get('branchAddress.countryId')?.value
      )
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.stateList = data.result;
      });
  }

  onStateChange(e: any) {
    let stateObj = this.stateList.find((ele) => ele.stateId === e.value);
    this.branchForm.get('branchAddress.cityId')?.enable();
    this.lookupService
      .getAllCity(
        stateObj.regionId,
        this.branchForm.get('branchAddress.countryId')?.value,
        this.branchForm.get('branchAddress.stateId')?.value
      )
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.cityList = data.result;
      });
    this.branchForm.get('branchAddress').get('regionalId').setValue(stateObj.regionId);
  }

  onCityChange(e: any) {
    let cityObj = this.cityList.find((ele) => ele.cityId === e.value);
    this.branchForm.get('branchAddress.villageId')?.enable();
    this.lookupService
      .getAllVillage(
        cityObj.regionId,
        this.branchForm.get('branchAddress.countryId')?.value,
        this.branchForm.get('branchAddress.stateId')?.value,
        this.branchForm.get('branchAddress.cityId')?.value
      )
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.villageList = data.result;
      });
  }

  getAllProductType() {
    this.lookupService
      .getAllProduct()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.productTypeList = data.result;
      });
  }

  onProductTypeChange(e: any, idx: number) {
    this.getProductArray().at(idx).get('loanType')?.enable();
    this.getProductArray().at(idx).get('loanType')?.addValidators([Validators.required]);
    this.getProductArray().at(idx).updateValueAndValidity();
    this.getAllLoanType(e.value, idx);
  }

  onProductTypeRiskChange(e: any, idx: number) {
    this.getRiskArray().at(idx).get('loanType')?.enable();
    this.getProductArray().at(idx).get('loanType')?.setValidators([Validators.required]);
    this.getRiskArray().at(idx).updateValueAndValidity();
    this.getAllLoanType(e.value, idx);
  }

  async getAllLoanType(prodId: any, idx: number) {
    try {
      let res = (await lastValueFrom(this.lookupService.getAllLoanTypeByProduct(prodId)))
        .result;
      this.getProductArray().at(idx).get('selectedItems').setValue(res);
      this.loanTypeList = res;
    } catch (error) {
      this.loanTypeList = [];
      this.getProductArray().at(idx).get('selectedItems').setValue([]);
    }
  }

  onActiveIndexChange(e: any) {
    this.activeIndex = e;
  }

  handleTabChange(e) {
    this.tabIndex = e.index;
    if (this.tabIndex == 1) {
      this.getRiskData();
    }
  }

  getRiskData() {
    if (this.isEditMode == 'UPDATE') {
      let brCode = this.branchForm.get('branchInfo').get('brcode').value;
      this.portfolioService.getBranchRiskByBrCode(brCode).subscribe((data) => {
        if (data.result) {
          this.populateRiskData(data.result);
        }
      });
    }
  }

  populateRiskData(data: any) {
    this.getRiskArray().clear();
    data.forEach(async (ele: any) => {
      let res = (
        await lastValueFrom(this.lookupService.getAllLoanTypeByProduct(ele.prodType))
      ).result;
      this.getRiskArray().push(
        this.getFormBuilder.group({
          seq: [ele.seq],
          prodType: [{ value: String(ele.prodType).valueOf(), disabled: true }],
          loanType: [{ value: ele.loanType, disabled: true }],
          entryMethod: [{ value: ele.entryMethod, disabled: true }],
          renew: [{ value: ele.renew, disabled: true }],
          closedFlag: [ele.closedFlag],
          reasonFlag: [String(ele.reasonFlag).valueOf()],
          notes: [ele.notes],
          selectedItems: [res],
        })
      );
    });

    this.riskForm.updateValueAndValidity({ emitEvent: true });
  }
  tabValidation() {
    console.log(this.branchForm.get('branchInfo').value);
    if (this.branchForm.get('branchInfo').invalid) {
      this.activeIndex = 0;
      this.branchForm.get('branchInfo').markAllAsTouched();
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
    } else if (this.branchForm.get('branchAddress').invalid) {
      this.activeIndex = 1;
      this.branchForm.get('branchAddress').markAllAsTouched();
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
    } else if (this.branchForm.get('branchContact').invalid) {
      this.activeIndex = 2;
      this.branchForm.get('branchContact').markAllAsTouched();
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
    } else if (this.branchForm.get('productsBr').invalid) {
      this.activeIndex = 3;
      this.branchForm.get('productsBr').markAllAsTouched();
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
    }
  }

  save() {
    if (this.branchForm.invalid) {
      console.log(this.branchForm.getRawValue());
      this.tabValidation();
    } else {
      const { branchInfo, branchAddress, branchContact, ...rest } =
        this.branchForm.getRawValue();
      delete branchInfo.brCode;
      let prodBrFinal = rest.productsBr.map((ele) => ({
        prodType: ele.prodType,
        loanType: ele.loanType,
      }));

      this.lookupService
        .addBranch({
          ...branchInfo,
          ...branchAddress,
          ...branchContact,
          ...{ ...rest, productsBr: prodBrFinal },
        })
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.closeDialog();
          } else {
          }
        });
    }
  }

  updateCurrentTab() {
    if (this.tabIndex == 1) this.updateRisk();
    else this.update();
  }

  update() {
    if (this.branchForm.invalid) {
      this.tabValidation();
    } else {
      const { branchInfo, branchAddress, branchContact, ...rest } =
        this.branchForm.getRawValue();
      let prodBrFinal = rest.productsBr.map((ele) => ({
        prodType: ele.prodType,
        loanType: ele.loanType,
      }));

      this.lookupService
        .updateBranch({
          ...branchInfo,
          ...branchAddress,
          ...branchContact,
          ...{ ...rest, productsBr: prodBrFinal },
        })
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.closeDialog();
          }
        });
    }
  }

  updateRisk() {
    if (this.riskForm.invalid) {
      this.riskForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
    } else {
      const riskObj = this.riskForm.getRawValue().riskBrData.map((x: any) => {
        return {
          seq: x.seq,
          reasonFlag: Number(x.reasonFlag),
          closedFlag: x.closedFlag,
          notes: x.notes,
        };
      });
      this.portfolioService.updateBranchRiskByBrCode(riskObj).subscribe((data) => {
        this.getAlertToaster().showToastSuccess(
          '',
          this.Locz(`${this.commonMessages}UPDATED-TEXT`)
        );
        this.activeIndex = 0;
      });
      return;
    }
  }

  async populateBranchData(brData: any) {
    let data: BranchModel = brData;
    this.branchForm.get('branchInfo').patchValue({
      brcode: data.brcode,
      nameAr: data.nameAr,
      nameEn: data.nameEn,
      eodStatus: data.eodStatus,
      licenseNo: data.licenseNo,
      newRequestStatus: data.newRequestStatus,
      collectionStatus: data.collectionStatus,
      collectionBrsStatus: data.collectionBrsStatus,
      erpMapping: data.erpMapping,
      closedBranch: data.closedBranch,
      mcCode: data.mcCode,
    });
    this.branchForm.get('branchAddress').patchValue({
      regionalId: data.regionalId,
      countryId: data.countryId,
      stateId: data.stateId,
      cityId: data.cityId,
      villageId: data.villageId,
      address: data.address,
    });
    this.branchForm.get('branchContact').patchValue({
      email: data.email,
      tele1: data.tele1,
      tele2: data.tele2,
      tele3: data.tele3,
    });

    // populate product form arrays
    if (brData.productsBr) {
      this.getProductArray().removeAt(0);
      let res = (await lastValueFrom(this.lookupService.getAllLoanTypeByProduct(1)))
        .result;
      brData.productsBr.forEach((ele: any, idx: number) => {
        this.getProductArray().push(
          this.getFormBuilder.group({
            prodType: [String(ele.prodType).valueOf(), [Validators.required]],
            loanType: [ele.loanType, [Validators.required]],
            selectedItems: [res],
          })
        );
      });
    }
  }
}
