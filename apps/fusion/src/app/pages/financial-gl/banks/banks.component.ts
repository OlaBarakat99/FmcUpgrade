import { Component, Injector, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { BanksModel } from '@microSharedLib/core/models/interfaace/Entity/BankModel.interface';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { BanksService } from '@microSharedLib/services/banks.service';
import { Table } from 'primeng/table';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';

@Component({
    selector: 'micro-finance-banks',
    templateUrl: './banks.component.html',
    styleUrls: ['./banks.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class BanksComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  tableData: BanksModel[] = [];
  tableMenuActions: MenuItem[] = [];
  @ViewChild('tableMenu') tableMenu!: Menu;
  @ViewChild('dt') dt!: Table;
  selectedBank!: any;
  headerItems: any[] = [];

  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private banksService: BanksService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.BANKS-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.getAllBanks();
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
          this.editBank();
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
          this.deleteBank(this.selectedBank);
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
          this.viewBank();
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.VIEW
        )),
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

  getAllBanks() {
    this.banksService
      .getAllBanks()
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
    this.selectedBank = item;
    this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
    this.tableMenu.toggle(e);
  }

  addBank() {
    this.getRouter().navigate(['add'], {
      relativeTo: this.getActivatedRoute(),
    });
  }

  editBank() {
    this.getRouter().navigate([`edit/${this.selectedBank.codeId}`], {
      relativeTo: this.getActivatedRoute(),
    });
  }

  viewBank() {
    this.getRouter().navigate([`view/${this.selectedBank.codeId}/${'VIEW'}`], {
      relativeTo: this.getActivatedRoute(),
    });
  }
  deleteBank(item: any) {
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
        this.banksService
          .deleteBank(item.codeId)
          .pipe(untilDestroyed(this))
          .subscribe((data) => {
            if (data) {
              this.getAlertToaster().showToastSuccess('', 'Bank Deleted Succefully');
              this.getAllBanks();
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
        `${this.messageTranslationPrefix}PDF-CODE`,
        `${this.messageTranslationPrefix}PDF-BANK-NAME`,
      ])
    ) as string[];
    let objTrans = { codeId: trans[0], name: trans[1] };
    let pdfArray = [];
    this.tableData.forEach((ele: any) => {
      pdfArray.push({
        codeId: ele.codeId,
        name: this.currentLanguage === 'ar' ? ele.nameAr : ele.nameEn,
      });
    });

    this.exportDataTableToPdf(
      ['codeId', 'nameAr', 'nameEn'],
      [objTrans, ...pdfArray],
      'Banks',
      'banks'
    );
  }
  exportToExcel() {
    this.exportDataTableToExcel(this.tableData, 'Banks');
  }
  exportToCsv() {
    this.exportDataTableToCsv(this.tableData, 'Banks');
  }
}
