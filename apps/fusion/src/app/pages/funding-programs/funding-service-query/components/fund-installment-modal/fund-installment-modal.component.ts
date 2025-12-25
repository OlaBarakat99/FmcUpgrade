import { Component, Injector, OnInit } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { ServiceQueryService } from '@microSharedLib/services/service-query.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as moment from 'moment';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';

@Component({
    selector: 'micro-finance-fund-installment-modal',
    templateUrl: './fund-installment-modal.component.html',
    styleUrls: ['./fund-installment-modal.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FundInstallmentModalComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  queryItem!: any;
  tableData: any = [];
  constructor(
    injector: Injector,
    private dialogRef: DynamicDialogRef,
    private dialogConfig: DynamicDialogConfig,
    private serviceQuery: ServiceQueryService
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
  convertDate(d) {
    if (d !== null) {
      d = d.split('/');
      let newDate = new Date(d[2] + '/' + d[1] + '/' + d[0]);
      console.log(newDate);
      return newDate;
    } else {
      return new Date();
    }
  }
  // calculateDiff(installmentPayedDate, installmentDate) {
  //   console.log(installmentPayedDate, installmentDate);
  //   installmentDate = this.convertDate(installmentDate);
  //   installmentPayedDate = this.convertDate(installmentPayedDate);
  //   const diffTime = Math.abs(installmentPayedDate - installmentDate);
  //   const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  //   console.log(diffDays + ' days');
  //   return diffDays;
  // }

  getLookupOnStart() {
    const { status, serviceId } = this.dialogConfig.data.queryItem;

    this.serviceQuery
    .getPremiumsData(status, serviceId)  // Updated to include `status` and `serviceId`
    .pipe(untilDestroyed(this))
      .subscribe((data) => {
        console.log(data.result);
        if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.tableData = data.result;
        }
      });
  }

  closeDialog() {
    this.dialogRef.close({ cancel: true, confirm: false });
  }
}
