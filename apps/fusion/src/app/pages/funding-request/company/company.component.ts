import { Component, Injector, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { OrganizationModel } from '@microSharedLib/core/models/interfaace/Entity/OrganizationModel.interface';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { CompanyService } from '@microSharedLib/services/company.service';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { Table } from 'primeng/table';

@Component({
    selector: 'micro-finance-company',
    templateUrl: './company.component.html',
    styleUrls: ['./company.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class CompanyComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  tableData: OrganizationModel[] = [];
  tableMenuActions: MenuItem[] = [];
  @ViewChild('tableMenu') tableMenu!: Menu;
  @ViewChild('dt') dt!: Table;
  selectedCompany!: any;
  headerItems: any[] = [];

  constructor(injector: Injector, private companyService: CompanyService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.COMPANY-PAGE.MESSAGES.';
  }
  async ngOnInit() {
    this.getAppLanguage();
    this.getAllCompanies();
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
        id: 'EDIT-TEXT',
        label: '',
        icon: 'pi pi-pencil mx-2',
        command: () => {
          this.editCompany();
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.EDIT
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
    this.selectedCompany = item;
    this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
    this.tableMenu.toggle(e);
  }

  getAllCompanies() {
    this.companyService
      .getAllCompanies()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.tableData = data.result;
        this.rowTotalCount = data.result.length;
      });
  }

  addCompany() {
    this.getRouter().navigate(['add'], {
      relativeTo: this.getActivatedRoute(),
    });
  }

  editCompany() {
    this.getRouter().navigate([`edit/${this.selectedCompany.companyCode}`], {
      relativeTo: this.getActivatedRoute(),
    });
  }

  // deleteCompany(item: any) {
  //   let trans = Object.values(
  //     this.getTranslation().instant([
  //       `${this.commonMessages}CONFIRM-DELETE-TEXT`,
  //       `${this.commonMessages}YES-TEXT`,
  //       `${this.commonMessages}NO-TEXT`,
  //     ])
  //   ) as string[];
  //   this.confirmationService.confirm({
  //     message: trans[0],
  //     acceptLabel: trans[1],
  //     accept: () => {
  //       this.fundingRequestService
  //         .deleteCompany(item.companyCode)
  //         .pipe(untilDestroyed(this))
  //         .subscribe((data) => {
  //           if (data) {
  //             this.getAlertToaster().showToastSuccess('', 'Company Deleted Succefully');
  //             this.getAllCompanies();
  //           }
  //         });
  //     },
  //     rejectLabel: trans[2],
  //     rejectButtonStyleClass: 'p-button-danger',
  //   });
  // }

  view() {
    this.getRouter().navigate([`view/${this.selectedCompany.companyCode}/${'VIEW'}`], {
      relativeTo: this.getActivatedRoute(),
    });
  }

  exportToPdf() {}

  exportToExcel() {
    this.exportDataTableToExcel(this.tableData, 'Organization');
  }
  exportToCsv() {
    this.exportDataTableToCsv(this.tableData, 'Organization');
  }
}
