import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { FinancialPoliciesService } from '@microSharedLib/services/financial-policies.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { lastValueFrom } from 'rxjs';
import { InsuranceCompaniesModel } from '@microSharedLib/core/models/interfaace/Entity/InsuranceCompaniesModel.interface';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';

@Component({
    selector: 'micro-finance-add-edit-insurance-companies',
    templateUrl: './add-edit-insurance-companies.component.html',
    styleUrls: ['./add-edit-insurance-companies.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class AddEditInsuranceCompaniesComponent extends FusionBase implements OnInit {
  insuranceCompaniesLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'INSERT';
  editObject: any = {};
  insuranceCompaniesForm!: FormGroup;
  userSession!: LoginResponseModel;

  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private financialPoliciesService: FinancialPoliciesService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.INSURANCE-COMPANY-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.getParamsOnStart();
    this.createInterestsForm();
    await this.getScreenPermissionOnStart();
  }

  createInterestsForm() {
    this.insuranceCompaniesForm = this.getFormBuilder.group({
      nameAr: [
        null,
        [
          Validators.required,
          CustomValidation.isArabicOnly,
          CustomValidation.startWithSpace,
        ],
      ],
      nameEn: [
        null,
        [
          Validators.required,
          CustomValidation.isEnglishOnly,
          CustomValidation.startWithSpace,
        ],
      ],
      address: [null, [Validators.required, CustomValidation.startWithSpace, CustomValidation.startWithSpecialCharacter]],
      contactPerson: [null, [Validators.required, CustomValidation.isArabicOnly, CustomValidation.startWithSpace]],
      mobileno: [null, [Validators.required, CustomValidation.startWith01Validator]],
      email: [null, [CustomValidation.isEmail, Validators.required]],
      coCode: [
        { value: null, disabled: true },
        [CustomValidation.isnumeric, Validators.required],
      ],
      phoneno1: [null, CustomValidation.startWith01Validator],
      phoneno2: [null, CustomValidation.startWith01Validator],
      activeFlag: ['N'],
    });
  }

  closeDialog() {
    this.getRouter().navigate(['/financial-policies/insurance-companies']);
  }

  getAppLanguage(): void {
    this.insuranceCompaniesLanguage = this.getFusionHelper().getActiveLanguage(
      LocalStorageKeys.APP_LANG
    );
    this.getTranslation()
      .onLangChange.pipe(untilDestroyed(this))
      .subscribe((lang) => {
        this.insuranceCompaniesLanguage = lang?.lang;
      });
  }

  async getParamsOnStart() {
    this.getActivatedRoute()
      .params.pipe(untilDestroyed(this))
      .subscribe(async (data) => {
        if (data && data['id']) {
          let allData = (
            await lastValueFrom(
              this.financialPoliciesService.getOneInsuranceCompanies(data['id'])
            )
          )?.result;
          this.populateBasicData(allData);
          if (data['mode'] === 'VIEW') {
            this.isEditMode = 'VIEW';
            this.insuranceCompaniesForm.disable({ emitEvent: true });
          } else {
            this.isEditMode = 'UPDATE';
          }
        } else {
          this.isEditMode = 'INSERT';
        }
      });
  }

  populateBasicData(userData: any) {
    let data: InsuranceCompaniesModel = userData;
    this.insuranceCompaniesForm.patchValue(data);
    this.insuranceCompaniesForm.get('coCode').disable();
  }

  save() {
    if (this.insuranceCompaniesForm.invalid) {
      this.insuranceCompaniesForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae Fill Required Fields');
    } else {
      const interestData = this.insuranceCompaniesForm.getRawValue();
      delete interestData.intCode;

      this.financialPoliciesService
        .createInsuranceCompanies(interestData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.closeDialog();
        });
    }
  }

  update() {
    if (this.insuranceCompaniesForm.invalid) {
      this.insuranceCompaniesForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const interestData = this.insuranceCompaniesForm.getRawValue();

      this.financialPoliciesService
        .updateInsuranceCompanies(interestData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.closeDialog();
        });
    }
  }
}
