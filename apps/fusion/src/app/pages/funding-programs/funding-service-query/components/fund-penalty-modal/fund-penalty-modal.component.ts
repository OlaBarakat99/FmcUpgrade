import { Component, Injector, OnInit } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { ServiceQueryService } from '@microSharedLib/services/service-query.service';
import { ImageUtil } from '@microSharedLib/shared/utils/ImageUtil';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
@Component({
    selector: 'micro-finance-fund-penalty-modal',
    templateUrl: './fund-penalty-modal.component.html',
    styleUrls: ['./fund-penalty-modal.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FundPenaltyModalComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  queryItem!: any;
  tableData = [];

  constructor(
    injector: Injector,
    private dialogRef: DynamicDialogRef,
    private dialogConfig: DynamicDialogConfig,
    private serviceQuery: ServiceQueryService,
    private fundService: FundingRequestService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUND-SERVICE-QUERY.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAppLanguage();
    if (this.dialogConfig.data) {
      this.queryItem = this.dialogConfig.data.queryItem;
    }
    const status = this.dialogConfig.data.queryItem.status;
    const serviceId = this.dialogConfig.data.queryItem.serviceId;



    this.serviceQuery
      .getPenaltyData(status, serviceId)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.tableData = data.result;
        }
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

  closeDialog() {
    this.dialogRef.close({ cancel: true, confirm: false });
  }
}
