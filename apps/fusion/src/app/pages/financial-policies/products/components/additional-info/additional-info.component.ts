import {
  Component,
  Injector,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
} from '@angular/core';
import { FormArray, FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { FinancialPoliciesService } from '@microSharedLib/services/financial-policies.service';
import { ProductsService } from '@microSharedLib/services/products.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { forkJoin } from 'rxjs';

@Component({
    selector: 'micro-finance-additional-info',
    templateUrl: './additional-info.component.html',
    styleUrls: ['./additional-info.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class AdditionalInfoComponent extends FusionBase implements OnInit, OnChanges {
  currentLanguage: string = '';
  @Input('formInstance') formInstance: FormGroup;
  @Input('isEditMode') isEditMode: 'INSERT' | 'UPDATE' | 'VIEW';
  fundingList: any[] = [];
  exchangeList: any[] = [];
  insuranceCompanyList: any[] = [];
  insuranceTypeList: any[] = [];
  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private productService: ProductsService,
    private financialPoliciesService: FinancialPoliciesService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.ADDITIONAL-INFO.MESSAGES.';
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.getLookupOnStart();
  }

  ngOnInit(): void {
    this.getAppLanguage();
    // this.getLookupOnStart();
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

  getLookupOnStart() {
    forkJoin([
      this.lookupService.getFundingSource(),
      this.financialPoliciesService.getAllIssueSource(),
      this.lookupService.getInsuranceCompanies(),
      this.lookupService.getInsuranceType(),
    ])
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.fundingList = data[0].result;
        this.exchangeList = data[1].result;
        this.insuranceCompanyList = data[2].result;
        this.insuranceTypeList = data[3].result;
      });
  }

  // ####################################### //
  // ##### << Array goes here >> ##### //
  // ####################################### //

  get getFundingArray() {
    return this.formInstance.get('additionalInfo.productsFund') as FormArray;
  }

  addFundingItem() {
    if (this.getFundingArray.at(this.getFundingArray.value.length - 1).invalid) {
      this.getAlertToaster().showToastWarn('', 'Please fill required fields');
      this.getFundingArray.markAllAsTouched();
    } else {
      this.getFundingArray.push(
        this.getFormBuilder.group({
          defaultFund: ['N'],
          fsCode: ['', [Validators.required]],
        })
      );
    }
  }

  removeFundingItem(idx: number) {
    this.getFundingArray.removeAt(idx);
  }

  onFundRadioChange(e: any, idx: number) {
    this.getFundingArray.getRawValue().forEach((ele, idx) => {
      this.getFundingArray.at(idx).get('defaultFund').setValue('N');
    });
    this.getFundingArray.at(idx).get('defaultFund').setValue('Y');
  }

  get getIssueSourceArray() {
    return this.formInstance.get('additionalInfo.productsIssueSource') as FormArray;
  }

  addExchangeItem() {
    if (this.getIssueSourceArray.at(this.getIssueSourceArray.value.length - 1).invalid) {
      this.getAlertToaster().showToastWarn('', 'Please fill required fields');
      this.getIssueSourceArray.markAllAsTouched();
    } else {
      this.getIssueSourceArray.push(
        this.getFormBuilder.group({
          defaultValue: ['N'],
          sourceCode: ['', [Validators.required]],
        })
      );
    }
  }

  removeExchangeItem(idx: number) {
    this.getIssueSourceArray.removeAt(idx);
  }

  onExchangeRadioChange(e: any, idx: number) {
    this.getIssueSourceArray.getRawValue().forEach((ele, idx) => {
      this.getIssueSourceArray.at(idx).get('defaultValue').setValue('N');
    });
    this.getIssueSourceArray.at(idx).get('defaultValue').setValue('Y');
  }

  get getInsuranceCompanyArray() {
    return this.formInstance.get('additionalInfo.productsInsuranceCo') as FormArray;
  }

  addInsuranceItem() {
    if (
      this.getInsuranceCompanyArray.at(this.getInsuranceCompanyArray.value.length - 1)
        .invalid
    ) {
      this.getAlertToaster().showToastWarn('', 'Please fill required fields');
      this.getInsuranceCompanyArray.markAllAsTouched();
    } else {
      this.getInsuranceCompanyArray.push(
        this.getFormBuilder.group({
          insType: ['', [Validators.required]],
          insRate: [0, [Validators.required]],
          coCode: ['', [Validators.required]],
        })
      );
    }
  }

  removeInsuranceItem(idx: number) {
    this.getInsuranceCompanyArray.removeAt(idx);
  }

  save() {
    if (this.formInstance.get('additionalInfo').invalid) {
      this.getAlertToaster().showToastWarn('', 'Pleae complete requiree form info');
      this.formInstance.get('additionalInfo').markAllAsTouched();
    } else {
      const data = this.formInstance.get('additionalInfo').getRawValue();
      let finalData = {
        prodType: +this.formInstance.get('prodBasicInfo.prodType').value,
        loanType: +this.formInstance.get('prodBasicInfo.loanType').value,
        ...data,
      };

      this.productService
        .updateAdditionalInfo(finalData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.getAlertToaster().showToastSuccess('', 'Created Successfuly');
          } else {
            this.getAlertToaster().showToastError('', 'an error when create new row');
          }
        });
    }
  }
}
