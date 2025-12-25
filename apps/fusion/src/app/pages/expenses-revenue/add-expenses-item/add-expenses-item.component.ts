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
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as XLSX from 'xlsx';

@Component({
    selector: 'micro-finance-add-expenses-item',
    templateUrl: './add-expenses-item.component.html',
    styleUrls: ['./add-expenses-item.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class AddExpensesItemComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' = 'INSERT';
  editObject: any = {};
  expensesAddForm!: FormGroup;
  userSession!: LoginResponseModel;
  expensesList: any[];
  balance: number;
  newBalance: number;
  @ViewChild('uploadFileItem') uploadFileItem: ElementRef<HTMLInputElement>;
  accordionAxtiveIdx: number = 0;
  constructor(
    injector: Injector,
    private expensesService: ExpensesService,
    private financeService: FinanceService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.ADD-EXPENSES-ITEM-PAGE.MESSAGES.';
  }

  ngOnInit(): void {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.createAddExpensesForm();
    // this.getParamsOnStart();
    this.getAllLookups();
    this.getAllCashBoxById();
  }

  onActiveIndexChange(e: any) {
    this.accordionAxtiveIdx = e;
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
  getAllCashBoxById() {
    this.financeService
      .getAllBoxUsers(this.userSession.brCode, this.userSession.usrno)
      .pipe(untilDestroyed(this))
      .subscribe((res) => {
        this.balance = res.result[0].balance;
      });
  }
  getNewBalance() {
    const amount = this.expensesAddForm.controls['amount'].value;
    this.newBalance = Math.max(this.balance - amount, 0);
  }

  // async getParamsOnStart() {
  //   this.getActivatedRoute()
  //     .params.pipe(untilDestroyed(this))
  //     .subscribe(async (data) => {
  //       if (data && data['code']) {
  //         let allData = (
  //           await lastValueFrom(this.expensesService.getExpensesDataByCode(data['code']))
  //         )?.result;
  //         let expensesSetupData = allData;
  //         this.populateBasicData(expensesSetupData);
  //         this.isEditMode = 'UPDATE';
  //       } else {
  //         this.isEditMode = 'INSERT';
  //       }
  //     });
  // }

  getAllLookups() {
    this.expensesService.getAllExpensesList().subscribe((data) => {
      this.expensesList = data.result;
    });
  }

  populateBasicData(expensesSetupData: any) {
    if (expensesSetupData) {
      this.expensesAddForm.patchValue(expensesSetupData);
    }
  }

  createAddExpensesForm() {
    this.expensesAddForm = this.getFormBuilder.group({
      amount: [null, [Validators.required]],
      expCode: [null, [Validators.required]],
      notes: [null, [Validators.required, CustomValidation.isArabicOnly]],
      refdate: [this.userSession.appDate],
      refno: [{ value: 0, disabled: true }],
      documents: this.getFormBuilder.array([
        this.getFormBuilder.group({
          fileContent: [null],
          fileContentType: [null],
          fileName: [null],
          notes: [null,[CustomValidation.isArabicOnly]],
        }),
      ]),
    });
  }

  dataArrayItem() {
    return this.getFormBuilder.group({
      fileContent: [null],
      fileContentType: [null],
      fileName: [null],
      notes: [null,[CustomValidation.isArabicOnly]],
    });
  }

  getDataArray() {
    return this.expensesAddForm.get('documents') as UntypedFormArray;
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
    this.getRouter().navigate(['/expenses-revenue/expenses-approve-item']);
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
    if (this.expensesAddForm.invalid) {
      this.expensesAddForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
      this.accordionAxtiveIdx = 0;
    } else if (!this.expensesAddForm.controls['documents'].value[0].fileContent) {
      this.expensesAddForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'برجاء تحميل ملف PDF');
      this.accordionAxtiveIdx = 1;
    } else {
      let expensesData = this.expensesAddForm.getRawValue();
      if (!expensesData.documents[0].fileName) expensesData.documents = [];

      this.expensesService
        .addExpenses(expensesData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.closeDialog();
          }
        });
    }
  }
}
