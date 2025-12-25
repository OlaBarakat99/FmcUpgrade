import { Component, Injector, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { EndOfDayService } from '@microSharedLib/services/end-of-day.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { Table } from 'primeng/table';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { FormGroup, Validators } from '@angular/forms';
import * as moment from 'moment';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { ProductsEntity } from '@microSharedLib/core/models/interfaace/Entity/ProductsEntity.interface';
import { BranchesRequestsService } from '@microSharedLib/services/branches-requests.service';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';

@Component({
    selector: 'micro-finance-check-branch-rm',
    templateUrl: './check-branch-rm.component.html',
    styleUrls: ['./check-branch-rm.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class CheckBranchRmComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  tableData: ProductsEntity[] = [];
  tableMenuActions: MenuItem[] = [];
  @ViewChild('tableMenu') tableMenu!: Menu;
  @ViewChild('dt') dt!: Table;
  selectedRow!: any;
  headerItems: any[] = [];
  searchForm!: FormGroup;
  constructor(
    injector: Injector,
    private branchesRequestsService: BranchesRequestsService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.CHECK-BRANCH-RM-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.createSearchForm();
    this.getAppLanguage();
    this.queryRM();
    await this.getScreenPermissionOnStart();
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
      });
  }

  async populateTableMenu() {
    this.tableMenuActions = [
      {
        id: 'VIEW-TEXT',
        label: '',
        icon: 'pi pi-pencil mx-2',
        command: () => {
          this.view();
        },
      },
    ];

    this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
    this.translateHeaderMenuItems(this.headerItems, this.headerItems);
  }

  async populateHeaderItems() {
    this.headerItems = [];
  }
  queryRM() {
    this.branchesRequestsService
      .queryRM()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.result) {
          this.tableData = data.result;
          console.log(this.tableData);
        }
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
    view() {
    const data = this.selectedRow;
    if (data.rmType > 0 && data.rmType < 11) {
      this.transactionFundingRequests(data);
    } else if (data.rmType == 20) {
      this.customerDataEdit(data);
    } else if (data.rmType == 21) {
      this.deadCustomerProof(data);
    } else if (data.rmType == 22) {
      this.cancelPayment(data)
    }else if (data.rmType == 23) {
      this.changeFacilityDetails(data)
    } else if (data.rmType == 24){
  this.insuranceCancel(data)
    }
    else{
      console.log('Unkown Rm Type');
    }
  }

  transactionFundingRequests(data: any) {
    this.getRouter().navigate([`transactionFunding/${'VIEW'}`], {
      relativeTo: this.getActivatedRoute(),
      state: { data: data },
    });
  }

  customerDataEdit(data: any) {
    this.getRouter().navigate([`customer-data-edit/${'VIEW'}`], {
      relativeTo: this.getActivatedRoute(),
      state: { data: data },
    });
  }

  deadCustomerProof(data: any) {
    this.getRouter().navigate([`dead-customer-proof/${'VIEW'}`], {
      relativeTo: this.getActivatedRoute(),
      state: { data: data },
    });
  }
  cancelPayment(data:any){
    this.getRouter().navigate([`cancel-payment/${'VIEW'}`], {
      relativeTo: this.getActivatedRoute(),
      state: { data: data },
    });
  }

  changeFacilityDetails(data:any){
    this.getRouter().navigate([`change-facility-details/${'VIEW'}`], {
      relativeTo: this.getActivatedRoute(),
      state: { data: data },
    });
  }

  insuranceCancel(data:any){
    this.getRouter().navigate([`issuance-insurance-cancel/${'VIEW'}`], {
      relativeTo: this.getActivatedRoute(),
      state: { data: data },
    });
  }

  createSearchForm() {
    this.searchForm = this.getFormBuilder.group({
      custIdno: [null], // رقم الهوية
    });
  }
  startSearach() {
    if (
      this.searchForm.get('custIdno').value === "" ||
      this.searchForm.get('custIdno').value == null
    ) {
      this.queryRM();
    } else {
      this.tableData = [];
      const custIdno =
        this.searchForm.get('custIdno').value === ''
          ? null
          : this.searchForm.get('custIdno').value;
      const rmCode = null;
      this.branchesRequestsService
        .getOneRm(custIdno, rmCode)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.tableData = data.result;
        });
    }
  }
}
