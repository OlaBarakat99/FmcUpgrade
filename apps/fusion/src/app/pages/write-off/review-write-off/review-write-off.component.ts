import { Component, Injector, OnInit, ViewChild } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { WriteOffService } from '@microSharedLib/services/write-off.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { Table } from 'primeng/table';
@Component({
    selector: 'micro-finance-review-write-off',
    templateUrl: './review-write-off.component.html',
    styleUrls: ['./review-write-off.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class ReviewWriteOffComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  tableData: any[] = [];
  tableMenuActions: MenuItem[] = [];
  @ViewChild('tableMenu') tableMenu!: Menu;
  @ViewChild('dt') dt!: Table;
  selectedSettingRow!: any;
  selectedActionRow!: any;
  selectedTableItems!: any;
  headerItems: any[] = [];
  selectedRow: any;
  isSearchModal: boolean = false;
  loanTypesList: any;
  operationTypeList: any;
  loanType: any = null;
  operationType: any = null;
  AllData: any;
  userRoleId: any;
  constructor(injector: Injector, private writeOffService: WriteOffService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.REVIEW-WRITE-OFF-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    await this.getScreenPermissionOnStart();
    this.getAllLookups();
    this.populateTableMenu();
    const screenRoles = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_USER_SELECTED_ROLE as string
    );
    this.userRoleId = screenRoles;
  }

  getAllLookups() {
    this.writeOffService
      .getAllWriteOffData(0)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.AllData = data.result;
        this.tableData = data.result;
        this.rowTotalCount = data.result.length;
        console.log(this.tableData);
      });
  }

  override getAppLanguage(): void {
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
        id: 'APPROVE-TEXT',
        label: '',
        icon: 'pi pi-check mx-2',
        command: () => {
          this.approve();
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
          this.delete();
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.DELETE
        )),
      },
    ];

    this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
    this.translateHeaderMenuItems(this.headerItems, this.headerItems);
  }

  toggleMenu(e: any) {
    this.translateHeaderMenuItems(
      this.tableMenuActions,
      this.tableMenuActions,
      this.commonMessages
    );
    this.tableMenu.toggle(e);
  }

  closeDialog() {
    this.getRouter().navigate(['/dashboard']);
  }

  toggleSearchModal() {
    this.isSearchModal = !this.isSearchModal;
    this.writeOffService
      .geteAllWriteOffReasonsById(this.userRoleId)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.operationTypeList = data.result.map((x) => {
          return {
            ...x,
            codeId: parseInt(x.codeId),
          };
        });
      });

    this.writeOffService
      .getAllProductTypes()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.loanTypesList = data.result;
      });
  }

  filterTableData() {
    this.tableData = this.AllData;
    if (this.loanType) {
      this.tableData = this.tableData.filter((x: any) => x.loanType == this.loanType);
    }

    if (this.operationType) {
      this.tableData = this.tableData.filter(
        (x: any) => x.operationType == this.operationType
      );
    }
    this.isSearchModal == true
      ? (this.isSearchModal = false)
      : (this.isSearchModal = true);
  }

  approve() {
    if (this.selectedTableItems?.length > 0) {
      let reviewWriteOffData = {
        comments: 'مراجعة إعدام',
        status: 'APPROVE',
        details : this.selectedTableItems.map((x:any) => {
          return {
            seq: x.seq,
            serviceId: x.serviceId,
          };
        }),
      };

      this.writeOffService
        .approveWriteOffData(reviewWriteOffData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.selectedTableItems = [];
          this.getAllLookups();
        });
    }
  }

  delete() {
    if (this.selectedTableItems?.length > 0) {
      let reviewWriteOffData = {
        comments: 'مراجعة إعدام',
        status: 'REJECT',
        details : this.selectedTableItems.map((x:any) => {
          return {
            seq: x.seq,
            serviceId: x.serviceId,
          };
        }),
      };
    this.writeOffService
      .approveWriteOffData(reviewWriteOffData)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.selectedTableItems = [];
        this.getAllLookups();
      });
  }
}
}
