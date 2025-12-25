import { Component, Injector, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { BranchModel } from '@microSharedLib/core/models/interfaace/Entity/BranchModel.interface';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { Table } from 'primeng/table';
@Component({
    selector: 'micro-finance-branches',
    templateUrl: './branches.component.html',
    styleUrls: ['./branches.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class BranchesComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  screenPermisions: FusionScreenRoles;
  tableData: BranchModel[] = [];
  tableMenuActions: MenuItem[] = [];
  @ViewChild('tableMenu') tableMenu!: Menu;
  @ViewChild('dt') dt!: Table;
  selectedBranch!: any;

  headerItems: any[] = [];
  constructor(injector: Injector, private lookupService: ApplicationLookupsService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.BRANCHES-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.getAllBranches();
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

  async populateTableMenu() {
    this.tableMenuActions = [
      {
        id: 'EDIT-TEXT',
        label: '',
        icon: 'pi pi-pencil mx-2',
        command: () => {
          this.editBranch();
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
          this.deleteBranch(this.selectedBranch);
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
          this.viewBranch();
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.VIEW
        )),
      },
      {
        id: 'COPY-TEXT',
        label: '',
        icon: 'pi pi-copy mx-2',
        command: () => {
          this.copyBranch(this.selectedBranch.brcode);
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.COPY
        )),
      },
      {
        id: 'BR-ROLES-TEXT',
        label: '',
        icon: 'pi pi-copy mx-2',
        command: () => {
          this.toBranchRoles();
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.BR_ROLES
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

  getAllBranches() {
    this.lookupService
      .getAllbranches()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.tableData = data.result;
        this.rowTotalCount = data.result.length;
      });
  }

  addBranch() {
    this.getRouter().navigate(['add'], {
      relativeTo: this.getActivatedRoute(),
    });
  }

  editBranch() {
    this.getRouter().navigate([`edit/${this.selectedBranch.brcode}`], {
      relativeTo: this.getActivatedRoute(),
    });
  }

  viewBranch() {
    this.getRouter().navigate([`view/${this.selectedBranch.brcode}/${'VIEW'}`], {
      relativeTo: this.getActivatedRoute(),
    });
  }
  toBranchRoles() {
    this.getRouter().navigate([`br-roles/${this.selectedBranch.brcode}`], {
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
    this.selectedBranch = item;
    this.translateHeaderMenuItems(
      this.tableMenuActions,
      this.tableMenuActions,
      this.commonMessages
    );
    this.tableMenu.toggle(e);
  }

  deleteBranch(item: any) {
    let trans = Object.values(
      this.getTranslation().instant([
        `${this.commonMessages}CONFIRM-DELETE-TEXT`,
        `${this.commonMessages}YES-TEXT`,
        `${this.commonMessages}NO-TEXT`,
      ])
    ) as string[];
    this.confirmationService.confirm({
      // target: e.target,
      message: trans[0],
      acceptLabel: trans[1],
      accept: () => {
        this.lookupService
          .deleteBranch(item.brcode)
          .pipe(untilDestroyed(this))
          .subscribe((data) => {
            if (data) {
              this.getAlertToaster().showToastSuccess('', 'Branch deleted Succefully');
              this.getAllBranches();
            }
          });
      },
      rejectLabel: trans[2],
      rejectButtonStyleClass: 'p-button-danger',
    });
  }

  copyBranch(brcode: any) {
    this.lookupService
      .copyBranchData(brcode)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.getAlertToaster().showToastSuccess(
            '',
            this.Locz(`${this.commonMessages}COPIED-TEXT`)
          );
          this.getAllBranches();
        }
      });
  }

  exportToPdf() {
    let trans = Object.values(
      this.getTranslation().instant([
        `${this.messageTranslationPrefix}PDF-ID`,
        `${this.messageTranslationPrefix}PDF-NAME`,
        `${this.messageTranslationPrefix}PDF-STATUS`,
        `${this.messageTranslationPrefix}PDF-LICENSE`,
      ])
    ) as string[];

    let objTrans = {
      brcode: trans[0],
      name: trans[1],
      eodStatusDesc: trans[2],
      licenseNo: trans[3],
    };
    let pdfArray = [];
    this.tableData.forEach((ele: any) => {
      pdfArray.push({
        brcode: ele.brcode,
        name: this.currentLanguage === 'ar' ? ele.nameAr : ele.nameEn,
        eodStatusDesc:
          this.currentLanguage === 'ar' ? ele.eodStatusDescAr : ele.eodStatusDescEn,
        licenseNo: ele.licenseNo,
      });
    });

    this.exportDataTableToPdf(
      ['brcode', 'name', 'eodStatusDesc', 'licenseNo'],
      [objTrans, ...pdfArray],
      'Users',
      'users'
    );
  }

  exportToExcel() {
    this.exportDataTableToExcel(this.tableData, 'branches');
  }
  exportToCsv() {
    this.exportDataTableToCsv(this.tableData, 'branches');
  }
}
