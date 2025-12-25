import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { CurrencyModel } from '@microSharedLib/core/models/interfaace/Entity/CurrencyModel.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { FinanceService } from '@microSharedLib/services/finance.service';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { lastValueFrom } from 'rxjs';

@Component({
    selector: 'micro-finance-add-edit-currency',
    templateUrl: './add-edit-currency.component.html',
    styleUrls: ['./add-edit-currency.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class AddEditCurrencyComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'INSERT';
  editObject: any = {};
  currencyForm!: FormGroup;
  userSession!: LoginResponseModel;

  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private financeService: FinanceService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.CURRENCY-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.getParamsOnStart();
    this.createInterestsForm();
    this.getScreenPermissionOnStart();
  }

  createInterestsForm() {
    this.currencyForm = this.getFormBuilder.group({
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
      curcode: [{ value: null, disabled: true }, [Validators.required]],
      exRate: [null, [Validators.required]],
      roundF: [null, [Validators.required]],
    });
  }

  closeDialog() {
    this.getRouter().navigate(['/financial/currency']);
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
            await lastValueFrom(this.financeService.getOneCurrency(data['id']))
          )?.result;
          let currencyData = allData;
          this.populateBasicData(currencyData);
          if (data['mode']) {
            this.isEditMode = 'VIEW';
            this.currencyForm.disable({ emitEvent: true });
          } else {
            this.isEditMode = 'UPDATE';
          }
        } else {
          this.isEditMode = 'INSERT';
        }
      });
  }

  populateBasicData(userData: any) {
    let data: CurrencyModel = userData;
    this.currencyForm.patchValue(data);
    this.currencyForm.get('curcode').disable();
  }

  save() {
    if (this.currencyForm.invalid) {
      this.currencyForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae Fill Required Fields');
    } else {
      const interestData = this.currencyForm.getRawValue();
      delete interestData.intCode;

      this.financeService
        .createCurrency(interestData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.getAlertToaster().showToastSuccess('', 'Currency Created Successfully');
          this.closeDialog();
        });
    }
  }

  update() {
    if (this.currencyForm.invalid) {
      this.currencyForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const interestData = this.currencyForm.getRawValue();

      this.financeService
        .updateCurrency(interestData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.getAlertToaster().showToastSuccess('', 'Currency Updated Succefully');
          this.closeDialog();
        });
    }
  }
}
