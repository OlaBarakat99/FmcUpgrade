import { Component, Injector, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { FinanceService } from '@microSharedLib/services/finance.service';
import { CurrencyModel } from '@microSharedLib/core/models/interfaace/Entity/CurrencyModel.interface';
import { Table } from 'primeng/table';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';

@Component({
    selector: 'micro-finance-currency',
    templateUrl: './currency.component.html',
    styleUrls: ['./currency.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class CurrencyComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  tableData: CurrencyModel[] = [];
  tableMenuActions: MenuItem[] = [];
  @ViewChild('tableMenu') tableMenu!: Menu;
  @ViewChild('dt') dt!: Table;
  selectedCurrency!: any;
  headerItems: any[] = [];

  constructor(injector: Injector, private financeService: FinanceService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.CURRENCY-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.getAllCurrency();

    await this.getScreenPermissionOnStart();
    await this.populateHeaderItems();
    this.populateTableMenu();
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

  getAllCurrency() {
    this.financeService
      .getAllCurrency()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.tableData = data.result;
        this.rowTotalCount = data.result.length;
      });
  }

  async populateTableMenu() {
    this.tableMenuActions = [
      {
        id: 'EDIT-TEXT',
        label: '',
        icon: 'pi pi-pencil mx-2',
        command: () => {
          this.editCurrency();
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.EDIT
        )),
      },
      {
        id: 'DELETE-TEXT',
        label: '',
        icon: 'pi pi-trash mx-2',
        command: () => {
          this.deleteCurrency(this.selectedCurrency);
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.DELETE
        )),
      },
      {
        id: 'VIEW-TEXT',
        label: '',
        icon: 'pi pi-eye mx-2',
        command: () => {
          this.viewCurrency();
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.VIEW
        )),
      },
    ];

    this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
    this.translateHeaderMenuItems(this.headerItems, this.headerItems);
  }

  async populateHeaderItems() {
    this.headerItems = [
      {
        id: 'EXPORT-PDF-TEXT',
        label: '',
        icon: 'pi pi-file-pdf mx-1',
        command: () => {
          this.exportToPdf();
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.EXTRACT
        )),
      },
      {
        id: 'EXPORT-EXCEL-TEXT',
        label: '',
        icon: 'pi pi-file-excel mx-1',
        command: () => {
          this.exportToExcel();
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.EXTRACT
        )),
      },
      {
        id: 'EXPORT-CSV-TEXT',
        label: '',
        icon: 'pi pi-file-excel mx-1',
        command: () => {
          this.exportToCsv();
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.EXTRACT
        )),
      },
      { separator: true },
      { label: 'HELP-TEXT', id: 'HELP-TEXT', icon: 'fa fa-question-circle mx-1' },
    ];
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

  toggleMenu(e: any, item: any) {
    this.selectedCurrency = item;
    this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
    this.tableMenu.toggle(e);
  }

  addCurrency() {
    this.getRouter().navigate(['add'], {
      relativeTo: this.getActivatedRoute(),
    });
  }

  editCurrency() {
    this.getRouter().navigate([`edit/${this.selectedCurrency.curcode}`], {
      relativeTo: this.getActivatedRoute(),
    });
  }
  viewCurrency() {
    this.getRouter().navigate([`view/${this.selectedCurrency.curcode}/${'VIEW'}`], {
      relativeTo: this.getActivatedRoute(),
    });
  }
  deleteCurrency(item: any) {
    let trans = Object.values(
      this.getTranslation().instant([
        `${this.commonMessages}CONFIRM-DELETE-TEXT`,
        `${this.commonMessages}YES-TEXT`,
        `${this.commonMessages}NO-TEXT`,
      ])
    ) as string[];
    this.confirmationService.confirm({
      message: trans[0],
      acceptLabel: trans[1],
      accept: () => {
        this.financeService
          .deleteCurrency(item.curcode)
          .pipe(untilDestroyed(this))
          .subscribe((data) => {
            if (data) {
              this.getAlertToaster().showToastSuccess('', 'Currency Deleted Succefully');
              this.getAllCurrency();
            }
          });
      },
      rejectLabel: trans[2],
      rejectButtonStyleClass: 'p-button-danger',
    });
  }

  exportToPdf() {
    let trans = Object.values(
      this.getTranslation().instant([
        `${this.messageTranslationPrefix}PDF-CODE`,
        `${this.messageTranslationPrefix}PDF-CURRENCY-NAME`,
      ])
    ) as string[];
    let objTrans = { curcode: trans[0], name: trans[1] };
    let pdfArray = [];
    this.tableData.forEach((ele: any) => {
      pdfArray.push({
        curcode: ele.curcode,
        name: this.currentLanguage === 'ar' ? ele.nameAr : ele.nameEn,
      });
    });

    this.exportDataTableToPdf(
      ['curcode', 'nameAr', 'nameEn'],
      [objTrans, ...pdfArray],
      'Currency',
      'currency'
    );
  }
  exportToExcel() {
    this.exportDataTableToExcel(this.tableData, 'Currency');
  }
  exportToCsv() {
    this.exportDataTableToCsv(this.tableData, 'Currency');
  }
}
