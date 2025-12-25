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
import { WriteOffService } from '@microSharedLib/services/write-off.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as XLSX from 'xlsx';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { FinanceService } from '@microSharedLib/services/finance.service';
import { FinancialPoliciesService } from '@microSharedLib/services/financial-policies.service';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { FileUpload } from 'primeng/fileupload';
import { ApplicationSettingsService } from '@microSharedLib/services/application-settings.service';

@Component({
    selector: 'micro-finance-prepare-write-off',
    templateUrl: './prepare-write-off.component.html',
    styleUrls: ['./prepare-write-off.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class PrepareWriteOffComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' = 'INSERT';
  writeOffForm!: FormGroup;
  userSession!: LoginResponseModel;
  userRoleId: any;

  excelRecords: Array<restrictionRequestModel | any> = [];
  recordProps = [];
  selectedUploadFile: any = null;
  @ViewChild('uploadFileItem') uploadFileItem: FileUpload;
  activeState: boolean[] = [true, false];
  writeOffReasonsList: any;
  selectedWriteOffReasonsList: any;
  ShowDataDialog: boolean = false;
  tableData: any;
  writeOffGLList: any[] = [];
  requestFlag: boolean = false;
  constructor(
    injector: Injector,
    private writeOffService: WriteOffService,
    private financialPoliciesService: FinancialPoliciesService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.PREPARE-WRITE-OFF-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    const screenRoles = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_USER_SELECTED_ROLE as string
    );
    this.userRoleId = screenRoles;
    this.getAllLookups();
    this.createWriteOffForm();
    await this.getScreenPermissionOnStart();
    this.writeOffForm.controls['writeOffType'].valueChanges
      .pipe(untilDestroyed(this))
      .subscribe((res) => {
        console.log(res);
        this.writeOffForm.controls['writeoffGlno'].reset();
        this.clearFiles();
        this.uploadFileItem.clear();
        if (res == 2) {
          this.writeOffForm.controls['writeoffGlno'].enable();

          const writeoffGlnoControl = this.writeOffForm.get('writeoffGlno');
          if (writeoffGlnoControl) {
            writeoffGlnoControl.addValidators([Validators.required]);
            writeoffGlnoControl.updateValueAndValidity();
          }
        } else {
          this.writeOffForm.controls['writeoffGlno'].removeValidators(
            Validators.required
          );
          this.writeOffForm.controls['writeoffGlno'].disable();
        }
      });
  }

  getAllLookups() {
    this.writeOffService
      .geteAllWriteOffReasonsById(this.userRoleId)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.writeOffReasonsList = data.result.map((x) => {
          return {
            ...x,
            codeId: parseInt(x.codeId),
          };
        });
      });

    this.writeOffService
      .getWriteOffGls()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.writeOffGLList = data.result;
      });
    //Write Off Reasons
  }

  createWriteOffForm() {
    this.writeOffForm = this.getFormBuilder.group({
      writeOffType: [null, [Validators.required]],
      writeoffGlno: [null, [Validators.required]],
      notes: [null, [Validators.required]],
      services: [[], [Validators.required]],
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
    const writeOffType = this.writeOffForm.controls['writeOffType'].value;
    if (!writeOffType) {
      this.toasterService.showToastWarn('', 'بالرجاء اختيار سبب الإعدام');
      this.clearFiles();
      this.uploadFileItem.clear();

      return;
    }
    this.requestFlag = writeOffType === 6 || writeOffType === 4;

    if (event.currentFiles.length) {
      let file = event.currentFiles[0];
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
        const binarystr: string = e.target.result;
        const wb: XLSX.WorkBook = XLSX.read(binarystr, { type: 'binary' });
        const wsname: string = wb.SheetNames[0];
        const ws: XLSX.WorkSheet = wb.Sheets[wsname];
        const sheetData = XLSX.utils.sheet_to_json(ws, { header: 1 });
        const services = [];

        if (this.requestFlag) {
          const firstTwoRows = sheetData.map((row) => [row[0], row[1]]);
          this.recordProps = firstTwoRows;
          for (let i = 0; i < this.recordProps.length; i++) {
            services.push({
              serviceId: this.recordProps[i][0],
              writeOffAmount: this.recordProps[i][1],
            });
          }
        } else {
          const firstColumnData = sheetData.map((row) => row[0]);
          this.recordProps = firstColumnData;
          for (let i = 0; i < this.recordProps.length; i++) {
            services.push({
              serviceId: this.recordProps[i],
            });
          }
        }
        this.writeOffForm.get('services').setValue(services);
      };
    } else {
      this.toasterService.showToastError('', 'رجاء رفع شيت اكسل يحتوى على رقم التمويل');
    }
  }
  clearFiles() {
    this.writeOffForm.get('services').setValue([]);
  }

  save() {
    if (this.writeOffForm.invalid) {
      this.writeOffForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.messageTranslationPrefix}REQUIRED`)
      );
    } else {
      const writeOffData = this.writeOffForm.getRawValue();
      if (!writeOffData.writeoffGlno) delete writeOffData.writeoffGlno;
      this.writeOffService
        .uploadWriteOff(writeOffData)
        .pipe(untilDestroyed(this))
        .subscribe(
          (data: any) => {
            if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
              this.closeDialog();
            } else {
              this.writeOffService
                .uploadRetryWriteOff(writeOffData)
                .pipe(untilDestroyed(this))
                .subscribe((data) => {
                  this.ShowDataDialog = true;
                  this.tableData = data.result;
                  this.rowTotalCount = data.result.length;
                });
            }
          },
          (error) => {
            if (error) {
              this.writeOffService
                .uploadRetryWriteOff(writeOffData)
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
