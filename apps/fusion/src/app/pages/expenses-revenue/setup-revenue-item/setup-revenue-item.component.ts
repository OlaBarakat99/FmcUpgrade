import { Component, Injector, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { Table } from 'primeng/table';
import { ExpensesService } from '@microSharedLib/services/expenses.service';

@Component({
    selector: 'micro-finance-setup-revenue-item',
    templateUrl: './setup-revenue-item.component.html',
    styleUrls: ['./setup-revenue-item.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class SetupRevenueItemComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  screenPermisions: FusionScreenRoles;
  tableData: [] = [];
  tableMenuActions: MenuItem[] = [];
  @ViewChild('tableMenu') tableMenu!: Menu;
  @ViewChild('dt') dt!: Table;
  selectedItem!: any;
  headerItems: any[] = [];

  constructor(injector: Injector, private expensesService: ExpensesService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.SETUP-EXPENSES-ITEM-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.getAllRevenue();
    await this.getScreenPermissionOnStart();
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
        id: 'EDIT-TEXT',
        label: '',
        icon: 'pi pi-pencil mx-2',
        command: () => {
          this.editItem();
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.EDIT
        )),
      },
    ];
  }

  getAllRevenue() {
    this.expensesService
      .getAllRevenueDefine()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        console.log(data.result)
        this.tableData = data.result;
        this.rowTotalCount = data.result.length;
      });
  }

  addRevenueSetup() {
    this.getRouter().navigate(['add'], {
      relativeTo: this.getActivatedRoute(),
    });
  }

  editItem() {
    this.getRouter().navigate([`edit/${this.selectedItem.revCode}`], {
      relativeTo: this.getActivatedRoute(),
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
