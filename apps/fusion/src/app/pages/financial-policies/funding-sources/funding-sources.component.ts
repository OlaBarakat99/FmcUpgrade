import { Component, Injector, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { FinancialPoliciesService } from '@microSharedLib/services/financial-policies.service';
import { FundingSourcesModel } from '@microSharedLib/core/models/interfaace/Entity/FundingSourcesModel.interface';
import { Table } from 'primeng/table';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';

@Component({
    selector: 'micro-finance-funding-sources',
    templateUrl: './funding-sources.component.html',
    styleUrls: ['./funding-sources.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FundingSourcesComponent extends FusionBase implements OnInit {
  fundingSourcesLanguage: string = '';
  tableData: FundingSourcesModel[] = [];
  tableMenuActions: MenuItem[] = [
    {
      id: 'EDIT-TEXT',
      label: '',
      icon: 'pi pi-pencil mx-2',
      command: () => {
        this.editFundingSources();
      },
    },
    {
      id: 'DELETE-TEXT',
      label: '',
      icon: 'pi pi-trash mx-2',
      command: () => {
        this.deleteFundingSources(this.selectedFundingSources);
      },
    },
    {
      id: 'VIEW-TEXT',
      label: '',
      icon: 'pi pi-eye mx-2',
      command: () => {
        this.viewFundingSources();
      },
    },
  ];
  @ViewChild('tableMenu') tableMenu!: Menu;
  @ViewChild('dt') dt!: Table;
  selectedFundingSources!: any;
  headerItems: any[] = [];

  constructor(
    injector: Injector,
    private financialPoliciesService: FinancialPoliciesService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUNDING-SOURCES-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.getAllFundingSources();

    await this.getScreenPermissionOnStart();
    await this.populateHeaderItems();
  }

  getAppLanguage(): void {
    this.fundingSourcesLanguage = this.getFusionHelper().getActiveLanguage(
      LocalStorageKeys.APP_LANG
    );
    this.getTranslation()
      .onLangChange.pipe(untilDestroyed(this))
      .subscribe((lang) => {
        this.fundingSourcesLanguage = lang?.lang;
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

    this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
    this.translateHeaderMenuItems(this.headerItems, this.headerItems);
  }

  getAllFundingSources() {
    this.financialPoliciesService
      .getAllFundingSources()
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
    this.selectedFundingSources = item;
    this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
    this.tableMenu.toggle(e);
  }

  addFundingSources() {
    this.getRouter().navigate(['add'], {
      relativeTo: this.getActivatedRoute(),
    });
  }

  editFundingSources() {
    this.getRouter().navigate([`edit/${this.selectedFundingSources.fsCode}`], {
      relativeTo: this.getActivatedRoute(),
    });
  }

  viewFundingSources() {
    this.getRouter().navigate([`view/${this.selectedFundingSources.fsCode}/VIEW`], {
      relativeTo: this.getActivatedRoute(),
    });
  }

  deleteFundingSources(item: any) {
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
          .deleteFundingSources(item.fsCode)
          .pipe(untilDestroyed(this))
          .subscribe((data) => {
            if (data) {
              this.getAlertToaster().showToastSuccess(
                '',
                'FundingSources Deleted Succefully'
              );
              this.getAllFundingSources();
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
        `${this.messageTranslationPrefix}PDF-NAME`,
        `${this.messageTranslationPrefix}PDF-AMOUNT`,
      ])
    ) as string[];

    let objTrans = { fsCode: trans[0], name: trans[1], amount: trans[2] };
    let pdfArray = [];
    this.tableData.forEach((ele: any) => {
      pdfArray.push({
        fsCode: ele.fsCode,
        name: this.fundingSourcesLanguage === 'ar' ? ele.nameAr : ele.nameEn,
        fundingAmount: ele.fundingAmount,
      });
    });

    this.exportDataTableToPdf(
      ['fsCode', 'name', 'fundingAmount'],
      [objTrans, ...pdfArray],
      'Funding Sources',
      'Funding Sources'
    );
  }
  exportToExcel() {
    this.exportDataTableToExcel(this.tableData, 'FundingSources');
  }
  exportToCsv() {
    this.exportDataTableToCsv(this.tableData, 'FundingSources');
  }
}
