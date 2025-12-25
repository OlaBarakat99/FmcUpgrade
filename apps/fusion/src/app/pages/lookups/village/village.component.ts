import { Component, Injector, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormControl } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { MenuItem } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { Menu } from 'primeng/menu';
import { VillageAddEditComponent } from './village-add-edit/village-add-edit.component';

@Component({
    selector: 'micro-finance-village',
    templateUrl: './village.component.html',
    styleUrls: ['./village.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class VillageComponent extends FusionBase implements OnInit {
  currentLanguage = '';
  tableData: any = [];
  regionList = [];
  countryList = [];
  stateList = [];
  cityList = [];
  regionControl = new FormControl<any>({ value: null, disabled: false });
  countryControl = new FormControl<any>({ value: null, disabled: true });
  stateControl = new FormControl<any>({ value: null, disabled: true });
  cityControl = new FormControl<any>({ value: null, disabled: true });
  @ViewChild('tableMenu') tableMenu!: Menu;
  selectedRowObj!: any;
  tableMenuActions: MenuItem[] = [];
  headerItems: any[] = [];

  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private dialogService: DialogService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.VILLAGE-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.getAllRegions();
    this.getAllVillage();
    await this.getScreenPermissionOnStart();
    this.populateTableMenu();
    await this.populateHeaderItems();
  }

  async populateTableMenu() {
    this.tableMenuActions = [
      {
        id: 'EDIT-TEXT',
        label: '',
        icon: 'pi pi-pencil mx-2',
        command: () => {
          this.editVillage(this.selectedRowObj);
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
          this.deleteVillage(this.selectedRowObj);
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
          this.viewVillage(this.selectedRowObj);
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.VIEW
        )),
      },
    ];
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
    this.translateHeaderMenuItems(this.headerItems, this.headerItems);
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
        this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
      });
  }

  getAllVillage(
    regionCode: number = 1,
    countryCode: number = 1,
    stateCode: number = 1,
    cityCode: number = 94
  ) {
    this.lookupService
      .getAllVillage(regionCode, countryCode, stateCode, cityCode)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.tableData = data.result;
        this.rowTotalCount = data.result.length;
      });
  }

  getAllRegions() {
    this.lookupService
      .getAllRegions()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.regionList = data.result;
      });
  }

  getAllCountry(regionCode: number = 1) {
    this.lookupService
      .getAllCountry(regionCode)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.countryList = data.result;
      });
  }

  onRegionChange(e: any) {
    this.countryControl.enable();
    this.getAllCountry(e.value);
  }

  onCountryChange(e: any) {
    this.stateControl.enable();
    this.lookupService
      .getAllState(this.regionControl.value, this.countryControl.value)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.stateList = data.result;
      });
  }

  onStateChange(e: any) {
    this.cityList = [];
    this.cityControl.setValue('');
    this.cityControl.enable();
    this.lookupService
      .getAllCity(
        this.regionControl.value,
        this.countryControl.value,
        this.stateControl.value
      )
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.cityList = data.result;
      });
  }

  onCityChange(e: any) {
    this.tableData = [];
    this.getAllVillage(
      this.regionControl.value,
      this.countryControl.value,
      this.stateControl.value,
      this.cityControl.value
    );
  }

  addVillage() {
    const ref = this.dialogService.open(VillageAddEditComponent, {
      modal: true,
      showHeader: false,
      closeOnEscape: false,
      closable: false,
      width: '80vw',
      rtl: true,
      data: {
        isEditMode: 'INSERT',
        data: null,
      },
    });

    ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {
      if (data.cancel && !data.confirm) {
      } else if (!data.cancel && data.confirm) {
        this.getAllVillage();
      }
    });
  }

  editVillage(villageObj: any) {
    const ref = this.dialogService.open(VillageAddEditComponent, {
      modal: true,
      showHeader: false,
      closeOnEscape: false,
      closable: false,
      width: '80vw',
      rtl: true,
      data: {
        isEditMode: 'UPDATE',
        data: villageObj,
      },
    });
    ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {
      if (data.cancel && !data.confirm) {
      } else if (!data.cancel && data.confirm) {
        this.getAllVillage();
      }
    });
  }
  viewVillage(villageObj: any) {
    const ref = this.dialogService.open(VillageAddEditComponent, {
      modal: true,
      showHeader: false,
      closeOnEscape: false,
      closable: false,
      width: '80vw',
      rtl: true,
      data: {
        isEditMode: 'VIEW',
        data: villageObj,
      },
    });
    ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {
      if (data.cancel && !data.confirm) {
      } else if (!data.cancel && data.confirm) {
        this.getAllVillage();
      }
    });
  }
  deleteVillage(villageObj: any) {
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
          .deleteVillage(villageObj.seq)
          .pipe(untilDestroyed(this))
          .subscribe((data) => {
            if (data) {
              this.getAlertToaster().showToastSuccess('', 'Deleted Succefully');
              this.getAllVillage();
            }
          });
      },
      rejectLabel: trans[2],
      reject: () => {},
    });
  }

  toggleMenu(e: any, item: any) {
    this.selectedRowObj = item;
    this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
    this.tableMenu.toggle(e);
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
    let trans = Object.values(
      this.getTranslation().instant([
        `${this.messageTranslationPrefix}PDF-ID`,
        `${this.messageTranslationPrefix}PDF-NAME`,
      ])
    ) as string[];

    let objTrans = { villageId: trans[0], name: trans[1] };
    let pdfArray = [];
    this.tableData.forEach((ele: any) => {
      pdfArray.push({
        villageId: ele.villageId,
        name: this.currentLanguage === 'ar' ? ele.nameAr : ele.nameEn,
      });
    });

    this.exportDataTableToPdf(
      ['villageId', 'name'],
      [objTrans, ...pdfArray],
      'village',
      'village'
    );
  }

  exportToExcel() {
    this.exportDataTableToExcel(this.tableData, 'village');
  }
  exportToCsv() {
    this.exportDataTableToCsv(this.tableData, 'village');
  }
}
