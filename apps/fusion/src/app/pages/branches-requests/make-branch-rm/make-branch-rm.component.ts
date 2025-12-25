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
    selector: 'micro-finance-make-branch-rm',
    templateUrl: './make-branch-rm.component.html',
    styleUrls: ['./make-branch-rm.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class MakeBranchRmComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  tableData: ProductsEntity[] = [];
  tableMenuActions: MenuItem[] = [];
  @ViewChild('tableMenu') tableMenu!: Menu;
  @ViewChild('dt') dt!: Table;
  selectedRow!: any;
  headerItems: any[] = [];
  constructor(
    injector: Injector,
    private branchesRequestsService: BranchesRequestsService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.MAKE-BRANCH-RM-PAGE.MESSAGES.';
  }

  async ngOnInit() {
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
    this.tableMenuActions = [];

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
  }

  async populateHeaderItems() {
    this.headerItems = [
      {
        id: 'TRANSACTION-FUNDING-REQUESTS-TEXT',
        label: '',
        command: () => {
          this.transactionFundingRequests();
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.ADD
        )),
      },
      {
        id: 'CUSTOMER-DATA-EDIT-TEXT',
        label: '',
        command: () => {
          this.customerDataEdit();
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.ADD
        )),
      },
      {
        id: 'DEAD-CUSTOMER-PROOF-TEXT',
        label: '',
        command: () => {
          this.deadCustomerProof();
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.ADD
        )),
      },
      {
        id: 'CANCEL-PAYMENT-TEXT',
        label: '',
        command: () => {
          this.cancelPayment();
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.ADD
        )),
      },
      {
        id: 'CHANGE-FACILITY-DETAILS-TEXT',
        label: '',
        command: () => {
          this.changeFacilityDetails();
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.ADD
        )),
      },
      {
        id: 'INSURANCE-CANCEL-TEXT',
        label: '',
        command: () => {
          this.cancelInsurance();
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.ADD
        )),
      },
    ];
  }

  queryRM() {
    this.branchesRequestsService
      .queryRM()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.result) {
          this.tableData = data.result;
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
    this.translateHeaderMenuItems(this.headerItems, this.tableMenuActions);
    this.tableMenu.toggle(e);
  }

  add() {
    this.getRouter().navigate(['add'], {
      relativeTo: this.getActivatedRoute(),
    });
  }

  edit() {
    this.getRouter().navigate(
      [`edit/${this.selectedRow.loanType}/${this.selectedRow.prodType}`],
      { relativeTo: this.getActivatedRoute() }
    );
  }

  delete(item: any) {
    // this.productService
    //   .deleteProduct(item.loanType, item.prodType)
    //   .pipe(untilDestroyed(this))
    //   .subscribe((data) => {
    //     if (data.result) {
    //       this.getAlertToaster().showToastSuccess('', 'Product Deleted Succefully');
    //       this.getAllProducts();
    //     } else {
    //       this.getAlertToaster().showToastError(
    //         '',
    //         'Error when copy product, please try again'
    //       );
    //     }
    //   });
  }
  view() {
    this.getRouter().navigate(
      [`view/${this.selectedRow.loanType}/${this.selectedRow.prodType}/${'VIEW'}`],
      {
        relativeTo: this.getActivatedRoute(),
      }
    );
  }
  copyProduct(item: any) {
    // this.productService
    //   .copyProduct(item.loanType, item.prodType)
    //   .pipe(untilDestroyed(this))
    //   .subscribe((data) => {
    //     if (data.result) {
    //       this.getAlertToaster().showToastSuccess('', 'Product Copied Succefully');
    //       this.getAllProducts();
    //     } else {
    //       this.getAlertToaster().showToastError(
    //         '',
    //         'Error when copy product, please try again'
    //       );
    //     }
    //   });
  }

  transactionFundingRequests() {
    this.getRouter().navigate([`transactionFunding`], {
      relativeTo: this.getActivatedRoute(),
    });
  }

  customerDataEdit() {
    this.getRouter().navigate([`customer-data-edit`], {
      relativeTo: this.getActivatedRoute(),
    });
  }

  deadCustomerProof() {
    this.getRouter().navigate([`dead-customer-proof`], {
      relativeTo: this.getActivatedRoute(),
    });
  }
  cancelPayment(){
    this.getRouter().navigate([`cancel-payment`], {
      relativeTo: this.getActivatedRoute(),
    });
  }
  changeFacilityDetails(){
    this.getRouter().navigate([`change-facility-details`], {
      relativeTo: this.getActivatedRoute(),
    });
  }
  
  cancelInsurance(){
    this.getRouter().navigate([`issuance-insurance-cancel`], {
      relativeTo: this.getActivatedRoute(),
    });
  }
}
