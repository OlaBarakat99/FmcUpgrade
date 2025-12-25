import { Component, Injector, OnInit } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { ServiceQueryService } from '@microSharedLib/services/service-query.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { FundInquiryTab, BranchDetails, CustomerDetails, FundDetails, FundGivenDetails, LoanDetails, FundInquiryData, EarlySettlementDebt, OffloadingData } from './fund-inquiry-modal.interface';

@Component({
    selector: 'micro-finance-fund-inquiry-modal',
    templateUrl: './fund-inquiry-modal.component.html',
    styleUrls: ['./fund-inquiry-modal.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FundInquiryModalComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  queryItem!: any;
  fundInquiryData:FundInquiryData = new FundInquiryData();
  constructor(
    injector: Injector,
    private serviceQuery: ServiceQueryService,
    private dialogRef: DynamicDialogRef,
    private dialogConfig: DynamicDialogConfig
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUND-SERVICE-QUERY.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAppLanguage();
    if (this.dialogConfig.data) {
      this.queryItem = this.dialogConfig.data.queryItem;
      this.createPageTabs(this.queryItem);
      console.log(this.queryItem);
    }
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
  createPageTabs(result): void {
    this.getInformationQueryData(
      result,
      [
        { type: BranchDetails, key: 'branchDetails' },
        { type: CustomerDetails, key: 'customerDetails' },
        { type: FundDetails, key: 'fundDetails' },
        { type: FundGivenDetails, key: 'fundGivenDetails' },
        { type: LoanDetails, key: 'loanDetails' },
        { type: EarlySettlementDebt, key: 'earlySettlementDebt' },
        { type: OffloadingData, key: 'offloadingData' },
      ],
      'fundInquiryTab'
    );
    console.log(this.fundInquiryData)

  }

  getInformationQueryData(result, objTypes, queryObjKey): void {
    const query = {};
    objTypes.forEach(({ type, key }) => {
      const obj = new type();
      this.getObjData(obj, result);
      query[key] = obj;
    });
    if (query) this.fundInquiryData[queryObjKey] = query;
  }

  getObjData(obj, data): any {
    const objKeys = Object.keys(obj);
    objKeys.forEach((key) => {
      if (data.hasOwnProperty(key)) {
        obj[key] = data[key];
      }
    });
    return obj;
  }
  closeDialog() {
    this.dialogRef.close({ cancel: true, confirm: false });
  }
}
