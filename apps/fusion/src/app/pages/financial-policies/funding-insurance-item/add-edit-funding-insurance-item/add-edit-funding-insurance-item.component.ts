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
import { forkJoin, lastValueFrom } from 'rxjs';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';

@Component({
    selector: 'micro-finance-add-edit-funding-insurance-item',
    templateUrl: './add-edit-funding-insurance-item.component.html',
    styleUrls: ['./add-edit-funding-insurance-item.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class AddEditFundingInsuranceItemComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'INSERT';
  fundingInsuranceForm!: FormGroup;
  userSession!: LoginResponseModel;
  insuranceCompaniesList: any;
  genderList: any;
  glKindList: any;
  totalIncDocAmt: number = 0;
  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private financialPoliciesService: FinancialPoliciesService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUNDING-INSURANCE-ITEM-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.createFundingInsuranceForm();
    this.getAllLookups();
    this.getAppLanguage();
    this.getParamsOnStart();
    await this.getScreenPermissionOnStart();
    this.valueChangeFunctions();
    this.fundingInsuranceForm
      .get('insAmount')
      ?.valueChanges.pipe(untilDestroyed(this))
      .subscribe(() => this.calculateTotalIns());
    this.fundingInsuranceForm
      .get('insRev')
      ?.valueChanges.pipe(untilDestroyed(this))
      .subscribe(() => this.calculateTotalIns());
  }
  valueChangeFunctions() {
    this.DateValueChanges();
    this.custAgeValueChange();
  }
  calculateTotalIns(): void {
    const controlA = this.fundingInsuranceForm.get('insRev')?.value || 0;
    const controlB = this.fundingInsuranceForm.get('insAmount')?.value || 0;
    this.totalIncDocAmt = controlA + controlB;
  }
  createFundingInsuranceForm() {
    this.fundingInsuranceForm = this.getFormBuilder.group({
      insCode: [null],
      nameAr: [
        null,
        [
          Validators.required,
          CustomValidation.isArabicAlphaNumeric,
          CustomValidation.startWithSpace,
        ],
      ],
      nameEn: [
        null,
        [
          Validators.required,
          CustomValidation.isEnglishAlphaNumeric,
          CustomValidation.startWithSpace,
        ],
      ],
      insCompany: [null, [Validators.required]],
      custGender: [null],
      custAgeFrom: [20, [Validators.required]],
      custAgeTo: [60, [Validators.required]],
      noOfDocs: [
        0,
        [CustomValidation.integerValidator(), Validators.min(0), Validators.max(99)],
      ],
      startDate: [this.userSession.appDate, [Validators.required]],
      endDate: [this.userSession.appDate, [Validators.required]],
      insAmount: [0, [Validators.required]],
      insRev: [0, [Validators.required]],
      insMonths: [12, [Validators.required]],
      insGlno: [null, [Validators.required]],
      revGlno: [null, [Validators.required]],
      incGlno: [null, [Validators.required]],
      orgFlag: ['N'], // Default value for orgFlag
    });
  }
  getAllLookups() {
    forkJoin([
      this.financialPoliciesService.getAllInsuranceCompaniesList(),
      this.lookupService.getGenders(),
      this.financialPoliciesService.getAllGlKindZero(),
    ])
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.insuranceCompaniesList = data[0].result;
        this.genderList = data[1].result;
        this.glKindList = data[2].result;
      });
  }
  DateValueChanges() {
    const endDateControl = this.fundingInsuranceForm.get('endDate');
    const startDateControl = this.fundingInsuranceForm.get('startDate');

    endDateControl.valueChanges.subscribe(() => this.endDateChange());
    startDateControl.valueChanges.subscribe(() => this.endDateChange());
  }

  endDateChange() {
    let startDate: any
    let endDate: any;
    startDate = this.fundingInsuranceForm.get('startDate').value;
    endDate = this.fundingInsuranceForm.get('endDate').value;
    
    startDate =  moment(startDate, 'DD/MM/YYYY')
    endDate =  moment(endDate,'DD/MM/YYYY')
    
    if (endDate.isBefore(startDate)){
      this.fundingInsuranceForm.get('endDate').markAsTouched();
      this.fundingInsuranceForm.get('endDate').markAsDirty();
      this.fundingInsuranceForm
        .get('endDate')
        .setErrors({ endDateGreaterThanOpenDate: true }, { emitEvent: true });
    } else {
      this.fundingInsuranceForm.get('endDate').setErrors(null);
      if(this.fundingInsuranceForm.get('endDate').value == null){
        this.fundingInsuranceForm.get('endDate').setErrors({ required: true }, { emitEvent: true });
      }
    }
  }
  custAgeValueChange() {
    const fromControl = this.fundingInsuranceForm.get('custAgeFrom');
    const toControl = this.fundingInsuranceForm.get('custAgeTo');

    fromControl.valueChanges.subscribe(() =>
      this.fromToValidation(fromControl, toControl)
    );
    toControl.valueChanges.subscribe(() => this.fromToValidation(fromControl, toControl));
  }
  fromToValidation(controlFrom, controlTo) {
    const value1 = controlFrom.value;
    const value2 = controlTo.value;
    if (value1 > value2) {
      controlTo.markAsTouched();
      controlTo.markAsDirty();
      controlTo.setErrors({ fromGreaterThanTo: true }, { emitEvent: true });
    } else {
      controlTo.setErrors(null);
    }
  }
  closeDialog() {
    this.getRouter().navigate(['/financial-policies/funding-insurance-item']);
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
            await lastValueFrom(
              this.financialPoliciesService.getOneFundingInsuranceProduct(data['id'])
            )
          )?.result;
          let fundingInsuranceData = allData;
          this.populateBasicData(fundingInsuranceData);
          if (data['mode']) {
            this.isEditMode = 'VIEW';
            this.fundingInsuranceForm.disable({ emitEvent: true });
          } else {
            this.isEditMode = 'UPDATE';
          }
        } else {
          this.isEditMode = 'INSERT';
        }
      });
  }

  populateBasicData(data: any) {
    this.fundingInsuranceForm.patchValue(data);
  }

  save() {
    if (this.fundingInsuranceForm.invalid) {
      this.fundingInsuranceForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae Fill Required Fields');
    } else {
      const fundingInsuranceData = this.fundingInsuranceForm.getRawValue();

      for (const key in fundingInsuranceData) {
        if (fundingInsuranceData[key] instanceof Date) {
          fundingInsuranceData[key] = moment(fundingInsuranceData[key]).format(
            'DD/MM/YYYY'
          );
        }
      }
      this.financialPoliciesService
        .addFundingInsuranceProducts(fundingInsuranceData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.closeDialog();
        });
    }
  }

  update() {
    if (this.fundingInsuranceForm.invalid) {
      this.fundingInsuranceForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const fundingInsuranceData = this.fundingInsuranceForm.getRawValue();

      for (const key in fundingInsuranceData) {
        if (fundingInsuranceData[key] instanceof Date) {
          fundingInsuranceData[key] = moment(fundingInsuranceData[key]).format(
            'DD/MM/YYYY'
          );
        }
      }
      this.financialPoliciesService
        .updateFundingInsuranceProducts(fundingInsuranceData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.closeDialog();
        });
    }
  }
}
