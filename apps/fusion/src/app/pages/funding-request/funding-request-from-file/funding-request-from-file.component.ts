import {
  Component,
  ElementRef,
  Injector,
  OnInit,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import { FormGroup, UntypedFormArray, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { restrictionRequestModel } from '@microSharedLib/core/models/interfaace/Entity/restrictionRequest.interface';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as XLSX from 'xlsx';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { lastValueFrom } from 'rxjs';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';

@Component({
    selector: 'micro-finance-funding-request-from-file',
    templateUrl: './funding-request-from-file.component.html',
    styleUrls: ['./funding-request-from-file.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FundingRequestFromFileComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' = 'INSERT';
  fundingForm!: FormGroup;
  userSession!: LoginResponseModel;
  excelRecords: Array<restrictionRequestModel | any> = [];
  recordProps = [];
  selectedUploadFile: any = null;
  @ViewChild('uploadFileItem') uploadFileItem: ElementRef<HTMLInputElement>;
  activeState: boolean[] = [true, false];
  writeOffReasonsList: any;
  ShowDataDialog: boolean = false;
  tableData: any;
  prodTypeList: any;
  loanTypeList: any;
  merchantCodeList: any;

  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private fundingRequestService: FundingRequestService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUNDING-FROM-FILE-PAGE.MESSAGES.';
  }
  async ngOnInit() {
    this.getAppLanguage();
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAllLookups();
    this.createFundingForm();
    await this.getScreenPermissionOnStart();
  }

  getAllLookups() {
    this.lookupService
      .getAllProduct()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.prodTypeList = data.result.map((x) => {
          return {
            ...x,
            prodType: parseInt(x.prodType),
          };
        });
      });
  }

  createFundingForm() {
    this.fundingForm = this.getFormBuilder.group({
      prodType: [null, [Validators.required]],
      loanType: [null, [Validators.required]],
      merchantCode: [null],
      data: [[], [Validators.required]],
    });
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

  onUploadFile(event: any) {
    this.recordProps = [];
    if (event.target.files.length !== 0) {
      let file = (event.currentTarget as HTMLInputElement).files[0];
      const reader: FileReader = new FileReader();
      reader.readAsBinaryString(file);
      reader.onload = (e: any) => {
        const binarystr: string = e.target.result;
        const wb: XLSX.WorkBook = XLSX.read(binarystr, { type: 'binary' });
        const wsname: string = wb.SheetNames[0];
        const ws: XLSX.WorkSheet = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws, { header: 1 });
        data.forEach((val, i) => {
          if (i >= 1) {
            this.recordProps.push({
              idNo: val[0],
              reqAmount: val[1],
              reqNoOfksts: val[2],
            });
          }
        });
        this.fundingForm.get('data').setValue(this.recordProps);
      };
    } else {
      this.toasterService.showToastWarn('', 'Please Select File');
    }
  }

  async getAllLoanType(prodId: any) {
    try {
      let res = (await lastValueFrom(this.lookupService.getAllLoanTypeByProduct(prodId)))
        .result;
      this.loanTypeList = res;
    } catch (error) {
      this.loanTypeList = [];
    }
  }

  onProductTypeChange(e: any) {
    this.getAllLoanType(e);
  }

  onLoanTypeChange(e: any) {
    this.lookupService
      .getAllMerchantsData(this.userSession.brCode, e)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.merchantCodeList = data.result ?? [];
      });
  }

  save() {
    if (this.fundingForm.invalid) {
      this.fundingForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae Fill Required Fields');
    } else {
      const fundingfData = this.fundingForm.getRawValue();

      this.fundingRequestService
        .createFundingRequestFromFile(fundingfData)
        .pipe(untilDestroyed(this))
        .subscribe(
          (data) => {
            if (data.status == FusionHttpStatus.STATUS_EXCEPTION) {
              this.getAlertToaster().showToastError('', data.messages[0]);
            } else if (data.result.P_ERR_CODE > 0) {
              this.getAlertToaster().showToastError('', data.result.P_ERR_MSG);
            } else if (data.status == 'FAILURE') {
              this.getAlertToaster().showToastError('', 'failure');
            } else if (data.errors.length > 0) {
              console.log(data.errors[0]);
            } else if (data.status == FusionHttpStatus.STATUS_SUCCESS) {
              this.getAlertToaster().showToastSuccess('', 'Funding Created Successfully');
              this.closeDialog();
            }
          },
          (error) => {
            if (error) {
              this.fundingRequestService
                .uploadRetryFundingRequestFromFile()
                .pipe(untilDestroyed(this))
                .subscribe((data) => {
                  this.ShowDataDialog = true;
                  this.tableData = data.result;
                  this.rowTotalCount = data.result.length;
                });
            }
          }
        );
    }
  }

  hideDataDialog() {
    this.ShowDataDialog = false;
  }

  closeDialog() {
    this.getRouter().navigate(['/dashboard']);
  }
}
