import {
  ChangeDetectorRef,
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
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { restrictionRequestModel } from '@microSharedLib/core/models/interfaace/Entity/restrictionRequest.interface';
import { CifService } from '@microSharedLib/services/cif.service';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { UpdateUserDataService } from '@microSharedLib/services/update-user-data.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as moment from 'moment';
import * as XLSX from 'xlsx';

@Component({
    selector: 'micro-finance-premium-collection-from-file',
    templateUrl: './premium-collection-from-file.component.html',
    styleUrls: ['./premium-collection-from-file.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class PremiumCollectionFromFileComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  premiumCollectionForm!: FormGroup;
  userSession!: LoginResponseModel;
  listcollectedBy = [];
  listcollectedUserNo = [];
  excelRecords: Array<restrictionRequestModel | any> = [];
  recordProps: Array<string> = ['custId', 'paymentAmt'];
  selectedUploadFile: any = null;
  @ViewChild('uploadFileItem') uploadFileItem: ElementRef<HTMLInputElement>;
  ShowDataDialog: boolean = false;
  tableData: any;

  constructor(
    injector: Injector,
    private updateUserDataService: UpdateUserDataService,
    private fundingRequestService: FundingRequestService,
    private cd: ChangeDetectorRef
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.PREMIUM-COLLECTION-FROM-FILE-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.createPremiumCollectionForm();
    this.getAllLookups();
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

  createPremiumCollectionForm() {
    this.premiumCollectionForm = this.getFormBuilder.group({
      collectedBy: [null, [Validators.required]],
      collectedUserNo: [null, [Validators.required]],
      notes: [''],
      payType: [1],
      prodType: [1],
      refDate: [{value : this.userSession.appDate, disabled: true}],
      refNo: [{value: 0 , disabled : true}],
      payedName: ['تحصيل من ملف'],
      data: [[], [Validators.required]],
    });
  }

  getAllLookups() {
    this.listcollectedBy = [];
    this.fundingRequestService
      .getCollectedBy()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.listcollectedBy = data.result.map((res) => {
            return {
              ...res,
              codeId: Number(res.codeId),
            };
          });
        }
      });

    const UserData = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.premiumCollectionForm.get('collectedUserNo').setValue(UserData.usrno);

    this.updateUserDataService
      .getAllUsers(UserData.brCode)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.listcollectedUserNo = data.result;
      });
  }

  spanClicked() {
    this.uploadFileItem.nativeElement.click();
  }

  onUploadCompanyFileChange(event: any) {
    if (event.currentFiles.length > 0) {
      let file = event.currentFiles[0];
      console.log(file)
      const reader: FileReader = new FileReader();
      reader.readAsBinaryString(file);
      reader.onload = (e: any) => {
        const binarystr: string = e.target.result;
        const wb: XLSX.WorkBook = XLSX.read(binarystr, { type: 'binary' });
        const wsname: string = wb.SheetNames[0];
        const ws: XLSX.WorkSheet = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws, { header: 1 });
  
        this.excelRecords = [];
        let arr = [];
        data.forEach((item: Array<any>, itemIndex) => {
          let currentRecord: any = {};
          item.forEach((property, propertyIndex) => {
            currentRecord[this.recordProps[propertyIndex]] = property;
          });
          currentRecord.custId = currentRecord.custId;
          currentRecord.paymentAmt = currentRecord.paymentAmt;
          arr.push(currentRecord);
        });
  
        this.premiumCollectionForm.get('data').setValue(arr);
        this.premiumCollectionForm.get('data').updateValueAndValidity();
        this.cd.detectChanges();
      };
    } else {
      this.toasterService.showToastWarn('', 'Please Select File');
    }
  }

  closeDialog() {
    this.getRouter().navigate(['/dashboard']);
  }

  get getDataArray() {
    return this.premiumCollectionForm.get('data') as UntypedFormArray;
  }

  hideDataDialog() {
    this.ShowDataDialog = false;
    this.clearFiles();
    this.premiumCollectionForm.get('collectedBy').reset();
  }


  getFailData() {
    this.fundingRequestService
      .fileUploadGetBadRequests()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.tableData = data.result;
      });
  }
  clearFiles(){
    this.premiumCollectionForm.get('data').setValue([]);
  };

  save() {
    // console.log(this.premiumCollectionForm.value)
    if (this.premiumCollectionForm.invalid) {
      this.premiumCollectionForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae Fill Required Fields');
    } else {
      const premiumCollectionData = this.premiumCollectionForm.getRawValue();
      this.fundingRequestService
      .createPremiumCollectionFromFile(premiumCollectionData)
      .pipe(untilDestroyed(this))
      .subscribe(
        (data) => {
            if (data.result.P_ERR_CODE > 0) {
              this.getAlertToaster().showToastError('', data.result.P_ERR_MSG);
              this.ShowDataDialog = true;
              this.getFailData();
            } else {
              this.ShowDataDialog = true;
              this.getAlertToaster().showToastSuccess('', 'Created Successfully');
              this.getRouter().navigate(['/dashboard']);
            }
          },
          (err) => {
            this.ShowDataDialog = true;
            this.getFailData();
          }
        );
    }
  }
}
