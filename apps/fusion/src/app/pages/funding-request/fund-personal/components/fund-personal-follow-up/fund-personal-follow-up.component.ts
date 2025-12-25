import {
  Component,
  Injector,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
} from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FundTabsButtonModel } from '@fusionPages/funding-request/models/FundTabsButtons.interface';
import { CheckTabRolePipe } from '@fusionPages/funding-request/pipes/check-tab-role.pipe';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { ProductsService } from '@microSharedLib/services/products.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
@Component({
    selector: 'micro-finance-fund-personal-follow-up',
    templateUrl: './fund-personal-follow-up.component.html',
    styleUrls: ['./fund-personal-follow-up.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FundPersonalFollowUpComponent
  extends FusionBase
  implements OnInit, OnChanges
{
  currentLanguage: string = '';
  @Input('formInstance') formInstance: FormGroup;
  @Input('isEditMode') isEditMode: 'INSERT' | 'UPDATE';
  @Input('buttonTabRoles') buttonTabRoles!: FundTabsButtonModel;
  fundingSourceList: any[] = [];
  exchangeSourceList: any[] = [];
  insuranceCompanyList: any[] = [];
  insuranceLoanList: any[] = [];
  merchantsList: any[] = [];
  isMerchantsVisible: boolean = false;
  activeIndex!: number;

  constructor(
    injector: Injector,
    private productService: ProductsService,
    private lookupService: ApplicationLookupsService,
    private fundService: FundingRequestService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUNDING-PERSONAL-REQUEST.MESSAGES.';
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.isEditMode === 'UPDATE') {
      this.getAllFollowupData();
    }
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.getLookupOnStart();
    this.formInstance
      .get('followup')
      .get('issueSource')
      .valueChanges.pipe(untilDestroyed(this))
      .subscribe((x) => {
        x == 20 ? (this.isMerchantsVisible = true) : (this.isMerchantsVisible = false);
      });
    this.addValidationOnStart();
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
  async addValidationOnStart() {
    const filterPipe = new CheckTabRolePipe();
    const fiteredArr = filterPipe.transform(
      this.buttonTabRoles,
      'RT_FOLLOW_UP_BOOKS',
      'enabledTabs'
    );

    if (!fiteredArr) {
      this.formInstance
        .get('followup')
        .get('bookSerialNo')
        .setValidators([Validators.required]);
    } else {
      this.formInstance
        .get('followup')
        .get('bookSerialNo')
        .removeValidators(Validators.required);
    }
  }
  getLookupOnStart() {
    const { loanType, prodType } = this.formInstance.get('fundInfo').getRawValue();
    this.productService
      .getAllAdditionlData(loanType, prodType)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        let resData = data.result;
        this.fundingSourceList = resData.productsFund ?? [];
        this.exchangeSourceList = resData.productsIssueSource ?? [];
        this.insuranceLoanList = resData.productsDebtInsuranceCo ?? [];
        this.insuranceCompanyList = resData.productsLifeInsuranceCo ?? [];
      });
    this.lookupService
      .getAllMerchantsData(
        this.formInstance.get('fundInfo').getRawValue().brCode,
        loanType
      )
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.merchantsList = data.result ?? [];
      });
  }
  onActiveIndexChange(e: any) {
    this.activeIndex = e;
  }
  async getAllFollowupData() {
    this.fundService
      .getFollowUpData(this.formInstance.get('fundInfo.serviceId').value)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.result) {
          this.formInstance.get('followup').patchValue({ ...data.result });
        }
      });
  }

  save() {
    if (this.formInstance.get('followup').invalid) {
      this.formInstance.get('followup').markAllAsTouched();
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
    } else {
      const formData = this.formInstance.get('followup').getRawValue();
      let finalForm = {
        ...formData,
        serviceId: this.formInstance.get('fundInfo.serviceId').value,
        prodType: this.formInstance.get('fundInfo.prodType').value,
        loanType: this.formInstance.get('fundInfo.loanType').value,
      };
      this.fundService
        .updateFollowUp(finalForm)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {});
    }
  }
}
