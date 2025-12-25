import {
  Component,
  Injector,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
} from '@angular/core';
import { FormGroup } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FundTabsButtonModel } from '@fusionPages/funding-request/models/FundTabsButtons.interface';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { ProductsService } from '@microSharedLib/services/products.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';

@Component({
    selector: 'micro-finance-fund-power-follow-up',
    templateUrl: './fund-power-follow-up.component.html',
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FundPowerFollowUpComponent extends FusionBase implements OnInit, OnChanges {
  currentLanguage: string = '';
  @Input('formInstance') formInstance: FormGroup;
  @Input('isEditMode') isEditMode: 'INSERT' | 'UPDATE';
  @Input('buttonTabRoles') buttonTabRoles!: FundTabsButtonModel;
  userSession!: LoginResponseModel;
  fundingSourceList: any[] = [];
  exchangeSourceList: any[] = [];
  insuranceCompanyList: any[] = [];
  insuranceLoanList: any[] = [];
  merchantsList: any[] = [];
  isMerchantsVisible: boolean = false;

  constructor(
    injector: Injector,
    private productService: ProductsService,
    private lookupService: ApplicationLookupsService,
    private fundService: FundingRequestService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUNDING-SME-REQUEST.MESSAGES.';
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.isEditMode === 'UPDATE') {
      this.getAllFollowupData();
    }
  }

  ngOnInit(): void {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.getLookupOnStart();
    this.formInstance
      .get('followup')
      .get('issueSource')
      .valueChanges.subscribe((x) => {
        x == 1 ? (this.isMerchantsVisible = true) : (this.isMerchantsVisible = false);
      });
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
      .getAllMerchantsData(this.userSession.brCode, loanType)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.merchantsList = data.result ?? [];
      });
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
      };
      this.fundService
        .updateFollowUp(finalForm)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.getAlertToaster().showToastSuccess('', 'Saved Successfuly');
          } else {
            this.getAlertToaster().showToastError('', 'Try to save again');
          }
        });
    }
  }
}
