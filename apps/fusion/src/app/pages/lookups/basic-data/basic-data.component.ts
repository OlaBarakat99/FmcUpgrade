import { Component, Injector, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { BasicDataModel } from '@microSharedLib/core/models/interfaace/Entity/BasicDataModel.interface';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { Table } from 'primeng/table';

@Component({
    selector: 'micro-finance-basic-data',
    templateUrl: './basic-data.component.html',
    styleUrls: ['./basic-data.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class BasicDataComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  tableData: BasicDataModel[] = [];
  @ViewChild('tableMenu') tableMenu!: Menu;
  selectedRow!: any;
  tableMenuActions: MenuItem[] = [];
  headerItems: any[] = [];

  @ViewChild('dt') dt!: Table;
  constructor(injector: Injector, private lookupService: ApplicationLookupsService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.BASIC-DATA-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.getAllBasicData();
    await this.getScreenPermissionOnStart();
    await this.populateHeaderItems();
    this.populateTableMenu();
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
          this.editBasicData();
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
          this.viewBasicData();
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
  getAppLanguage(): void {
    this.currentLanguage = this.getFusionHelper().getActiveLanguage(
      LocalStorageKeys.APP_LANG
    );
    this.getTranslation()
      .onLangChange.pipe(untilDestroyed(this))
      .subscribe((lang) => {
        this.currentLanguage = lang?.lang;
        this.translateHeaderMenuItems(
          this.headerItems,
          this.headerItems,
          this.commonMessages
        );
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

  toggleMenu(e: any, item: any) {
    this.selectedRow = item;
    this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
    this.tableMenu.toggle(e);
  }

  getAllBasicData() {
    this.lookupService
      .getAllBasicData()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.tableData = data.result.ADMIN_DOMAINS_CAT_ID;
        this.rowTotalCount = data.result.length;
      });
  }

  addBasicData() {
    this.getRouter().navigate(['add'], {
      relativeTo: this.getActivatedRoute(),
    });
  }

  editBasicData() {
    const name =
      this.currentLanguage === 'ar' ? this.selectedRow.nameAr : this.selectedRow.nameEn;
    this.getRouter().navigate([`edit/${this.selectedRow.codeId}/ ${name}`], {
      relativeTo: this.getActivatedRoute(),
    });
  }

  viewBasicData() {
    const name =
      this.currentLanguage === 'ar' ? this.selectedRow.nameAr : this.selectedRow.nameEn;
    this.getRouter().navigate([`view/${this.selectedRow.codeId}/ ${name}/${'VIEW'}`], {
      relativeTo: this.getActivatedRoute(),
    });
  }
  deleteBasicData(item: any) {
    let data = {
      catId: item.catId,
      codeId: item.codeId,
    };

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
          .deleteBasicData(data)
          .pipe(untilDestroyed(this))
          .subscribe((data) => {
            if (data) {
              this.getAlertToaster().showToastSuccess('', 'Branch deleted Succefully');
              this.getAllBasicData();
            }
          });
      },
      rejectLabel: trans[2],
      rejectButtonStyleClass: 'p-button-danger',
    });
  }

  exportToPdf() {
    let trans = Object.values(
      this.getTranslation().instant([
        `${this.messageTranslationPrefix}PDF-ID`,
        `${this.messageTranslationPrefix}PDF-NAME`,
      ])
    ) as string[];

    let objTrans = { index: trans[0], name: trans[1] };
    let pdfArray = [];
    this.tableData.forEach((ele: any, ind: number) => {
      pdfArray.push({
        index: ind,
        name: this.currentLanguage === 'ar' ? ele.nameAr : ele.nameEn,
      });
    });

    this.exportDataTableToPdf(
      ['index', 'name'],
      [objTrans, ...pdfArray],
      'branches',
      'branches'
    );
  }

  exportToExcel() {
    this.exportDataTableToExcel(this.tableData, 'branches');
  }
  exportToCsv() {
    this.exportDataTableToCsv(this.tableData, 'branches');
  }
}
