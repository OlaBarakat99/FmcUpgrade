import {
  Component,
  Injector,
  OnInit,
  QueryList,
  ViewChild,
  ViewChildren,
} from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FundInquiryModalComponent } from '@fusionPages/funding-programs/funding-service-query/components/fund-inquiry-modal/fund-inquiry-modal.component';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { IscoreService } from '@microSharedLib/services/iscore.service';
import { OffloadingService } from '@microSharedLib/services/offloading.service';
import { WriteOffService } from '@microSharedLib/services/write-off.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { Table } from 'primeng/table';
import { DialogService } from 'primeng/dynamicdialog';
import { FundInstallmentModalComponent } from '@fusionPages/funding-programs/funding-service-query/components/fund-installment-modal/fund-installment-modal.component';
import { FundDocumentModalComponent } from '@fusionPages/funding-programs/funding-service-query/components/fund-document-modal/fund-document-modal.component';
import { FundDocumentReviewModalComponent } from '@fusionPages/funding-programs/funding-service-query/components/fund-document-review-modal/fund-document-review-modal.component';

@Component({
    selector: 'micro-finance-right-review',
    templateUrl: './right-review.component.html',
    styleUrls: ['./right-review.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class RightReviewComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  tableData: any[] = [];
  tableMenuActions: MenuItem[] = [];
  tableMenuSettings: MenuItem[] = [];
  @ViewChildren('tableActionMenu') tableActionMenu!: QueryList<Menu>;
  @ViewChildren('tableSettingMenu') tableSettingMenu: QueryList<Menu>;
  @ViewChild('dt') dt!: Table;
  selectedSettingRow!: any;
  selectedActionRow!: any;
  headerItems: any[] = [];
  AllData: any;

  constructor(
    injector: Injector,
    private offloadingService: OffloadingService,
    private iscoreService: IscoreService,
    private dialogService: DialogService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.OFFLOADING-REVIEW-DATA.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    await this.getScreenPermissionOnStart();
    this.getAllLookups();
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

  getAllLookups() {
    this.offloadingService
      .getInboxOffloadingData()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.AllData = data?.result;
        this.tableData = data?.result;
        this.tableData.forEach((x) => {
          x.buttons = x.buttons.map((element) => {
            return (element = {
              id: element.btnId,
              label: this.currentLanguage == 'ar' ? element.nameAr : element.nameEn,
              command: () => {
                this.menuActionClicked(x, element.id);
              },
            });
          });
        });

        this.tableData.forEach((x) => {
          x.tabs = x.tabs.map((element) => {
            return (element = {
              id: element.tabId,
              label: this.currentLanguage == 'ar' ? element.nameAr : element.nameEn,
              command: () => {
                this.menuSettingClicked(x, element.id);
              },
            });
          });
        });
        this.rowTotalCount = data.result?.length;
      });
  }

  getPullData() {
    this.offloadingService
      .getPullOffloadingData()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.offloadingService
          .getInboxOffloadingData()
          .pipe(untilDestroyed(this))
          .subscribe((data) => {
            this.AllData = data?.result;
            this.tableData = data?.result;
            this.tableData.forEach((x) => {
              x.buttons = x.buttons.map((element) => {
                return (element = {
                  id: element.btnId,
                  label: this.currentLanguage == 'ar' ? element.nameAr : element.nameEn,
                  command: () => {
                    this.menuActionClicked(x, element.id);
                  },
                });
              });
            });

            this.tableData.forEach((x) => {
              x.tabs = x.tabs.map((element) => {
                return (element = {
                  id: element.tabId,
                  label: this.currentLanguage == 'ar' ? element.nameAr : element.nameEn,
                  command: () => {
                    this.menuSettingClicked(x, element.id);
                  },
                });
              });
            });
            this.rowTotalCount = data.result?.length;
          });
      });
  }

  toggleMenu(e: any, item: any, index: any) {
    this.selectedActionRow = item;
    let tableActionMenuArray: Menu[] = this.tableActionMenu.toArray();
    tableActionMenuArray[index].toggle(e);
  }

  toggleSettings(e: any, item: any, index: any) {
    this.selectedSettingRow = item;
    let tableSettingMenuArray: Menu[] = this.tableSettingMenu.toArray();
    tableSettingMenuArray[index].toggle(e);
  }

  exportToPdf() {
    let trans = Object.values(
      this.getTranslation().instant([
        `${this.messageTranslationPrefix}PDF-ID`,
        `${this.messageTranslationPrefix}PDF-NAME`,
        `${this.messageTranslationPrefix}PDF-STATUS`,
        `${this.messageTranslationPrefix}PDF-LICENSE`,
      ])
    ) as string[];

    let objTrans = {
      brcode: trans[0],
      name: trans[1],
      eodStatusDesc: trans[2],
      licenseNo: trans[3],
    };
    let pdfArray = [];
    this.tableData.forEach((ele: any) => {
      pdfArray.push({
        brcode: ele.brcode,
        name: this.currentLanguage === 'ar' ? ele.nameAr : ele.nameEn,
        eodStatusDesc:
          this.currentLanguage === 'ar' ? ele.eodStatusDescAr : ele.eodStatusDescEn,
        licenseNo: ele.licenseNo,
      });
    });

    this.exportDataTableToPdf(
      ['brcode', 'name', 'eodStatusDesc', 'licenseNo'],
      [objTrans, ...pdfArray],
      'Users',
      'users'
    );
  }

  exportToExcel() {
    this.exportDataTableToExcel(this.tableData, 'branches');
  }
  exportToCsv() {
    this.exportDataTableToCsv(this.tableData, 'branches');
  }

  menuActionClicked(item: any, id: any) {
    if (id == 'APPROVED') {
      this.approve(item);
    }
    if (id == 'REJECTED') {
      this.reject(item);
    }
    if (id == 'ISCORE') {
      this.getIScore(item);
    }
    if (id == 'DELETE') {
      this.PatchRemove(item);
    }
  }

  menuSettingClicked(item: any, id: any) {
    console.log(item);
    if (id === 'RT_LOAN') {
      this.showFundInquiryModal();
    } else if (id === 'RT_DOCUMENTS') {
      this.showFundDocumentsModal();
    } else if (id === 'RT_PREMIUMS') {
      this.showFundInstallmentStateModal();
    }
  }
  showFundInquiryModal() {
    const ref = this.dialogService.open(FundInquiryModalComponent, {
      rtl: true,
      modal: true,
      showHeader: false,
      closeOnEscape: false,
      closable: false,
      width: '75vw',
      height: '80vh',
      data: {
        queryItem: this.selectedSettingRow,
      },
    });
    ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {
      if (data.cancel && !data.confirm) {
      }

      if (!data.cancel && data.confirm) {
      }
    });
  }
  showFundInstallmentStateModal() {
    const ref = this.dialogService.open(FundInstallmentModalComponent, {
      rtl: true,
      modal: true,
      showHeader: false,
      closeOnEscape: false,
      closable: false,
      width: '75vw',
      height: '80vh',
      data: {
        queryItem: this.selectedSettingRow,
      },
    });
    ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {
      if (data.cancel && !data.confirm) {
      }

      if (!data.cancel && data.confirm) {
      }
    });
  }
  showFundDocumentsModal() {
    const ref = this.dialogService.open(FundDocumentReviewModalComponent, {
      rtl: true,
      modal: true,
      showHeader: false,
      closeOnEscape: false,
      closable: false,
      width: '75vw',
      height: '80vh',
      data: {
        queryItem: this.selectedSettingRow,
      },
    });
    ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {
      if (data.cancel && !data.confirm) {
      }

      if (!data.cancel && data.confirm) {
      }
    });
  }

  approve(item: any) {
    let offloadingData = {
      comments: 'مراجعة إحالة الحق',
      refValue: item.refValue,
      serviceId: item.serviceId,
      action: 'APPROVE',
    };
    this.offloadingService
      .approveOffloadingData(offloadingData)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status == FusionHttpStatus.STATUS_SUCCESS) {
          this.getAllLookups();
        }
      });
  }

  reject(item: any) {
    let offloadingData = {
      comments: 'مراجعة إحالة الحق',
      refValue: item.refValue,
      serviceId: item.serviceId,
      action: 'REJECT',
    };
    this.offloadingService
      .approveOffloadingData(offloadingData)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status == FusionHttpStatus.STATUS_SUCCESS) {
          this.getAllLookups();
        }
      });
  }

  getIScore(item: any) {
    this.iscoreService
      .iscorePdf(item.custId)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status == FusionHttpStatus.STATUS_SUCCESS) {
          this.getAllLookups();
        }
      });
  }

  PatchRemove(item: any) {
    let offloadingData = {
      comments: 'مراجعة إحالة الحق',
      refValue: item.refValue,
      serviceId: item.serviceId,
      action: 'DELETE',
    };
    this.offloadingService
      .approveOffloadingData(offloadingData)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status == FusionHttpStatus.STATUS_SUCCESS) {
          this.getAllLookups();
        }
      });
  }

  closeDialog() {
    this.getRouter().navigate(['/dashboard']);
  }
}
