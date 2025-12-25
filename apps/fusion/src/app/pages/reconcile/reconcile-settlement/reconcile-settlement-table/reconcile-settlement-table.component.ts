import {
  Component,
  Injector,
  Input,
  OnInit,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { ReconcileService } from '@microSharedLib/services/reconcile.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';

@Component({
    selector: 'reconcile-settlement-table',
    templateUrl: './reconcile-settlement-table.component.html',
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class ReconcileSettlementTableComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  @Input('tabIndex') tabIndex: number;
  tableData: any[] = [];
  activeIndex: number = 0;
  selectedItems = [];

  constructor(injector: Injector, private reconcileService: ReconcileService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.RECONCILE-SETTLEMENT-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.getScreenPermissionOnStart();
  }

  ngOnChanges() {
    this.getAllData();
  }

  getAppLanguage(): void {
    this.currentLanguage = this.getFusionHelper().getActiveLanguage(
      LocalStorageKeys.APP_LANG
    );
    this.getTranslation()
      .onLangChange.pipe(untilDestroyed(this))
      .subscribe((lang) => {
        this.currentLanguage = lang?.lang;
      });
  }

  getAllData() {
    if (this.tabIndex !== 4) {
      let status = this.tabIndex + 1;
      this.reconcileService
        .getAllReconcileByStatus(status)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.tableData = data.result;
          this.rowTotalCount = data.result.length;
        });
    } else {
      this.reconcileService
        .getAllReconcileFinishedData()
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.tableData = data.result;
          this.rowTotalCount = data.result.length;
        });
    }
  }

  onActiveIndexChange(e) {
    this.activeIndex = e;
  }

  closeDialog() {
    this.getRouter().navigate(['/dashboard']);
  }

  cancelCollection() {
    if (this.selectedItems.length < 1) {
      this.getAlertToaster().showToastWarn('', 'Pleae Choose Any Items');
    } else {
      let data = this.selectedItems.map((ele) => {
        return {
          requestUid: ele.requestUid,
          senderId: parseInt(ele.senderId),
          seq: ele.seq,
        };
      });

      this.reconcileService
        .cancelReconcilePayment(data)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.status == FusionHttpStatus.STATUS_EXCEPTION) {
            this.getAlertToaster().showToastError('', data.messages[0]);
          } else if (data.result.P_ERR_CODE > 0) {
            this.getAlertToaster().showToastError('', data.result.P_ERR_MSG);
          } else if (data.status == 'FAILURE') {
            this.getAlertToaster().showToastError('', 'failure');
          } else if (data.errors && data.errors.length > 0) {
            console.log(data.errors[0]);
          } else if (data.status == FusionHttpStatus.STATUS_SUCCESS) {
            this.getAlertToaster().showToastSuccess('', 'Reconcile Cancel Successfully');
            this.getAllData();
          }
        });
    }
  }

  decline() {
    if (this.selectedItems.length < 1) {
      this.getAlertToaster().showToastWarn('', 'Pleae Choose Any Items');
    } else {
      let data = this.selectedItems.map((ele) => {
        return {
          requestUid: ele.requestUid,
          senderId: parseInt(ele.senderId),
          seq: ele.seq,
        };
      });

      this.reconcileService
        .ignoreTransactionReconcilePayment(data)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.status == FusionHttpStatus.STATUS_EXCEPTION) {
            this.getAlertToaster().showToastError('', data.messages[0]);
          } else if (data.result.P_ERR_CODE > 0) {
            this.getAlertToaster().showToastError('', data.result.P_ERR_MSG);
          } else if (data.status == 'FAILURE') {
            this.getAlertToaster().showToastError('', 'failure');
          } else if (data.errors && data.errors.length > 0) {
            this.getAlertToaster().showToastError('', data.errors[0]);
          } else if (data.status == FusionHttpStatus.STATUS_SUCCESS) {
            this.getAlertToaster().showToastSuccess('', 'Reconcile Ignore Successfully');
            this.getAllData();
          }
        });
    }
  }
}
