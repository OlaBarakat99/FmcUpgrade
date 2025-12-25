import { Component, Injector, OnInit, ViewChild } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { IncentiveService } from '@microSharedLib/services/incentive.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { Table } from 'primeng/table';
@Component({
    selector: 'micro-finance-incentive-issue-request',
    templateUrl: './incentive-issue-request.component.html',
    styleUrls: ['./incentive-issue-request.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class IncentiveIssueRequestComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  tableMenuActions: MenuItem[] = [];
  @ViewChild('tableMenu') tableMenu!: Menu;
  @ViewChild('dt') dt!: Table;
  tableData = [];
  selectedItem: any;

  constructor(injector: Injector, private incentiveService: IncentiveService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.INCENTIVE-ISSUE-REQUEST-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.getAllData();
    await this.getScreenPermissionOnStart();
    this.populateTableMenu();
  }

  getAllData() {
    this.incentiveService
      .getAllProducts()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.tableData = data.result;
        this.rowTotalCount = data.result.length;
      });
  }

  getAppLanguage(): void {
    this.currentLanguage = this.getFusionHelper().getActiveLanguage(
      LocalStorageKeys.APP_LANG
    );
    this.getTranslation()
      .onLangChange.pipe(untilDestroyed(this))
      .subscribe((lang) => {
        this.currentLanguage = lang?.lang;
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
      this.messageTranslationPrefix
    );
    this.tableMenu.toggle(e);
  }

  async populateTableMenu() {
    this.tableMenuActions = [
      {
        id: 'MENU-TARGET-ISSUE',
        label: '',
        command: () => {
          this.openTargetIssue();
        },
      },
      {
        id: 'MENU-INCENTIVE-WORKERS',
        label: '',
        command: () => {
          this.openIncentiveWorkers();
        },
      },
      {
        id: 'MENU-INCENTIVE-MANGERS',
        label: '',
        command: () => {
          this.openIncentiveMangers();
        },
      },
    ];
    this.translateHeaderMenuItems(
      this.tableMenuActions,
      this.tableMenuActions,
      this.messageTranslationPrefix
    );
  }

  openTargetIssue() {
    this.getRouter().navigate(
      [`target-issue/${this.selectedItem.loanType}/${this.selectedItem.prodType}`],
      {
        relativeTo: this.getActivatedRoute(),
      }
    );
  }

  openIncentiveWorkers() {
    this.getRouter().navigate(
      [`workers/${this.selectedItem.loanType}/${this.selectedItem.prodType}`],
      {
        relativeTo: this.getActivatedRoute(),
      }
    );
  }

  openIncentiveMangers() {
    this.getRouter().navigate(
      [`mangers/${this.selectedItem.loanType}/${this.selectedItem.prodType}`],
      {
        relativeTo: this.getActivatedRoute(),
      }
    );
  }

  exportToPdf() {}

  exportToExcel() {
    this.exportDataTableToExcel(this.tableData, 'Incentive New Request');
  }
  exportToCsv() {
    this.exportDataTableToCsv(this.tableData, 'Incentive New Request');
  }
}
