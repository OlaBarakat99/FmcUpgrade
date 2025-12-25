import { Component, Injector, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { ProductsService } from '@microSharedLib/services/products.service';
import { PortfolioService } from '@microSharedLib/services/portfolio.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { ExpensesModel } from '@microSharedLib/core/models/interfaace/Entity/ExpensesModel.interface';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { Table } from 'primeng/table';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
@Component({
    selector: 'micro-finance-credit-scoring',
    templateUrl: './credit-scoring.component.html',
    styleUrls: ['./credit-scoring.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class CreditScoringComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  tableData: ExpensesModel[] = [];
  tableMenuActions: MenuItem[] = [];
  @ViewChild('tableMenu') tableMenu!: Menu;
  @ViewChild('dt') dt!: Table;
  selectedProduct!: any;
  headerItems: any[] = [];
  constructor(injector: Injector, private productsService: ProductsService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.CREDIT-SCORING-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.getAllProducts();
    this.getScreenPermissionOnStart();
    await this.populateHeaderItems();
    this.populateTableMenu();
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

  async populateTableMenu() {
    this.tableMenuActions = [
      {
        id: 'LOW-RISK-SCORING-ITEM',
        label: '',
        icon: 'pi pi-pencil mx-2',
        command: () => {
          this.editCreditScoring(1);
        },
      },
      {
        id: 'MID-RISK-SCORING-ITEM',
        label: '',
        icon: 'pi pi-pencil mx-2',
        command: () => {
          this.editCreditScoring(2);
        },
      },
      {
        id: 'HIGH-RISK-SCORING-ITEM',
        label: '',
        icon: 'pi pi-pencil mx-2',
        command: () => {
          this.editCreditScoring(3);
        },
      },
      // {
      //   id: 'VIEW-TEXT',
      //   label: '',
      //   icon: 'pi pi-eye mx-2',
      //   command: () => {
      //     this.viewCreditScoring();
      //   },
      // },
    ];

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

  getAllProducts() {
    this.productsService
      .getAllProducts()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.tableData = data.result;
        this.rowTotalCount = data.result.length;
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

  toggleMenu(e: any, item: any) {
    this.selectedProduct = item;
    this.translateHeaderMenuItems(
      this.tableMenuActions,
      this.tableMenuActions,
      this.messageTranslationPrefix
    );
    this.tableMenu.toggle(e);
  }

  addExpenses() {
    this.getRouter().navigate(['add'], {
      relativeTo: this.getActivatedRoute(),
    });
  }

  editCreditScoring(riskCat: any) {
    this.getRouter().navigate([`edit/${this.selectedProduct.loanType}/${riskCat}`], {
      relativeTo: this.getActivatedRoute(),
    });
  }

  viewCreditScoring(riskCat: any) {
    this.getRouter().navigate(
      [`view/${this.selectedProduct.loanType}/${riskCat}/${'VIEW'}`],
      {
        relativeTo: this.getActivatedRoute(),
      }
    );
  }

  exportToPdf() {
    let trans = Object.values(
      this.getTranslation().instant([
        `${this.messageTranslationPrefix}PDF-CODE`,
        `${this.messageTranslationPrefix}PDF-NAME`,
      ])
    ) as string[];

    let objTrans = { expCode: trans[0], name: trans[1] };
    let pdfArray = [];
    this.tableData.forEach((ele: any) => {
      pdfArray.push({
        expCode: ele.expCode,
        name: this.currentLanguage === 'ar' ? ele.nameAr : ele.nameEn,
      });
    });

    this.exportDataTableToPdf(
      ['expCode', 'name'],
      [objTrans, ...pdfArray],
      'Expenses',
      'Expenses'
    );
  }
  exportToExcel() {
    this.exportDataTableToExcel(this.tableData, 'Expenses');
  }
  exportToCsv() {
    this.exportDataTableToCsv(this.tableData, 'Expenses');
  }
}
