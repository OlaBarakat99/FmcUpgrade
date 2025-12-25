import {
  Component,
  ElementRef,
  Injector,
  OnInit,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import {
  FormGroup,
  UntypedFormArray,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { restrictionRequestModel } from '@microSharedLib/core/models/interfaace/Entity/restrictionRequest.interface';
import { ApplicationSettingsService } from '@microSharedLib/services/application-settings.service';
import { ExpensesService } from '@microSharedLib/services/expenses.service';
import { FinanceService } from '@microSharedLib/services/finance.service';
import { ImageUtil } from '@microSharedLib/shared/utils/ImageUtil';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as XLSX from 'xlsx';

@Component({
    selector: 'micro-finance-add-revenue-item',
    templateUrl: './add-revenue-item.component.html',
    styleUrls: ['./add-revenue-item.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class AddRevenueItemComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' = 'INSERT';
  editObject: any = {};
  revenueAddForm!: FormGroup;
  userSession!: LoginResponseModel;
  revenueList: any[];
  @ViewChild('uploadFileItem') uploadFileItem: ElementRef<HTMLInputElement>;
  balance: number = 0;
  newBalance: number = 0;
  constructor(
    injector: Injector,
    private financeService: FinanceService,
    private expensesService: ExpensesService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.ADD-REVENUE-ITEM-PAGE.MESSAGES.';
  }

  ngOnInit(): void {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.createAddRevenueForm();
    this.getAllLookups();
    this.getAllCashBoxById();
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
    this.financeService
      .getAllRevList()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.revenueList = data.result;
      });
  }

  populateBasicData(revenueSetupData: any) {
    if (revenueSetupData) {
      this.revenueAddForm.patchValue(revenueSetupData);
    }
  }
  getAllCashBoxById() {
    this.financeService
      .getAllBoxUsers(this.userSession.brCode, this.userSession.usrno)
      .pipe(untilDestroyed(this))
      .subscribe((res) => {
        this.balance = res.result[0].balance;
      });
  }
  getNewBalance() {
    const amount = this.revenueAddForm.controls['amount'].value;
    this.newBalance = this.balance + amount;
  }

  createAddRevenueForm() {
    this.revenueAddForm = this.getFormBuilder.group({
      revCode: [null, [Validators.required]],
      amount: [null, [Validators.required]],
      notes: [null, [Validators.required]],
      refdate: [
        { value: this.userSession.appDate, disabled: true },
        [Validators.required],
      ],
      refno: [{ value: null, disabled: true }, [Validators.required]],
      documents: this.getFormBuilder.array([
        this.getFormBuilder.group({
          fileContent: [null],
          fileContentType: [null],
          fileName: [null],
          notes: [null],
        }),
      ]),
    });
  }

  dataArrayItem() {
    return this.getFormBuilder.group({
      fileContent: [null],
      fileContentType: [null],
      fileName: [null],
      notes: [null],
    });
  }

  getDataArray() {
    return this.revenueAddForm.get('documents') as UntypedFormArray;
  }

  addDataArrayItem() {
    this.getDataArray().push(this.dataArrayItem());
  }

  removeDataArrayItem(idx: number) {
    this.getDataArray().removeAt(idx);
  }

  clearDataArrayItem() {
    this.getDataArray().removeAt(0);
    this.getDataArray().push(this.dataArrayItem());
  }

  closeDialog() {
    this.getRouter().navigate(['/dashboard']);
  }

  spanClicked() {
    this.uploadFileItem.nativeElement.click();
  }

  async onUploadFile(event: any, i: number) {
    if (event.target.files.length !== 0) {
      let file = (event.currentTarget as HTMLInputElement).files[0];
      if (file.type !== 'application/pdf') {
        this.getAlertToaster().showToastWarn('', 'برجاء تحميل ملف pdf');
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
      reader.onload = async (e: any) => {
        let filebase64 = await ImageUtil.convertBlobToBase64(file);
        this.getDataArray().at(i).get('fileName').setValue(file.name);
        this.getDataArray().at(i).get('fileContentType').setValue(file.type);
        this.getDataArray().at(i).get('fileContent').setValue(filebase64);
      };
      this.getAlertToaster().showToastSuccess('', 'File Uploaded Successfully');
    } else {
      this.toasterService.showToastWarn('', 'Please Select File');
    }
  }

  save() {
    if (this.revenueAddForm.invalid) {
      this.revenueAddForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      let revenueData = this.revenueAddForm.getRawValue();
      if (!revenueData.documents[0].fileName) revenueData.documents = [];

      this.expensesService
        .addRevenue(revenueData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.revenueAddForm.reset();
            this.newBalance = 0;
            this.getAllCashBoxById();
          }
        });
    }
  }
}
