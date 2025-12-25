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
import { Table } from 'primeng/table';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { AuthService } from '@microSharedLib/services/auth.service';
import { ImageUtil } from '@microSharedLib/shared/utils/ImageUtil';

@Component({
    selector: 'micro-cancel-funding-disbursement',
    templateUrl: './clearance-main-branch-printing-item.component.html',
    styleUrls: ['./clearance-main-branch-printing-item.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class ClearanceMainBranchPrintingComponent extends FusionBase implements OnInit {
  tableData: OrganizationModel[] = [];
  forPrintArray: OrganizationModel[] = [];
  currentLanguage: string = '';
  cancelfundingDisbursementForm!: FormGroup;
  userSession!: LoginResponseModel;
  narCodeList = [];
  branchesList = [];
  glNumberList = [];
  currencyList = [];
  listFindService = [];
  @ViewChild('dt') dt!: Table;

  selectedRequest!: any;
  riskList: any[] = [];
  workProcedreList: any[] = [];
  TransactionTypeList = [];
  headerItems: any[] = [];
  tableMenuActions: MenuItem[] = [];
  cols: any[];
  @ViewChild('tableMenu') tableMenu!: Menu;

  selectedFindService = [];
  constructor(
    injector: Injector,
    private dialogService: DialogService,
    private fundingRequestService: FundingRequestService,
    private authService: AuthService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.CLEARANCE-MAIN-BRAMCH-PRINTING-PAGE.MESSAGES.';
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
    this.getprintRequests();
    await this.getScreenPermissionOnStart();
    await this.populateHeaderItems();
    this.populateTableMenu();
  }

  getprintRequests() {
    this.fundingRequestService
      .getprintRequests()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.tableData = data.result;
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

  async populateTableMenu() {
    this.tableMenuActions = [
      {
        id: 'DELETE-TEXT',
        label: '',
        icon: 'pi pi-pencil mx-2',
        command: () => {
          this.removeObjectFromTable(this.selectedRequest.serviceId);
        },
      },
    ];

    this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
    this.translateHeaderMenuItems(this.headerItems, this.headerItems);
  }
  removeObjectFromTable(serviceId: any) {
    this.tableData = this.tableData.filter((obj: any) => obj.serviceId !== serviceId);
  }
  onCheckboxChange(event: any, data: any) {
    if (event.target.checked) {
      this.addToForPrintArray(data);
    } else {
      this.removeFromForPrintArray(data);
    }
    console.log(this.forPrintArray);
  }

  addToForPrintArray(item: any) {
    this.forPrintArray.push(item);
  }

  removeFromForPrintArray(item: any) {
    this.forPrintArray = this.forPrintArray.filter(
      (obj: any) => obj.serviceId != item.serviceId
    );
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
  closeDialog() {
    this.getRouter().navigate(['/dashboard']);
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
    this.selectedRequest = item;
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
  save() {
    if (!this.forPrintArray.length) {
      this.getAlertToaster().showToastWarn('', 'Please Select Required Fields');
    } else {
      const list = [];
      this.forPrintArray.forEach((element: any) => {
        list.push(element.serviceId);
      });

      this.fundingRequestService
        .checkPrintRequests(list)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.getOverviewReport();
          } else if (data.result.P_ERR_CODE > 0) {
            this.getAlertToaster().showToastError('', data.result.P_ERR_MSG);
          }
        });
    }
  }
  getOverviewReport() {
    const payload = {
      pageId: 463,
      getgBrCode: this.userSession.brCode,
      getgUsrNo: this.userSession.usrno,
      lang: this.currentLanguage,
      usrNo: this.userSession.usrno,
      oprNo: null,
      serviceId: null,
      groupId: null,
    };
    this.fundingRequestService
      .getOverviewReport(payload)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.getAlertToaster().showToastSuccess('', 'File Downloaded succefully');
          this.saveFileAs(
            ImageUtil.base64ToBlob(data.reports[0].base64, 'application/pdf'),
            'file.pdf'
          );
          this.closeDialog();
        }
      });
  }
  exportToPdf() {}

  exportToExcel() {
    this.exportDataTableToExcel(this.tableData, 'Funding Disbursement');
  }
  exportToCsv() {
    this.exportDataTableToCsv(this.tableData, 'Funding Disbursement');
  }
}
