import { Component, Injector, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { Table } from 'primeng/table';
import { ProductsService } from '@microSharedLib/services/products.service';

@Component({
    selector: 'micro-finance-risks-setting',
    templateUrl: './risks-setting.component.html',
    styleUrls: ['./risks-setting.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class RisksSettingComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  screenPermisions: FusionScreenRoles;
  tableData: [] = [];
  tableMenuActions: MenuItem[] = [];
  @ViewChild('tableMenu') tableMenu!: Menu;
  @ViewChild('dt') dt!: Table;
  selectedItem!: any;
  headerItems: any[] = [];

  constructor(injector: Injector, private productsService: ProductsService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.RISK-SETTING-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.getAllProducts();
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
        this.translateHeaderMenuItems(
          this.tableMenuActions,
          this.tableMenuActions,
          this.commonMessages
        );
        this.translateHeaderMenuItems(
          this.headerItems,
          this.headerItems,
          this.commonMessages
        );
      });
  }

  async populateTableMenu() {
    this.tableMenuActions = [
      {
        id: 'RISK-LAYERS-TEXT',
        label: '',
        icon: ' ',
        command: () => {
          this.goToRiskLayers();
        },
      },
      {
        id: 'RISK-BRANCH-LO-TEXT',
        label: '',
        icon: ' ',
        command: () => {
          this.goToRiskBranchLo();
        },
      },
      {
        id: 'RISK-PORTFOLIO-TEXT',
        label: '',
        icon: ' ',
        command: () => {
          this.goToRiskPortfolio();
        },
      },
      {
        id: 'RISK-BRANCH-LIMIT-TEXT',
        label: '',
        icon: ' ',
        command: () => {
          this.goToRiskBranchLimit();
        },
      },
      {
        id: 'RISK-ECONOMIC-LIMIT-TEXT',
        label: '',
        icon: ' ',
        command: () => {
          this.goToRiskEconomicLimit();
        },
      },
    ];

    this.translateHeaderMenuItems(
      this.tableMenuActions,
      this.tableMenuActions,
      this.commonMessages
    );
    this.translateHeaderMenuItems(
      this.headerItems,
      this.headerItems,
      this.commonMessages
    );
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

  getAllProducts() {
    this.productsService
      .getAllLoanProducts()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.tableData = data.result;
        this.rowTotalCount = data.result.length;
      });
  }

  goToRiskLayers() {
    this.getRouter().navigate(
      [`risk-layer/${this.selectedItem.prodType}/${this.selectedItem.loanType}`],
      {
        relativeTo: this.getActivatedRoute(),
      }
    );
  }

  goToRiskBranchLo() {
    this.getRouter().navigate(
      [`risk-branch-lo/${this.selectedItem.prodType}/${this.selectedItem.loanType}`],
      {
        relativeTo: this.getActivatedRoute(),
      }
    );
  }

  goToRiskPortfolio() {
    this.getRouter().navigate(
      [`risk-portfolio/${this.selectedItem.prodType}/${this.selectedItem.loanType}`],
      {
        relativeTo: this.getActivatedRoute(),
      }
    );
  }

  goToRiskBranchLimit() {
    this.getRouter().navigate(
      [`risk-branch-limit/${this.selectedItem.prodType}/${this.selectedItem.loanType}`],
      {
        relativeTo: this.getActivatedRoute(),
      }
    );
  }

  goToRiskEconomicLimit() {
    this.getRouter().navigate(
      [`risk-economic-limit/${this.selectedItem.prodType}/${this.selectedItem.loanType}`],
      {
        relativeTo: this.getActivatedRoute(),
      }
    );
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
    this.selectedItem = item;
    this.translateHeaderMenuItems(
      this.tableMenuActions,
      this.tableMenuActions,
      this.commonMessages
    );
    this.tableMenu.toggle(e);
  }

  exportToPdf() {}
  exportToExcel() {}
  exportToCsv() {}
}
