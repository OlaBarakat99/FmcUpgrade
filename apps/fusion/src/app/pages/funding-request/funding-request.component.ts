import { Component, Injector, OnInit, ViewChild } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FundingRequestEntity } from '@microSharedLib/core/models/interfaace/Entity/FundingRequestModel.interface';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { Table } from 'primeng/table';
import { FundProductsType } from './models/FundProductsType.enum';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';

@Component({
    selector: 'micro-finance-funding-request',
    templateUrl: './funding-request.component.html',
    styleUrls: ['./funding-request.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FundingRequestComponent extends FusionBase implements OnInit {
  currentLanguage: string;
  tableData: FundingRequestEntity[] = [];
  tableMenuActions: MenuItem[] = [];
  @ViewChild('tableMenu') tableMenu!: Menu;
  @ViewChild('dt') dt!: Table;
  selectedRow!: any;
  headerItems: any[] = [];
  filteredValue: any[] = [];
  isFiltred: boolean = false;

  constructor(injector: Injector, private fundRequestService: FundingRequestService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUNDING-REQUEST.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.getAllFundsData();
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
        this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
        this.translateHeaderMenuItems(this.headerItems, this.headerItems);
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
      },
      {
        id: 'DELETE-TEXT',
        label: '',
        icon: 'pi pi-trash mx-2',
        command: () => {
          this.delete(this.selectedRow);
        },
        visible: false,
      },
      {
        id: 'VIEW-TEXT',
        label: '',
        icon: 'pi pi-eye mx-2',
        command: () => {},
        visible: false,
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

  toggleMenu(e: any, item: any) {
    this.selectedRow = item;
    this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
    this.tableMenu.toggle(e);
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

  getAllFundsData() {
    this.fundRequestService
      .getAllFunds()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.tableData = data.result ?? [];
        this.rowTotalCount = data.result?.length;
      });
  }

  edit() {
    if (!this.selectedRow.serviceId) return;

    const baseUrl = '/funding-requests';
    const commonParams = `/${this.selectedRow.serviceId}/${this.selectedRow.details.currentStepId}/${this.selectedRow.details.currentStageId}/${this.selectedRow.ticketId}`;

    switch (this.selectedRow.prodType) {
      case FundProductsType.FUND_PERSONAL:
        this.navigateToFundingRequest(`${baseUrl}/personal${commonParams}`, {
          state: {
            previousStatus: this.selectedRow.details.previousStatus,
            wfCode: this.selectedRow.wfCode,
          },
        });
        break;
      case FundProductsType.FUND_SME:
        this.navigateToFundingRequest(`${baseUrl}/sme${commonParams}`);
        break;
      case FundProductsType.FUND_POWER:
        this.navigateToFundingRequest(`${baseUrl}/power${commonParams}`);
        break;
      default:
        this.navigateToFundingRequest(
          `${baseUrl}/group${commonParams}/${this.selectedRow.wfCode}`
        );
    }
  }

  private navigateToFundingRequest(url: string, extras: any = {}) {
    this.getRouter().navigate([url], { relativeTo: this.getActivatedRoute(), ...extras });
  }
  delete(item: any) {}

  exportToPdf() {
    this.exportDataTableToPdf([], this.tableData, 'funding', 'funding');
  }

  exportToExcel() {
    this.exportDataTableToExcel(this.tableData, 'funding');
  }
  exportToCsv() {
    this.exportDataTableToCsv(this.tableData, 'funding');
  }

  refreshTable() {
    this.getAllFundsData();
  }

  getFilteredRows(index: any) {
    if (this.isFiltred) {
      return [this.filteredValue[index]?.details];
    } else {
      return [this.tableData[index].details];
    }
  }

  filterTableData(value: any, key: any) {
    value ? (this.isFiltred = true) : (this.isFiltred = false);
    this.dt.filterGlobal(value, key);
    setTimeout(() => {
      this.filteredValue = this.dt.filteredValue;
    }, 300);
  }
}
