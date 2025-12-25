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
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';

@Component({
    selector: 'micro-finance-add-edit-setup-expenses-item',
    templateUrl: './add-edit-setup-expenses-item.component.html',
    styleUrls: ['./add-edit-setup-expenses-item.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class AddEditSetupExpensesItemComponent extends FusionBase implements OnInit {
  @ViewChild('dt') dt!: Table;

  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' = 'INSERT';
  editObject: any = {};
  expensesSetupForm!: FormGroup;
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
    this.expensesSetupForm.get('glno').valueChanges.subscribe((data) => {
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
            await lastValueFrom(this.expensesService.getExpensesDataByCode(data['code']))
          )?.result;
          let expensesSetupData = allData;
          this.populateBasicData(expensesSetupData);
          this.isEditMode = 'UPDATE';
        } else {
          this.isEditMode = 'INSERT';
          this.expensesSetupForm.get('defaultVaueForAllBranchesMonth').setValue(0);
          this.expensesSetupForm.get('defaultVaueForAllBranchesMonth').setValidators([Validators.required]);

          this.expensesSetupForm.get('defaultVaueForAllBranchesyear').setValue(0);
          this.expensesSetupForm.get('defaultVaueForAllBranchesyear').setValidators([Validators.required]);
          
        }
      });
  }

  getAllLookups() {
    this.financeService.getAllExpensesFinancialChart().subscribe((data) => {
      this.glNoList = data.result;
    });

    this.lookupService.getActiveStatus().subscribe((data) => {
      this.activeFlagList = data.result;
    });
  }

  populateBasicData(expensesSetupData: any) {
    if (expensesSetupData) {
      this.expensesSetupForm.patchValue(expensesSetupData);
      console.log(expensesSetupData);

      if (expensesSetupData.serials?.length == 0) {
        this.getDataArray().clear();
        this.addDataArrayItem();
      } else {
        this.getDataArray().clear();
        expensesSetupData.serials?.forEach((data: any) => {
          this.getDataArray().push(
            this.getFormBuilder.group({
              nameAr: [data.nameAr],
              nameEn: [data.nameEn],
              maxLimitPerMonth: [data.maxLimitPerMonth],
              maxLimitPerYear: [data.maxLimitPerYear],
              seq: [data.seq],
              brcode: [data.brcode],
              insertedPerMonth: [data.insertedPerMonth],
            })
          );
        });
        this.tableData = this.expensesSetupForm.get('serials').value;
        this.tableData = this.tableData.map((item, index) => ({
          ...item,
          index: index,
        }));
      }
    }
  }
  createSetupExpensesForm() {
    this.expensesSetupForm = this.getFormBuilder.group({
      expCode: [null],
      nameAr: [null, [Validators.required, CustomValidation.isArabicOnly, CustomValidation.startWithSpace]],
      nameEn: [null, [Validators.required, CustomValidation.isEnglishOnly, CustomValidation.startWithSpace]],
      glNameAr: [null],
      glNameEn: [null],
      glno: [null, [Validators.required]],
      subGl: [null],
      defaultVaueForAllBranchesMonth: [null],
      defaultVaueForAllBranchesyear: [null],
      activeFlag: ['Y', [Validators.required]],
      serials: this.getFormBuilder.array([
        this.getFormBuilder.group({
          nameAr: [null],
          nameEn: [null],
          maxLimitPerMonth: [null],
          maxLimitPerYear: [null],
          seq: [null],
          brcode: [null],
          insertedPerMonth: [null],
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
      insertedPerMonth: [null],
    });
  }
  dis(event: any) {
    if (event != '') {
      this.getDataArray().disable();
    } else {
      this.getDataArray().enable();
    }
  }
  getDataArray() {
    return this.expensesSetupForm.get('serials') as UntypedFormArray;
  }

  addDataArrayItem() {
    this.getDataArray().push(this.dataArrayItem());
  }

  closeDialog() {
    this.getRouter().navigate(['/expenses-revenue/setup-expenses-item']);
  }

  update() {
    if (this.expensesSetupForm.invalid) {
      this.expensesSetupForm.markAllAsTouched();
    } else {
      let expensesData = this.expensesSetupForm.getRawValue();
      expensesData.serials = expensesData.serials.filter((ser) => {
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
        .updateSetupExpenses(expensesData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if(data.status === FusionHttpStatus.STATUS_SUCCESS){
            this.closeDialog();
          }
        });
    }
  }

  save() {
    if (this.expensesSetupForm.invalid) {
      this.expensesSetupForm.markAllAsTouched();
    } else {
      let expensesData = this.expensesSetupForm.getRawValue();
      expensesData.serials = [];
      // expensesData.serials = expensesData.serials.map((ele, index) => {
      //   return {
      //     ...ele,
      //     seq: index + 1,
      //   };
      // });
      this.expensesService
        .saveSetupExpenses(expensesData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if(data.status === FusionHttpStatus.STATUS_SUCCESS){
            this.closeDialog();
          }
        });
    }
  }
}
