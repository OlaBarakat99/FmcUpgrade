import { Component, Injector, OnInit } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { ProductsService } from '@microSharedLib/services/products.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { forkJoin } from 'rxjs';

@Component({
    selector: 'micro-group-lending-modal',
    templateUrl: './group-lending-modal.component.html',
    styleUrls: ['./group-lending-modal.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class GroupLendingModalComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  tableData: any[] = [];
  selectedRow: any = null;
  selectedFindService = [];

  constructor(
    injector: Injector,
    private fundingRequestService: FundingRequestService,
    private dialogRef: DynamicDialogRef,
    private dialogConfig: DynamicDialogConfig
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.GROUP-LENDING-PAGE.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.getTableData();
  }

  getTableData() {
    console.log(this.dialogConfig.data);
    let data = {
      groupId: 0,
      loanType: this.dialogConfig.data?.data.loanType,
      prodType: 3,
      status: this.dialogConfig.data?.data.status,
      brcode: this.dialogConfig.data?.data.brcode,
    };
    this.tableData = [];
    this.fundingRequestService
      .getGroupServicData(data)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.tableData = data.result;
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
    this.dialogRef.close({
      cancel: true,
      confirm: false,
    });
  }

  addSlide() {
    this.dialogRef.close({
      cancel: false,
      confirm: true,
      data: this.selectedFindService,
    });
  }
}
