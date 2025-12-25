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
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { ProductsService } from '@microSharedLib/services/products.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';

@Component({
    selector: 'micro-finance-fund-group-follow-up',
    templateUrl: './fund-group-follow-up.component.html',
    styleUrls: ['./fund-group-follow-up.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FundGroupFollowUpComponent extends FusionBase implements OnInit, OnChanges {
  currentLanguage: string = '';
  @Input('formInstance') formInstance: FormGroup;
  @Input('isEditMode') isEditMode: 'INSERT' | 'UPDATE';
  @Input('buttonTabRoles') buttonTabRoles!: FundTabsButtonModel;

  fundingSourceList: any[] = [];
  exchangeSourceList: any[] = [];
  insuranceCompanyList: any[] = [];
  constructor(
    injector: Injector,
    private productService: ProductsService,
    private fundService: FundingRequestService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUNDING-GROUP-REQUEST.MESSAGES.';
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.isEditMode === 'UPDATE') {
      this.getAllFollowupData();
    }
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.getLookupOnStart();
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
        console.log(data.result);
        this.fundingSourceList = resData.productsFund ?? [];
        this.exchangeSourceList = resData.productsIssueSource ?? [];
        this.insuranceCompanyList = resData.productsInsuranceCo ?? [];
      });
  }

  async getAllFollowupData() {
    this.fundService
      .getGroupFollowUpData(this.formInstance.get('fundInfo.groupId').value)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        console.log('foolow up data');
        console.log(data.result);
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
      console.log(finalForm);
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
