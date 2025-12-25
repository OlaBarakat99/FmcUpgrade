import { Component, Injector, OnInit } from '@angular/core';
import { FormArray, FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { OffloadingService } from '@microSharedLib/services/offloading.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { lastValueFrom } from 'rxjs';

@Component({
    selector: 'micro-finance-review-docs',
    templateUrl: './review-docs.component.html',
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class ReviewDocsComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  reviewDocsForm: FormGroup;
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'INSERT';
  docTypeList: any[] = [];
  docList: any[] = [];
  currentWfCode: any;
  currentStageId: any;
  currentControl;
  formInstance:FormGroup

  constructor(
    injector: Injector,
    private dialogRef: DynamicDialogRef,
    private lookupService: ApplicationLookupsService,
    private dialogConfig: DynamicDialogConfig,
    private offloadingService: OffloadingService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.OFFLOADING-APPROVE-PROCESS.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.createReviewDocsForm();
    this.lookupService
      .getAllDocuments()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.docTypeList =
          data.result.map((x) => {
            return {
              ...x,
              codeId: parseInt(x.codeId),
            };
          }) ?? [];

          const currValue = this.getButtonsArray.value;
          if (currValue.length) {
            this.getDocArray.clear();
      
            currValue.forEach((ele, i) => {
              this.getDocArray.push(
                this.getFormBuilder.group({
                  docType: [ele.docType],
                  docId: [ele.docId],
                  docList: [[]],
                })
              );
              this.onDocTypeChange(ele.docType, i);
            });
          }
          
      });
      this.formInstance = this.dialogConfig.data.formInstance
    this.currentControl = this.dialogConfig.data.parentIndex;
  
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

  getDataById(data: any) {
    this.getDocArray.clear();
    this.offloadingService
      .getWfStagesDocs(data)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data?.result?.docs.length > 0) {
          data?.result?.docs.forEach((data: any, index) => {
            this.onDocTypeChange(data.docType, index);
            this.getDocArray.push(
              this.getFormBuilder.group({
                docType: [data.docType],
                docId: [data.docId],
                docList: [[]],
              })
            );
          });
        } else {
          this.getDocArray.push(this.docItem());
        }
        // this.reviewDocsForm.get('productsDocsDatas').patchValue(data.result?.docs);
      });
  }

  createReviewDocsForm() {
    this.reviewDocsForm = this.getFormBuilder.group({
      productsDocsDatas: this.getFormBuilder.array([
        this.formBuilder.group({
          docType: [null],
          docId: [null],
          docList: [[]],
        }),
      ]),
    });
  }

  get getDocArray() {
    return this.reviewDocsForm.get('productsDocsDatas') as FormArray;
  }

  addDocItem() {
    if (this.getDocArray.length > 0) {
      if (this.getDocArray.at(this.getDocArray.getRawValue.length - 1).invalid) {
        this.getAlertToaster().showToastWarn('', 'Please fill required fields');
        this.getDocArray.markAllAsTouched();
      } else {
        this.getDocArray.push(this.docItem());
      }
    } else {
      this.getDocArray.push(this.docItem());
    }
  }

  docItem() {
    return this.formBuilder.group({
      docType: [null],
      docId: [null],
      docList: [[]],
    });
  }

  removeDocItem(idx: number) {
    this.getDocArray.removeAt(idx);
  }

  clearDataArrayItem() {
    this.getDocArray.removeAt(0);
    this.getDocArray.push(this.docItem());
  }

  closeDialog() {
    this.dialogRef.close({ cancel: true, confirm: false });
  }

  async onDocTypeChange(e: any, idx: number) {
    let docId = e.value ? e.value : e;
    if (docId) {
      let res = (await lastValueFrom(this.lookupService.getDocumentsSubtype(docId)))
        .result;
      this.docList = res ?? [];
      this.getDocArray
        .at(idx)
        .get('docList')
        .setValue(res ?? []);
    }
  }
  get getButtonsArray() {
    const dataControl = this.formInstance?.get('data') as FormArray;
    if (dataControl && dataControl.at(this.currentControl)) {
      return dataControl?.at(this.currentControl)?.get('docs');
    }
    return null;
  }
  save() {
    if (this.getDocArray.invalid) {
      this.getAlertToaster().showToastWarn('', 'complete all doc required field');
      this.getDocArray.markAllAsTouched();
    } else {
      let obj = this.getDocArray.getRawValue().map((x) => {
        return {
          docId: x.docId,
          docType: x.docType,
        };
      });
      this.getButtonsArray.patchValue(obj)
      this.dialogRef.close({ cancel: false, confirm: true });
    }
  }
}
