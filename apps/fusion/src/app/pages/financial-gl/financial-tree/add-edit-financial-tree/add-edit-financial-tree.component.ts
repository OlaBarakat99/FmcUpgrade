import { Component, Injector, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormArray, FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { FinanceService } from '@microSharedLib/services/finance.service';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { Accordion } from 'primeng/accordion';
import { forkJoin, lastValueFrom } from 'rxjs';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import * as moment from 'moment';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';

@Component({
    selector: 'micro-finance-add-edit-financial-tree',
    templateUrl: './add-edit-financial-tree.component.html',
    styleUrls: ['./add-edit-financial-tree.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class AddEditFinancialTreeComponent extends FusionBase implements OnInit {
  @ViewChild('financAccordion') financAccordion!: Accordion;
  yesNoList = [
    { key: 'Y', nameAr: 'نعم', nameEn: 'Yes' },
    { key: 'N', nameAr: 'لا', nameEn: 'No' },
  ];
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'INSERT';
  userSession!: LoginResponseModel;
  financeTreeForm!: FormGroup;
  glKindList: any[] = [];
  branchList: any[] = [];
  currencyList: any[] = [];
  financeChartObj: any = null;
  isGlKindValid = null;
  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private financeService: FinanceService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FINANCIAL-GL-TREE-ADD-EDIT.MESSAGES.';
    this.validationTranslationPrefix = 'PAGES.FINANCIAL-GL-TREE-ADD-EDIT.VALIDATION.';
  }
  accordionAxtiveIdx = 0;
  ngOnInit(): void {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.createGlTreeForm();
    this.getLookupDataOnStart();
    this.getParamsOnStart();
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

  getParamsOnStart() {
    this.getActivatedRoute()
      .params.pipe(untilDestroyed(this))
      .subscribe(async (data) => {
        if (data && data['id']) {
          console.log(data);
          let allData = (await lastValueFrom(this.lookupService.getGlKind()))?.result;
          let financeTreeData = allData;
          if (data['mode']) {
            this.isEditMode = 'VIEW';
            this.financeTreeForm.disable({ emitEvent: true });
          } else {
            this.isEditMode = 'UPDATE';
            this.financeTreeForm.get('accounts.glKind').disable();
          }
          this.getOneGlChart(data['id']);
        } else {
          this.isEditMode = 'INSERT';
        }
      });
  }

  getLookupDataOnStart() {
    forkJoin([
      this.lookupService.getGlKind(),
      this.lookupService.getAllbranches(),
      this.lookupService.getAllCurrency(),
    ])
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.glKindList = data[0].result;
        this.branchList = data[1].result;
        this.currencyList = data[2].result;
      });
  }

  createGlTreeForm() {
    this.financeTreeForm = this.getFormBuilder.group({
      accounts: this.getFormBuilder.group({
        glNo: [null, [Validators.required]],
        nameAr: [
          '',
          [
            Validators.required,
            CustomValidation.isArabicAlphaNumeric,
            CustomValidation.startWithSpace,
          ],
        ],
        nameEn: [
          '',
          [
            Validators.required,
            CustomValidation.isEnglishAlphaNumeric,
            CustomValidation.startWithSpace,
          ],
        ],
        glType: [null],
        glTypeName: [{ value: null, disabled: true }],
        glKind: [null, [Validators.required]],
        openDate: [{ value: this.userSession?.appDate, disabled: true }],
        endDate: [null],
        evaluationFlag: ['N'],
        revirseGlBal: ['N'],
      }),
      branches: this.getFormBuilder.group({
        branches: [null, [Validators.required]],
      }),
      currency: this.getFormBuilder.group({
        currencies: [null, [Validators.required]],
      }),
    });
  }
  save() {
    console.log(this.financeTreeForm.value)
    if (this.financeTreeForm.get('accounts')?.invalid) {
      this.getAlertToaster().showToastWarn('', 'Please complete accounts info data');
      this.financeTreeForm.get('accounts')?.markAllAsTouched();
      this.financAccordion.activeIndex = 0;
      return;
    }
    if (this.financeTreeForm.get('glSubName')?.invalid) {
      this.getAlertToaster().showToastWarn('', 'Please complete analytic account data');
      this.financeTreeForm.get('glSubName')?.markAllAsTouched();
      this.financAccordion.activeIndex = 1;
      return;
    }
    if (this.financeTreeForm.get('branches')?.invalid) {
      this.getAlertToaster().showToastWarn('', 'Please complete branches data');
      this.financeTreeForm.get('branches')?.markAllAsTouched();
      this.financAccordion.activeIndex = 2;
      return;
    }
    if (this.financeTreeForm.get('currency')?.invalid) {
      this.getAlertToaster().showToastWarn('', 'Please complete currency data');
      this.financeTreeForm.get('currency')?.markAllAsTouched();
      this.financAccordion.activeIndex = 3;
      return;
    }
    const { glSubName, branches, currency, accounts } = this.financeTreeForm.getRawValue();
    this.financeService
      .createFinancialChart({
        glSubName: glSubName,
        branches: branches.branches,
        currencies: currency.currencies,
        ...accounts,
        openDate: this.financeTreeForm.get('accounts.openDate')?.value,
        endDate: accounts.endDate ? moment(accounts.endDate).format('DD/MM/YYYY') : null,
      })
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.getRouter().navigate(['/financial/financial-tree']);
        }
      });
  }

  update() {
    if (this.financeTreeForm.get('accounts')?.invalid) {
      this.getAlertToaster().showToastWarn('', 'Please complete accounts info data');
      this.financeTreeForm.get('accounts')?.markAllAsTouched();
      this.financAccordion.activeIndex = 0;
      return;
    }
    if (this.financeTreeForm.get('branches')?.invalid) {
      this.getAlertToaster().showToastWarn('', 'Please complete branches data');
      this.financeTreeForm.get('branches')?.markAllAsTouched();
      this.financAccordion.activeIndex = 1;
      return;
    }
    if (this.financeTreeForm.get('currency')?.invalid) {
      this.getAlertToaster().showToastWarn('', 'Please complete currency data');
      this.financeTreeForm.get('currency')?.markAllAsTouched();
      this.financAccordion.activeIndex = 2;
      return;
    }
    const { glSubName, branches, currency, accounts } =
      this.financeTreeForm.getRawValue();
    this.financeService
      .editFinancialChart({
        glSubName: glSubName,
        branches: branches.branches,
        currencies: currency.currencies,
        ...accounts,
        openDate: moment(accounts.openDate).format('DD/MM/YYYY'),
        endDate: accounts.endDate,
      })
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.getRouter().navigate(['/financial/financial-tree']);
        } 
      });
  }

  async getOneGlChart(glno: any) {
    try {
      let charTitem = await lastValueFrom(this.financeService.getOneFinancialChart(glno));
      let data = charTitem.result;
      this.financeChartObj = data;
      this.populateGlChartForm(data);
    } catch (error) {}
  }

  populateGlChartForm(chartItem: any) {
    this.financeTreeForm.get('accounts.glNo').setValue(chartItem.glNo);
    this.financeTreeForm.get('accounts.glNo').disable();
    this.financeTreeForm.get('accounts.nameAr').setValue(chartItem.nameAr);
    this.financeTreeForm.get('accounts.nameEn').setValue(chartItem.nameEn);
    this.financeTreeForm.get('accounts.glType').setValue(chartItem.glType);
    this.financeTreeForm
      .get('accounts.glTypeName')
      .setValue(
        this.currentLanguage === 'ar' ? chartItem.glTypeNameAr : chartItem.glTypeNameEn
      );
    this.financeTreeForm
      .get('accounts.glKind')
      .setValue(String(chartItem.glKind).valueOf());
    this.isGlKindValid = Number(chartItem.glKind).valueOf();
    this.financeTreeForm
      .get('accounts.openDate')
      .setValue(moment(chartItem.openDate, 'DD/MM/YYYY').toDate());
    this.financeTreeForm
      .get('accounts.endDate')
      .setValue(chartItem?.endDate);
    this.financeTreeForm
      .get('accounts.evaluationFlag')
      .setValue(chartItem.evaluationFlag);
    this.financeTreeForm.get('accounts.revirseGlBal').setValue(chartItem.revirseGlBal);
    this.financeTreeForm.get('branches.branches').setValue(chartItem.branches);
    this.financeTreeForm.get('currency.currencies').setValue(chartItem.currencies);

    this.financeTreeForm.updateValueAndValidity({ emitEvent: true });
  }

  onActiveIndexChange(e: any) {
    this.accordionAxtiveIdx = e;
    this.financAccordion.activeIndex = e;
  }

  async onGlCodeChange(e: any) {
    let code = this.financeTreeForm.get('accounts.glNo')?.value;
    if (code) {
      try {
        let res = await lastValueFrom(this.financeService.getGlType(code));
        if (res) {
          let data = res.result[0];
          this.financeTreeForm.get('accounts.glType')?.setValue(data.glType);
          this.financeTreeForm.get('accounts.glTypeName')?.setValue(data.nameAr);
        }
      } catch (error) {
        this.getAlertToaster().showToastError('', 'Please Enter valid gl number');
        this.financeTreeForm.get('accounts.glNo')?.setErrors({ invalidGlno: true });
        this.financeTreeForm.get('accounts.glTypeName')?.setValue('');
        this.financeTreeForm.updateValueAndValidity({ emitEvent: true });
      }
    }
  }
}
