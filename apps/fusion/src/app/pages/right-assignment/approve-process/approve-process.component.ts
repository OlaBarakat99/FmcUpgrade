import { Component, Injector, OnInit, ViewChild } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { OffloadingService } from '@microSharedLib/services/offloading.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { Table } from 'primeng/table';

@Component({
    selector: 'micro-finance-approve-process',
    templateUrl: './approve-process.component.html',
    styleUrls: ['./approve-process.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class ApproveProcessComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  tableData: any[] = [];
  tableMenuActions: MenuItem[] = [];
  @ViewChild('tableMenu') tableMenu!: Menu;
  @ViewChild('dt') dt!: Table;
  selectedItem!: any;

  headerItems: any[] = [];
  constructor(injector: Injector, private offloadingService: OffloadingService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.OFFLOADING-APPROVE-PROCESS.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    await this.getScreenPermissionOnStart();
    this.getAllLookups();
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
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.EDIT
        )),
      },
      {
        id: 'DELETE-TEXT',
        label: '',
        icon: 'pi pi-trash mx-2',
        command: () => {
          this.delete(this.selectedItem);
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
          this.view();
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.VIEW
        )),
      },
    ];

    this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
    this.translateHeaderMenuItems(this.headerItems, this.headerItems);
  }

  edit() {
    this.getRouter().navigate([`edit/${this.selectedItem.wfCode}`], {
      relativeTo: this.getActivatedRoute(),
    });
  }

  view() {
    this.getRouter().navigate([`view/${this.selectedItem.wfCode}/${'VIEW'}`], {
      relativeTo: this.getActivatedRoute(),
    });
  }

  delete(item: any) {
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
        this.offloadingService
          .deleteOffloadingData(item.wfCode)
          .pipe(untilDestroyed(this))
          .subscribe((data) => {
            if (data) {
              this.getAlertToaster().showToastSuccess('', 'Data Deleted Succefully');
              this.getAllLookups();
            }
          });
      },
      rejectLabel: trans[2],
      rejectButtonStyleClass: 'p-button-danger',
    });
  }

  getAllLookups() {
    this.offloadingService
      .getAllOffloadingWorkFlowName()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.tableData = data?.result;
        this.rowTotalCount = data.result?.length;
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
    this.selectedItem = item;
    this.translateHeaderMenuItems(
      this.tableMenuActions,
      this.tableMenuActions,
      this.commonMessages
    );
    this.tableMenu.toggle(e);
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

  add() {
    this.getRouter().navigate(['add'], { relativeTo: this.getActivatedRoute() });
  }

  closeDialog() {
    this.getRouter().navigate(['/dashboard']);
  }
}
