import { Component, Injector, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormGroup, UntypedFormArray, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { ExpensesService } from '@microSharedLib/services/expenses.service';
import { FinanceService } from '@microSharedLib/services/finance.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { lastValueFrom } from 'rxjs';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { Table } from 'jspdf-autotable';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
@Component({
    selector: 'micro-finance-add-edit-setup-revenu-item',
    templateUrl: './add-edit-setup-revenu-item.component.html',
    styleUrls: ['./add-edit-setup-revenu-item.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class AddEditSetupRevenuItemComponent extends FusionBase implements OnInit {
  @ViewChild('dt') dt!: Table;

  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' = 'INSERT';
  editObject: any = {};
  revenueSetupForm!: FormGroup;
  userSession!: LoginResponseModel;
  glNoList: any;
  subGlList: any;
  activeFlagList: any;
  tableData = [];

  constructor(
    injector: Injector,
    private expensesService: ExpensesService,
    private financeService: FinanceService,
    private lookupService: ApplicationLookupsService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.SETUP-EXPENSES-ITEM-PAGE.MESSAGES.';
  }

  ngOnInit(): void {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.createSetupExpensesForm();
    this.getParamsOnStart();
    this.getAllLookups();
    this.revenueSetupForm.get('glno').valueChanges.subscribe((data) => {
      if (data)
        this.financeService.getSubGlNumber(data).subscribe((result) => {
          this.subGlList = result.result;
        });
    });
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
        if (data && data['code']) {
          let allData = (
            await lastValueFrom(this.expensesService.getRevenuDataByCode(data['code']))
          )?.result;
          let expensesSetupData = allData;
          this.populateBasicData(expensesSetupData);
          this.isEditMode = 'UPDATE';
        } else {
          this.isEditMode = 'INSERT';
        }
      });
  }

  getAllLookups() {
    this.financeService.getAllRevFinancialChart().subscribe((data) => {
      this.glNoList = data.result;
    });

    this.lookupService.getActiveStatus().subscribe((data) => {
      this.activeFlagList = data.result;
    });
  }

  populateBasicData(expensesSetupData: any) {
    if (expensesSetupData) {
      this.revenueSetupForm.patchValue(expensesSetupData);
      console.log(expensesSetupData);

      if (expensesSetupData.branches?.length == 0) {
        this.getDataArray().clear();
        this.addDataArrayItem();
      } else {
        this.getDataArray().clear();
        expensesSetupData.branches?.forEach((data: any) => {
          this.getDataArray().push(
            this.getFormBuilder.group({
              nameAr: [data.nameAr],
              nameEn: [data.nameEn],
              maxLimitPerMonth: [data.maxLimitPerMonth],
              maxLimitPerYear: [data.maxLimitPerYear],
              seq: [data.seq],
              brcode: [data.brCode],
            })
          );
        });
        this.tableData = this.revenueSetupForm.get('branches').value;
        this.tableData = this.tableData.map((item, index) => ({
          ...item,
          index: index,
        }));
      }
    }
  }
  createSetupExpensesForm() {
    this.revenueSetupForm = this.getFormBuilder.group({
      revCode: [null],
      nameAr: [null, [Validators.required, CustomValidation.isArabicOnly]],
      nameEn: [null, [Validators.required, CustomValidation.isEnglishOnly]],
      glNameAr: [null],
      glNameEn: [null],
      glno: [null, [Validators.required]],
      subGl: [null],
      defaultValueForAllBranchesMonth: [null],
      defaultValueForAllBranchesYear: [null],
      activeFlag: ['Y', [Validators.required]],
      branches: this.getFormBuilder.array([
        this.getFormBuilder.group({
          nameAr: [null],
          nameEn: [null],
          maxLimitPerMonth: [null],
          maxLimitPerYear: [null],
          seq: [null],
          brcode: [null],
        }),
      ]),
    });
  }

  dataArrayItem() {
    return this.getFormBuilder.group({
      nameAr: [null],
      nameEn: [null],
      maxLimitPerMonth: [null],
      maxLimitPerYear: [null],
      seq: [null],
      brcode: [null],
    });
  }
  dis(event: any) {
    if (event.target.value != '') {
      this.getDataArray().disable();
    } else {
      this.getDataArray().enable();
    }
  }
  getDataArray() {
    return this.revenueSetupForm.get('branches') as UntypedFormArray;
  }

  addDataArrayItem() {
    this.getDataArray().push(this.dataArrayItem());
  }

  closeDialog() {
    this.getRouter().navigate(['/expenses-revenue/setup-revenue-item']);
  }

  update() {
    if (this.revenueSetupForm.invalid) {
      this.revenueSetupForm.markAllAsTouched();
    } else {
      let expensesData = this.revenueSetupForm.getRawValue();
      expensesData.branches = expensesData.branches.filter((ser) => {
        if (ser.maxLimitPerMonth) {
          if (!ser.maxLimitPerYear) ser.maxLimitPerYear = 0;
          return ser;
        }
        if (ser.maxLimitPerYear) {
          if (!ser.maxLimitPerMonth) ser.maxLimitPerMonth = 0;
          return ser;
        }
      });
      this.expensesService
        .updateSetupRevenue(expensesData, this.revenueSetupForm.get('revCode').value)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.closeDialog();
        });
    }
  }

  save() {
    if (this.revenueSetupForm.invalid) {
      this.revenueSetupForm.markAllAsTouched();
    } else {
      let expensesData = this.revenueSetupForm.getRawValue();
      expensesData.branches = [];
      // expensesData.branches = expensesData.branches.map((ele, index) => {
      //   return {
      //     ...ele,
      //     seq: index + 1,
      //   };
      // });
      this.expensesService
        .saveSetupRevenue(expensesData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.closeDialog();
        });
    }
  }
}
