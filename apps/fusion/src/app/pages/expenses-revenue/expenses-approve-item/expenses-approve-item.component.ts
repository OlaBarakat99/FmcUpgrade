import { Component, Injector, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { Table } from 'primeng/table';
import { ExpensesService } from '@microSharedLib/services/expenses.service';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';

@Component({
    selector: 'micro-finance-expenses-approve-item',
    templateUrl: './expenses-approve-item.component.html',
    styleUrls: ['./expenses-approve-item.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class ExpensesApproveItemComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  screenPermisions: FusionScreenRoles;
  userSession!: LoginResponseModel;
  tableData: [] = [];
  tableMenuActions: MenuItem[] = [];
  @ViewChild('tableMenu') tableMenu!: Menu;
  @ViewChild('dt') dt!: Table;
  selectedItem!: any;
  headerItems: any[] = [];

  constructor(injector: Injector, private expensesService: ExpensesService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.EXPENSES-APPROVE-ITEM-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAllExpenses();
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
        id: 'REVIEW-TEXT',
        label: '',
        icon: 'pi pi-eye mx-2',
        command: () => {
          this.viewItem();
        },
      },
    ];
  }

  getAllExpenses() {
    if (this.userSession.brCode == this.userSession.hq) {
      this.expensesService
        .getAllExpensesNotApproved()
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.tableData = data.result;
          this.rowTotalCount = data.result.length;
        });
    } else {
      this.expensesService
        .getAllExpensesNotApprovedByBrCode(this.userSession.brCode)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.tableData = data.result;
          this.rowTotalCount = data.result.length;
        });
    }
  }

  viewItem() {
    this.getRouter().navigate([`view/${this.selectedItem.seq}`], {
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
