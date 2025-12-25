import { Component, Injector, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { ExpensesModel } from '@microSharedLib/core/models/interfaace/Entity/ExpensesModel.interface';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { Table } from 'primeng/table';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { FinancialPoliciesService } from '@microSharedLib/services/financial-policies.service';

@Component({
    selector: 'micro-finance-promotion-customers',
    templateUrl: './promotion-customers.component.html',
    styleUrls: ['./promotion-customers.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class PromotionCustomersComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  tableData: ExpensesModel[] = [];
  tableMenuActions: MenuItem[] = [];
  @ViewChild('tableMenu') tableMenu!: Menu;
  @ViewChild('dt') dt!: Table;
  selectedItem!: any;
  headerItems: any[] = [];
  interestsList: any;
  constructor(
    injector: Injector,
    private financialPoliciesService: FinancialPoliciesService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.PROMOTION-CUSTOMERS-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.getAllPromotions();
    this.getScreenPermissionOnStart();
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
        id: 'DELETE-TEXT',
        label: '',
        icon: 'pi pi-trash mx-2',
        command: () => {
          this.deletePromotion(this.selectedItem);
        },
      },
    ];

    this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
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
    this.selectedItem = item;
    this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
    this.tableMenu.toggle(e);
  }

  getAllPromotions() {
    this.financialPoliciesService
      .getAllPromotionCustomers()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.tableData = data.result;
        this.rowTotalCount = data.result.length;
      });
  }

  addPromotions() {
    this.getRouter().navigate(['add'], {
      relativeTo: this.getActivatedRoute(),
    });
  }

  deletePromotion(item: any) {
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
        this.financialPoliciesService
          .deletePromotionCustomers(item.custId)
          .pipe(untilDestroyed(this))
          .subscribe((data) => {
            if (data) {
              this.getAlertToaster().showToastSuccess('', 'Promotion Deleted Succefully');
              this.getAllPromotions();
            }
          });
      },
      rejectLabel: trans[2],
      rejectButtonStyleClass: 'p-button-danger',
    });
  }

  viewPromotion() {
    this.getRouter().navigate([`view/${this.selectedItem.codeId}/${'VIEW'}`], {
      relativeTo: this.getActivatedRoute(),
    });
  }

  exportToPdf() {
    let trans = Object.values(
      this.getTranslation().instant([
        `${this.messageTranslationPrefix}PDF-CODE`,
        `${this.messageTranslationPrefix}PDF-NAME`,
      ])
    ) as string[];

    let objTrans = { codeId: trans[0], name: trans[1] };
    let pdfArray = [];
    this.tableData.forEach((ele: any) => {
      pdfArray.push({
        expCode: ele.expCode,
        name: this.currentLanguage === 'ar' ? ele.nameAr : ele.nameEn,
      });
    });
    this.exportDataTableToPdf(
      ['codeId', 'name'],
      [objTrans, ...pdfArray],
      'Promotions',
      'Promotions'
    );
  }
  exportToExcel() {
    this.exportDataTableToExcel(this.tableData, 'Promotions');
  }
  exportToCsv() {
    this.exportDataTableToCsv(this.tableData, 'Promotions');
  }
}
