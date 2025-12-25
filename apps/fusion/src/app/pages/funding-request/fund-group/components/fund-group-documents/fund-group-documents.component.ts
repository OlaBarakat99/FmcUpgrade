import {
  Component,
  ElementRef,
  Injector,
  Input,
  OnChanges,
  OnInit,
  QueryList,
  ViewChild,
  ViewChildren,
} from '@angular/core';
import { FormGroup } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { ImageUtil } from '@microSharedLib/shared/utils/ImageUtil';
import { Utils } from '@microSharedLib/shared/utils/Util';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';

@Component({
    selector: 'micro-finance-fund-group-documents',
    templateUrl: './fund-group-documents.component.html',
    styleUrls: ['./fund-group-documents.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FundGroupDocumentsComponent extends FusionBase implements OnInit, OnChanges {
  @ViewChild('uploadMenu') uploadMenu: Menu;
  @ViewChildren('uploadFileItem') uploadFileItem: QueryList<ElementRef<HTMLInputElement>>;
  uploadOptions!: MenuItem[];
  currentLanguage: string = '';
  activeIndex: number = 0;
  @Input('formInstance') formInstance: FormGroup;
  @Input('isEditMode') isEditMode: 'INSERT' | 'UPDATE';
  @Input('buttonTabRoles') buttonTabRoles!: any;

  selectedIndex!: any;
  selectedUploadFile: any = null;

  customerFiles: any = [];
  serviceFiles: any = [];

  constructor(injector: Injector, private fundService: FundingRequestService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUNDING-PERSONAL-REQUEST.MESSAGES.';
  }

  ngOnChanges(): void {
    if (this.isEditMode === 'UPDATE') {
      this.getRequiredStepDocuments();
    }
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.buildRequestOrderMenu();
    this.getLookupOnStart();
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
    let { loanType, prodType, groupId } = this.formInstance.get('fundInfo').getRawValue();
    this.fundService
      .getGroupLendingStageDocument(
        groupId,
        loanType,
        prodType,
        this.formInstance.get('currentStepId').value
      )
      .subscribe((data) => {
        let files = data.result;
        this.customerFiles = files.grouplending;
        this.serviceFiles = files.service;
      });
  }

  getLookupOnStart() {
    this.getAllStageDocsFile();
  }

  async getAllStageDocsFile() {
    try {
    } catch (error) {
      this.getAlertToaster().showToastError('', 'Cannot get file');
    }
  }

  async buildRequestOrderMenu() {
    this.uploadOptions = [
      {
        id: 'DOC-UPLOAD-ITEM',
        label: '',
        icon: 'pi pi-upload mx-2',
        command: () => {},
      },
      {
        id: 'DOC-DOWNLOAD-ITEM',
        label: '',
        icon: 'pi pi-download mx-2',
        command: () => {
          this.downloadDocument();
        },
      },
      {
        id: 'DOC-REMOVE-ITEM',
        label: '',
        icon: 'pi pi-trash mx-2',
        command: () => {},
      },
    ];
  }

  translateHeaderMenuItems(
    childeren: MenuItem[],
    outItem: any,
    translationPrefix = this.commonMessages
  ) {
    for (let item of childeren) {
      if (item.separator) continue;
      item.label = this.getTranslation().instant(`${translationPrefix}${item.id}`);
      if (item.items) {
        this.translateHeaderMenuItems(item.items, outItem);
      }
    }
    outItem = [...childeren];
  }

  onActiveIndexChange(e: number) {
    this.activeIndex = e;
  }

  async onUploadCompanyFileChange(e: Event, idx: number, fileInfo: any) {
    const { id_number: idNo, custno, docId, docType } = fileInfo;
    let file = (e.currentTarget as HTMLInputElement).files[0];
    console.log(this.formInstance.get('fundInfo').getRawValue());

    let { groupId, orgId } = this.formInstance.get('fundInfo').getRawValue();
    if (file) {
      if (Utils.getFileExtension(file.name) !== this.selectedUploadFile.fileExtension) {
        this.getAlertToaster().showToastWarn(
          '',
          `file extension is not allowed, please select file in ${this.selectedUploadFile.fileExtension} extension`
        );
      } else {
        let filebase64 = await ImageUtil.convertBlobToBase64(file);
        let fileNameNoExtension = file.name.substring(0, file.name.lastIndexOf('.'));

        this.fundService
          .uploadGroupDocumentFiles(
            docId,
            filebase64,
            'application/pdf',
            fileNameNoExtension,
            idNo,
            this.selectedUploadFile.notes,
            orgId,
            groupId
          )
          .pipe(untilDestroyed(this))
          .subscribe((data) => {
            if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
              this.getAlertToaster().showToastSuccess('', 'file uploaded succes');
              this.getRequiredStepDocuments();
            } else {
              data.messages.forEach((ele) => {
                this.getAlertToaster().showToastError('', ele, false);
              });
            }
          });
      }
    }
  }

  onUploadFileChange(e: Event) {}

  uploadServiceDocument(fileItem: any) {
    this.selectedUploadFile = fileItem;
    let fileInput = this.uploadFileItem.find(
      (x: ElementRef<HTMLInputElement>) => x.nativeElement.id == fileItem.docId
    );
    fileInput.nativeElement.click();
  }

  deleteServiceDocument(item: any) {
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
        this.deleteDocument(item);
      },
      rejectLabel: trans[2],
      rejectButtonStyleClass: 'p-button-danger',
    });
  }

  downloadDocument() {}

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

  deleteDocument(file: any) {
    let { orgId, groupId } = this.formInstance.get('fundInfo').getRawValue();
    this.fundService
      .deleteGroupDocumentFile({
        custno: file.custno,
        docId: file.docId,
        docPath: file.docPath,
        docType: file.docType,
        orgId: orgId,
        idNo: file.id_number,
        groupId: groupId,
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

  save() {}
  getLocalizedDocName() {
  return this.currentLanguage === 'ar' ? 'docNameAr' : 'docNameEn';
}

}
