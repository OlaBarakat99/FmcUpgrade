import { Component, Injector, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { Table } from 'primeng/table';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { FinancialPoliciesService } from '@microSharedLib/services/financial-policies.service';
import { ProductsService } from '@microSharedLib/services/products.service';

@Component({
    selector: 'micro-finance-product-auditor',
    templateUrl: './product-auditor.component.html',
    styleUrls: ['./product-auditor.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class ProductAuditorComponent extends FusionBase implements OnInit {
  productAuditorLanguage: string = '';
  tableData: [] = [];
  tableMenuActions: MenuItem[] = [];
  @ViewChild('tableMenu') tableMenu!: Menu;
  @ViewChild('dt') dt!: Table;
  selectedProdcutAduitor!: any;
  headerItems: any[] = [];
  constructor(injector: Injector, private productsService: ProductsService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.PRODUCT-AUDITOR-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.getAllProductAuditors();
    this.populateTableMenu();
  }
  getAppLanguage(): void {
    this.productAuditorLanguage = this.getFusionHelper().getActiveLanguage(
      LocalStorageKeys.APP_LANG
    );

    this.getTranslation()
      .onLangChange.pipe(untilDestroyed(this))
      .subscribe((lang) => {
        this.productAuditorLanguage = lang?.lang;
        this.translateHeaderMenuItems(this.headerItems, this.headerItems);
      });
  }

  getAllProductAuditors() {
    this.productsService
      .getAllLoanProducts()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.tableData = data.result;
        this.rowTotalCount = data.result.length;
        console.log(this.tableData);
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
  async populateTableMenu() {
    this.tableMenuActions = [
      {
        id: 'REVIEW_TEXT',
        label: '',
        icon: 'pi pi-pencil mx-2',
        command: () => {
          this.editProductAduitor();
        },
      },
    ];

    this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
  }

  editProductAduitor() {
    this.getRouter().navigate(
      [
        `edit/${this.selectedProdcutAduitor.prodType}/${this.selectedProdcutAduitor.loanType}`,
      ],
      {
        relativeTo: this.getActivatedRoute(),
        state: {
          name: this.selectedProdcutAduitor.nameAr,
        },
      }
    );
  }

  toggleMenu(e: any, item: any) {
    this.selectedProdcutAduitor = item;
    this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
    this.tableMenu.toggle(e);
  }
}
