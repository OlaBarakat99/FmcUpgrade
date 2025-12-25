import { Component, Injector, OnInit, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { ProductsEntity } from '@microSharedLib/core/models/interfaace/Entity/ProductsEntity.interface';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { ProductsService } from '@microSharedLib/services/products.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { Table } from 'primeng/table';

@Component({
    selector: 'micro-finance-products',
    templateUrl: './products.component.html',
    styleUrls: ['./products.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class ProductsComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  tableData: ProductsEntity[] = [];
  tableMenuActions: MenuItem[] = [];
  @ViewChild('tableMenu') tableMenu!: Menu;
  @ViewChild('dt') dt!: Table;
  selectedRow!: any;
  headerItems: any[] = [];
  constructor(injector: Injector, private productService: ProductsService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.PRODUCTS.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.getAllProducts();
    await this.getScreenPermissionOnStart();
    await this.populateHeaderItems();
    this.populateTableMenu();
  }

  override getAppLanguage(): void {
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
        id: 'EDIT-TEXT',
        label: '',
        icon: 'pi pi-pencil mx-2',
        command: () => {
          this.edit();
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
          this.delete(this.selectedRow);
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
          this.view();
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.VIEW
        )),
      },
      {
        id: 'COPY-TEXT',
        label: '',
        icon: 'pi pi-eye mx-2',
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.COPY
        )),
        command: () => {
          this.copyProduct(this.selectedRow);
        },
      },
    ];

    this.translateHeaderMenuItems(
      this.headerItems,
      this.headerItems,
      this.commonMessages
    );
    this.translateHeaderMenuItems(
      this.tableMenuActions,
      this.tableMenuActions,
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
    this.productService
      .getAllProducts()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.result) {
          this.tableData = data.result;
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

  toggleMenu(e: any, item: any) {
    this.selectedRow = item;
    this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
    this.tableMenu.toggle(e);
  }

  add() {
    this.getRouter().navigate(['add'], {
      relativeTo: this.getActivatedRoute(),
    });
  }

  edit() {
    this.getRouter().navigate(
      [`edit/${this.selectedRow.loanType}/${this.selectedRow.prodType}`],
      { relativeTo: this.getActivatedRoute() }
    );
  }

  delete(item: any) {
    this.productService
      .deleteProduct(item.loanType, item.prodType)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.result) {
          this.getAlertToaster().showToastSuccess('', 'Product Deleted Succefully');
          this.getAllProducts();
        } else {
          this.getAlertToaster().showToastError(
            '',
            'Error when copy product, please try again'
          );
        }
      });
  }
  view() {
    this.getRouter().navigate(
      [`view/${this.selectedRow.loanType}/${this.selectedRow.prodType}/${'VIEW'}`],
      {
        relativeTo: this.getActivatedRoute(),
      }
    );
  }
  copyProduct(item: any) {
    this.productService
      .copyProduct(item.loanType, item.prodType)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.result) {
          this.getAllProducts();
        }
      });
  }

  exportToPdf() {
    this.exportDataTableToPdf([], this.tableData, 'products', 'products');
  }

  exportToExcel() {
    this.exportDataTableToExcel(this.tableData, 'products');
  }
  exportToCsv() {
    this.exportDataTableToCsv(this.tableData, 'products');
  }
}
