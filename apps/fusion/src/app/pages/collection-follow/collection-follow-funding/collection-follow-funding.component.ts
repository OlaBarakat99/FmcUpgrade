import {
  Component,
  ElementRef,
  Injector,
  OnInit,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { CollectionService } from '@microSharedLib/services/collection.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { forkJoin } from 'rxjs';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { Table } from 'primeng/table';
import { restrictionRequestModel } from '@microSharedLib/core/models/interfaace/Entity/restrictionRequest.interface';
import { FundInquiryModalComponent } from '../../funding-programs/funding-service-query/components/fund-inquiry-modal/fund-inquiry-modal.component';
import { FundInstallmentModalComponent } from '../../funding-programs/funding-service-query/components/fund-installment-modal/fund-installment-modal.component';
import { FundCustAccountStatementModalComponent } from '../../funding-programs/funding-service-query/components/fund-cust-account-statement-modal/fund-cust-account-statement-modal.component';
import * as moment from 'moment';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { AddEditCustomerBasicDataComponent } from '@fusionPages/funding-request/customer-basic-data/add-edit-customer-basic-data/add-edit-customer-basic-data.component';
import { AddEditCustomerAddressComponent } from '@fusionPages/funding-request/customer-basic-data/customer-address/add-edit-customer-address.component';

@Component({
    selector: 'micro-finance-collection-follow-funding',
    templateUrl: './collection-follow-funding.component.html',
    styleUrls: ['./collection-follow-funding.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class CollectionFollowFundingComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  ref: DynamicDialogRef;
  collectionFollowForm!: FormGroup;
  userSession!: LoginResponseModel;
  tableData: any[] = [];
  tableMenuActions: MenuItem[] = [];
  @ViewChild('tableMenu') tableMenu!: Menu;
  @ViewChild('dt') dt!: Table;
  isModal: boolean = false;
  selectedItem: any;
  showDialog: boolean = false;
  ShowTable: boolean = false;
  isFiltred: boolean = false;
  filteredValue: any[] = [];
  actionList: any[] = [];
  isDateShow: boolean = false;
  isUploadDocumentShow: boolean = false;
  @ViewChild('uploadFileItem') uploadFileItem: ElementRef<HTMLInputElement>;
  excelRecords: Array<restrictionRequestModel | any> = [];
  recordProps: Array<string> = [''];
  selectedUploadFile: any = null;
  uploadedFile: any = {
    fileContent: null,
    fileContentType: null,
    fileName: null,
  };

  constructor(
    injector: Injector,
    private collectionService: CollectionService,
    public dialogService: DialogService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.COLLECTION-FOLLOW-FUNDING-PAGE.MESSAGES.';
  }

  ngOnInit(): void {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.createCollectionFollowForm();
    this.getAllLookups();
    this.populateTableMenu();
  }

  async populateTableMenu() {
    this.tableMenuActions = [
      {
        id: 'MENU-FUND-INQUIRY',
        label: '',
        icon: 'pi mx-2',
        command: () => {
          this.showFundInquiryModal();
        },
      },
      {
        id: 'MENU-CUST-INQUIRY',
        label: '',
        icon: 'pi mx-2',
        command: () => {
          this.showCustomerModal();
        },
      },
      {
        id: 'MENU-FUND-INSTALLMENT-DATA',
        label: '',
        icon: 'pi mx-2',
        command: () => {
          this.showFundInstallmentStateModal();
        },
      },
      {
        id: 'MENU-FUND-CUST-ACC-STATEMENT',
        label: '',
        icon: 'pi mx-2',
        command: () => {
          this.showFundCustAccountStateModal();
        },
      },
      {
        id: 'COMMUNICATE-RESULT-TEXT',
        label: '',
        icon: 'pi mx-2',
        command: () => {
          this.communicateResult();
        },
      },
      {
        id: 'MENU-COLLECTION-ADDRESS',
        label: '',
        icon: 'pi mx-2',
        command: () => {
          this.showCustomerAddressModal();
        },
      },
    ];
    this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
  }

  translateHeaderMenuItems(
    childeren: MenuItem[],
    outItem: any,
    translationPrefix = this.messageTranslationPrefix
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
    console.log(this.selectedItem)
    this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
    this.tableMenu.toggle(e);
  }

  getAppLanguage(): void {
    this.currentLanguage = this.getFusionHelper().getActiveLanguage(
      LocalStorageKeys.APP_LANG
    );
    this.getTranslation()
      .onLangChange.pipe(untilDestroyed(this))
      .subscribe((lang) => {
        this.currentLanguage = lang?.lang;
      });
  }

  getAllLookups() {
    this.collectionService
      .getAllFollowFundingRequests()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.tableData = data.result;
        this.rowTotalCount = data.result.length;
        this.ShowTable = true;
      });
  }

  createCollectionFollowForm() {
    this.collectionFollowForm = this.getFormBuilder.group({
      action: [null, Validators.required],
      refDate: [null],
      notes: [null],
    });
  }

  hideEditDialog() {
    this.showDialog = false;
  }

  refreshTable() {
    this.getAllLookups();
  }

  showFundInquiryModal() {
    const ref = this.dialogService.open(FundInquiryModalComponent, {
      rtl: true,
      modal: true,
      showHeader: false,
      closeOnEscape: false,
      closable: false,
      width: '75vw',
      data: {
        queryItem: this.selectedItem,
      },
    });
    ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {
      if (data.cancel && !data.confirm) {
        console.log('canceled');
      }

      if (!data.cancel && data.confirm) {
        console.log('an action goes here');
      }
    });
  }

  showFundInstallmentStateModal() {
    const ref = this.dialogService.open(FundInstallmentModalComponent, {
      rtl: true,
      modal: true,
      showHeader: false,
      closeOnEscape: false,
      closable: false,
      width: '75vw',
      data: {
        queryItem: this.selectedItem,
      },
    });
    ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {
      if (data.cancel && !data.confirm) {
        console.log('canceled');
      }

      if (!data.cancel && data.confirm) {
        console.log('an action goes here');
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
      data: {
        queryItem: this.selectedItem,
      },
    });
    ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {
      if (data.cancel && !data.confirm) {
        console.log('canceled');
      }

      if (!data.cancel && data.confirm) {
        console.log('an action goes here');
      }
    });
  }

  showCustomerModal(mode: 'INSERT' | 'UPDATE' | 'VIEW' = 'VIEW') {
    const ref = this.dialogService.open(AddEditCustomerBasicDataComponent, {
      width: '75vw',
      height: '80vh',
      modal: true,
      rtl: true,
      showHeader: false,
      closeOnEscape: true,
      closable: true,
      data: {
        isModal: true,
        idno: this.selectedItem.custId,
        isEditMode: mode,
      },
      styleClass: 'p-2',
    });
  }
  showCustomerAddressModal(mode: 'INSERT' | 'UPDATE' | 'VIEW' = 'VIEW') {
    const ref = this.dialogService.open(AddEditCustomerAddressComponent, {
      width: '75vw',
      height: '80vh',
      modal: true,
      rtl: true,
      showHeader: false,
      closeOnEscape: true,
      closable: true,
      data: {
        isModal: true,
        idno: this.selectedItem.custId,
        custno: this.selectedItem.custNo,
        isEditMode: mode,
      },
      styleClass: 'p-2',
    });
  }

  communicateResult() {
    this.showDialog = true;
    this.actionList = [];
    this.isDateShow = false;
    this.isUploadDocumentShow = false;
    this.createCollectionFollowForm();
    if (this.selectedItem.collectorType == 1) {
      this.collectionService
        .getCollectionDataByCatId('CALL_CENTER_ACTION')
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.actionList = data?.result;
        });
    }
    if (this.selectedItem.collectorType == 2) {
      this.collectionService
        .getCollectionDataByCatId('COLECTOR_ACTION')
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.actionList = data?.result;
        });
    }
  }

  getFilteredRows(index: any) {
    if (this.isFiltred) {
      return this.filteredValue[index]?.grantors;
    } else {
      return this.tableData[index].grantors;
    }
  }

  filterTableData(value: any, key: any) {
    value ? (this.isFiltred = true) : (this.isFiltred = false);
    this.dt.filterGlobal(value, key);
    setTimeout(() => {
      this.filteredValue = this.dt.filteredValue;
    }, 300);
  }

  changeAction(event: any) {
    this.collectionFollowForm.get('refDate').reset();
    this.collectionFollowForm.get('notes').reset();
    this.uploadedFile = {
      fileContent: null,
      fileContentType: null,
      fileName: null,
    };
    if (event === 1) {
      this.isDateShow = true;
    } else {
      this.isDateShow = false;
    }
    if (event === 6 && this.selectedItem.collectorType == 2) {
      this.isUploadDocumentShow = true;
    } else {
      this.isUploadDocumentShow = false;
    }
  }

  spanClicked() {
    this.uploadFileItem.nativeElement.click();
  }

  onUploadCompanyFileChange(event: any) {
    if (event.target.files.length !== 0) {
      let file = (event.currentTarget as HTMLInputElement).files[0];
      const reader: FileReader = new FileReader();
      reader.readAsBinaryString(file);
      reader.onload = (e: any) => {
        this.uploadedFile.fileName = file.name;
        this.uploadedFile.fileContentType = file.type;
        this.uploadedFile.fileContent = e.target.result;
      };
    } else {
      this.toasterService.showToastWarn('', 'Please Select File');
    }
  }

  save() {
    let collectionReassignData = {
      action: this.collectionFollowForm.getRawValue().action,
      collectorType: this.selectedItem.collectorType,
      fileContent: this.uploadedFile.fileContent,
      fileContentType: this.uploadedFile.fileContentType,
      fileName: this.uploadedFile.fileName,
      notes: this.collectionFollowForm.getRawValue().notes,
      refDate: this.collectionFollowForm.getRawValue().refDate,
      serviceId: this.selectedItem.serviceId,
    };

    if (!this.collectionFollowForm.get('refDate').value)
      delete collectionReassignData.refDate;

    for (const key in collectionReassignData) {
      if (collectionReassignData[key] instanceof Date) {
        collectionReassignData[key] = moment(collectionReassignData[key]).format(
          'DD/MM/YYYY'
        );
      }
    }

    this.collectionService
      .createActionLog(collectionReassignData)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status == FusionHttpStatus.STATUS_EXCEPTION) {
          this.getAlertToaster().showToastError('', data.messages[0]);
        } else if (data.result.P_ERR_CODE > 0) {
          this.getAlertToaster().showToastError('', data.result.P_ERR_MSG);
        } else if (data.status == 'FAILURE') {
          this.getAlertToaster().showToastError('', 'failure');
        } else if (data.status == FusionHttpStatus.STATUS_SUCCESS) {
          this.getAlertToaster().showToastSuccess('', 'Successfully!');
          this.hideEditDialog();
          this.refreshTable();
        }
      });
  }
}
