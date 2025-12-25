import { Component, Injector, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { RolesModel } from '@microSharedLib/core/models/interfaace/Entity/RolesModel.interface';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { Table } from 'primeng/table';
import { FormGroup, Validators } from '@angular/forms';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { forkJoin, lastValueFrom } from 'rxjs';
import * as moment from 'moment';

@Component({
    selector: 'micro-finance-substitute-employee',
    templateUrl: './substitute-employee.component.html',
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class SubstituteEmployeeComponent extends FusionBase implements OnInit {
  substituteEmployeeForm!: FormGroup;
  currentLanguage: string = '';
  userSession!: LoginResponseModel;
  tableData: any[] = [];
  @ViewChild('tableMenu') tableMenu!: Menu;
  selectedItem!: any;
  tableMenuActions: MenuItem[] = [];
  headerItems: any[] = [];
  @ViewChild('dt') dt!: Table;
  showAddDialog: boolean = false;
  branchesList: any;
  usersList: any;

  constructor(injector: Injector, private lookupService: ApplicationLookupsService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.SUBSTITUTE-EMPLOYEE-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    await this.createSubstituteEmployeeForm();

    this.getAllSubstituteEmployees();
    await this.getAllLookups();
    await this.getScreenPermissionOnStart();
    await this.populateHeaderItems();
    await this.populateTableMenu();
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
          this.deleteItem(this.selectedItem);
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.DELETE
        )),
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

  async getAllLookups() {
    forkJoin([this.lookupService.getAllBranches()])
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.branchesList = data[0].result;
      });
  }

  async changeBranch(e: any) {
    let res = (await lastValueFrom(this.lookupService.getAllUserByBranchCode(e))).result;
    this.usersList = res ?? [];
  }

  changeUserName(e: any) {
    let userName = this.substituteEmployeeForm.get('usrNo');
    let newUserName = this.substituteEmployeeForm.get('newUserNo');
    if (userName.value == newUserName.value) {
      userName.setErrors({ userNotMatch: true }, { emitEvent: true });
      newUserName.setErrors({ userNotMatch: true }, { emitEvent: true });
    } else {
      userName.setErrors(null);
      newUserName.setErrors(null);
    }
  }

  async createSubstituteEmployeeForm() {
    this.substituteEmployeeForm = this.getFormBuilder.group({
      brCode: [null, [Validators.required]],
      newUserNo: [null, [Validators.required]],
      startDate: [this.userSession.appDate, [Validators.required]],
      usrNo: [null, [Validators.required]],
    });
  }

  getAllSubstituteEmployees() {
    this.lookupService
      .getAllSubstituteEmployees()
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
    this.selectedItem = item;
    this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
    this.tableMenu.toggle(e);
  }

  closeDialog() {
    this.showAddDialog = false;
    this.getAllSubstituteEmployees();
  }

  addItem() {
    this.showAddDialog = true;
  }

  deleteItem(item: any) {
    console.log(item);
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
          .deleteSubstituteEmployee(item)
          .pipe(untilDestroyed(this))
          .subscribe((data) => {
            if (data) {
              this.getAlertToaster().showToastSuccess(
                '',
                'Substitute Employee Deleted Succefully'
              );
              this.getAllSubstituteEmployees();
            }
          });
      },
      rejectLabel: trans[2],
      rejectButtonStyleClass: 'p-button-danger',
    });
  }

  save() {
    if (this.substituteEmployeeForm.invalid) {
      this.substituteEmployeeForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      let substituteEmployeeData = this.substituteEmployeeForm.getRawValue();
      for (const key in substituteEmployeeData) {
        if (substituteEmployeeData[key] instanceof Date) {
          substituteEmployeeData[key] = moment(substituteEmployeeData[key]).format(
            'DD/MM/YYYY'
          );
        }
      }
      this.lookupService
        .createSubstituteEmployee(substituteEmployeeData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.getAlertToaster().showToastSuccess('', 'Substitute Employee Saved Well');
          this.closeDialog();
        });
    }
  }

  exportToPdf() {
    let trans = Object.values(
      this.getTranslation().instant([
        `${this.messageTranslationPrefix}PDF-CODE`,
        `${this.messageTranslationPrefix}PDF-NAME`,
      ])
    ) as string[];

    let objTrans = { usrNo: trans[0], name: trans[1] };
    let pdfArray = [];
    this.tableData.forEach((ele: any) => {
      pdfArray.push({
        usrNo: ele.usrNo,
        name: this.currentLanguage === 'ar' ? ele.newUserNameAr : ele.newUserNameEm,
      });
    });

    this.exportDataTableToPdf(
      ['usrNo', 'name'],
      [objTrans, ...pdfArray],
      'substitute employee',
      'substitute employee'
    );
  }

  exportToExcel() {
    this.exportDataTableToExcel(this.tableData, 'substitute employee');
  }
  exportToCsv() {
    this.exportDataTableToCsv(this.tableData, 'substitute employee');
  }
}
