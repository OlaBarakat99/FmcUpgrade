import { Component, Injector, Input, OnInit } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { MenuItem } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SubsidiaryEconomicAddEditComponent } from '../subsidiary-economic-add-edit/subsidiary-economic-add-edit.component';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';

@Component({
    selector: 'micro-finance-subsidiary-economic-sector',
    templateUrl: './subsidiary-economic-sector.component.html',
    styleUrls: ['./subsidiary-economic-sector.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class SubsidiaryEconomicSectorComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' = 'INSERT';
  economicObj: any = {};
  tableData: any[] = [];
  @Input('economicList') economicList: any = [];
  analyticEconomicList: any = [];
  headerItems: any[] = [];
  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private dialogService: DialogService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.ECONOMIC-SECTOR-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.getAllEconomicSubsidiary();
    await this.getScreenPermissionOnStart();
    await this.populateHeaderItems();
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
    this.translateHeaderMenuItems(
      this.headerItems,
      this.headerItems,
      this.commonMessages
    );
  }

  getAllEconomicSubsidiary() {
    this.lookupService
      .getAllEconomySectorLevel3()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.tableData = data.result;
        this.rowTotalCount = data.result.lenght;
      });
  }

  addEconomicSector() {
    const ref = this.dialogService.open(SubsidiaryEconomicAddEditComponent, {
      width: '75vw',
      modal: true,
      closeOnEscape: true,
      closable: true,
      showHeader: false,
      data: {
        isEditMode: 'INSERT',
        data: null,
        economicList: this.economicList,
      },
    });

    ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {
      if (!data.cancel && data.confirm && data.data) {
        this.tableData = [...this.tableData, data.data];
      }
    });
  }

  editEconomicSector(item: any) {
    const ref = this.dialogService.open(SubsidiaryEconomicAddEditComponent, {
      width: '75vw',
      modal: true,
      closeOnEscape: true,
      closable: true,
      showHeader: false,
      data: {
        isEditMode: 'UPDATE',
        data: item,
        economicList: this.economicList,
      },
    });

    ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {
      if (!data.cancel && data.confirm && data.data) {
        this.getAllEconomicSubsidiary();
      }
    });
  }

  deleteEconomicSubsidary(e: any, item: any) {
    let trans = Object.values(
      this.getTranslation().instant([
        `${this.commonMessages}CONFIRM-DELETE-TEXT`,
        `${this.commonMessages}YES-TEXT`,
        `${this.commonMessages}NO-TEXT`,
      ])
    ) as string[];
    this.confirmationService.confirm({
      target: e.target,
      message: trans[0],
      acceptLabel: trans[1],
      accept: () => {},
      rejectLabel: trans[2],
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

  exportToPdf() {
    this.exportDataTableToPdf(
      [],
      this.tableData,
      'economic subsidiary',
      'economic-subsidiary'
    );
  }

  exportToExcel() {
    this.exportDataTableToExcel(this.tableData, 'economic-subsidiary');
  }
  exportToCsv() {
    this.exportDataTableToCsv(this.tableData, 'economic-subsidiary');
  }
}
