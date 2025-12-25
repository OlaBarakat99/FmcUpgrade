import { Component, Injector, OnInit, ViewChild } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { ServiceQueryService } from '@microSharedLib/services/service-query.service';
import { Utils } from '@microSharedLib/shared/utils/Util';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { MenuItem } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { Menu } from 'primeng/menu';
import { Table } from 'primeng/table';
import { ServiceQueryFilterModalComponent } from './components/service-query-filter-modal/service-query-filter-modal.component';
import { FormGroup } from '@angular/forms';
import * as moment from 'moment';
import { FundInquiryModalComponent } from './components/fund-inquiry-modal/fund-inquiry-modal.component';
import { FundInstallmentModalComponent } from './components/fund-installment-modal/fund-installment-modal.component';
import { FundCustAccountStatementModalComponent } from './components/fund-cust-account-statement-modal/fund-cust-account-statement-modal.component';
import { FundDocumentModalComponent } from './components/fund-document-modal/fund-document-modal.component';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { FundPenaltyModalComponent } from './components/fund-penalty-modal/fund-penalty-modal.component';
import { FinStudyInquiryModalComponent } from './components/fin-study-inquiry-modal/fin-study-inquiry-modal.component';
import { ViewCustomerBasicDataComponent } from '@fusionPages/funding-request/customer-basic-data/view-customer-basic-data/view-customer-basic-data.component';
import { FundGuarantorModalComponent } from './components/fund-guarantor-modal/fund-guarantor-modal.component';
import { AddEditOrganizationComponent } from '@fusionPages/funding-request/organization/add-edit-organization/add-edit-organization.component';

@Component({
    selector: 'micro-finance-funding-service-query',
    templateUrl: './funding-service-query.component.html',
    styleUrls: ['./funding-service-query.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FundingServiceQueryComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  tableMenuActions: MenuItem[];
  userSession!: LoginResponseModel;
  tableData: any = [];
  selectedRow!: any;
  searchForm!: FormGroup;
  @ViewChild('dt') dt!: Table;
  @ViewChild('tableMenu') tableMenu!: Menu;
  disableBranchesDropDown: boolean = false;

  constructor(
    injector: Injector,
    private dialogService: DialogService,
    private serviceQuery: ServiceQueryService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUND-SERVICE-QUERY.MESSAGES.';
  }

  async ngOnInit() {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.createSearchForm();
    await this.getScreenPermissionOnStart();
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
      });
  }

  getAllServiceQuery() {
    if (this.userSession.hq !== this.userSession.brCode) {
      this.searchForm.get('brcode').setValue(this.userSession.brCode);
      this.disableBranchesDropDown = true;
    } else {
      this.disableBranchesDropDown = false;
    }
    let formVal = this.searchForm.getRawValue();
    let finalForm = {
      ...formVal,
      fromIssueDate: formVal.fromIssueDate
        ? moment(formVal.fromIssueDate).format('DD/MM/YYYY')
        : null,
      toIssueDate: formVal.toIssueDate
        ? moment(formVal.toIssueDate).format('DD/MM/YYYY')
        : null,
    };
    this.serviceQuery
      .geteAllServiceQuery(
        Utils.getObjectPropertyWithvalue(finalForm) ? { ...finalForm } : {}
      )
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.tableData = data.result;
      });
  }

  async populateTableMenu() {
    this.tableMenuActions = [
      {
        id: 'MENU-FUND-INQUIRY',
        items: [
          {
            id: 'MENU-FUND-INQUIRY-ITEM',
            label: '',

            command: () => {
              this.showFundInquiryModal();
            },
          },
          {
            id: 'MENU-FUND-INSTALLMENT-DATA',
            label: '',

            command: () => {
              this.showFundInstallmentStateModal();
            },
          },
          {
            id: 'MENU-FUND-PENALTY',
            label: '',

            command: () => {
              this.showFundPenaltyModal();
            },
          },

          {
            id: 'MENU-GUAR-INQUIRY',
            label: '',

            command: () => {
              this.showGuarModal();
            },
          },
          {
            id: 'MENU-ORG-INQUIRY',
            label: '',

            command: () => {
              this.showOrgModal();
            },
            disabled: this.orgQueryDisable(),
          },
        ],
      },

      {
        id: 'MENU-CUST-INQUIRY-ITEM',
        items: [
          {
            id: 'MENU-CUST-INQUIRY',
            label: '',
            command: () => {
              this.showCustomerModal();
            },
          },
          {
            id: 'MENU-FUND-CUST-ACC-STATEMENT',
            label: '',
            command: () => {
              this.showFundCustAccountStateModal();
            },
          },
        ],
      },

      {
        id: 'FUND-QUERY-DATA-ITEM',
        items: [
          {
            id: 'FUND-QUERY-DATA',
            label: '',
            command: () => {
              this.goToFundQueryData();
            },
          },

          {
            id: 'MENU-FUND-DOCS',
            label: '',

            command: () => {
              this.showFundDocumentsModal();
            },
          },

          {
            id: 'MENU-FIN-STUDY-INQUIRY',
            label: '',

            command: () => {
              this.showFinStudyInquiryModal();
            },
          },
        ],
      },
    ];
    this.translateHeaderMenuItems(this.tableMenuActions, this.messageTranslationPrefix);
  }
  orgQueryDisable() {
    if (!this.selectedRow) return false;
    const bool = Boolean(this.selectedRow.orgId);
    return bool;
  }
  createSearchForm() {
    this.searchForm = this.getFormBuilder.group({
      custIdno: [null], // رقم الهوية
      serviceId: [null], // رقم التمويل
      status: [null], // حالة التمويل
      prodType: [null], // المنتج التمويلي
      loanType: [{ value: null, disabled: true }], // نوع التمويل
      regionalArea: [null], // المنطقة
      brcode: [{ value: null, disabled: false }], // الفرع
      loCode: [{ value: null, disabled: true }], // مسئول التمويل
      fromIssueDate: [null],
      toIssueDate: [null],
      fromApproveValue: [null],
      toApproveValue: [null],
      fromBalValue: [null],
      toBalValue: [null],
      fromNoLateDays: [null],
      toNoLateDays: [null],
      offloadingBatchId: [null], // إحالة الحق
      legalAction: [null], // قضايا
    });
  }

  translateHeaderMenuItems(
    children: MenuItem[],
    messageTranslationPrefix = this.commonMessages
  ) {
    for (let item of children) {
      if (item.separator) continue;

      // Translate the label
      item.label = this.getTranslation().instant(`${messageTranslationPrefix}${item.id}`);

      // Recursively process nested items
      if (item.items) {
        this.translateHeaderMenuItems(item.items, messageTranslationPrefix);
      }
    }
  }

  toggleMenu(e: any, item: any) {
    this.selectedRow = item;
    this.translateHeaderMenuItems(this.tableMenuActions, this.messageTranslationPrefix);
    this.tableMenu.toggle(e);
  }

  startSearach() {
    this.getAllServiceQuery();
    this.searchForm.reset({});
  }

  showServiceQueryFilterModal() {
    const ref = this.dialogService.open(ServiceQueryFilterModalComponent, {
      modal: true,
      rtl: true,
      showHeader: false,
      closeOnEscape: false,
      closable: true,
      width: '75vw',
      height: '80vh',
      data: {
        formInstance: this.searchForm,
        disableBranchesDropDown: this.disableBranchesDropDown,
      },
    });

    ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {
      if (data.cancel && !data.confirm) {
      }

      if (!data.cancel && data.confirm) {
        this.getAllServiceQuery();
        this.searchForm.reset({});
      }
    });
  }

  showFundInquiryModal() {
    const ref = this.dialogService.open(FundInquiryModalComponent, {
      rtl: true,
      modal: true,
      showHeader: false,
      closeOnEscape: false,
      closable: false,
      width: '75vw',
      height: '80vh',
      data: {
        queryItem: this.selectedRow,
      },
    });
    ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {
      if (data.cancel && !data.confirm) {
      }

      if (!data.cancel && data.confirm) {
      }
    });
  }
  showFinStudyInquiryModal() {
    const ref = this.dialogService.open(FinStudyInquiryModalComponent, {
      rtl: true,
      modal: true,
      showHeader: false,
      closeOnEscape: true,
      closable: true,
      width: '75vw',
      height: '80vh',
      data: {
        queryItem: this.selectedRow,
      },
    });
    ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {
      if (data.cancel && !data.confirm) {
      }

      if (!data.cancel && data.confirm) {
      }
    });
  }

  showCustomerModal(mode: 'INSERT' | 'UPDATE' | 'VIEW' = 'VIEW') {
    const ref = this.dialogService.open(ViewCustomerBasicDataComponent, {
      width: '75vw',
      height: '80vh',
      modal: true,
      rtl: true,
      showHeader: false,
      closeOnEscape: true,
      closable: true,
      data: {
        idno: this.selectedRow.custId,
        isModal: true,
      },
      styleClass: 'p-2',
    });
  }
  showOrgModal(mode: 'INSERT' | 'UPDATE' | 'VIEW' = 'VIEW') {
    if (!this.selectedRow.orgId) return;
    const ref = this.dialogService.open(AddEditOrganizationComponent, {
      width: '75vw',
      height: '80vh',
      modal: true,
      rtl: true,
      showHeader: false,
      closeOnEscape: true,
      closable: true,
      data: {
        idno: this.selectedRow.custId,
        isModal: true,
        orgId: this.selectedRow.orgId,
        isEditMode: mode,
      },
      styleClass: 'p-2',
    });
  }

  showFundInstallmentStateModal() {
    const serviceId = this.selectedRow.serviceId;
    const status = this.selectedRow.status;
    const data = { status: status, serviceId: serviceId };
    const ref = this.dialogService.open(FundInstallmentModalComponent, {
      rtl: true,
      modal: true,
      showHeader: false,
      closeOnEscape: false,
      closable: false,
      width: '75vw',
      height: '80vh',
      data: {
        queryItem: this.selectedRow,
        installmentData: data,
      },
    });

    ref.onClose.pipe(untilDestroyed(this)).subscribe((result) => {
      if (result.cancel && !result.confirm) {
      }
      if (!result.cancel && result.confirm) {
      }
    });
  }

  showFundCustAccountStateModal() {
    const ref = this.dialogService.open(FundCustAccountStatementModalComponent, {
      rtl: true,
      modal: true,
      showHeader: false,
      closeOnEscape: false,
      closable: false,
      width: '75vw',
      height: '80vh',
      data: {
        queryItem: this.selectedRow,
      },
    });
    ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {
      if (data.cancel && !data.confirm) {
      }

      if (!data.cancel && data.confirm) {
      }
    });
  }

  showFundDocumentsModal() {
    const serviceId = this.selectedRow.serviceId;
    const status = this.selectedRow.status;
    const data = { status: status, serviceId: serviceId };
    const ref = this.dialogService.open(FundDocumentModalComponent, {
      rtl: true,
      modal: true,
      showHeader: false,
      closeOnEscape: false,
      closable: false,
      width: '75vw',
      height: '80vh',
      data: {
        queryItem: this.selectedRow,
        documentData: data,
      },
    });
    ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {
      if (data.cancel && !data.confirm) {
      }
      if (!data.cancel && data.confirm) {
      }
    });
  }

  showFundPenaltyModal() {
    const serviceId = this.selectedRow.serviceId;
    const status = this.selectedRow.status;
    const data = { status: status, serviceId: serviceId };

    const ref = this.dialogService.open(FundPenaltyModalComponent, {
      rtl: true,
      modal: true,
      showHeader: false,
      closeOnEscape: false,
      closable: false,
      width: '75vw',
      height: '80vh',
      data: {
        queryItem: this.selectedRow,
        penaltyData: data,
      },
    });
    ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {
      if (data.cancel && !data.confirm) {
      }
      if (!data.cancel && data.confirm) {
      }
    });
  }
  showGuarModal() {
    const serviceId = this.selectedRow.serviceId;
    const status = this.selectedRow.status;
    const data = { status: status, serviceId: serviceId };

    const ref = this.dialogService.open(FundGuarantorModalComponent, {
      rtl: true,
      modal: true,
      showHeader: false,
      closeOnEscape: false,
      closable: false,
      width: '75vw',
      height: '80vh',
      data: {
        queryItem: this.selectedRow,
        grantorData: data,
      },
    });

    ref.onClose.pipe(untilDestroyed(this)).subscribe((result) => {
      if (result.cancel && !result.confirm) {
      }
      if (!result.cancel && result.confirm) {
      }
    });
  }

  goToFundQueryData() {
    this.getRouter().navigate([`fund-track-query-data/${this.selectedRow.serviceId}`], {
      relativeTo: this.getActivatedRoute(),
    });
  }
}
