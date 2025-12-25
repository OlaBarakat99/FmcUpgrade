import {
  ChangeDetectorRef,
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
import { FormGroup } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { ApplicationSettingsService } from '@microSharedLib/services/application-settings.service';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { RejectionReasonsService } from '@microSharedLib/services/rejection-reasons.service';
import { ImageUtil } from '@microSharedLib/shared/utils/ImageUtil';
import { Utils } from '@microSharedLib/shared/utils/Util';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { BehaviorSubject, lastValueFrom } from 'rxjs';

@Component({
    selector: 'micro-finance-fund-personal-documents',
    templateUrl: './fund-personal-documents.component.html',
    styleUrls: ['./fund-personal-documents.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FundPersonalDocumentsComponent extends FusionBase implements OnInit {
  @ViewChild('uploadMenu') uploadMenu: Menu;
  @ViewChildren('uploadFileItem') uploadFileItem: QueryList<ElementRef<HTMLInputElement>>;
  uploadOptions!: MenuItem[];
  currentLanguage: string = '';
  activeIndex: number = 0;
  @Input('formInstance') formInstance: FormGroup;
  @Input('isEditMode') isEditMode: 'INSERT' | 'UPDATE';
  @Input('buttonTabRoles') buttonTabRoles!: any;
  @Input('updateObj') updateObj!: any;
  @Input('currGuarName') currGuarName: string = '';
  selectedIndex!: any;
  selectedUploadFile: any = null;
  allFiles = {
    customers: [],
    organization: [],
    guarantors: [],
    service: [],
    iscoreDocs: [],
  };
  private loadingSubject = new BehaviorSubject<boolean>(false);
  loading$ = this.loadingSubject.asObservable();
  constructor(
    injector: Injector,
    private fundService: FundingRequestService,
    private lookupService: ApplicationLookupsService,
    private cdr: ChangeDetectorRef,
    public rejectionReasonsService: RejectionReasonsService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUNDING-PERSONAL-REQUEST.MESSAGES.';
  }
  async ngOnChanges(changes: SimpleChanges) {
    if (changes['currGuarName'] && changes['currGuarName'].previousValue) {
      const prev = changes['currGuarName'].previousValue;
      const curr = changes['currGuarName'].currentValue;
      // Check if a specific property (e.g., 'name') has changed
      if (prev !== curr) {
        await this.getRequiredStepDocuments();
      }
    }
  }
  async ngOnInit(): Promise<void> {
    this.getAppLanguage();
    this.buildRequestOrderMenu();
    this.getLookupOnStart();
    await this.getRequiredStepDocuments();
  }

  updateDocEnabled(data: any, docId: number, newDocEnabledValue: string): void {
    // Helper function to find and update docEnabled for a document with the given docId in an array
    const updateDocInArray = (array: Array<any>) => {
      const document = array.find((doc) => doc.docId == docId);
      if (document) {
        document.docEnabled = newDocEnabledValue;
      }
    };
    // Update each section (service, organization, customers, guarantors, iscoreDocs)
    updateDocInArray(data.service);
    updateDocInArray(data.organization);
    updateDocInArray(data.customers);
    updateDocInArray(data.guarantors);
    updateDocInArray(data.iscoreDocs);
  }
  updateAllDocEnabled(data: any): void {
    // Helper function to find and update docEnabled for a document with the given docId in an array
    const updateDocInArray = (array: Array<any>) => {
      array.forEach((res) => {
        res.docEnabled = false;
      });
    };
    // Update each section (service, organization, customers, guarantors, iscoreDocs)
    updateDocInArray(data.service);
    updateDocInArray(data.organization);
    updateDocInArray(data.customers);
    updateDocInArray(data.guarantors);
    updateDocInArray(data.iscoreDocs);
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

  async getRequiredStepDocuments() {
    this.loadingSubject.next(true);
    let { loanType, prodType, serviceId } = this.formInstance
      .get('fundInfo')
      .getRawValue();

    let files =
      (
        await lastValueFrom(
          this.fundService.getPersonalStageDocument(
            serviceId,
            loanType,
            prodType,
            this.formInstance.get('currentStepId').value
          )
        )
      ).result ?? [];

    this.allFiles = files;
    this.loadingSubject.next(false);
    if (this.rejectionReasonsService.pervState === 'REFUSED') {
      this.updateAllDocEnabled(this.allFiles);
      const docsRejection = this.rejectionReasonsService.getDocsRejection();
      docsRejection.forEach((ele) => {
        this.updateDocEnabled(this.allFiles, ele, 'Y');
      });
    }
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
        command: () => {},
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
  getFormattedDateTime(): string {
    const now = new Date();

    const formatNumber = (n: number) => n.toString().padStart(2, '0');

    const day = formatNumber(now.getDate());
    const month = formatNumber(now.getMonth() + 1); // Months are zero-based in JavaScript
    const year = now.getFullYear();

    const hours = formatNumber(now.getHours());
    const minutes = formatNumber(now.getMinutes());
    const seconds = formatNumber(now.getSeconds());

    return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
  }

  async onUploadCompanyFileChange(e: Event, idx: number, fileInfo: any) {
    const { id_number: idNo, custno, docId, docType } = fileInfo;
    let file = (e.currentTarget as HTMLInputElement).files[0];
    let { serviceId, orgId, ticketId } = this.formInstance.get('fundInfo').getRawValue();

    if (file.type !== 'application/pdf') {
      this.getAlertToaster().showToastWarn('', 'برجاء تحميل ملف pdf');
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
    let filebase64 = await ImageUtil.convertBlobToBase64(file);
    let fileNameNoExtension = file.name.substring(0, file.name.lastIndexOf('.'));
    const uploadDate = this.getFormattedDateTime();
    this.fundService
      .uploadDocumentFiles(
        docId,
        filebase64,
        'application/pdf',
        fileNameNoExtension,
        idNo,
        this.selectedUploadFile.notes,
        orgId,
        serviceId,
        ticketId,
        uploadDate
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

  downloadServiceDocument(file: any) {
    this.fundService
      .downloadDocumentFiles(file.docPath)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.getAlertToaster().showToastSuccess('', 'File Downloaded succefully');
          file.downloaded = true;
          this.cdr.detectChanges();
          this.saveFileAs(
            ImageUtil.base64ToBlob(data.result, 'application/pdf'),
            'file.pdf'
          );
        }
      });
  }

  deleteDocument(file: any) {
    let { orgId, serviceId } = this.formInstance.get('fundInfo').getRawValue();
    this.fundService
      .deleteDocumentFile({
        custno: file.custno,
        docId: file.docId,
        docPath: file.docPath,
        docType: file.docType,
        orgId: orgId,
        idNo: file.id_number,
        serviceId: serviceId,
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
}
