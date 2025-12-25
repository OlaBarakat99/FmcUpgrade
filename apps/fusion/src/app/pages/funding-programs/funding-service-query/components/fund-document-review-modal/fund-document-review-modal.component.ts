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
    selector: 'micro-finance-fund-document-review-modal',
    templateUrl: './fund-document-review-modal.component.html',
    styleUrls: ['./fund-document-review-modal.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FundDocumentReviewModalComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  queryItem!: any;
  tableData: any = [{ serviceId: 1 }];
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
    const status = this.dialogConfig.data.queryItem.status; // Ensure status is provided
    const serviceId = this.dialogConfig.data.queryItem.serviceId;

    this.serviceQuery
      .getDocumentData(status, serviceId)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.tableData = data.result;
        }
      });
  }

  downloadServiceDocument(file: any) {
    console.log(file);

    this.fundService
      .downloadDocumentFiles(file.docPath)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.getAlertToaster().showToastSuccess('', 'File Downloaded succefully');
          this.saveFileAs(
            ImageUtil.base64ToBlob(data.result, 'application/pdf'),
            'file.pdf'
          );
        }
      });
  }

  closeDialog() {
    this.dialogRef.close({ cancel: true, confirm: false });
  }
}
