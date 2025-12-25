import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { FinancialPoliciesService } from '@microSharedLib/services/financial-policies.service';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { lastValueFrom } from 'rxjs';
@Component({
    selector: 'micro-finance-add-edit-interests-pricing',
    templateUrl: './add-edit-interests-pricing.component.html',
    styleUrls: ['./add-edit-interests-pricing.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class AddEditInterestsPricingComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'INSERT';
  editObject: any = {};
  interestsForm!: FormGroup;
  userSession!: LoginResponseModel;
  intCalcTypeList = [];
  intVarList = [];
  hide: boolean = false;

  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private financialPoliciesService: FinancialPoliciesService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.INTERESTS-PRICING-ADD-EDIT-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAllLookups();
    this.getAppLanguage();
    this.getParamsOnStart();
    this.createInterestsForm();
    this.getScreenPermissionOnStart();
  }

  createInterestsForm() {
    this.interestsForm = this.getFormBuilder.group({
      nameAr: [null, [Validators.required, CustomValidation.isArabicAlphaNumeric]],
      nameEn: [null, [Validators.required, CustomValidation.isEnglishAlphaNumeric]],
      delayRateN: [0, [Validators.required]],
      delayRateR: [0, [Validators.required]],
      downPaymentRateN: [0, [Validators.required]],
      downPaymentRateR: [0, [Validators.required]],
      earlyPaymentRate: [5, [Validators.required]],
      intCalcType: ['1', [Validators.required]],
      intCode: [null],
      intRateN: [null, [Validators.required]],
      intRateR: [null, [Validators.required]],
      intVariable: ['F', [Validators.required]],
      intVariablePeriod: [null],
    });
  }

  getAllLookups() {
    this.lookupService.getDomainSystemInterestCalculationTypes().subscribe((data) => {
      this.intCalcTypeList = data.result;
    });

    this.lookupService.getDomainSystemInterestVariable().subscribe((data) => {
      this.intVarList = data.result;
    });
  }

  closeDialog() {
    this.getRouter().navigate(['/financial-policies/interests-pricing']);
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
            await lastValueFrom(this.financialPoliciesService.getOneInterest(data['id']))
          )?.result;
          let interestData = allData;
          this.populateBasicData(interestData);
          if (data['mode']) {
            this.isEditMode = 'VIEW';
            this.interestsForm.disable({ emitEvent: true });
          } else {
            this.isEditMode = 'UPDATE';
          }
        } else {
          this.isEditMode = 'INSERT';
        }
      });
  }

  populateBasicData(userData: any) {
    let data = userData;
    data.intCalcType = data.intCalcType.toString();
    this.interestsForm.patchValue(data);
  }

  save() {
    if (this.interestsForm.invalid) {
      this.interestsForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae Fill Required Fields');
    } else {
      const interestData = this.interestsForm.getRawValue();
      delete interestData.intCode;

      this.financialPoliciesService
        .addInterest(interestData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.getAlertToaster().showToastSuccess('', 'Interest Created Successfully');
          this.closeDialog();
        });
    }
  }

  update() {
    if (this.interestsForm.invalid) {
      this.interestsForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const interestData = this.interestsForm.getRawValue();

      this.financialPoliciesService
        .updateInterest(interestData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.getAlertToaster().showToastSuccess('', 'Interest Updated Succefully');
          this.closeDialog();
        });
    }
  }
}
