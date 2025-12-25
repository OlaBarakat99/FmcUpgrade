import {
  Component,
  Injector,
  KeyValueDiffers,
  OnInit,
  ViewEncapsulation,
} from '@angular/core';
import { FormControl, FormGroup, UntypedFormArray, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { RolesModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { ReportsService } from '@microSharedLib/services/reports.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as moment from 'moment';

@Component({
    selector: 'micro-finance-reports',
    templateUrl: './reports.component.html',
    styleUrls: ['./reports.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class ReportsComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  reportsForm!: FormGroup;
  userRole!: any;
  adminCodeList = [];
  reportCodeList = [];

  parametersList = [];
  isPrintVisible: boolean = false;
  parametersFormGroup: FormGroup<any>;
  isValid: boolean;
  IsReadyToPrint: boolean = false;
  currentReportFormat: any;

  constructor(injector: Injector, private reportsService: ReportsService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.REPORTS-PAGE.MESSAGES.';
  }
  ngOnInit(): void {
    this.userRole = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_USER_SELECTED_ROLE as string
    );
    this.getAppLanguage();
    this.createReportsForm();
    this.getAllLookups();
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

  createReportsForm() {
    this.reportsForm = this.getFormBuilder.group({
      adminCode: [null],
      reportCode: [null],
    });
  }

  getAllLookups() {
    this.reportsService
      .getAllAdminCode(this.userRole)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.adminCodeList = data.result;
      });
  }

  adminCodeChanged(event: any) {
    this.parametersList = [];
    this.reportCodeList = [];
    this.reportsService
      .getAllReports(this.userRole, event.value)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.reportCodeList = data.result;
      });
  }

  reportCodeChanged(event: any) {
    this.parametersList = [];

    if (this.reportsForm.get('adminCode').value) {
      this.reportsService
        .getAllParameters(event.value, [])
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.parametersList = data.result;
          data.result.forEach((param) => {
            param.value = param.defaultValue;
            param.parameterType == 'BUTTON'
              ? (this.isPrintVisible = true)
              : (this.isPrintVisible = false);
          });
        });
      this.currentReportFormat = this.reportCodeList.find((ele) => {
        return ele.repCode == event.value;
      })?.repFormat;
    }
  }

  paramChange(parameter, event) {
    if (parameter.parameterType == 'DATE') {
      event = moment(event).format('DD/MM/YYYY');
    }

    if (parameter.parameterType == 'NUMBER' && parameter.lov.length == 0) {
      event = event.target.value;
    }

    this.parametersList.map((x) => {
      if (x.parameter == parameter.parameter) {
        x.value = event;
      }

      if (x.parameterType !== 'BUTTON') {
        x.value == null ? (this.isValid = false) : (this.isValid = true);
      }
    });

    if (this.isValid && !this.isPrintVisible) {
      let reportCode = this.reportsForm.get('reportCode').value;
      this.reportsService
        .getAllParameters(reportCode, this.parametersList)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.result) {
            this.parametersList = data.result;
          }
          data.result.forEach((param) => {
            param.value = param.defaultValue;

            param.parameterType == 'BUTTON'
              ? (this.isPrintVisible = true)
              : (this.isPrintVisible = false);
          });
        });
    }
  }

  print() {
    let reportCode = this.parametersList[0].reportCode;

    this.parametersList.forEach((param) => {
      if (param.parameterType !== 'BUTTON') {
        if (param.value == null || param.value == '') {
          this.getAlertToaster().showToastWarn(
            'Not Valid Parameters',
            'Please Fill All Parameters And Try Again'
          );
          this.IsReadyToPrint = false;
        }
        if (param.value !== null && param.value !== '') {
          this.IsReadyToPrint = true;
        }
      } else {
        this.IsReadyToPrint = true;
      }
    });

    if (this.IsReadyToPrint) {
      if (this.currentReportFormat == 'TMP') {
        console.log(this.parametersList);
        this.reportsService
          .printWithCustomTemplate(reportCode, this.parametersList)
          .pipe(untilDestroyed(this))
          .subscribe((data: any) => {
            if (!data.reports || data.reports.length < 1) {
              this.getAlertToaster().showToastError('', 'Report Not Found');
            } else {
              this.printReportXLSX(data.reports[0]);
            }
          });
      } else {
        this.reportsService
          .printReports(reportCode, this.parametersList)
          .pipe(untilDestroyed(this))
          .subscribe((data: any) => {
            if (!data.reports || data.reports.length < 1) {
              this.getAlertToaster().showToastError('', 'Report Not Found');
            } else {
              let reportObject = data.reports[0];
              if (reportObject.reportExtension == 'XLSX')
                this.printReportXLSX(reportObject);
              if (data.reports[0].reportExtension == 'PDF')
                this.printReportPDF(reportObject);
              if (data.reports[0].reportExtension == '"TMP"')
                this.printReportTMP(reportObject);
            }
          });
      }
    }
  }

  printReportXLSX(reportObject: any) {
    this.convertBase64ToExcel(reportObject.base64);
  }

  printReportPDF(reportObject: any) {
    let converter = 'data:application/pdf;base64,';
    const downloadLink = document.createElement('a');
    downloadLink.href = converter + reportObject.base64;
    downloadLink.download = 'Pdf';
    downloadLink.click();
  }

  printReportTMP(reportObject: any) {
    let converter = 'data:application/pdf;base64,';
    const downloadLink = document.createElement('a');
    downloadLink.href = converter + reportObject.base64;
    downloadLink.download = 'Pdf';
    downloadLink.click();
  }

  convertBase64ToExcel(file) {
    let contentType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    let blob1 = this.b64toBlob(file, contentType);
    let blobUrl1 = URL.createObjectURL(blob1);
    window.open(blobUrl1);
  }

  b64toBlob(b64Data, contentType, sliceSize?) {
    contentType = contentType || '';
    sliceSize = sliceSize || 512;

    let byteCharacters = atob(b64Data);
    let byteArrays = [];

    for (let offset = 0; offset < byteCharacters.length; offset += sliceSize) {
      let slice = byteCharacters.slice(offset, offset + sliceSize);

      let byteNumbers = new Array(slice.length);
      for (let i = 0; i < slice.length; i++) {
        byteNumbers[i] = slice.charCodeAt(i);
      }

      let byteArray = new Uint8Array(byteNumbers);

      byteArrays.push(byteArray);
    }

    let blob = new Blob(byteArrays, { type: contentType });
    return blob;
  }
}
