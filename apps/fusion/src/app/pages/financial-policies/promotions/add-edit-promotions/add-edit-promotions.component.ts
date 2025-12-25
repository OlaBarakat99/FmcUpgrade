import { Component, Injector, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormGroup, UntypedFormArray, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { FinancialPoliciesService } from '@microSharedLib/services/financial-policies.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as moment from 'moment';
import { concat, forkJoin, lastValueFrom } from 'rxjs';
import { Accordion } from 'primeng/accordion';

@Component({
    selector: 'micro-finance-add-edit-promotions',
    templateUrl: './add-edit-promotions.component.html',
    styleUrls: ['./add-edit-promotions.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class AddEditPromotionsComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'INSERT';
  activeIndex: number = 0;
  userSession!: LoginResponseModel;
  editObject: any = {};
  promotionForm!: FormGroup;
  @ViewChild('financAccordion') financAccordion!: Accordion;
  accordionAxtiveIdx = 0;
  noriskLoData = false;
  tabIndex: any = 0;
  interestList: any;
  expensesList: any;
  prodTypeList: any;
  loanTypeList: any;
  branchesList: any;
  genderList: any;
  riskList: any;
  renewList: any;
  List: any;

  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private financeService: FinancialPoliciesService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.PROMOTIONS-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.getParamsOnStart();
    this.createPromotionForm();
    this.getAllLookups();
    this.getScreenPermissionOnStart();
  }

  createPromotionForm() {
    this.promotionForm = this.getFormBuilder.group({
      codeId: [null],
      nameAr: [null],
      nameEn: [null],
      startDate: [null],
      endDate: [null],
      applyProductInterest: ['N'],
      applyProductExpenses: ['N'],
      withoutRequestFeesFlag: ['N'],
      withoutIntFlag: ['N'],
      withoutExpensesFlag: ['N'],
      removeIntPremiumFlag: ['N'],
      removeIntPremium: [null],
      applyNewIntFlag: ['N'],
      lowRiskIntCode: [{ value: null, disabled: true }],
      midRiskIntCode: [{ value: null, disabled: true }],
      hiRiskIntCode: [{ value: null, disabled: true }],
      expensesData: [[]],
      intFlag: [null],
      expensesFlag: [null],
      productsData: this.getFormBuilder.array([
        this.getFormBuilder.group({
          prodType: [null],
          loanType: [null],
          list: [[]],
        }),
      ]),
      branchesData: [],
    });
  }

  // getBasicDataGroup() {
  //   return this.promotionForm as FormGroup;
  // }

  // getConditionDataGroup() {
  //   return this.promotionForm.get('applyCondition') as FormGroup;
  // }

  // getProductDataGroup() {
  //   return this.promotionForm.get('applyCondition').get('products') as FormGroup;
  // }

  // getRegionDataGroup() {
  //   return this.promotionForm.get('applyCondition').get('regionCodes') as FormGroup;
  // }

  // getCifDataGroup() {
  //   return this.promotionForm.get('applyCondition').get('cif') as FormGroup;
  // }

  ProductDeatilsDataItem(data?: any) {
    if (data) {
      return this.getFormBuilder.group({
        prodType: [data.prodType],
        loanType: [data.loanType],
        list: [[]],
      });
    } else {
      return this.getFormBuilder.group({
        prodType: [null, [Validators.required]],
        loanType: [null, [Validators.required]],
        list: [[]],
      });
    }
  }

  getProductDeatilsDataGroup() {
    return this.promotionForm.get('productsData') as UntypedFormArray;
  }

  addProductDeatilsDataGroup() {
    this.getProductDeatilsDataGroup().push(this.ProductDeatilsDataItem());
  }

  removeProductDeatilsDataGroup(idx: number) {
    this.getProductDeatilsDataGroup().removeAt(idx);
  }

  clearProductDeatilsDataGroup() {
    this.getProductDeatilsDataGroup().removeAt(0);
    this.getProductDeatilsDataGroup().push(this.ProductDeatilsDataItem());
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
            await lastValueFrom(this.financeService.getOneSetupPromotion(data['id']))
          )?.result;
          let promotionData = allData;
          this.populateBasicData(promotionData);
          if (data['mode']) {
            this.isEditMode = 'VIEW';
            this.promotionForm.disable({ emitEvent: true });
          } else {
            this.isEditMode = 'UPDATE';
          }
        } else {
          this.isEditMode = 'INSERT';
        }
      });
  }

  populateBasicData(data: any) {
    this.promotionForm.patchValue(data);

    if (data.withoutIntFlag == 'Y')
      this.promotionForm.get('intFlag').setValue('withoutIntFlag');
    if (data.removeIntPremiumFlag == 'Y')
      this.promotionForm.get('intFlag').setValue('removeIntPremiumFlag');
    if (data.applyNewIntFlag == 'Y')
      this.promotionForm.get('intFlag').setValue('applyNewIntFlag');

    if (data.withoutExpensesFlag == 'Y')
      this.promotionForm.get('expensesFlag').setValue('withoutExpensesFlag');

    if (data.expensesData)
      this.promotionForm.get('expensesFlag').setValue('applyExpensesFlag');

    if (data?.productsData) {
      this.getProductDeatilsDataGroup().removeAt(0);
      data?.productsData?.forEach((data: any, index) => {
        this.onProductTypeChange(data.prodType, index);
        this.getProductDeatilsDataGroup().push(
          this.getFormBuilder.group({
            prodType: [data.prodType],
            loanType: [data.loanType],
            list: [[]],
          })
        );
      });
    }
    data.productsData?.forEach((x, index) => {
      this.onProductTypeChange(x.prodType, index);
    });
    this.promotionForm.updateValueAndValidity();
  }

  async onProductTypeChange(e: any, idx: number) {
    let prod = e.value ? e.value : e;
    if (prod) {
      let res = (await lastValueFrom(this.lookupService.getAllLoanTypeByProduct(prod)))
        .result;
      this.List = res ?? [];
      this.getProductDeatilsDataGroup()
        .at(idx)
        .get('list')
        .setValue(res ?? []);
    }
  }

  async getAllLoanType(prodId: any, idx: number, loanType?: number) {
    try {
      let res = (await lastValueFrom(this.lookupService.getAllLoanTypeByProduct(prodId)))
        .result;
      this.getProductDeatilsDataGroup().at(idx).get('list')?.setValue(res);
      this.loanTypeList = res;
    } catch (error) {
      this.loanTypeList = [];
      this.getProductDeatilsDataGroup().at(idx).get('loanType').setValue([]);
    }

    this.getProductDeatilsDataGroup().at(idx).get('loanType').setValue(loanType);
  }

  getAllLookups() {
    this.financeService
      .getAllInterests()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.interestList = data.result;
      });

    this.financeService
      .getAllExpenses()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.expensesList = data.result;
      });

    this.lookupService
      .getAllProduct()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.prodTypeList = data.result.map((x) => {
          return {
            ...x,
            prodType: parseInt(x.prodType),
          };
        });
      });

    this.lookupService
      .getAllBranches()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.branchesList = data.result;
      });

    this.lookupService
      .getGenders()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.genderList = data.result;
      });

    this.lookupService
      .getAllWorkRisk()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.riskList = data.result.map((x) => {
          return {
            ...x,
            codeId: parseInt(x.codeId),
          };
        });
      });

    this.lookupService
      .getDomainSystemLoanStatus()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.renewList = data.result;
      });
  }

  onCheckBoxChange(e) {
    if (e.value == 'withoutIntFlag') {
      this.promotionForm.get('withoutIntFlag').setValue('Y');
      this.promotionForm.get('removeIntPremiumFlag').setValue('N');
      this.promotionForm.get('applyNewIntFlag').setValue('N');

      this.promotionForm.get('removeIntPremium').disable();
      this.promotionForm.get('removeIntPremium').reset();
      this.promotionForm.get('lowRiskIntCode').disable();
      this.promotionForm.get('midRiskIntCode').disable();
      this.promotionForm.get('hiRiskIntCode').disable();
    }

    if (e.value == 'removeIntPremiumFlag') {
      this.promotionForm.get('withoutIntFlag').setValue('N');
      this.promotionForm.get('removeIntPremiumFlag').setValue('Y');
      this.promotionForm.get('applyNewIntFlag').setValue('N');

      this.promotionForm.get('removeIntPremium').enable();
      this.promotionForm.get('lowRiskIntCode').disable();
      this.promotionForm.get('midRiskIntCode').disable();
      this.promotionForm.get('hiRiskIntCode').disable();
    }

    if (e.value == 'applyNewIntFlag') {
      this.promotionForm.get('withoutIntFlag').setValue('N');
      this.promotionForm.get('removeIntPremiumFlag').setValue('N');
      this.promotionForm.get('applyNewIntFlag').setValue('Y');

      this.promotionForm.get('removeIntPremium').disable();
      this.promotionForm.get('removeIntPremium').reset();
      this.promotionForm.get('lowRiskIntCode').enable();
      this.promotionForm.get('midRiskIntCode').enable();
      this.promotionForm.get('hiRiskIntCode').enable();
    }

    // this.promotionForm.updateValueAndValidity();
  }

  onExpensesCheckBoxChange(e) {
    if (e.value == 'withoutExpensesFlag') {
      this.promotionForm.get('withoutExpensesFlag').setValue('Y');
      this.promotionForm.get('expensesData').disable();
      this.promotionForm.get('expensesData').setValue([]);
    }
    if (e.value == 'applyExpensesFlag') {
      this.promotionForm.get('withoutExpensesFlag').setValue('N');
      this.promotionForm.get('expensesData').enable();
      this.promotionForm.get('expensesData').setValue([]);
    }
  }

  save() {
    if (this.promotionForm.invalid) {
      this.promotionForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const promotionData = this.promotionForm.getRawValue();
      delete promotionData.intFlag;
      delete promotionData.expensesFlag;
      for (const key in promotionData) {
        if (promotionData[key] instanceof Date) {
          promotionData[key] = moment(promotionData[key]).format('DD/MM/YYYY');
        }
      }
      this.financeService
        .addSetupPromotions(promotionData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.status == FusionHttpStatus.STATUS_EXCEPTION) {
            this.getAlertToaster().showToastError('', data.messages[0]);
          } else if (data.result.P_ERR_CODE > 0) {
            this.getAlertToaster().showToastError('', data.result.P_ERR_MSG);
          } else if (data.status == 'FAILURE') {
            this.getAlertToaster().showToastError('', 'failure');
          } else if (data.status == FusionHttpStatus.STATUS_SUCCESS) {
            this.getAlertToaster().showToastSuccess('', 'Promotion Created Successfully');
            this.closeDialog();
          }
        });
    }
  }

  closeDialog() {
    this.getRouter().navigate(['/financial-policies/promotions']);
  }

  update() {
    if (this.promotionForm.invalid) {
      this.promotionForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      if (this.tabIndex == 0) {
        const promotionData = this.promotionForm.getRawValue();
        delete promotionData.intFlag;
        delete promotionData.expensesFlag;
        if (promotionData.expensesData == null) promotionData.expensesData = [];
        for (const key in promotionData) {
          if (promotionData[key] instanceof Date) {
            promotionData[key] = moment(promotionData[key]).format('DD/MM/YYYY');
          }
        }
        this.financeService
          .updateSetupPromotions(promotionData)
          .pipe(untilDestroyed(this))
          .subscribe((data) => {
            if (data.status == FusionHttpStatus.STATUS_EXCEPTION) {
              this.getAlertToaster().showToastError('', data.messages[0]);
            } else if (data.result.P_ERR_CODE > 0) {
              this.getAlertToaster().showToastError('', data.result.P_ERR_MSG);
            } else if (data.status == 'FAILURE') {
              this.getAlertToaster().showToastError('', 'failure');
            } else if (data.status == FusionHttpStatus.STATUS_SUCCESS) {
              this.getAlertToaster().showToastSuccess(
                '',
                'Promotion Updated Successfully'
              );
              this.closeDialog();
            }
          });
      }
    }
  }
}
