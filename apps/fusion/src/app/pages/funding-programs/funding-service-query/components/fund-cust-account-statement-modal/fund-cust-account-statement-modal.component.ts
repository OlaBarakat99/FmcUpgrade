import { Component, Injector, OnInit } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { ServiceQueryService } from '@microSharedLib/services/service-query.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';

@Component({
    selector: 'micro-finance-fund-cust-account-statement-modal',
    templateUrl: './fund-cust-account-statement-modal.component.html',
    styleUrls: ['./fund-cust-account-statement-modal.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FundCustAccountStatementModalComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  queryItem!: any;
  tableData: any = [];
  curerntBalance: number = 0;
  custName: any = {};
  constructor(
    injector: Injector,
    private dialogRef: DynamicDialogRef,
    private dialogConfig: DynamicDialogConfig,
    private serviceQuery: ServiceQueryService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUND-SERVICE-QUERY.MESSAGES.';
  }

  ngOnInit() {
    this.getAppLanguage();
    if (this.dialogConfig.data) {
      this.queryItem = this.dialogConfig.data.queryItem;
    }
    this.getLookupOnStart();
  }

  override getAppLanguage() {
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
    this.serviceQuery
      .getCustomerStateData(
        this.dialogConfig.data.queryItem.custno,
        this.dialogConfig.data.queryItem.prodType
      )
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        console.log(data.result);
        if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.tableData = data.result.details;
          this.curerntBalance = data.result.curerntBalance;
          this.custName = {
            nameAr: data.result.subglNameAr,
            nameEn: data.result.subglNameEn,
          };
        }
      });
  }

  closeDialog() {
    this.dialogRef.close({ cancel: true, confirm: false });
  }
}
