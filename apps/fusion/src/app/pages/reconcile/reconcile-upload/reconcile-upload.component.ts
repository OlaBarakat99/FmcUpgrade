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
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as XLSX from 'xlsx';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { ReconcileService } from '@microSharedLib/services/reconcile.service';

@Component({
    selector: 'micro-finance-reconcile-upload',
    templateUrl: './reconcile-upload.component.html',
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class ReconcileUploadComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  userSession!: LoginResponseModel;
  recordProps = [];
  selectedUploadFile: any = null;
  @ViewChild('uploadFileItem') uploadFileItem: ElementRef<HTMLInputElement>;
  sendersList: any[] = [];
  senderId: any;

  constructor(injector: Injector, private reconcileService: ReconcileService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.RECONCILE-UPLOAD-FILE-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    await this.getScreenPermissionOnStart();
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

  getAllLookups() {
    this.reconcileService
      .getAllSenders()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.sendersList = data.result;
      });
  }

  spanClicked() {
    this.uploadFileItem.nativeElement.click();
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
              amount: parseInt(val[2]),
              billingAccountNumber: val[4],
              seq: i + 1,
              status: val[3],
              transDate: val[0],
              transDateTransTime: val[1],
              transactionCode: val[5],
            });
          }
        });
      };
    } else {
      this.toasterService.showToastWarn('', 'Please Select File');
    }
  }

  save() {
    const saveRequest = {
      details: [...this.recordProps],
      senderId: this.senderId,
    };
    this.reconcileService
      .saveUploadFile(saveRequest)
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
              'Reconcile File Uploaded Successfully'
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

  closeDialog() {
    this.getRouter().navigate(['/dashboard']);
  }
}
