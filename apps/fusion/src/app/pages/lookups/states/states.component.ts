import { Component, Injector, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { MenuItem } from 'primeng/api';

@Component({
    selector: 'micro-finance-states',
    templateUrl: './states.component.html',
    styleUrls: ['./states.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class StatesComponent extends FusionBase implements OnInit {
  currentLanguage = '';
  tableData: any = [];
  regionControl: FormControl = new FormControl({
    value: null,
    disabled: false,
  });
  countryControl: FormControl = new FormControl({
    value: null,
    disabled: true,
  });
  regionList = [];
  countryList = [];

  headerItems: any[] = [];

  constructor(injector: Injector, private lookupService: ApplicationLookupsService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.STATE-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.getAllRegions();
    this.getAllState();
    await this.getScreenPermissionOnStart();
    await this.populateHeaderItems();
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

  getAllState(regionCode: number = 1, countryCode: number = 1) {
    this.lookupService
      .getAllState(regionCode, countryCode)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.tableData = data.result;
        this.rowTotalCount = data.result.length;
      });
  }

  onRegionChange(e: any) {
    const regionVal = e.value;
    if (regionVal) {
      this.countryControl.enable();
      this.lookupService
        .getAllCountry(regionVal)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.countryList = data.result;
        });
    }
  }

  onCountryChange(e: any) {
    this.getAllState(this.regionControl.value, e.value);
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

    let objTrans = { stateId: trans[0], name: trans[1] };
    let pdfArray = [];
    this.tableData.forEach((ele: any) => {
      pdfArray.push({
        stateId: ele.stateId,
        name: this.currentLanguage === 'ar' ? ele.nameAr : ele.nameEn,
      });
    });

    this.exportDataTableToPdf(
      ['stateId', 'name'],
      [objTrans, ...pdfArray],
      'States',
      'states'
    );
  }

  exportToExcel() {
    this.exportDataTableToExcel(this.tableData, 'states');
  }
  exportToCsv() {
    this.exportDataTableToCsv(this.tableData, 'states');
  }
}
