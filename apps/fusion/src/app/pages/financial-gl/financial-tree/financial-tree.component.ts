import { Component, Injector, OnInit, ViewChild } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { FinanceService } from '@microSharedLib/services/finance.service';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { Table } from 'primeng/table';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
@Component({
    selector: 'micro-finance-financial-tree',
    templateUrl: './financial-tree.component.html',
    styleUrls: ['./financial-tree.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FinancialTreeComponent extends FusionBase implements OnInit {
  currentLanguage = '';
  tableData: any = [];
  @ViewChild('dt') dt!: Table;
  tableMenuActions: MenuItem[] = [];
  selectedRow!: any;
  @ViewChild('tableMenu') tableMenu!: Menu;

  headerItems: any[] = [];
  constructor(injector: Injector, private financeService: FinanceService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FINANCIAL-GL-TREE.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.getAllFinancialTree();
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
          this.edit();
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
          this.delete(this.selectedRow);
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
          this.view();
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.VIEW
        )),
      },
      {
        id: 'GL-KIND-TEXT',
        label: '',
        icon: 'pi pi-eye mx-2',
        command: () => {
          this.glKind();
        },
      },
    ];

    this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
    this.translateHeaderMenuItems(this.headerItems, this.headerItems);
  }
  checkGLkindButton(): boolean {
    return this.selectedRow?.glKind != 5;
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

  toggleMenu(e: any, item: any) {
    this.selectedRow = item;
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

  getAllFinancialTree() {
    this.financeService
      .getAllFinancialChart()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.tableData = data.result;
        this.rowTotalCount = data.result.length;
      });
  }

  edit() {
    this.getRouter().navigate([`edit/${this.selectedRow.glNo}`], {
      relativeTo: this.getActivatedRoute(),
    });
  }

  delete(item: any) {
    this.financeService
      .deleteFinancialChart(item.glNo)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.getAlertToaster().showToastSuccess('', 'Item deleted successfuly');
          this.getAllFinancialTree();
        } else {
          this.getAlertToaster().showToastError('', 'Cannot delete this item');
        }
      });
  }
  glKind() {
    if (this.checkGLkindButton()) return;

    this.getRouter().navigate([`gl-kind/${this.selectedRow.glNo}`], {
      relativeTo: this.getActivatedRoute(),
    });
  }
  view() {
    this.getRouter().navigate([`view/${this.selectedRow.glNo}/${'VIEW'}`], {
      relativeTo: this.getActivatedRoute(),
    });
  }
  add() {
    this.getRouter().navigate(['add'], {
      relativeTo: this.getActivatedRoute(),
    });
  }

  exportToPdf() {
    let trans = Object.values(
      this.getTranslation().instant([
        `${this.messageTranslationPrefix}PDF-GLNO`,
        `${this.messageTranslationPrefix}PDF-GL-NAME`,
        `${this.messageTranslationPrefix}PDF-GL-CODE`,
        `${this.messageTranslationPrefix}PDF-GL-TYPE`,
        `${this.messageTranslationPrefix}PDF-GL-KIND`,
      ])
    ) as string[];

    let objTrans = {
      glNo: trans[0],
      glName: trans[1],
      glNoAcc: trans[0],
      namber: trans[2],
      glType: trans[3],
      glKind: trans[4],
    };

    this.exportDataTableToPdf(
      [
        'glNo',
        'glNameAr',
        'glNameEn',
        'glTypeNameAr',
        'glTypeNameEn',
        'glKindNameAr',
        'glKindNameEn',
      ],
      [objTrans, ...this.tableData],
      'Financial Tree',
      'financial-tree'
    );
  }

  exportToExcel() {
    this.exportDataTableToExcel(this.tableData, 'financial-tree');
  }

  exportToCsv() {
    this.exportDataTableToCsv(this.tableData, 'financial-tree');
  }
}
