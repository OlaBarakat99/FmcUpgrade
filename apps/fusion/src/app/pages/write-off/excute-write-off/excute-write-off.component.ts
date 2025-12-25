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
    selector: 'micro-finance-excute-write-off',
    templateUrl: './excute-write-off.component.html',
    styleUrls: ['./excute-write-off.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class ExcuteWriteOffComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  tableData: any[] = [];
  tableMenuActions: MenuItem[] = [];
  @ViewChild('tableMenu') tableMenu!: Menu;
  @ViewChild('dt') dt!: Table;
  selectedSettingRow!: any;
  selectedActionRow!: any;
  selectedTableItems!: any;
  isSearchModal: boolean = false;
  headerItems: any[] = [];
  selectedRow: any;
  isDataModal: boolean = false;
  loanTypesList: any;
  operationTypeList: any;
  loanType: any = null;
  operationType: any = null;
  userRoleId: any;
  AllData: any;
  refNo: any;
  refDate: any;
  notes: any;

  constructor(injector: Injector, private writeOffService: WriteOffService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.EXCUTE-WRITE-OFF-PAGE.MESSAGES.';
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
      .getAllWriteOffData(1)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.AllData = data.result;
        this.tableData = data.result;
        this.rowTotalCount = data.result.length;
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
        id: 'EXCUTE-TEXT',
        label: '',
        icon: 'pi pi-check mx-2',
        command: () => {
          this.toggleDataModal();
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.EDIT
        )),
      },
    ];

    this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
    this.translateHeaderMenuItems(this.headerItems, this.headerItems);
  }

  toggleMenu(e: any, item: any) {
    this.selectedRow = item;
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

  toggleDataModal() {
    this.isDataModal = !this.isDataModal;
  }
  toggleSearchModal(){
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
  filterTableData(){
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
  save() {
    if (this.selectedTableItems?.length > 0) {
      let offloadingData = [
        ...this.selectedTableItems.map((x) => {
          return {
            seq: x.seq,
            serviceId: x.serviceId,
          };
        }),
      ];

      this.writeOffService
        .excuteWriteOffData(offloadingData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if(data.status === FusionHttpStatus.STATUS_SUCCESS){
            this.selectedTableItems = [];
            this.getAllLookups();  
          }else {
            this.selectedTableItems = [];
          }
               
        });
    }
  }
}
