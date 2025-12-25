import { Component, Injector, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { OrganizationModel } from '@microSharedLib/core/models/interfaace/Entity/OrganizationModel.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as moment from 'moment';
import { MenuItem, MessageService } from 'primeng/api';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { Menu } from 'primeng/menu';
import { FundingDisbursementModalComponent } from './funding-disbursement-modal/funding-disbursement-modal.component';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { Table } from 'primeng/table';

@Component({
    selector: 'micro-finance-funding-disbursement',
    templateUrl: './funding-disbursement.component.html',
    styleUrls: ['./funding-disbursement.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FundingDisbursementComponent extends FusionBase implements OnInit {
  tableData: OrganizationModel[] = [];
  currentLanguage: string = '';
  fundingDisbursementForm!: FormGroup;
  userSession!: LoginResponseModel;
  narCodeList = [];
  branchesList = [];
  glNumberList = [];
  currencyList = [];
  listFindService: any[] = [];
  selectedCompany!: any;
  riskList: any[] = [];
  workProcedreList: any[] = [];
  TransactionTypeList = [];
  headerItems: any[] = [];
  tableMenuActions: MenuItem[] = [
    {
      id: 'EDIT-TEXT',
      label: '',
      icon: 'pi pi-pencil mx-2',
      command: () => {
        // this.editCompany();
      },
    },
    { id: 'VIEW-TEXT', label: '', icon: 'pi pi-eye mx-2', command: () => {} },
  ];
  @ViewChild('tableMenu') tableMenu!: Menu;
  @ViewChild('dt') dt!: Table;
  selectedFindService: any[] = [];
  cols: any[] = [];

  constructor(
    injector: Injector,
    private dialogService: DialogService,
    private fundingRequestService: FundingRequestService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUNDING-DISBURSEMENT-PAGE.MESSAGES.';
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

    this.createFundingDisbursementForm();
    this.getAllLookups();
    await this.getScreenPermissionOnStart();
    await this.populateHeaderItems();
  }

  getAllLookups() {
    this.listFindService = [];
    let brCode;
    if (this.userSession.brCode !== this.userSession.hq) {
      brCode = this.userSession.brCode;
    } else {
      brCode = null;
    }
    if (brCode) {
      this.fundingRequestService
        .findService(brCode)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.listFindService = data.result;
          this.listFindService.forEach((element) => {
            element.netExchange = element.approveValue - element.topUpOldDebits;
          });
        });
    } else {
      this.fundingRequestService
        .findService()
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.listFindService = data.result;
          this.listFindService.forEach((element) => {
            element.netExchange = element.approveValue - element.topUpOldDebits;
          });
        });
    }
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

  async populateHeaderItems() {
    this.headerItems = [
      {
        id: 'EXPORT-PDF-TEXT',
        label: '',
        icon: 'pi pi-file-pdf mx-1',
        command: () => {
          this.exportToPdf();
        },
        disabled: await this.getpermissionService().hasPermission(
          FusionScreenRoles.EXTRACT
        ),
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

  toggleMenu(e: any, item: any) {
    this.selectedCompany = item;
    this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
    this.tableMenu.toggle(e);
  }

  createFundingDisbursementForm() {
    this.fundingDisbursementForm = this.getFormBuilder.group({
      prodType: [null],
      notes: [''],
      payKst: ['N', [Validators.required]],
      refDate: [moment(new Date()).toDate(), [Validators.required]],
      refNo: [0],
      services: [null],
      sourceIssue: [null],
    });
  }

  addNewSlide() {
    let ref: DynamicDialogRef;
    let firstRec = this.selectedFindService[0];
    let checkProdType = this.selectedFindService.every(
      (ele) => ele.prodType === firstRec.prodType && ele.loanType === firstRec.loanType
    );

    if (checkProdType) {
      if (this.riskList && this.workProcedreList && this.selectedFindService.length > 0) {
        ref = this.dialogService.open(FundingDisbursementModalComponent, {
          modal: true,
          rtl: true,
          closable: false,
          closeOnEscape: false,
          showHeader: false,
          width: '75vw',
          data: {
            formInstance: this.fundingDisbursementForm,
            isEditMode: 'INSERT',
            selectedList: this.selectedFindService,
            riskList: this.riskList,
            workProcedreList: this.workProcedreList,
          },
        });
      }

      if (ref) {
        ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {
          if (data.cancel && !data.confirm) {
            this.fundingDisbursementForm.setErrors(null);
            this.fundingDisbursementForm.reset({});
          }
          if (!data.cancel && data.confirm) {
            this.save();
          }
        });
      }
    } else {
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.messageTranslationPrefix}EXCHANGE-PROD-ERROR`)
      );
    }
  }
  save() {
    if (this.fundingDisbursementForm.invalid) {
      this.fundingDisbursementForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae Fill Required Fields');
    } else {
      const list = [];
      this.selectedFindService.forEach((element) => {
        list.push(element.serviceId);
      });
      this.fundingDisbursementForm.get('services').setValue(list);
      const fundingDisbursement = this.fundingDisbursementForm.getRawValue();
      (fundingDisbursement.refDate = moment(fundingDisbursement.refDate).format(
        'DD/MM/YYYY'
      )),
        (fundingDisbursement.prodType = this.selectedFindService[0].prodType);
      this.fundingRequestService
        .createFundingDisbursement(fundingDisbursement)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.status === FusionHttpStatus.STATUS_EXCEPTION) {
            this.getAlertToaster().showToastError('', data.result.P_ERR_MSG);
          } else if (data.result && data.result.P_ERR_CODE > 0) {
            this.getAlertToaster().showToastError('', data.result.P_ERR_MSG);
          } else if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.getAlertToaster().showToastSuccess('', 'Created Successfully');
            this.getRouter().navigate([`/dashboard`]);
          }
        });
    }
  }
  exportToPdf() {}

  exportToExcel() {
    this.exportDataTableToExcel(this.listFindService, 'Funding Disbursement');
  }
  exportToCsv() {
    this.exportDataTableToCsv(this.listFindService, 'Funding Disbursement');
  }

  refreshTable() {
    this.getAllLookups();
  }
}
