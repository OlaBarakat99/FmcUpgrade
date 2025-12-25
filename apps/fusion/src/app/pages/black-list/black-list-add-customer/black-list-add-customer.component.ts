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
import { PortfolioService } from '@microSharedLib/services/portfolio.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as XLSX from 'xlsx';
import { ApplicationSettingsService } from '@microSharedLib/services/application-settings.service';
import { isNumber } from 'lodash';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';

@Component({
    selector: 'micro-finance-black-list-add-customer',
    templateUrl: './black-list-add-customer.component.html',
    styleUrls: ['./black-list-add-customer.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class BlackListAddCustomerComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' = 'INSERT';
  blackListForm!: FormGroup;
  userSession!: LoginResponseModel;
  blackListReasonsList: any;
  excelRecords: Array<restrictionRequestModel | any> = [];
  recordProps: Array<string> = ['idNumber', 'custName', 'birthDate'];
  selectedUploadFile: any = null;
  @ViewChild('uploadFileItem') uploadFileItem: ElementRef<HTMLInputElement>;
  activeState: boolean[] = [true, false];
  blacklistObj = {
    catId: 'BLST_REASON',
    codeId: '1',
    nameAr: 'قائمة سوداء',
    nameEn: null,
    notes: null,
    refNo1: null,
    mcCode: 1,
  };
  fraudObj = {
    catId: 'BLST_REASON',
    codeId: '2',
    nameAr: 'قائمة احتيال',
    nameEn: null,
    notes: null,
    refNo1: null,
    mcCode: 1,
  };
  chunkSize = 5000;
  constructor(injector: Injector, private portfolioService: PortfolioService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.BLACK-LIST-ADD-CUSTOMER-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.createBlackListForm();
    await this.getScreenPermissionOnStart();
    await this.getAllLookups();
  }

  async getAllLookups() {
    //Black List Reasons
    this.blackListReasonsList = [];
    const fraudFlag = await this.getpermissionService().hasPermission('FRAUD');
    const blacklistFlag = await this.getpermissionService().hasPermission('BLACKLIST');
    if (fraudFlag) this.blackListReasonsList.push(this.fraudObj);
    if (blacklistFlag) this.blackListReasonsList.push(this.blacklistObj);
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

  createBlackListForm() {
    this.blackListForm = this.getFormBuilder.group({
      entryDate: [this.userSession.appDate],
      entryMethod: ['MANUAL', [Validators.required]],
      entryUsrno: [this.userSession.usrno],
      notes: [null, [Validators.required]],
      reasonCode: [1, [Validators.required]],
      data: this.getFormBuilder.array([
        this.getFormBuilder.group({
          idNumber: [null, []],
          custName: [null, []],
          birthDate: [null, []],
        }),
      ]),
    });
  }

  dataArrayItem(data?: any) {
    if (data) {
      return this.getFormBuilder.group({
        idNumber: [data.idNumber],
        custName: [data.custName],
        birthDate: [data.birthDate],
      });
    } else {
      return this.getFormBuilder.group({
        idNumber: [null, []],
        custName: [null, []],
        birthDate: [null, []],
      });
    }
  }

  getDataArray() {
    return this.blackListForm.get('data') as UntypedFormArray;
  }

  addDataArrayItem() {
    this.getDataArray().push(this.dataArrayItem());
  }

  removeDataArrayItem(idx: number) {
    this.getDataArray().removeAt(idx);
  }

  closeDialog() {
    this.getRouter().navigate(['/dashboard']);
  }

  spanClicked() {
    this.uploadFileItem.nativeElement.click();
  }

  excelDateToJSDate = (excelDate: number): string => {
    // Convert Excel date serial number to milliseconds and create a Date object
    const date = new Date((excelDate - 25569) * 86400 * 1000);

    // Format the Date object to DD/MM/YYYY
    const day = ('0' + date.getDate()).slice(-2);
    const month = ('0' + (date.getMonth() + 1)).slice(-2); // Months are zero-based
    const year = date.getFullYear();

    return `${day}/${month}/${year}`;
  };

  onUploadCompanyFileChange(event: any) {
    let failedChunks: any[] = [];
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
      this.spinnerService.show('httpLoaderSpinner');
      const reader: FileReader = new FileReader();
      reader.readAsBinaryString(file);
      reader.onload = (e: any) => {
        const binarystr: string = e.target.result;
        const wb: XLSX.WorkBook = XLSX.read(binarystr, { type: 'binary' });

        const wsname: string = wb.SheetNames[0];
        const ws: XLSX.WorkSheet = wb.Sheets[wsname];

        const data = XLSX.utils.sheet_to_json(ws, { header: 1 });
        data.map((item: Array<any>) => {
          if (
            (item[0] && isNumber(item[0])) ||
            (item[1] && (isNumber(item[0]) || item[0] == ' ' || !item[0]))
          ) {
            const obj = {
              idNumber: item[0],
              custName: item[1],
              birthDate: item[2] ? this.excelDateToJSDate(item[2]) : null,
            };
            this.excelRecords.push(obj);
          } else {
            const obj = {
              idNumber: item[0],
              custName: item[1],
              birthDate: item[2],
            };
            failedChunks.push(obj);
          }
        });
        // if (failedChunks.length > 0) {
        //   this.downloadFailedChunks(failedChunks, 'Refused');
        //   this.getAlertToaster().showToastWarn(
        //     '',
        //     'تم تحميل الملف ولكن هناك بعض السجلات التي تم رفضها في الرفع بسبب أخطاء في التحقق، وتم تحميلها في ملف Excel.'
        //   );
        // }
        if (this.excelRecords.length) {
          this.getDataArray().clear();
          this.excelRecords.forEach((data: any) => {
            this.getDataArray().push(
              this.getFormBuilder.group({
                idNumber: [data.idNumber],
                custName: [data.custName],
                birthDate: [data.birthDate],
              })
            );
          });
          console.log(this.excelRecords);

          this.excelRecords = [];
          this.activeState[1] = !this.activeState[1];
        } else {
          this.getAlertToaster().showToastWarn('', 'الملف فارغ');
          this.getDataArray().clear();
          this.excelRecords = [];
        }
        this.spinnerService.hide('httpLoaderSpinner');
      };
    } else {
      this.getAlertToaster().showToastWarn('', 'Please Select File');
    }
  }

  save() {
    if (this.blackListForm.invalid) {
      this.blackListForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const blackListData = this.blackListForm.getRawValue();
      if (blackListData.data.length > this.chunkSize) {
        this.uploadChunks(blackListData);
      } else {
        this.portfolioService
          .addCustomerBlackList(blackListData)
          .pipe(untilDestroyed(this))
          .subscribe((data) => {
            this.blackListForm.reset();
            this.createBlackListForm();
          });
      }
    }
  }
  downloadFailedChunks(failedChunks: any[], status: 'Refused' | 'Failed') {
    const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(failedChunks);
    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, `${status} Chunks`);

    // Generate and trigger download
    XLSX.writeFile(wb, `${status}_uploads.xlsx`);
  }

  uploadChunks(dataArray: any) {
    let index = 0;
    let failedChunks: any[] = [];

    const uploadNextChunk = () => {
      if (index >= dataArray.data.length) {
        if (failedChunks.length > 0) {
          this.downloadFailedChunks(failedChunks, 'Failed');
          this.getAlertToaster().showToastWarn(
            '',
            'تم تحميل الملف ولكن هناك بعض السجلات التي فشلت في الرفع، وتم تحميلها في ملف Excel.'
          );
        }
        return;
      }

      const chunk = dataArray.data.slice(index, index + this.chunkSize);
      const payload = { ...dataArray, data: chunk };

      let tryCount = 0;
      const sendRequest = () => {
        this.portfolioService
          .addCustomerBlackList(payload)
          .pipe(untilDestroyed(this))
          .subscribe(
            (data) => {
              if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
                console.log(`Chunk ${index / this.chunkSize + 1} uploaded successfully.`);
                index += this.chunkSize;
                uploadNextChunk();
              } else {
                console.error('Error uploading chunk: Retrying in 5 seconds');
                tryCount++;

                if (tryCount >= 2) {
                  console.error(
                    `Chunk ${index / this.chunkSize + 1} failed after 2 retries.`
                  );
                  failedChunks.push(...chunk); // Store failed records
                  index += this.chunkSize; // Move to next chunk
                  uploadNextChunk();
                } else {
                  setTimeout(sendRequest, 5000); // Retry after 5 seconds
                }
              }
            },
            (error) => {
              console.error('Unexpected error:', error);
              failedChunks.push(...chunk); // Store failed records
              index += this.chunkSize;
              uploadNextChunk();
            }
          );
      };

      sendRequest();
    };

    uploadNextChunk();
  }
}
