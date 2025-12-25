import { Component, Injector, Input, OnInit } from '@angular/core';
import { FormArray, FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { ProductsService } from '@microSharedLib/services/products.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';

@Component({
    selector: 'micro-finance-renew-terms',
    templateUrl: './renew-terms.component.html',
    styleUrls: ['./renew-terms.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class RenewTermsComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  @Input('formInstance') formInstance: FormGroup;
  @Input('isEditMode') isEditMode: 'INSERT' | 'UPDATE' | 'VIEW';
  @Input('renewTerms') renewTerms!: any;
  debtList: any[] = [];
  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private productService: ProductsService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.RENEWAL-TERMS.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.formInstance.get('renewalTerms').patchValue(this.renewTerms);
    this.riskRateValidation();
  }

  override getAppLanguage(): void {
    this.currentLanguage = this.getFusionHelper().getActiveLanguage(
      LocalStorageKeys.APP_LANG
    );
    this.getTranslation()
      .onLangChange.pipe(untilDestroyed(this))
      .subscribe((lang) => {
        this.currentLanguage = lang?.lang;
      });
  }
  fromToValidation(controlFrom, controlTo) {
    const value1 = controlFrom.value;
    const value2 = controlTo.value;
    if (value1 >= value2) {
      controlTo.markAsTouched();
      controlTo.markAsDirty();
      controlTo.setErrors(
        {
          riskFromGreaterThanTo: true,
        },
        { emitEvent: true }
      );
    } else {
      controlTo.setErrors(null);
    }
  }
  riskRateValidation() {
    const controlFrom = this.formInstance.get('renewalTerms').get('riskRateFrom');
    const controlTo = this.formInstance.get('renewalTerms').get('riskRateTo');
    controlTo.valueChanges
      .pipe(untilDestroyed(this))
      .subscribe((res) => this.fromToValidation(controlFrom, controlTo));
    controlFrom.valueChanges
      .pipe(untilDestroyed(this))
      .subscribe((res) => this.fromToValidation(controlFrom, controlTo));
  }
  get getRenewTermsArray() {
    return this.formInstance.get('renewalTerms') as FormArray;
  }

  save() {
    this.fromToValidation(
      this.formInstance.get('renewalTerms').get('riskRateFrom'),
      this.formInstance.get('renewalTerms').get('riskRateTo')
    );
    if (this.getRenewTermsArray.invalid) {
    } else {
      const finalForm = this.getRenewTermsArray.getRawValue();
      const sendForm = {
        ...finalForm,
        prodType: +this.formInstance.get('prodBasicInfo.prodType').value,
        loanType: +this.formInstance.get('prodBasicInfo.loanType').value,
      };
      this.productService
        .updateRenewTerms(sendForm)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.result) {
            this.getAlertToaster().showToastSuccess('', 'Created Succefully');
          } else {
            this.getAlertToaster().showToastError('', 'An errro goes here');
          }
        });
    }
  }
}
