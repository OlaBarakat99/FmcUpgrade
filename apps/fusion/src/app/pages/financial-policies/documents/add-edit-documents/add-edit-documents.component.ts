import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormGroup, UntypedFormArray, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { FinancialPoliciesService } from '@microSharedLib/services/financial-policies.service';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { lastValueFrom } from 'rxjs';

@Component({
    selector: 'micro-finance-add-edit-documents',
    templateUrl: './add-edit-documents.component.html',
    styleUrls: ['./add-edit-documents.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class AddEditDocumentsComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'INSERT';
  documentsForm!: FormGroup;
  docTypeList = [];
  userSession!: LoginResponseModel;
  documentsTypeList = [];
  collectTypeList = [];
  collectStepList = [];
  glNoList = [];
  SubglList = [];
  amtTypeList = [];

  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private financialPoliciesService: FinancialPoliciesService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.DECUMENTS-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAllLookups();
    this.getAppLanguage();
    this.createDocumentsForm();
    this.getParamsOnStart();
    await this.getScreenPermissionOnStart();
  }
  getAllLookups() {
    this.lookupService.getAllDocuments().subscribe((data) => {
      this.docTypeList = data.result;
    });
  }
  createDocumentsForm() {
    this.documentsForm = this.getFormBuilder.group({
      nameAr: [null, [Validators.required, CustomValidation.startWithSpace]],
      nameEn: [null, [Validators.required, CustomValidation.startWithSpace]],
      docId: [{ value: null, disabled: true }, []],
      docType: [null, [Validators.required]],
    });
  }

  // getDocumentsDataFormGroup() {
  //   return this.documentsForm.get('documents') as UntypedFormArray;
  // }
  // documentsArrayItem(data?: any) {
  //   if (data) {
  //     return this.getFormBuilder.group({
  //       nameAr: [data.nameAr],
  //       nameEn: [data.nameEn],
  //       docId: [data.docId],
  //       docTypeAr: [data.docTypeAr],
  //       docTypeEn: [data.docTypeEn],
  //     });
  //   } else {
  //     return this.getFormBuilder.group({
  //       nameAr: [null],
  //       nameEn: [null],
  //       docId: [null],
  //       docTypeAr: [null],
  //       docTypeEn: [null],
  //     });
  //   }
  // }
  // adddocumentsDataArrayItem() {
  //   this.getDocumentsDataFormGroup().push(this.documentsArrayItem());
  // }

  // removedocumentsDataArrayItem(idx: number) {
  //   this.getDocumentsDataFormGroup().removeAt(idx);
  // }
  closeDialog() {
    this.getRouter().navigate(['/financial-policies/documents']);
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

  async getParamsOnStart() {
    this.getActivatedRoute()
      .params.pipe(untilDestroyed(this))
      .subscribe(async (data) => {
        if (data && data['id']) {
          let allData = (
            await lastValueFrom(
              this.financialPoliciesService.getOneDocuments(data['type'])
            )
          )?.result;
          allData.forEach((element) => {
            if (element.docId == data['id']) {
              this.populateBasicData(element);
            }
          });
          if (data['mode'] === 'VIEW') {
            this.isEditMode = 'VIEW';
            this.documentsForm.disable({ emitEvent: true });
          } else {
            this.isEditMode = 'UPDATE';
          }
        } else {
          this.isEditMode = 'INSERT';
        }
      });
  }

  populateBasicData(userData: any) {
    let data = {
      nameAr: userData.nameAr,
      nameEn: userData.nameEn,
      docId: userData.docId,
      docType: userData.docType.toString(),
    };
    this.documentsForm.patchValue(data);
    // if (data.length > 0) {
    // this.getDocumentsDataFormGroup().removeAt(0);
    // data.forEach((ele: any, idx: number) => {
    //   this.getDocumentsDataFormGroup().push(
    //     this.getFormBuilder.group({
    //       nameAr: [ele.nameAr],
    //       nameEn: [ele.nameEn],
    //       docId: [ele.docId],
    //       docTypeAr: [ele.docTypeAr],
    //       docTypeEn: [ele.docTypeEn],
    //     })
    //   );
    // });
    // }
  }

  save() {
    if (this.documentsForm.invalid) {
      this.documentsForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae Fill Required Fields');
    } else {
      const documentsData = this.documentsForm.getRawValue();
      this.financialPoliciesService
        .addDocuments(documentsData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.status == FusionHttpStatus.STATUS_EXCEPTION) {
            this.getAlertToaster().showToastError('', data.messages[0]);
          } else if (data.result.P_ERR_CODE > 0) {
            this.getAlertToaster().showToastError('', data.result.P_ERR_MSG);
          } else if (data.status == FusionHttpStatus.STATUS_SUCCESS) {
            this.getAlertToaster().showToastSuccess('', 'Created Successfully');
            this.closeDialog();
          }
        });
    }
  }

  update() {
    if (this.documentsForm.invalid) {
      this.documentsForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const documentsData = this.documentsForm.getRawValue();
      this.financialPoliciesService
        .updateDocuments(documentsData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.status == FusionHttpStatus.STATUS_EXCEPTION) {
            this.getAlertToaster().showToastError('', data.messages[0]);
          } else if (data.result.P_ERR_CODE > 0) {
            this.getAlertToaster().showToastError('', data.result.P_ERR_MSG);
          } else if (data.status == FusionHttpStatus.STATUS_SUCCESS) {
            this.getAlertToaster().showToastSuccess('', 'Created Successfully');
            this.closeDialog();
          }
        });
    }
  }
}
