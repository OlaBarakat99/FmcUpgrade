import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { AuthService } from '@microSharedLib/services/auth.service';
import { BanksService } from '@microSharedLib/services/banks.service';
import { FinanceService } from '@microSharedLib/services/finance.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { forkJoin } from 'rxjs';
import * as XLSX from 'xlsx';

@Component({
    selector: 'micro-finance-hq-trans-to-br',
    templateUrl: './hq-trans-to-br.component.html',
    styleUrls: ['./hq-trans-to-br.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class HqCreateTransToBrComponent extends FusionBase implements OnInit {
  currentLanguage = '';
  isEditMode: 'INSERT' | 'UPDATE' = 'INSERT';
  form!: FormGroup;
  usertransToList: any[] = [];
  glList: any[] = [];
  currencyList: any[] = [];
  bankList: any[] = [];
  accountsGlList: any[] = [];
  transTypeList: any[] = [];
  currSafeBoxObj!: any;
  currentSession!: any;
  mainSafeUser!: any;
  activeIndex: number = 0;
  userSession!: LoginResponseModel;
  constructor(
    injector: Injector,
    private authService: AuthService,
    private banksService: BanksService,
    private financeService: FinanceService,
    private lookupService: ApplicationLookupsService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FINANCIAL-HQ-TRANS-CREATE-TO-BR.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getLookupOnStart();
    this.createForm();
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

  createForm() {
    this.form = this.getFormBuilder.group({
      bankNo: [0, Validators.required], // for bank , broker - done
      glNo: [null, Validators.required],
      curCode: [null, Validators.required],
      refDate: [this.userSession.appDate, Validators.required],
      refNo: [null, Validators.required],
      notes: [null],
      totalamt: [{ value: null, disabled: true }],
      data: [[], Validators.required],
    });
  }

  onUploadFile(event: any) {
    if (!event.currentFiles.length) {
      this.toasterService.showToastError('', 'رجاء رفع شيت اكسل يحتوى على رقم التمويل');
      this.form.get('data').setValue([]);
      this.form.get('totalamt').setValue(null);
      return;
    }

    let file = event.currentFiles[0];
    const reader: FileReader = new FileReader();
    reader.readAsBinaryString(file);
    reader.onload = (e: any) => {
      const binarystr: string = e.target.result;
      const wb: XLSX.WorkBook = XLSX.read(binarystr, { type: 'binary' });
      const wsname: string = wb.SheetNames[0];
      const ws: XLSX.WorkSheet = wb.Sheets[wsname];
      const sheetData = XLSX.utils.sheet_to_json(ws, { header: 1 });
      const data = [];
      let totalAmt = 0;
      const firstTwoRows = sheetData.map((row) => [row[0], row[1]]);
      console.log(firstTwoRows);
      firstTwoRows.forEach((row) => {
        if (row[1] && typeof row[1] == 'number') {
          totalAmt += row[1];
          data.push({
            recievedBrCode: row[0],
            recievedAmount: row[1],
          });
        }
      });
      this.form.get('data').setValue(data);
      this.form.get('totalamt').setValue(totalAmt);
    };
  }
  clearFiles() {
    this.form.get('data').setValue([]);
    this.form.get('totalamt').setValue(null);
  }
  getLookupOnStart() {
    forkJoin([
      this.banksService.getBankGlNumberList(),
      this.lookupService.getAllCurrency(),
    ])
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.glList = data[0].result;
        this.currencyList = data[1].result;
      });
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
    } else {
      const finalData = this.form.getRawValue();
      delete finalData.totalamt;

      this.financeService
        .insertHqTransToBrs(finalData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.getRouter().navigate(['/dashboard']);
          }
        });
    }
  }
}
