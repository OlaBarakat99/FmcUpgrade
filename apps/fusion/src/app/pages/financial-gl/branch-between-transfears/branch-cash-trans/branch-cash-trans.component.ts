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
import { BranchCashAddEditComponent } from './branch-cash-add-edit/branch-cash-add-edit.component';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';

@Component({
    selector: 'micro-finance-branch-cash-trans',
    templateUrl: './branch-cash-trans.component.html',
    styleUrls: ['./branch-cash-trans.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class BranchCashTransComponent extends FusionBase implements OnInit {
  currentLanguage = '';
  tableData: any[] = [];
  tableMenuActions: MenuItem[] = [
    {
      id: 'RECIVE-TEXT',
      label: '',
      icon: 'pi pi-pencil mx-2',
      command: () => {
        this.reciveAction();
      },
    },
    {
      id: 'VIEW-TEXT',
      label: '',
      icon: 'pi pi-eye mx-2',
      command: () => {
        this.viewAction();
      },
    },
  ];
  selectedRow!: any;
  @ViewChild('tableMenu') tableMenu!: Menu;

  headerItems: any[] = [
    {
      id: 'EXPORT-PDF-TEXT',
      label: '',
      icon: 'pi pi-file-pdf mx-1',
      command: () => {
        this.exportToPdf();
      },
      disabled: this.tableData.length <= 0,
    },
    {
      id: 'EXPORT-EXCEL-TEXT',
      label: '',
      icon: 'pi pi-file-excel mx-1',
      command: () => {
        this.exportToExcel();
      },
      disabled: this.tableData.length <= 0,
    },
    {
      id: 'EXPORT-CSV-TEXT',
      label: '',
      icon: 'pi pi-file-excel mx-1',
      command: () => {
        this.exportToCsv();
      },
      disabled: this.tableData.length <= 0,
    },
    { separator: true },
    { label: 'HELP-TEXT', id: 'HELP-TEXT', icon: 'fa fa-question-circle mx-1' },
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

  ngOnInit(): void {
    this.getAppLanguage();
    this.getAllBranchEnquiry();
    this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
    this.translateHeaderMenuItems(this.headerItems, this.headerItems);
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
    const sessionData: LoginResponseModel = this.authService.getSession();
    this.financeService
      .inqueryBranchTrans(sessionData.usrno, 'A', sessionData.brCode)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.tableData = data?.result ?? [];
        this.rowTotalCount = data?.result?.length ?? 0;
      });
  }

  toggleMenu(e: any, item: any) {
    this.selectedRow = item;
    this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
    this.tableMenu.toggle(e);
  }

  reciveAction() {
    let finalData = {
      amount: this.selectedRow.amount,
      bankNo: this.selectedRow.bankNo,
      brCode: this.selectedRow.brCode,
      curCode: this.selectedRow.curCode,
      glNo: this.selectedRow.glNo,
      notes: this.selectedRow.notes,
      recievedBrCode: this.selectedRow.recievedBrCode,
      refDate: this.selectedRow.refDate,
      refNo: this.selectedRow.refNo,
      seq: this.selectedRow.seq,
      transType: 'C',
      transferAppDate: this.selectedRow.transferAppDate,
      transferBrCode: this.selectedRow.transferBrCode,
      transferBy: this.selectedRow.transferBy,
      transferOprNo: this.selectedRow.transferOprNo,
      transferUsrNo: this.selectedRow.transferUsrNo,
    };
    this.financeService
      .createTransfeatBetweenBranch(finalData)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.getAllBranchEnquiry();
        }
      });
  }

  viewAction() {
    const ref = this.dialogService.open(BranchCashAddEditComponent, {
      modal: true,
      width: '85vw',
      rtl: true,
      showHeader: false,
      closeOnEscape: true,
      closable: true,
      data: {
        data: this.selectedRow,
      },
    });
    ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {
      if (data && data.cancel && !data.confirm) {
      }
      if (data && !data.cancel && data.confirm) {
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

  edit() {}

  delete(item: any) {}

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
      'Branch Cash Trans',
      'branch cash trans'
    );
  }

  exportToExcel() {
    this.exportDataTableToExcel(this.tableData, 'financial-tree');
  }

  exportToCsv() {
    this.exportDataTableToCsv(this.tableData, 'financial-tree');
  }
}
