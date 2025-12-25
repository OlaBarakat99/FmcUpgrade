import { Component, Injector, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { Table } from 'primeng/table';
import { ExpensesService } from '@microSharedLib/services/expenses.service';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';

@Component({
    selector: 'micro-finance-Cancel-revenue-item',
    templateUrl: './cancel-revenue-item.component.html',
    styleUrls: ['./cancel-revenue-item.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class CancelRevenueItemComponent extends FusionBase implements OnInit {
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
    this.messageTranslationPrefix = 'PAGES.CANCEL-REVENUE-ITEM-PAGE.MESSAGES.';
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
        id: 'CANCEL-MOVE-TEXT',
        label: '',
        icon: 'pi pi-pencil mx-2',
        command: () => {
          this.cancelMove();
        },
      },
    ];
  }

  getAllRevenue() {
    this.expensesService
      .getExecutedRev()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.tableData = data.result;
        this.rowTotalCount = data.result.length;
      });
  }

  cancelMove() {
    const finalData = {
      seq: this.selectedItem.seq,
      notes: null,
    };
    this.expensesService
      .cancelExecutedRev(finalData)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.getAllRevenue();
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
