import {
  Component,
  ElementRef,
  Injector,
  OnInit,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { Table } from 'primeng/table';
import * as XLSX from 'xlsx';
import { FormGroup } from '@angular/forms';

@Component({
    selector: 'micro-finance-customer',
    templateUrl: './customer.component.html',
    styleUrls: ['./customer.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class CustomerComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  tableData = [];
  recordProps = [];
  tableMenuActions: MenuItem[] = [];
  uploadFile: any | null = null;
  searchForm!: FormGroup;
  @ViewChild('tableMenu') tableMenu!: Menu;
  @ViewChild('dt') dt!: Table;
  @ViewChild('fileinput') inputFile: ElementRef;
  selectedCustomer!: any;
  headerItems: any[] = [];
  userRoles: string[];

  constructor(injector: Injector, private fundingRequestService: FundingRequestService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.CUSTOMER-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    const screenRoles = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TREE as string
    );
    this.userRoles = screenRoles.screenRoles[0].FUNDING_REQUESTS_CUSTOMER_ITEM;
    this.getAppLanguage();
    this.createSearchForm();
    // this.getAllCustomers();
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
        this.translateHeaderMenuItems(
          this.tableMenuActions,
          this.tableMenuActions,
          this.commonMessages
        );
        this.translateHeaderMenuItems(
          this.headerItems,
          this.headerItems,
          this.commonMessages
        );
      });
  }
  createSearchForm() {
    this.searchForm = this.getFormBuilder.group({
      idNumber: [''], // رقم الهوية
      fullName: [''], // رقم التمويل
    });
  }
  async populateTableMenu() {
    this.tableMenuActions = [
      {
        id: 'EDIT-TEXT',
        label: '',
        icon: 'pi pi-pencil mx-2',
        command: () => {
          this.editCustomer();
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.EDIT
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
    ];
    this.translateHeaderMenuItems(
      this.tableMenuActions,
      this.tableMenuActions,
      this.commonMessages
    );
    this.translateHeaderMenuItems(
      this.headerItems,
      this.headerItems,
      this.commonMessages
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
      {
        id: 'UPLOAD-EXCEL-TEXT',
        label: '',
        icon: 'pi pi-file-excel mx-1',
        type: 'file',
        command: () => {
          this.inputFile.nativeElement.click();
        },
        disable: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.UPLOAD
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
    this.selectedCustomer = item;
    this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
    this.tableMenu.toggle(e);
  }

  getAllCustomers() {
    const bool = Boolean(
      this.searchForm.controls['idNumber'].value ||
        this.searchForm.controls['fullName'].value
    );
    let finalForm;
    if (!bool) return;
    if (this.searchForm.controls['idNumber'].value) {
      finalForm = {
        idNumber: this.searchForm.controls['idNumber'].value,
      };
    } else {
      finalForm = {
        fullName: this.searchForm.controls['fullName'].value,
      };
    }

    this.fundingRequestService
      .getAllCustomers(bool ? finalForm : {})
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.tableData = data.result;
        this.rowTotalCount = data.result.length;
      });
  }
  startSearach() {
    this.getAllCustomers();
  }

  addCustomer() {
    this.getRouter().navigate(['add'], {
      relativeTo: this.getActivatedRoute(),
    });
  }

  editCustomer() {
    this.getRouter().navigate([`edit/${this.selectedCustomer.idNumber}`], {
      relativeTo: this.getActivatedRoute(),
    });
  }

  // deleteCustomer(item: any) {
  //   let trans = Object.values(
  //     this.getTranslation().instant([
  //       `${this.commonMessages}CONFIRM-DELETE-TEXT`,
  //       `${this.commonMessages}YES-TEXT`,
  //       `${this.commonMessages}NO-TEXT`,
  //     ])
  //   ) as string[];
  //   this.confirmationService.confirm({
  //     message: trans[0],
  //     acceptLabel: trans[1],
  //     accept: () => {
  //       this.fundingRequestService
  //         .deleteCustomer(item.customerCode)
  //         .pipe(untilDestroyed(this))
  //         .subscribe((data) => {
  //           if (data) {
  //             this.getAlertToaster().showToastSuccess('', 'Customer Deleted Succefully');
  //             this.getAllCustomers();
  //           }
  //         });
  //     },
  //     rejectLabel: trans[2],
  //     rejectButtonStyleClass: 'p-button-danger',
  //   });
  // }

  view() {
    this.getRouter().navigate([`view/${this.selectedCustomer.idNumber}/${'VIEW'}`], {
      relativeTo: this.getActivatedRoute(),
    });
  }

  exportToPdf() {}

  exportToExcel() {
    this.exportDataTableToExcel(this.tableData, 'Customer');
  }
  exportToCsv() {
    this.exportDataTableToCsv(this.tableData, 'Customer');
  }
  onUploadFile(event: any) {
    console.log(
      'event',
      this.inputFile.nativeElement,
      this.inputFile.nativeElement.files[0]
    );
    this.recordProps = [];
    // this.inputFile.nativeElement.click()
    console.log(this.inputFile.nativeElement.files[0]);

    if (this.inputFile.nativeElement.files[0] !== 0) {
      let file = (event.currentTarget as HTMLInputElement).files[0];
      console.log(file);
      const reader: FileReader = new FileReader();
      reader.readAsBinaryString(file);
      reader.onload = (e: any) => {
        const binarystr: string = e.target.result;
        const wb: XLSX.WorkBook = XLSX.read(binarystr, { type: 'binary' });
        const wsname: string = wb.SheetNames[0];
        const ws: XLSX.WorkSheet = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws, { header: 1 });
        console.log(data);
        data.forEach((val, i) => {
          if (i > 1) {
            this.recordProps.push({
              idNumber: val[0],
              fullname: val[1],
              phoneNo1: val[4],
              phoneNo2: val[5],
              email: val[6],
              idAddTxt: val[2],
              homeAddTxt: val[3],
            });
          }
        });

        this.uploadFile = this.recordProps;
        console.log('s', this.uploadFile);
        this.fundingRequestService
          .addFile(this.uploadFile)
          .pipe(untilDestroyed(this))
          .subscribe((data) => {
            console.log('data', data);

            // this.getZipFile(data);
          });
      };
    } else {
      this.toasterService.showToastWarn('', 'Please Select File');
    }
  }
}
