import { Component, Injector, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { RolesModel } from '@microSharedLib/core/models/interfaace/Entity/RolesModel.interface';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { Table } from 'primeng/table';
import { FinanceService } from '@microSharedLib/services/finance.service';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';

@Component({
    selector: 'micro-finance-users',
    templateUrl: './users.component.html',
    styleUrls: ['./users.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class UsersComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  tableData: RolesModel[] = [];
  tableMenuActions: MenuItem[] = [];
  userSearchParams: { userId: number; nameAr: string , brcode:number} = { userId: null, nameAr: null, brcode:null };
  transferUserDialog: boolean = false;
  currentUser: any;
  tranferdBranch: any;
  @ViewChild('tableMenu') tableMenu!: Menu;
  selectedUser!: any;
  @ViewChild('dt') dt!: Table;

  headerItems: any[] = [];
  branchsList: [] = [];

  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private financ: FinanceService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.USERS-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.getAllUsers();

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

  async populateTableMenu() {
    this.tableMenuActions = [
      {
        id: 'EDIT-TEXT',
        label: '',
        icon: 'pi pi-pencil mx-2',
        command: () => {
          this.editUser();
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
          this.deleteUser(this.selectedUser);
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.DELETE
        )),
      },
      {
        id: 'COPY-TEXT',
        label: '',
        icon: 'pi pi-copy mx-2',
        command: () => {
          this.copyUser(this.selectedUser);
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.COPY
        )),
      },
      {
        id: 'VIEW-TEXT',
        label: '',
        icon: 'pi pi-eye mx-2',
        command: () => {
          this.viewUser();
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.VIEW
        )),
      },
      {
        id: 'TRANSFER-TEXT',
        label: '',
        icon: 'pi pi-directions mx-2',
        command: () => {
          this.transferUserOpenDialog();
        },
      },
    ];
    this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
    this.translateHeaderMenuItems(this.headerItems, this.headerItems);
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
  getAllUsers() {
    this.lookupService
      .getAllUsers()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.tableData = data.result;
        this.rowTotalCount = data.result.length;
      });
  }

  getOneUser() {
    const payload = {};
    this.userSearchParams.userId
      ? (payload['userId'] = this.userSearchParams.userId)
      : null;
    this.userSearchParams.nameAr
      ? (payload['nameAr'] = this.userSearchParams.nameAr)
      : null;
    this.userSearchParams.brcode
      ? (payload['brcode'] = this.userSearchParams.brcode)
      : null;
    this.lookupService
      .getSearchedUser(payload)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.tableData = data.result;
        this.rowTotalCount = data.result.length;
      });
  }

  startSearch() {
    if (
      (this.userSearchParams.nameAr != null && this.userSearchParams.nameAr != '') ||
      (this.userSearchParams.userId != null && this.userSearchParams.userId.toString() != '') || 
      (this.userSearchParams.brcode != null && this.userSearchParams.brcode.toString() != '') 
    ) {
      this.getOneUser();
    } else {
      this.getAllUsers();
    }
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
    this.selectedUser = item;
    this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
    this.tableMenu.toggle(e);
  }

  addUser() {
    this.getRouter().navigate(['add'], {
      relativeTo: this.getActivatedRoute(),
    });
  }

  editUser() {
    this.getRouter().navigate([`edit/${this.selectedUser.usrno}`], {
      relativeTo: this.getActivatedRoute(),
    });
  }
  viewUser() {
    this.getRouter().navigate([`view/${this.selectedUser.usrno}/${'VIEW'}`], {
      relativeTo: this.getActivatedRoute(),
    });
  }
  transferUserOpenDialog() {
    this.transferUserDialog = true;
    this.currentUser = this.selectedUser.usrno;
    this.lookupService.getAllbranches().subscribe((data) => {
      this.branchsList = data.result;
    });
  }
  transferUser() {
    const payload = {
      brCode: this.tranferdBranch,
      usrNo: this.currentUser,
    };

    if (payload.brCode === undefined) {
      this.toasterService.showToastWarn('', 'برجاء إختيار الفرع');
    } else {
      this.financ
        .tellerChangeBranch(payload)
        .pipe(untilDestroyed(this))
        .subscribe((res: any) => {
          if (res.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.transferUserDialog = false;
            this.getAllUsers();
          } else {
            this.transferUserDialog = false;
          }
        });
    }
  }

  deleteUser(item: any) {
    let trans = Object.values(
      this.getTranslation().instant([
        `${this.commonMessages}CONFIRM-DELETE-TEXT`,
        `${this.commonMessages}YES-TEXT`,
        `${this.commonMessages}NO-TEXT`,
      ])
    ) as string[];
    this.confirmationService.confirm({
      message: trans[0],
      acceptLabel: trans[1],
      accept: () => {
        this.lookupService
          .deleteUser(item.usrno)
          .pipe(untilDestroyed(this))
          .subscribe((data) => {
            if (data) {
              this.getAlertToaster().showToastSuccess(
                '',
                this.Locz(`${this.commonMessages}DELETED-TEXT`)
              );
              this.getAllUsers();
            }
          });
      },
      rejectLabel: trans[2],
      rejectButtonStyleClass: 'p-button-danger',
    });
  }

  copyUser(item: any) {
    this.lookupService
      .copyUser(item.usrno)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data) {
          this.getAlertToaster().showToastSuccess(
            '',
            this.Locz(`${this.commonMessages}COPIED-TEXT`)
          );
          this.getAllUsers();
        }
      });
  }

  exportToPdf() {
    let trans = Object.values(
      this.getTranslation().instant([
        `${this.messageTranslationPrefix}PDF-CODE`,
        `${this.messageTranslationPrefix}PDF-NAME`,
        `${this.messageTranslationPrefix}PDF-BRANCH`,
        `${this.messageTranslationPrefix}PDF-STATUS`,
      ])
    ) as string[];
    let objTrans = {
      usrno: trans[0],
      name: trans[1],
      branch: trans[2],
      blockedStaus: trans[3],
    };
    let pdfArray = [];
    this.tableData.forEach((ele: any, idx: number) => {
      pdfArray.push({
        usrno: ele.usrno,
        name: this.currentLanguage === 'ar' ? ele.nameAr : ele.nameEn,
        branch: this.currentLanguage === 'ar' ? ele.branchNameAr : ele.branchNameEn,
        blockedStaus:
          this.currentLanguage === 'ar' ? ele.blockedStausNameAr : ele.blockedStausNameEn,
      });
    });

    this.exportDataTableToPdf(
      ['usrno', 'name', 'branch', 'blockedStaus'],
      [objTrans, ...pdfArray],
      'Users',
      'users'
    );
  }

  exportToExcel() {
    this.exportDataTableToExcel(this.tableData, 'users');
  }
  exportToCsv() {
    this.exportDataTableToCsv(this.tableData, 'users');
  }
}
