import { Component, Injector, OnInit, ViewChild } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { AuthService } from '@microSharedLib/services/auth.service';
import { FinanceService } from '@microSharedLib/services/finance.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { MenuItem } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { Menu } from 'primeng/menu';
import { BranchCancelAddEditComponent } from './branch-cancel-add-edit/branch-cancel-add-edit.component';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import * as moment from 'moment';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';

@Component({
    selector: 'micro-finance-branch-cancel-trans',
    templateUrl: './branch-cancel-trans.component.html',
    styleUrls: ['./branch-cancel-trans.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class BranchCancelTransComponent extends FusionBase implements OnInit {
  currentLanguage = '';
  tableData: any[] = [];
  userRoles: string[];
  tableMenuActions: MenuItem[] = [];
  tableMenuItemActions: MenuItem[] = [];
  selectedRow!: any;
  selectedSeqs: number[] = [];
  @ViewChild('tableMenu') tableMenu!: Menu;
  @ViewChild('tableMenuItem') tableMenuItem!: Menu;

  headerItems: any[] = [
    {
      id: 'CANCEL-TRANSACTION-TEXT',
      label: '',
      icon: 'pi pi-pencil mx-2',
      command: () => {
        this.cancelAction();
      },
      disabled: !this.getpermissionService().hasPermission(FusionScreenRoles.ADD),
    },
    {
      id: 'CONFIRM-TRANSACTION-TEXT',
      label: '',
      icon: 'pi pi-pencil mx-2',
      command: () => {
        this.confirmAction();
      },
      disabled: !this.getpermissionService().hasPermission(FusionScreenRoles.ADD),
    },
  ];

  constructor(
    injector: Injector,
    private authService: AuthService,
    private financeService: FinanceService,
    private dialogService: DialogService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FINANCIAL-BRANCH-BETWEEN-TRANS-CASH.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.getAllBranchEnquiry();
    await this.getScreenPermissionOnStart();
    this.populateTableMenu();
    this.translateHeaderMenuItems(this.headerItems, this.headerItems);
    this.populateTableMenuItem();
  }
  async populateTableMenu() {
    this.tableMenuActions = [
      {
        id: 'CANCEL-TRANSACTION-TEXT',
        label: '',
        icon: 'pi pi-pencil mx-2',
        command: () => {
          this.cancelAction();
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.ADD
        )),
      },
      {
        id: 'CONFIRM-TRANSACTION-TEXT',
        label: '',
        icon: 'pi pi-pencil mx-2',
        command: () => {
          this.confirmAction();
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.ADD
        )),
      },
    ];
    this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
  }
  async populateTableMenuItem() {
    const transFromBr = 221;
    const transFromHQ = 118;
    this.tableMenuItemActions = [
      {
        id: 'ALL-TEXT',
        label: '',
        icon: 'pi pi-filter-slash mx-2',
        command: () => {
          this.getAllBranchEnquiry();
        },
      },
      {
        id: 'TRANS-FROM-HQ',
        label: '',
        icon: 'pi pi-filter mx-2',
        command: () => {
          this.inquiryHqtransByPageID(transFromHQ);
        },
      },
      {
        id: 'TRANS-FROM-BR',
        label: '',
        icon: 'pi pi-filter mx-2',
        command: () => {
          this.inquiryHqtransByPageID(transFromBr);
        },
      },
    ];
    this.translateHeaderMenuItems(this.tableMenuItemActions, this.tableMenuItemActions);
  }

  getAppLanguage(): void {
    this.currentLanguage = this.getFusionHelper().getActiveLanguage(
      LocalStorageKeys.APP_LANG
    );
    this.getTranslation()
      .onLangChange.pipe(untilDestroyed(this))
      .subscribe((lang) => {
        this.currentLanguage = lang?.lang;
        this.translateHeaderMenuItems(this.headerItems, this.headerItems);
      });
  }

  getAllBranchEnquiry() {
    this.financeService
      .inquiryHqtrans()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.tableData = data?.result ?? [];
        this.rowTotalCount = data?.result?.length ?? 0;
      });
  }
  inquiryHqtransByPageID(pageID: any) {
    this.financeService
      .inquiryHqtransByPageID(pageID)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.tableData = data?.result ?? [];
        this.rowTotalCount = data?.result?.length ?? 0;
      });
  }

  toggleMenu(e: any) {
    // this.selectedRow = item;
    this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
    this.tableMenu.toggle(e);
  }
  toggleMenuItem(e: any) {
    this.translateHeaderMenuItems(this.tableMenuItemActions, this.tableMenuItemActions);
    this.tableMenuItem.toggle(e);
  }

  cancelAction() {
    if (this.selectedSeqs.length) {
      const payload = {
        actionType: 'D',
        seq: [...this.selectedSeqs],
      };
      this.financeService
        .reviewHqtrans(payload)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.selectedSeqs = [];
            this.getAllBranchEnquiry();
          }
        });
    } else {
      this.toasterService.showToastWarn('', 'برجاء إختيار عنصر واحد على الاقل');
    }
  }
  confirmAction() {
    if (this.selectedSeqs.length) {
      const payload = {
        actionType: 'A',
        seq: [...this.selectedSeqs],
      };
      this.financeService
        .reviewHqtrans(payload)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.selectedSeqs = [];
            this.getAllBranchEnquiry();
          }
        });
    } else {
      this.toasterService.showToastWarn('', 'برجاء إختيار عنصر واحد على الاقل');
    }
  }

  onCheckboxAllChange(event: any): void {
    if (event.checked) {
      // Add seq to the array if checked
      this.tableData.forEach((data) => this.selectedSeqs.push(data.seq));
    } else {
      // Remove seq from the array if unchecked
      this.selectedSeqs = [];
    }
  }
  onRowSelect(event: any): void {
    this.selectedSeqs.push(event.data.seq);
  }
  onRowUnselect(event: any) {
    this.selectedSeqs = this.selectedSeqs.filter((seq) => seq !== event.data.seq);
  }
  viewAction() {
    const ref = this.dialogService.open(BranchCancelAddEditComponent, {
      modal: true,
      width: '85vw',
      rtl: true,
      showHeader: false,
      closeOnEscape: false,
      closable: false,
      data: {
        data: this.selectedRow,
      },
    });

    ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {
      if (data && data.cancel && !data.confirm) {
      }
      if (data && !data.cancel && data.confirm) {
        this.getAllBranchEnquiry();
      }
    });
  }

  translateHeaderMenuItems(
    childeren: MenuItem[],
    outItem: any,
    translationPrefix = this.commonMessages
  ) {
    for (let item of childeren) {
      if (item.separator) continue;
      item.label = this.getTranslation().instant(`${translationPrefix}${item.id}`);
      if (item.items) {
        this.translateHeaderMenuItems(item.items, outItem);
      }
    }
    outItem = [...childeren];
  }

  add() {
    this.getRouter().navigate(['add'], {
      relativeTo: this.getActivatedRoute(),
    });
  }

  exportToPdf() {
    let trans = Object.values(
      this.getTranslation().instant([
        `${this.messageTranslationPrefix}PDF-TRANS-DATE-ITEM`,
        `${this.messageTranslationPrefix}PDF-TRANS-BRANCH-FROM`,
        `${this.messageTranslationPrefix}PDF-TRANS-BRANCH-TO`,
        `${this.messageTranslationPrefix}PDF-TRANS-AMOUNT`,
      ])
    ) as string[];

    let objTrans = {
      transferAppDate: trans[0],
      glName: trans[1],
      recievedBrCodeName: trans[2],
      amount: trans[3],
    };
    let pdfArray = [];
    this.tableData.forEach((ele: any) => {
      pdfArray.push({
        transferAppDate: ele.transferAppDate,
        glName: this.currentLanguage === 'ar' ? ele.glNameAr : ele.glNameEn,
        recievedBrCodeName:
          this.currentLanguage === 'ar'
            ? ele.recievedBrCodeNameAr
            : ele.recievedBrCodeNameEn,
        amount: ele.amount,
      });
    });

    this.exportDataTableToPdf(
      ['transferAppDate', 'glName', 'recievedBrCodeName', 'amount'],
      [objTrans, ...pdfArray],
      'Branch Cancel Trans',
      'branch cancel trans'
    );
  }

  exportToExcel() {
    this.exportDataTableToExcel(this.tableData, 'financial-tree');
  }

  exportToCsv() {
    this.exportDataTableToCsv(this.tableData, 'financial-tree');
  }
}
