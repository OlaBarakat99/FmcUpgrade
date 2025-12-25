import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormGroup, UntypedFormArray, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { ExpensesModel } from '@microSharedLib/core/models/interfaace/Entity/ExpensesModel.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { FinancialPoliciesService } from '@microSharedLib/services/financial-policies.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as moment from 'moment';
import { lastValueFrom } from 'rxjs';
import { FormControl } from '@angular/forms';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';

@Component({
    selector: 'micro-finance-add-edit-expenses',
    templateUrl: './add-edit-expenses.component.html',
    styleUrls: ['./add-edit-expenses.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class AddEditExpensesComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'INSERT';
  expensesForm!: FormGroup;
  userSession!: LoginResponseModel;
  expenseTypeList = [];
  collectTypeList = [];
  collectStepList = [];
  glNoList = [];
  SubglList = [];
  amtTypeList = [];
  expenseData: any;

  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private financialPoliciesService: FinancialPoliciesService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.EXPENSES-ADD-EDIT-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAllLookups();
    this.getAppLanguage();
    this.getParamsOnStart();
    this.createExpensesForm();

    this.getFormValueChanges();
    this.getScreenPermissionOnStart();
    this.expValidation();
    this.valueChangeFunctions();
    this.expensesForm.get('glno').valueChanges.subscribe((data) => {
      if (data)
        this.financialPoliciesService.getExpensesSubGl(data).subscribe((result) => {
          this.SubglList = result.result;
        });
    });

    this.expensesForm.get('amtType').valueChanges.subscribe((data) => {
      if (data == 'PRM') {
        this.expensesForm.get('expMinAmt').reset();
        this.expensesForm.get('expMinAmt').disable();
        this.expensesForm.get('expMaxAmt').reset();
        this.expensesForm.get('expMaxAmt').disable();
        this.expensesForm.get('rate').reset();
        this.expensesForm.get('rate').disable();
        this.expensesForm.get('fixedAmt').disable();
        this.expensesForm.get('fixedAmt').setValue(0);
      } else if (data == 'AMT') {
        this.expensesForm.get('expMinAmt').reset();
        this.expensesForm.get('expMinAmt').disable();
        this.expensesForm.get('expMaxAmt').reset();
        this.expensesForm.get('expMaxAmt').disable();
        this.expensesForm.get('rate').reset();
        this.expensesForm.get('rate').disable();
        this.expensesForm.get('fixedAmt').enable();
      } else {
        this.expensesForm.get('rate').enable();
        this.expensesForm.get('expMaxAmt').enable();
        this.expensesForm.get('expMinAmt').enable();
        this.expensesForm.get('fixedAmt').disable();
        this.expensesForm.get('fixedAmt').setValue(0);
      }
    });
  }

  valueChangeFunctions() {
    this.DateValueChanges();
  }
  DateValueChanges() {
    const endDateControl = this.expensesForm.get('endDate');
    const startDateControl = this.expensesForm.get('startDate');

    endDateControl.valueChanges.subscribe(() => this.endDateChange());
    startDateControl.valueChanges.subscribe(() => this.endDateChange());
  }

  endDateChange() {
      let startDate: any
      let endDate: any;
      startDate = this.expensesForm.get('startDate').value;
      endDate = this.expensesForm.get('endDate').value;
      
      startDate =  moment(startDate, 'DD/MM/YYYY')
      endDate =  moment(endDate,'DD/MM/YYYY')
      if (endDate.isBefore(startDate)){
        this.expensesForm.get('endDate').markAsTouched();
        this.expensesForm.get('endDate').markAsDirty();
        this.expensesForm
          .get('endDate')
          .setErrors({ endDateGreaterThanOpenDate: true }, { emitEvent: true });
      } else {
        this.expensesForm.get('endDate').setErrors(null);
        if(this.expensesForm.get('endDate').value == null){
          this.expensesForm.get('endDate').setErrors({ required: true }, { emitEvent: true });
        }
      }
    }

  getFormValueChanges() {
    this.expensesForm.get('expType').valueChanges.subscribe((data) => {
      if (data) this.changeExpenseType(data);
    });
  }
  expValidation() {
    const controlFrom = this.expensesForm.get('expMinAmt') as FormControl;
    const controlTo = this.expensesForm.get('expMaxAmt') as FormControl;
    controlTo.valueChanges
      .pipe(untilDestroyed(this))
      .subscribe((res) => this.fromToValueValidation(controlFrom, controlTo));
    controlFrom.valueChanges
      .pipe(untilDestroyed(this))
      .subscribe((res) => this.fromToValueValidation(controlFrom, controlTo));
  }
  changeExpenseType(x) {
    if (x == 'CIF') {
      this.financialPoliciesService
        .getExpenseStep('EXPENSES_COLLECT_STEP_CIF')
        .subscribe((data) => {
          this.collectStepList = data.result;
        });
      this.lookupService.getDomainSystemCollectTypeCIF().subscribe((data) => {
        this.collectTypeList = data.result;
      });
    } else if (x == 'CO') {
      this.collectStepList = [];
      this.expensesForm.get('collectType').setValue(null);
      this.lookupService.getDomainSystemCollectType().subscribe((data) => {
        this.collectTypeList = data.result;
      });
    } else {
      this.collectStepList = [];
    }

    this.expensesForm.get('collectType').valueChanges.subscribe((data) => {
      if (data) this.changeCollectType();
    });
  }

  changeCollectType() {
    let z = this.expensesForm.get('collectType').value;
    if (z == 'REQUEST') {
      this.financialPoliciesService
        .getExpenseStep('EXPENSES_COLLECT_STEP_CO_REQUEST')
        .subscribe((data) => {
          this.collectStepList = data.result;
          this.expensesForm.get('collectStep').setValue(this.expenseData.collectStep);
        });
    }
    if (z == 'ISSUE') {
      this.financialPoliciesService
        .getExpenseStep('EXPENSES_COLLECT_STEP_CO_ISSUE')
        .subscribe((data) => {
          this.collectStepList = data.result;
          this.expensesForm.get('collectStep').setValue(this.expenseData.collectStep);
        });
    }
    if (z == 'PRM') {
      this.financialPoliciesService
        .getExpenseStep('EXPENSES_COLLECT_STEP_CO_PRM')
        .subscribe((data) => {
          this.collectStepList = data.result;
          this.expensesForm.get('collectStep').setValue(this.expenseData.collectStep);
        });
    }
  }

  createExpensesForm() {
    this.expensesForm = this.getFormBuilder.group({
      expCode: [null],
      nameAr: [null, [Validators.required, CustomValidation.isArabicOnly,CustomValidation.startWithSpace]],
      nameEn: [null, [CustomValidation.isEnglishOnly,CustomValidation.startWithSpace]],
      expType: [null, [Validators.required]],
      collectType: [null, [Validators.required]],
      collectStep: [null, [Validators.required]],
      amtType: [{ value: null, disabled: false }, [Validators.required]],
      rate: [{ value: null, disabled: false }, [Validators.required]],
      fixedAmt: [{ value: null, disabled: false }, [Validators.required]],
      expMinAmt: [{ value: null, disabled: false }, [Validators.required]],
      expMaxAmt: [{ value: null, disabled: false }, [Validators.required]],
      glno: [null, [Validators.required]],
      subgl: [0],
      startDate: [this.userSession.appDate, [Validators.required]],
      endDate: [this.userSession.appDate, [Validators.required]],
    });
  }

  getAllLookups() {
    //expense type
    this.lookupService.getDomainSystemExpensesType().subscribe((data) => {
      this.expenseTypeList = data.result;
    });
    //expense type

    //collect type
    // this.lookupService.getDomainSystemCollectType().subscribe((data) => {
    //   this.collectTypeList = data.result;
    // });
    //collect type

    //gl number
    this.financialPoliciesService.getExpensesGlNumber().subscribe((data) => {
      this.glNoList = data.result;
    });
    //gl number

    //amount Type
    this.financialPoliciesService.getAmountType().subscribe((data) => {
      this.amtTypeList = data.result;
    });
    //amount Type
  }

  closeDialog() {
    this.getRouter().navigate(['/financial-policies/expenses']);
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
            await lastValueFrom(this.financialPoliciesService.getOneExpense(data['id']))
          )?.result;
          this.expenseData = allData;
          this.populateBasicData(this.expenseData);
          if (data['mode']) {
            this.isEditMode = 'VIEW';
            this.expensesForm.disable({ emitEvent: true });
          } else {
            this.isEditMode = 'UPDATE';
          }
        } else {
          this.isEditMode = 'INSERT';
        }
      });
  }

  populateBasicData(userData: any) {
    let data: ExpensesModel = userData;
    this.expensesForm.patchValue(data);
  }

  save() {
    if (this.expensesForm.invalid) {
      this.expensesForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae Fill Required Fields');
    } else {
      const expenseData = this.expensesForm.getRawValue();
      delete expenseData.expCode;
      for (const key in expenseData) {
        if (expenseData[key] instanceof Date) {
          expenseData[key] = moment(expenseData[key]).format('DD/MM/YYYY');
        }
      }
      this.financialPoliciesService
        .addExpense(expenseData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.closeDialog();
        });
    }
  }

  update() {
    if (this.expensesForm.invalid) {
      this.expensesForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const expenseData = this.expensesForm.getRawValue();
      for (const key in expenseData) {
        if (expenseData[key] instanceof Date) {
          expenseData[key] = moment(expenseData[key]).format('DD/MM/YYYY');
        }
      }
      this.financialPoliciesService
        .updateExpense(expenseData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.closeDialog();
        });
    }
  }
}
