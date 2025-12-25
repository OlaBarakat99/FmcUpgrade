import { Component, Injector, OnInit, ViewChild } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { OffloadingService } from '@microSharedLib/services/offloading.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { Table } from 'primeng/table';

@Component({
    selector: 'micro-finance-right-execution',
    templateUrl: './right-execution.component.html',
    styleUrls: ['./right-execution.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class RightExecutionComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  tableData: any[] = [];
  tableMenuActions: MenuItem[] = [];
  tableMenuSettings: MenuItem[] = [];
  @ViewChild('tableMenu') tableMenu!: Menu;
  @ViewChild('dt') dt!: Table;
  selectedRow!: any;
  selectedTableItems!: any;
  headerItems: any[] = [];
  isSearchModal: boolean;
  AllData: any;
  totalCurrentServiceBal: string;
  banksList: any;
  productTypeList: any;
  loanTypeList: any;
  bankno: any;
  prodType: any;
  loanType: any;

  constructor(
    injector: Injector,
    private offloadingService: OffloadingService,
    private lookupService: ApplicationLookupsService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.OFFLOADING-EXECUTION.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    await this.getScreenPermissionOnStart();
    this.getAllLookups();
  }

  getAllLookups() {
    //get offloading data
    this.getAllExcuteOffloadingData();
    //get offloading data
    //banks
    this.lookupService
      .getAllBanks()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.banksList = data.result.map((x) => {
          return {
            ...x,
            codeId: parseInt(x.codeId),
          };
        });
      });
    //banks
    //product
    this.lookupService
      .getAllProduct()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.productTypeList = data.result;
      });
    //product
  }


  getAllExcuteOffloadingData(){
    this.offloadingService
    .getAllExcuteOffloadingData()
    .pipe(untilDestroyed(this))
    .subscribe((data) => {
      this.AllData = data.result;
      this.tableData = data.result;
      this.rowTotalCount = data.result.length;

      let totalCurrentServiceBal = this.tableData
        .map((item: any) => item.currentServiceBal)
        .reduce((prev, curr) => prev + curr, 0);
      this.totalCurrentServiceBal =
        Number.parseFloat(totalCurrentServiceBal).toFixed(2);
    });
  }

  onProductChange(e: any) {
    let prodType = e.value;
    this.lookupService
      .getAllLoanTypeByProduct(prodType)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.loanTypeList = data.result.map((x) => {
          return {
            ...x,
            codeId: parseInt(x.codeId),
          };
        });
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
        this.translateHeaderMenuItems(
          this.tableMenuSettings,
          this.tableMenuSettings,
          this.commonMessages
        );
        this.translateHeaderMenuItems(
          this.headerItems,
          this.headerItems,
          this.commonMessages
        );
      });
  }

  toggleSearchModal() {
    this.isSearchModal = !this.isSearchModal;
  }

  filterTableData() {
    this.tableData = this.AllData;
    if (this.loanType) {
      this.tableData = this.tableData.filter((x: any) => x.loanType == this.loanType);
    }

    if (this.prodType) {
      this.tableData = this.tableData.filter((x: any) => x.prodType == this.prodType);
    }

    if (this.bankno) {
      this.tableData = this.tableData.filter((x: any) => x.bankno == this.bankno);
    }
    this.isSearchModal == true
      ? (this.isSearchModal = false)
      : (this.isSearchModal = true);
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

  closeDialog() {
    this.getRouter().navigate(['/dashboard']);
  }

  save() {
    if (this.selectedTableItems?.length > 0) {
      let offloadingData = {
        data: [
          ...this.selectedTableItems.map((x) => {
            return {
              refValue: x.refValue,
              serviceId: x.serviceId,
            };
          }),
        ],
      };
      this.offloadingService 
        .transOffloadingData(offloadingData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.status == FusionHttpStatus.STATUS_SUCCESS) {
            this.getAllExcuteOffloadingData();
            this.selectedTableItems = []
          }
        });
    }
  }
}
