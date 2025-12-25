import { Component, Injector, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { MenuItem } from 'primeng/api';

@Component({
    selector: 'micro-finance-city',
    templateUrl: './city.component.html',
    styleUrls: ['./city.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class CityComponent extends FusionBase implements OnInit {
  currentLanguage = '';
  tableData: any = [];
  regionList = [];
  countryList = [];
  stateList = [];
  regionControl = new FormControl<any>({ value: null, disabled: false });
  countryControl = new FormControl<any>({ value: null, disabled: true });
  stateControl = new FormControl<any>({ value: null, disabled: true });

  headerItems: any[] = [];
  constructor(injector: Injector, private lookupService: ApplicationLookupsService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.CITY-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.getAllRegions();
    this.getAllCity();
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

  getAllCity(regionCode: number = 1, countryCode: number = 1, stateCode: number = 1) {
    this.lookupService
      .getAllCity(regionCode, countryCode, stateCode)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.tableData = data.result;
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
    this.getAllCity(
      this.regionControl.value,
      this.countryControl.value,
      this.stateControl.value
    );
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

    let objTrans = { cityId: trans[0], name: trans[1] };
    let pdfArray = [];
    this.tableData.forEach((ele: any) => {
      pdfArray.push({
        cityId: ele.cityId,
        name: this.currentLanguage === 'ar' ? ele.nameAr : ele.nameEn,
      });
    });

    this.exportDataTableToPdf(
      ['cityId', 'name'],
      [objTrans, ...pdfArray],
      'city',
      'city'
    );
  }

  exportToExcel() {
    this.exportDataTableToExcel(this.tableData, 'city');
  }
  exportToCsv() {
    this.exportDataTableToCsv(this.tableData, 'city');
  }
}
