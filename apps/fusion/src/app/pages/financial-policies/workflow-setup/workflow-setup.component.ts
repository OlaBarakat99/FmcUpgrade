import { Component, Injector, OnInit, ViewChild } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { WorkflowSetupService } from '@microSharedLib/services/workflow-setup.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { Table } from 'primeng/table';

@Component({
    selector: 'micro-finance-workflow-setup',
    templateUrl: './workflow-setup.component.html',
    styleUrls: ['./workflow-setup.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class WorkflowSetupComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  tableData: any[] = [];
  tableMenuActions: any[] = [];
  @ViewChild('tableMenu') tableMenu!: Menu;
  @ViewChild('dt') dt!: Table;
  selectedItem!: any;
  headerItems: any[] = [];
  constructor(injector: Injector, private workflowService: WorkflowSetupService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.WORKFLOW-SETUP-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.getAllWorkflowSetupData();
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
        this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
        this.translateHeaderMenuItems(this.headerItems, this.headerItems);
      });
  }

  getAllWorkflowSetupData() {
    this.workflowService
      .getAllWorkflowData()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.tableData = data.result ?? [];
        this.rowTotalCount = data.result.length;
      });
  }

  add() {
    this.getRouter().navigate(['add'], { relativeTo: this.getActivatedRoute() });
  }

  view() {
    this.getRouter().navigate([`view/${this.selectedItem.codeId}/${'VIEW'}`], {
      relativeTo: this.getActivatedRoute(),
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
          this.delete(this.selectedItem);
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
        id: 'COPY-TEXT',
        label: '',
        icon: 'pi pi-copy mx-2',
        command: () => {
          this.copy(this.selectedItem);
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.COPY
        )),
      },
    ];

    this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
    this.translateHeaderMenuItems(this.headerItems, this.headerItems);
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
    this.selectedItem = item;
    this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
    this.tableMenu.toggle(e);
  }

  edit() {
    this.getRouter().navigate([`edit/${this.selectedItem.codeId}`], {
      relativeTo: this.getActivatedRoute(),
    });
  }

  delete(item: any) {
    let trans = Object.values(
      this.getTranslation().instant([
        `${this.commonMessages}CONFIRM-DELETE-TEXT`,
        `${this.commonMessages}YES-TEXT`,
        `${this.commonMessages}NO-TEXT`,
      ])
    ) as string[];
    this.confirmationService.confirm({
      // target: e.target,
      message: trans[0],
      acceptLabel: trans[1],
      accept: () => {
        this.workflowService
          .deleteWorkflow(item.codeId)
          .pipe(untilDestroyed(this))
          .subscribe((data) => {
            if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
              this.getAlertToaster().showToastSuccess(
                '',
                this.Locz(`${this.commonMessages}DELETED-TEXT`)
              );
              this.getAllWorkflowSetupData();
            }
          });
      },
      rejectLabel: trans[2],
      rejectButtonStyleClass: 'p-button-danger',
    });
  }

  copy(item: any) {
    this.workflowService
      .copyWorkflow(item.codeId)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.getAlertToaster().showToastSuccess(
            '',
            this.Locz(`${this.commonMessages}COPIED-TEXT`)
          );
          this.getAllWorkflowSetupData();
        }
      });
  }

  exportToPdf() {}

  exportToExcel() {
    this.exportDataTableToExcel(this.tableData, 'workflow-setup');
  }
  exportToCsv() {
    this.exportDataTableToCsv(this.tableData, 'workflow-setup');
  }
}
