import { Component, ElementRef, Injector, OnInit, ViewChild } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { restrictionRequestModel } from '@microSharedLib/core/models/interfaace/Entity/restrictionRequest.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { ApplicationSettingsService } from '@microSharedLib/services/application-settings.service';
import { OffloadingService } from '@microSharedLib/services/offloading.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as moment from 'moment';
import * as validator from 'validator';
import * as XLSX from 'xlsx';

@Component({
    selector: 'micro-finance-prepare-rights',
    templateUrl: './prepare-rights.component.html',
    styleUrls: ['./prepare-rights.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class PrepareRightsComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  userSession!: LoginResponseModel;
  banksList: any;
  wfCodeList: any;
  offloadingForm!: FormGroup;
  excelRecords: Array<restrictionRequestModel | any> = [];
  recordProps = [];
  selectedUploadFile: any = null;
  @ViewChild('uploadFileItem') uploadFileItem: ElementRef<HTMLInputElement>;
  activeState: boolean[] = [true, false];
  ShowDataDialog: boolean = false;
  tableData: any;
  offloadingTypesList: any;
  fundingSources: any;
  isShow: boolean = true;

  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private offloadingService: OffloadingService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.OFFLOADING-PREPARE-DATA.MESSAGES.';
  }

  ngOnInit(): void {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.getAllLookups();
    this.createOffloadingForm();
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

  createOffloadingForm() {
    this.offloadingForm = this.getFormBuilder.group({
      bankNo: [null],
      wfCode: [null],
      operType: [null, [Validators.required]],
      refNo: [{ value: 0, disabled: true }, [Validators.required]],
      refDate: [this.userSession.appDate, [Validators.required]],
      notes: [null],
      services: [[], Validators.required],
      fsCode: [null],
    });
  }
  getOperationTypeValue(event: any) {
    if (event.value === 3) {
      this.isShow = false;
      this.offloadingForm.get('fsCode').enable();
      this.offloadingForm.get('fsCode').setValidators(Validators.required);
      this.offloadingForm.get('bankNo').removeValidators(Validators.required);
      this.offloadingForm.get('wfCode').removeValidators(Validators.required);
      this.offloadingForm.get('wfCode').setValue(0);
      this.offloadingForm.get('bankNo').setValue('');

      this.offloadingForm.get('fsCode').updateValueAndValidity();
      this.offloadingForm.get('bankNo').updateValueAndValidity();
      this.offloadingForm.get('wfCode').updateValueAndValidity();
    } else if (event.value === 4) {
      this.isShow = false;
      this.offloadingForm.get('fsCode').removeValidators(Validators.required);
      this.offloadingForm.get('bankNo').removeValidators(Validators.required);
      this.offloadingForm.get('wfCode').removeValidators(Validators.required);
      this.offloadingForm.get('wfCode').setValue(0);
      this.offloadingForm.get('bankNo').setValue('');
      this.offloadingForm.get('fsCode').disable();

      this.offloadingForm.get('fsCode').updateValueAndValidity();
      this.offloadingForm.get('bankNo').updateValueAndValidity();
      this.offloadingForm.get('wfCode').updateValueAndValidity();
    } else {
      this.isShow = true;
      this.offloadingForm.get('fsCode').removeValidators(Validators.required);
      this.offloadingForm.get('bankNo').setValidators(Validators.required);
      this.offloadingForm.get('wfCode').setValidators(Validators.required);
      this.offloadingForm.get('wfCode').setValue('');
      this.offloadingForm.get('bankNo').setValue('');

      this.offloadingForm.get('fsCode').updateValueAndValidity();
      this.offloadingForm.get('bankNo').updateValueAndValidity();
      this.offloadingForm.get('wfCode').updateValueAndValidity();
    }
  }
  getAllLookups() {
    //banks
    this.lookupService
      .getAllBanks()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.banksList = data.result.map((x) => {
          return {
            ...x,
            codeId: parseInt(x.codeId),
          };
        });
      });
    //banks
    //Funding source

    this.lookupService
      .getFundingSource()
      .pipe(untilDestroyed(this))
      .subscribe((data: any) => {
        this.fundingSources = data.result;
      });
    //offloading workflow name
    this.offloadingService
      .getAllOffloadingWorkFlowName()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.wfCodeList = data.result;
      });
    //offloading workflow name

    //offloadithis.offloadingService
    this.lookupService
      .getOffloadingTypes()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.offloadingTypesList = data.result.map((x) => {
          return {
            ...x,
            codeId: parseInt(x.codeId),
          };
        });
      });
    //offloading types
  }

  onUploadFile(event: any) {
    this.recordProps = [];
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
        const binarystr: string = e.target.result;
        const wb: XLSX.WorkBook = XLSX.read(binarystr, { type: 'binary' });
        const wsname: string = wb.SheetNames[0];
        const ws: XLSX.WorkSheet = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws, { header: 1 });
        data.map((item: Array<any>) => {
          item.map((property) => {
            this.recordProps.push(property);
          });
        });
        this.offloadingForm.get('services').setValue(this.recordProps);
      };
    } else {
      this.toasterService.showToastWarn('', 'Please Select File');
    }
  }

  save() {
    if (this.offloadingForm.invalid) {
      this.offloadingForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae Fill Required Fields');
    } else {
      if (this.offloadingForm.get('operType').value === 3) {
        const bankNoValue = this.offloadingForm.get('fsCode').value;
        this.offloadingForm.get('bankNo').setValue(bankNoValue);
      } else {
        this.offloadingForm
          .get('bankNo')
          .setValue(this.offloadingForm.get('bankNo').value);
      }
      const offloadingData = this.offloadingForm.getRawValue();
      delete offloadingData.fsCode;
      for (const key in offloadingData) {
        if (offloadingData[key] instanceof Date) {
          offloadingData[key] = moment(offloadingData[key]).format('DD/MM/YYYY');
        }
      }
      this.offloadingService
        .uploadOffloading(offloadingData)
        .pipe(untilDestroyed(this))
        .subscribe(
          (data) => {
            if (data.status == FusionHttpStatus.STATUS_SUCCESS) {
              this.closeDialog();
            } else {
              this.offloadingService
                .uploadRetryOffloading(offloadingData)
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
              this.offloadingService
                .uploadRetryOffloading(offloadingData)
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

  closeDialog() {
    this.getRouter().navigate(['/dashboard']);
  }

  hideDataDialog() {
    this.ShowDataDialog = false;
    this.closeDialog();
  }
}
