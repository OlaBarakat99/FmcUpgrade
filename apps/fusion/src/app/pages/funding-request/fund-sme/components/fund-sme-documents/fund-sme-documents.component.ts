import {
  Component,
  ElementRef,
  Injector,
  Input,
  OnChanges,
  OnInit,
  QueryList,
  SimpleChanges,
  ViewChild,
  ViewChildren,
} from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FundTabsButtonModel } from '@fusionPages/funding-request/models/FundTabsButtons.interface';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { ImageUtil } from '@microSharedLib/shared/utils/ImageUtil';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';

@Component({
    selector: 'micro-finance-fund-sme-documents',
    templateUrl: './fund-sme-documents.component.html',
    styleUrls: ['./fund-sme-documents.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FundSmeDocumentsComponent extends FusionBase implements OnInit, OnChanges {
  @ViewChildren('uploadFileItem') uploadFileItem: QueryList<ElementRef<HTMLInputElement>>;

  currentLanguage: string = '';
  activeIndex: number = 0;
  @Input('formInstance') formInstance: FormGroup;
  @Input('isEditMode') isEditMode: 'INSERT' | 'UPDATE';
  @Input('buttonTabRoles') buttonTabRoles!: FundTabsButtonModel;
  companyFiles: any = [];
  serviceFiles: any = [];

  selectedUploadFile: any = null;
  constructor(injector: Injector, private fundService: FundingRequestService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUNDING-SME-REQUEST.MESSAGES.';
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.isEditMode === 'UPDATE') {
      this.getRequiredStepDocuments();
    }
  }

  ngOnInit(): void {
    this.getAppLanguage();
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

  getRequiredStepDocuments() {
    let { loanType, prodType, serviceId } = this.formInstance
      .get('fundInfo')
      .getRawValue();
    this.fundService
      .getSmeStageDocument(
        serviceId,
        loanType,
        prodType,
        this.formInstance.get('currentStepId').value
      )
      .subscribe((data) => {
        let files = data.result;
        console.log(files);
        this.companyFiles = files.company;
        this.serviceFiles = files.service;
      });
  }

  get getCompanyDocumentArray() {
    return this.formInstance.get('companyDocs') as FormArray;
  }

  get getFundingDocumentArray() {
    return this.formInstance.get('serviceDocs') as FormArray;
  }

  uploadCompanyDocument(fileItem: any) {
    this.selectedUploadFile = fileItem;
    let fileInput = this.uploadFileItem.find(
      (x: ElementRef<HTMLInputElement>) => x.nativeElement.id == fileItem.docId
    );
    fileInput.nativeElement.click();
  }

  async onUploadCompanyFileChange(e: Event, idx: number) {
    let file = (e.currentTarget as HTMLInputElement).files[0];
    let { loanType, prodType, serviceId, regNo } = this.formInstance
      .get('fundInfo')
      .getRawValue();
    console.log(file);
    if (this.getFileExtension(file.name) !== this.selectedUploadFile.fileExtension) {
      this.getAlertToaster().showToastWarn(
        '',
        `file extension is not allowed, please select file in ${this.selectedUploadFile.fileExtension} extension`
      );
    } else {
      let filebase64 = await ImageUtil.convertBlobToBase64(file);
      console.log(filebase64);

      this.fundService
        .uploadDocumentFiles(
          this.selectedUploadFile.docId,
          filebase64,
          'application/pdf',
          file.name,
          regNo,
          this.selectedUploadFile.notes,
          null,
          serviceId
        )
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          console.log(data);
          if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.getAlertToaster().showToastSuccess('', 'file uploaded succes');
          } else {
            data.messages.forEach((ele) => {
              this.getAlertToaster().showToastError('', ele, true, 2000);
            });
          }
        });
    }
  }

  deleteCompanyDocument(item: any) {
    let trans = Object.values(
      this.getTranslation().instant([
        `${this.commonMessages}CONFIRM-DELETE-TEXT`,
        `${this.commonMessages}YES-TEXT`,
        `${this.commonMessages}NO-TEXT`,
      ])
    ) as string[];
    this.confirmationService.confirm({
      // target: e.target,
      message: trans[0],
      acceptLabel: trans[1],
      accept: () => {
        this.deleteDocument(this.selectedUploadFile);
      },
      rejectLabel: trans[2],
      rejectButtonStyleClass: 'p-button-danger',
    });
  }

  uploadServiceDocument(fileItem: any) {
    this.selectedUploadFile = fileItem;
    let fileInput = this.uploadFileItem.find(
      (x: ElementRef<HTMLInputElement>) => x.nativeElement.id == fileItem.docId
    );
    fileInput.nativeElement.click();
  }

  deleteDocument(file: any) {
    let { orgId } = this.formInstance.get('fundInfo').getRawValue();
    this.fundService
      .deleteDocumentFile({
        custno: file.custno,
        docId: file.docId,
        docPath: file.docPath,
        docType: file.docType,
        orgId: orgId,
        idNo: file.id_number,
        serviceId: file.serviceId,
      })
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.getAlertToaster().showToastSuccess(
            '',
            this.Locz(`${this.commonMessages}DELETE-TEXT`)
          );
          this.getRequiredStepDocuments();
        } else {
          this.getAlertToaster().showToastError(
            '',
            this.Locz(`${this.commonMessages}DELETE-ERROR-TEXT`)
          );
        }
      });
  }

  downloadServiceDocument(file: any) {
    this.fundService
      .downloadDocumentFiles(file.docPath)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.getAlertToaster().showToastSuccess('', 'File Downloaded succefully');
          this.saveFileAs(
            ImageUtil.base64ToBlob(data.result, 'application/pdf'),
            'file.pdf'
          );
        }
      });
  }

  getFileExtension(fileName: string) {
    const fileExtension = fileName.substring(fileName.indexOf('.') + 1);
    return fileExtension;
  }

  getFileSize(fileSize: number) {
    return fileSize * 1024 * 1024;
  }

  save() {}
    getLocalizedDocName() {
  return this.currentLanguage === 'ar' ? 'docNameAr' : 'docNameEn';
}
}
