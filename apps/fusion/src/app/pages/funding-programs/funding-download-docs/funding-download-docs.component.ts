import { Component, ElementRef, Injector, OnInit, ViewChild } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { restrictionRequestModel } from '@microSharedLib/core/models/interfaace/Entity/restrictionRequest.interface';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { WriteOffService } from '@microSharedLib/services/write-off.service';
import { ImageUtil } from '@microSharedLib/shared/utils/ImageUtil';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as XLSX from 'xlsx';
@Component({
    selector: 'micro-finance-funding-download-docs',
    templateUrl: './funding-download-docs.component.html',
    styleUrls: ['./funding-download-docs.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FundingDownloadDocsComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  // isEditMode: 'INSERT' | 'UPDATE' = 'INSERT';
  fundingDocsForm!: FormGroup;
  userSession!: LoginResponseModel;

  excelRecords: Array<restrictionRequestModel | any> = [];
  recordProps = [];
  selectedUploadFile: any = null;
  @ViewChild('uploadFileItem') uploadFileItem: ElementRef<HTMLInputElement>;
  uploadFile: any | null = null;
  constructor(injector: Injector, private fundService: FundingRequestService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUNDING-DOWNLOAD-DOCS-PAGE.MESSAGES.';
  }
  async ngOnInit() {
    this.getAppLanguage();
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.createfundingDocsForm();
    await this.getScreenPermissionOnStart();
  }

  createfundingDocsForm() {
    this.fundingDocsForm = this.getFormBuilder.group({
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
        data.map((item: Array<any>) => {
          item.map((property) => {
            this.recordProps.push(property);
          });
        });
        this.uploadFile = this.recordProps;
        this.fundService
          .postFile(this.uploadFile)
          .pipe(untilDestroyed(this))
          .subscribe((data) => {
            this.getZipFile(data);
          });
      };
    } else {
      this.toasterService.showToastWarn('', 'Please Select File');
    }
  }

  getZipFile(data: any) {
    var a: any = document.createElement('a');
    document.body.appendChild(a);
    a.style = 'display: none';
    var blob = new Blob([data], { type: 'application/zip' });
    var url = window.URL.createObjectURL(blob);
    a.href = url;
    a.click();
  }

  back() {
    this.getRouter().navigate(['/dashboard']);
  }
}
