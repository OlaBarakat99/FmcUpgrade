import { Component, Injector, OnInit, ViewChild } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { AuthService } from '@microSharedLib/services/auth.service';
import { FinanceService } from '@microSharedLib/services/finance.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { MenuItem } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { Menu } from 'primeng/menu';
import { BranchExchangeSafeViewComponent } from './components/branch-exchange-safe-view/branch-exchange-safe-view.component';

@Component({
    selector: 'micro-finance-branch-exchange-safe',
    templateUrl: './branch-exchange-safe.component.html',
    styleUrls: ['./branch-exchange-safe.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class BranchExchangeSafeComponent extends FusionBase implements OnInit {
  currentLanguage = '';
  tableData: any[] = [];
  selectedRow!: any;
  tableMenuActions: MenuItem[] = [
    {
      id: 'RECIVE-TEXT',
      label: '',
      icon: 'pi pi-pencil mx-2',
      command: () => {
        this.reviceCash(this.selectedRow);
      },
    },
    {
      id: 'VIEW-TEXT',
      label: '',
      icon: 'pi pi-eye mx-2',
      command: () => {
        this.viewExchange(this.selectedRow);
      },
    },
  ];

  @ViewChild('tableMenu') tableMenu!: Menu;

  headerItems: any[] = [
    {
      id: 'EXPORT-PDF-TEXT',
      label: '',
      icon: 'pi pi-file-pdf mx-1',
      command: () => {
        this.exportToPdf();
      },
    },
    {
      id: 'EXPORT-EXCEL-TEXT',
      label: '',
      icon: 'pi pi-file-excel mx-1',
      command: () => {
        this.exportToExcel();
      },
    },
    {
      id: 'EXPORT-CSV-TEXT',
      label: '',
      icon: 'pi pi-file-excel mx-1',
      command: () => {
        this.exportToCsv();
      },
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
    this.messageTranslationPrefix = 'PAGES.FINANCIAL-BRANCH-EXCHANGE-SAFE.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.getAllSafeBox();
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

  getAllSafeBox() {
    const sessionData: LoginResponseModel = this.authService.getSession();
    this.financeService
      .getAllBoxSafe(sessionData.brCode, sessionData.usrno)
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

  viewExchange(item: any) {
    const ref = this.dialogService.open(BranchExchangeSafeViewComponent, {
      width: '75vw',
      rtl: true,
      modal: true,
      closeOnEscape: false,
      closable: false,
      showHeader: false,
      data: {
        data: item,
      },
      styleClass:'overflow-y-hidden'
    });
  }

  reviceCash(item: any) {
    let session: LoginResponseModel = this.authService.getSession();
    console.log(item);
    this.financeService
      .createSafeOpenClose({
        p_AMOUNT: item.amount,
        p_BRCODE: item.brCode,
        p_FROM_BOX_TYPE: item.fromBoxType,
        p_FROM_USR_NO: item.fromUsrno,
        p_LANG: session.langCode,
        p_NOTES: item.notes,
        p_REFDATE: item.refdate,
        p_REFNO: item.oprno,
        p_TO_BOX_TYPE: item.toBoxType,
        p_TO_USR_NO: item.toUsrno,
        p_TRANSACTION_TYPE: 'C',
      })
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.getAllSafeBox();
        }
      });
  }

  exportToPdf() {
    let trans = Object.values(
      this.getTranslation().instant([
        `${this.messageTranslationPrefix}PDF-USER`,
        `${this.messageTranslationPrefix}PDF-SAFE-TYPE`,
        `${this.messageTranslationPrefix}PDF-EXCHANGE-RATE`,
      ])
    ) as string[];

    let objTrans = { toUsrName: trans[0], glName: trans[1], amount: trans[2] };
    let pdfArray = [];
    this.tableData.forEach((ele: any) => {
      pdfArray.push({
        toUsrName: this.currentLanguage === 'ar' ? ele.toUsrNameAr : ele.toUsrNameEn,
        glName: this.currentLanguage === 'ar' ? ele.glNameAr : ele.glNameEn,
        amount: ele.amount,
      });
    });

    this.exportDataTableToPdf(
      ['toUsrName', 'glName', 'amount'],
      [objTrans, ...pdfArray],
      'Branch Exchange Safe',
      'branch exchange safe'
    );
  }
  exportToExcel() {
    this.exportDataTableToExcel(this.tableData, 'financial-tree');
  }

  exportToCsv() {
    this.exportDataTableToCsv(this.tableData, 'financial-tree');
  }
}
