import { Component, Injector, OnInit, ViewChild } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { PortfolioService } from '@microSharedLib/services/portfolio.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { Table } from 'primeng/table';

@Component({
    selector: 'micro-finance-black-list-query',
    templateUrl: './black-list-query.component.html',
    styleUrls: ['./black-list-query.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class BlackListQueryComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  @ViewChild('tableMenu') tableMenu!: Menu;
  @ViewChild('dt') dt!: Table;
  tableData = [];
  idNo: string = null;
  custName: string = null;
  RequestBaseUrl: string = '';
  selectedData: any = [];
  deleteFlag = false;
  constructor(injector: Injector, private portfolioService: PortfolioService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.BLACK-LIST-QUERY-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    await this.getScreenPermissionOnStart();
    await this.rolesRequestHandler();
    this.getAppLanguage();
    this.searchForBlackListCustomers();
  }
  async rolesRequestHandler() {
    if (await this.getpermissionService().hasPermission(FusionScreenRoles.DELETE)) {
      this.deleteFlag = true;
    }
    if (await this.getpermissionService().hasPermission(FusionScreenRoles.VIEW_FRAUD)) {
      this.RequestBaseUrl = '2';
    }
    if (
      await this.getpermissionService().hasPermission(FusionScreenRoles.VIEW_BLACKLIST)
    ) {
      this.RequestBaseUrl = '1';
    }
    if (await this.getpermissionService().hasPermission(FusionScreenRoles.VIEW)) {
      this.RequestBaseUrl = null;
    }
  }
  delete() {
    if (!this.selectedData.length) return;
    const deleteObj = this.selectedData.map((data) => data.seqPk);
    this.portfolioService
      .deleteBlackList(deleteObj)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status == FusionHttpStatus.STATUS_SUCCESS) {
          this.selectedData = [];
          this.searchForBlackListCustomers();
        }
      });
  }
  searchForBlackListCustomers() {
    let payload = {};
    this.idNo ? (payload['idNo'] = this.idNo) : null;
    this.custName ? (payload['custName'] = this.custName) : null;
    this.RequestBaseUrl ? (payload['reasonCode'] = this.RequestBaseUrl) : null;
    this.portfolioService
      .searchForBlackListCustomers(payload)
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

  exportToPdf() {}

  exportToExcel() {
    this.exportDataTableToExcel(this.tableData, 'Organization');
  }
  exportToCsv() {
    this.exportDataTableToCsv(this.tableData, 'Organization');
  }
}
