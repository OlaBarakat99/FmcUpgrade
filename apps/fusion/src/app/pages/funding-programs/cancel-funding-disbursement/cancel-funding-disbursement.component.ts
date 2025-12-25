import { Component, Injector, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { OrganizationModel } from '@microSharedLib/core/models/interfaace/Entity/OrganizationModel.interface';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as moment from 'moment';
import { MenuItem } from 'primeng/api';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { Menu } from 'primeng/menu';
import { CancelFundingDisbursementModalComponent } from './cancel-funding-disbursement-modal/cancel-funding-disbursement-modal.component';
import { Table } from 'primeng/table';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { AuthService } from '@microSharedLib/services/auth.service';

@Component({
    selector: 'micro-cancel-funding-disbursement',
    templateUrl: './cancel-funding-disbursement.component.html',
    styleUrls: ['./cancel-funding-disbursement.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class CancelFundingDisbursementComponent extends FusionBase implements OnInit {
  tableData: OrganizationModel[] = [];
  currentLanguage: string = '';
  cancelfundingDisbursementForm!: FormGroup;
  userSession!: LoginResponseModel;
  narCodeList = [];
  branchesList = [];
  glNumberList = [];
  currencyList = [];
  listFindService = [];
  @ViewChild('dt') dt!: Table;

  selectedCompany!: any;
  riskList: any[] = [];
  workProcedreList: any[] = [];
  TransactionTypeList = [];
  headerItems: any[] = [];
  tableMenuActions: MenuItem[] = [];
  cols: any[];
  @ViewChild('tableMenu') tableMenu!: Menu;
  searchForm!: FormGroup;
  selectedFindService = [];
  constructor(
    injector: Injector,
    private dialogService: DialogService,
    private fundingRequestService: FundingRequestService,
    private authService: AuthService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.CANCEL-FUNDING-DISBURSEMENT-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.cols = [
      { field: 'name', header: 'Name' },
      { field: 'size', header: 'Size' },
      { field: 'type', header: 'Type' },
    ];
    this.getAppLanguage();
    this.createCancelFundingDisbursementForm();
    this.createSearchForm();
    this.getAllLookups();
    await this.getScreenPermissionOnStart();
    await this.populateHeaderItems();
    this.populateTableMenu();
  }

  getAllLookups() {
    this.listFindService = [];
    const perams = {
      fromIssueDate: this.userSession.appDate,
      toIssueDate: this.userSession.appDate,
      status: 20,
      custIdno:
        this.searchForm.get('custIdno').value === ''
          ? null
          : this.searchForm.get('custIdno').value,
      serviceId:
        this.searchForm.get('serviceId').value === ''
          ? null
          : this.searchForm.get('serviceId').value,
    };
    console.log(this.userSession.hq, this.userSession.brCode);
    if (this.userSession.hq != this.userSession.brCode)
      perams['brcode'] = this.userSession.brCode;
    console.log(perams);
    this.fundingRequestService
      .findCancelService(perams)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.listFindService = data.result;
        this.listFindService.forEach((element) => {
          element.netExchange = element.approveValue - element.topUpOldDebits;
        });
      });
  }

  getAppLanguage(): void {
    this.currentLanguage = this.getFusionHelper().getActiveLanguage(
      LocalStorageKeys.APP_LANG
    );
    this.getTranslation()
      .onDefaultLangChange.pipe(untilDestroyed(this))
      .subscribe((lang) => {
        this.currentLanguage = lang?.lang;
        this.translateHeaderMenuItems(this.headerItems, this.headerItems);
      });
  }
  createSearchForm() {
    this.searchForm = this.getFormBuilder.group({
      custIdno: [null], // رقم الهوية
      serviceId: [null], // رقم التمويل
    });
  }

  startSearach() {
    this.getAllLookups();
  }

  async populateTableMenu() {
    this.tableMenuActions = [
      {
        id: 'EDIT-TEXT',
        label: '',
        icon: 'pi pi-pencil mx-2',
        command: () => {
          // this.editCompany();
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.EDIT
        )),
      },
      {
        id: 'VIEW-TEXT',
        label: '',
        icon: 'pi pi-eye mx-2',
        command: () => {},
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.VIEW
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
    this.selectedCompany = item;
    this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
    this.tableMenu.toggle(e);
  }
  createCancelFundingDisbursementForm() {
    this.cancelfundingDisbursementForm = this.getFormBuilder.group({
      refNo: [0, [Validators.required]],
      refDate: [moment(new Date()).toDate(), [Validators.required]],
      notes: ['حفظ', [Validators.required]],
      services: [null],
    });
  }

  addNewSlide() {
    let ref: DynamicDialogRef;
    if (this.selectedFindService.length === 0) {
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}SELECT-ROW-ERROR`)
      );
    } else {
      if (this.riskList && this.workProcedreList && this.selectedFindService.length > 0) {
        ref = this.dialogService.open(CancelFundingDisbursementModalComponent, {
          modal: true,
          rtl: true,
          closable: false,
          closeOnEscape: false,
          showHeader: false,
          width: '75vw',
          data: {
            formInstance: this.cancelfundingDisbursementForm,
            isEditMode: 'INSERT',
            selectedList: this.selectedFindService,
            riskList: this.riskList,
            workProcedreList: this.workProcedreList,
          },
        });
      }

      ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {
        if (data.cancel && !data.confirm) {
          console.log('slide dialog close');
          this.cancelfundingDisbursementForm.setErrors(null);
          this.cancelfundingDisbursementForm.reset({});
        }
        if (!data.cancel && data.confirm) {
          this.save();
        }
      });
    }
  }
  save() {
    if (this.cancelfundingDisbursementForm.invalid) {
      this.cancelfundingDisbursementForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae Fill Required Fields');
    } else {
      const list = [];
      this.selectedFindService.forEach((element) => {
        list.push(element.serviceId);
      });
      this.cancelfundingDisbursementForm.get('services').setValue(list);
      const fundingDisbursement = this.cancelfundingDisbursementForm.getRawValue();
      fundingDisbursement.refDate = moment(fundingDisbursement.refDate).format(
        'DD/MM/YYYY'
      );

      this.fundingRequestService
        .findCancelDeleteDebits(fundingDisbursement)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.getAllLookups();
          }
        });
    }
  }
  exportToPdf() {}

  exportToExcel() {
    this.exportDataTableToExcel(this.tableData, 'Funding Disbursement');
  }
  exportToCsv() {
    this.exportDataTableToCsv(this.tableData, 'Funding Disbursement');
  }
}
