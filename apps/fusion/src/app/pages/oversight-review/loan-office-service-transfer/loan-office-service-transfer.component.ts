import {
  Component,
  ElementRef,
  Injector,
  OnInit,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import {
  FormArray,
  FormControl,
  FormGroup,
  UntypedFormArray,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { restrictionRequestModel } from '@microSharedLib/core/models/interfaace/Entity/restrictionRequest.interface';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { PortfolioService } from '@microSharedLib/services/portfolio.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as XLSX from 'xlsx';
import { ApplicationSettingsService } from '@microSharedLib/services/application-settings.service';

@Component({
    selector: 'micro-finance-loan-office-service-transfer',
    templateUrl: './loan-office-service-transfer.component.html',
    styleUrls: ['./loan-office-service-transfer.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class LoanOfficeServiceTransferComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' = 'INSERT';
  loServiceTransferForm!: FormGroup;
  userSession!: LoginResponseModel;
  @ViewChild('uploadFileItem') uploadFileItem: ElementRef<HTMLInputElement>;
  allUsersList: any;
  allBranchesList: any;
  productTypesList: any;
  loanTypesList: any;
  activeUploadFlag: boolean = false;
  servicesList: any = [];

  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private portfolioService: PortfolioService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.LOAN-OFFICER-SERVICE-TRANSFER-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAllLookups();
    this.createLoServiceTransferForm();

    this.loServiceTransferForm.valueChanges.subscribe((x) => {
      if (x.pprodType && x.ploanType) this.activeUploadFlag = true;
      else this.activeUploadFlag = false;
    });
    await this.getScreenPermissionOnStart();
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
    // get All br
    this.lookupService
      .getAllBranches()
      .pipe(untilDestroyed(this))
      .subscribe((data: any) => {
        this.allBranchesList = data.result;
      });

    //get all products types
    this.lookupService
      .getAllProductTypes()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.productTypesList = data.result.map((x) => {
          return {
            ...x,
            prodType: parseInt(x.prodType),
          };
        });
      });
  }

  getUsers(event: any) {
    this.allUsersList = [];
    this.loServiceTransferForm.get('noOfServices').reset();
    this.loServiceTransferForm.get('totalDebts').reset();
    this.loServiceTransferForm.get('noOfServicesTo').reset();
    this.loServiceTransferForm.get('totalDebtsTo').reset();
    this.lookupService
      .getloUserListBybrcode(event.value)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.allUsersList = data.result;
      });
  }
  getFromUser(event: any) {
    if (event.value === this.loServiceTransferForm.get('ptoUsrno').value) {
      this.loServiceTransferForm
        .get('pfromUsrno')
        .setErrors({ fromLoUserToLoUser: true }, { emitEvent: true });
    } else {
      const selectedUserId = event.value;
      const selectedUser = this.allUsersList.filter(
        (ele: any) => ele.LO_CODE === selectedUserId
      );
      this.loServiceTransferForm
        .get('noOfServices')
        .setValue(selectedUser[0].NO_OF_SERVICES);
      this.loServiceTransferForm.get('totalDebts').setValue(selectedUser[0].TOTAL_DEBTS);
    }
  }

  getToUser(event: any) {
    if (event.value === this.loServiceTransferForm.get('pfromUsrno').value) {
      this.loServiceTransferForm
        .get('ptoUsrno')
        .setErrors({ fromLoUserToLoUser: true }, { emitEvent: true });
    } else {
      const selectedUserId = event.value;
      const selectedUser = this.allUsersList.filter(
        (ele: any) => ele.LO_CODE === selectedUserId
      );
      this.loServiceTransferForm
        .get('noOfServicesTo')
        .setValue(selectedUser[0].NO_OF_SERVICES);
      this.loServiceTransferForm
        .get('totalDebtsTo')
        .setValue(selectedUser[0].TOTAL_DEBTS);
    }
  }
  changeProdType(event) {
    if (event.value) {
      this.lookupService.getAllLoanTypeByProduct(event.value).subscribe((data) => {
        this.loanTypesList = data.result;
      });
    } else {
      this.loanTypesList = [];
    }
  }

  createLoServiceTransferForm() {
    this.loServiceTransferForm = this.getFormBuilder.group({
      brcode: [null, [Validators.required]],
      pfromUsrno: [null, [Validators.required]],
      ptoUsrno: [null, [Validators.required]],
      pprodType: [{ value: null, disabled: false }],
      ploanType: [{ value: null, disabled: false }],
      noOfServices: [{ value: null, disabled: true }],
      noOfServicesTo: [{ value: null, disabled: true }],
      totalDebts: [{ value: null, disabled: true }],
      totalDebtsTo: [{ value: null, disabled: true }],
    });
  }

  spanClicked() {
    this.uploadFileItem.nativeElement.click();
  }

  onUploadCompanyFileChange(event: any) {
    if (event.target.files.length !== 0) {
      let file = (event.currentTarget as HTMLInputElement).files[0];
      const validMimeTypes = [
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
        'application/vnd.ms-excel', // .xls
      ];
      if (!validMimeTypes.includes(file.type)) {
        this.getAlertToaster().showToastWarn(
          '',
          'برجاء تحميل ملف Excel بصيغة .xlsx أو .xls'
        );
        return;
      }
      const maxUploadSizeInMb = ApplicationSettingsService.appSettings.maxUploadFileSize;
      const maxUploadSize = maxUploadSizeInMb * 1024 * 1024;
      if (file.size >= maxUploadSize) {
        this.getAlertToaster().showToastWarn(
          '',
          `برجاء تحميل ملف أصغر من ${maxUploadSizeInMb} ميجابايت.`
        );
        return;
      }
      const reader: FileReader = new FileReader();
      reader.readAsBinaryString(file);
      reader.onload = (e: any) => {
        this.loServiceTransferForm.get('ploanType').reset();
        this.loServiceTransferForm.get('pprodType').reset();
        const binarystr: string = e.target.result;
        const wb: XLSX.WorkBook = XLSX.read(binarystr, { type: 'binary' });

        const wsname: string = wb.SheetNames[0];
        const ws: XLSX.WorkSheet = wb.Sheets[wsname];

        const data = XLSX.utils.sheet_to_json(ws, { header: 1 });

        data.map((item: any, itemIndex) => {
          this.servicesList.push(parseInt(item));
        });

        this.loServiceTransferForm.get('ploanType').reset();
        this.loServiceTransferForm.get('pprodType').reset();
        this.loServiceTransferForm.get('ploanType').disable();
        this.loServiceTransferForm.get('pprodType').disable();
      };
    } else {
      this.toasterService.showToastWarn('', 'Please Select .xlsx File');
    }
  }

  closeDialog() {
    this.getRouter().navigate(['/dashboard']);
  }

  save() {
    if (this.loServiceTransferForm.invalid) {
      this.loServiceTransferForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const loOfficeServiceData = this.loServiceTransferForm.getRawValue();

      delete loOfficeServiceData.brcode;
      delete loOfficeServiceData.noOfServices;
      delete loOfficeServiceData.noOfServicesTo;
      delete loOfficeServiceData.totalDebts;
      delete loOfficeServiceData.totalDebtsTo;

      if (loOfficeServiceData.pprodType && loOfficeServiceData.ploanType) {
        this.portfolioService
          .addLoOfficeServiceDataTransferPerProducts(loOfficeServiceData)
          .pipe(untilDestroyed(this))
          .subscribe((data) => {
            this.getAlertToaster().showToastSuccess('', 'Customer Added Well');
            this.closeDialog();
          });
      } else {
        delete loOfficeServiceData.pprodType;
        delete loOfficeServiceData.ploanType;

        delete loOfficeServiceData.brcode;
        delete loOfficeServiceData.noOfServices;
        delete loOfficeServiceData.noOfServicesTo;
        delete loOfficeServiceData.totalDebts;
        delete loOfficeServiceData.totalDebtsTo;

        loOfficeServiceData.pserviceIds = this.servicesList;
        this.portfolioService
          .addLoOfficeServiceDataTransferPerServices(loOfficeServiceData)
          .pipe(untilDestroyed(this))
          .subscribe((data) => {
            this.closeDialog();
          });
      }
    }
  }

  deleteServicesList() {
    this.servicesList = [];
    this.loServiceTransferForm.get('ploanType').enable();
    this.loServiceTransferForm.get('pprodType').enable();
  }
}
