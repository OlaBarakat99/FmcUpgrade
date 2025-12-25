import { Component, Injector, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { FinancialPoliciesService } from '@microSharedLib/services/financial-policies.service';
import { InsuranceCompaniesModel } from '@microSharedLib/core/models/interfaace/Entity/InsuranceCompaniesModel.interface';
import { Table } from 'primeng/table';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';

@Component({
    selector: 'micro-finance-issue-source',
    templateUrl: './issue-source.component.html',
    styleUrls: ['./issue-source.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class IssueSourceComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  tableData = [];
  tableMenuActions: MenuItem[] = [];
  @ViewChild('tableMenu') tableMenu!: Menu;
  @ViewChild('dt') dt!: Table;
  selectedIssueSource!: any;
  headerItems: any[] = [];

  constructor(
    injector: Injector,
    private financialPoliciesService: FinancialPoliciesService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.ISSUE-SOURCE-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.getAllInsuranceCompanies();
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
        this.translateHeaderMenuItems(this.headerItems, this.headerItems);
      });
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
        id: 'EDIT-TEXT',
        label: '',
        icon: 'pi pi-pencil mx-2',
        command: () => {
          this.editInsuranceCompanies();
        },
          disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.EDIT
        )),
      },
      {
        id: 'DATA-BINDING',
        label: '',
        icon: 'pi pi-pencil mx-2',
        command: () => {
          this.viewDataBinding();
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.CREDENTIALS
        )),
      },
      {
        id: 'BANNED-BRANCHES',
        label: '',
        icon: 'pi pi-pencil mx-2',
        command: () => {
          this.viewBannedBranches();
        },
         disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.BLOCKED_BRANCHES 
        )),
      },
    ];

    this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
    this.translateHeaderMenuItems(this.headerItems, this.headerItems);
  }

  getAllInsuranceCompanies() {
    this.financialPoliciesService
      .getApiSetupData()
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
    this.selectedIssueSource = item;
    this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
    this.tableMenu.toggle(e);
  }

  addIssueSource() {
    this.getRouter().navigate(['add'], {
      relativeTo: this.getActivatedRoute(),
    });
  }

  editInsuranceCompanies() {
    this.getRouter().navigate([`edit/${this.selectedIssueSource.providerCode}`], {
      relativeTo: this.getActivatedRoute(),
    });
  }

  viewBannedBranches() {
    this.getRouter().navigate(
      [`banned-branches/${this.selectedIssueSource.providerCode}`],
      {
        relativeTo: this.getActivatedRoute(),
      }
    );
  }

  viewDataBinding() {
    this.getRouter().navigate([`data-binding/${this.selectedIssueSource.providerCode}`], {
      relativeTo: this.getActivatedRoute(),
    });
  }

  exportToPdf() {}
  exportToExcel() {}
  exportToCsv() {}
}
