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
import { CollectionService } from '@microSharedLib/services/collection.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as XLSX from 'xlsx';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { ApplicationSettingsService } from '@microSharedLib/services/application-settings.service';
@Component({
    selector: 'micro-finance-collection-funding-upload',
    templateUrl: './collection-funding-upload.component.html',
    styleUrls: ['./collection-funding-upload.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class CollectionFundingUploadComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  userSession!: LoginResponseModel;
  excelRecords: Array<restrictionRequestModel | any> = [];
  recordProps = [];
  selectedUploadFile: any = null;
  @ViewChild('uploadFileItem') uploadFileItem: ElementRef<HTMLInputElement>;
  servicesList: any[] = [];

  constructor(injector: Injector, private collectionService: CollectionService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.COLLECTION-FUNDING-UPLOAD-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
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

  spanClicked() {
    this.uploadFileItem.nativeElement.click();
  }

  onUploadFile(event: any) {
    this.servicesList = [];
    this.recordProps = [];
    this.excelRecords = [];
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
        this.servicesList = this.recordProps;
      };
    } else {
      this.toasterService.showToastWarn('', 'Please Select File');
    }
  }

  save() {
    if (this.servicesList.length < 1) {
      this.getAlertToaster().showToastWarn('', 'Pleae Upload Files');
    } else {
      this.collectionService
        .uploadCollectuibFundingNumbers(this.servicesList)
        .pipe(untilDestroyed(this))
        .subscribe(
          (data) => {
            if (data.status == FusionHttpStatus.STATUS_EXCEPTION) {
              this.getAlertToaster().showToastError('', data.messages[0]);
            } else if (data.result.P_ERR_CODE > 0) {
              this.getAlertToaster().showToastError('', data.result.P_ERR_MSG);
            } else if (data.status == 'FAILURE') {
              this.getAlertToaster().showToastError('', 'failure');
            } else if (data.errors && data.errors.length > 0) {
              console.log(data.errors[0]);
            } else if (data.status == FusionHttpStatus.STATUS_SUCCESS) {
              this.getAlertToaster().showToastSuccess(
                '',
                'Collection Funding uploaded Successfully'
              );
              this.closeDialog();
            }
          },
          (err) => {
            console.log(err);
            if (err.error.status == FusionHttpStatus.STATUS_EXCEPTION) {
              this.getAlertToaster().showToastError('', err.error.messages[0]);
            } else if (err.error.errors && err.error.errors.length > 0) {
              this.getAlertToaster().showToastError('', err.error.errors[0].msg);
            }
          }
        );
    }
  }

  closeDialog() {
    this.getRouter().navigate(['/dashboard']);
  }
}
