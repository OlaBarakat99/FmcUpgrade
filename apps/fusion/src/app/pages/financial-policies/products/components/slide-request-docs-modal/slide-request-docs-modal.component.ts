import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormArray, FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { lastValueFrom } from 'rxjs';

@Component({
    selector: 'micro-finance-slide-request-docs-modal',
    templateUrl: './slide-request-docs-modal.component.html',
    styleUrls: ['./slide-request-docs-modal.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class SlideRequestDocsModalComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  formInstance: FormGroup;
  isEditMode: 'INSERT' | 'UPDATE' = 'INSERT';

  docTypeList: any[] = [];
  docList: any[] = [];
  workflowStage: any[] = [];
  slideObject!: any;
  constructor(
    injector: Injector,
    private dialogRef: DynamicDialogRef,
    private dialogConfig: DynamicDialogConfig,
    private lookupService: ApplicationLookupsService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.PROD-FINANCING-SLIDES.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.getLookupOnStart();
    if (this.dialogConfig.data) {
      this.formInstance = this.dialogConfig.data.formInstance;
      this.docTypeList = this.dialogConfig.data.docTypeList;
      // this.workflowStage = this.dialogConfig.data.workflowStage;
      this.slideObject = this.dialogConfig.data.slideObject;
      let wfCode = this.dialogConfig.data.formInstance.get('wfCode').value;
      this.getWorkFlowStagesByWorkFlowCode(wfCode);
    } else {
    }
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

  getLookupOnStart() {
    this.lookupService
      .getAllDocumentsSubtype()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.docList = data.result ?? [];
      });
  }

  getWorkFlowStagesByWorkFlowCode(wfCode: any) {
    this.lookupService
      .getAllReviewStageById(wfCode)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.workflowStage =
          data.result.map((ele) => {
            return {
              ...ele,
              stageId: ele.stageId.toString(),
            };
          }) ?? [];
      });
  }

  get getDocArray() {
    return this.formInstance.get('productsDocsDatas') as FormArray;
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
      docType: [null, [Validators.required]],
      docId: [null, [Validators.required]],
      fileExtension: ['pdf'],
      visibleStages: [null, [Validators.required]],
      enabledStages: [null, [Validators.required]],
      requiredFlag: ['N'],
      docList: [[]],
    });
  }

  removeDocItem(idx: number) {
    this.getDocArray.removeAt(idx);
  }

  closeDialog() {
    this.dialogRef.close({ cancel: true, confirm: false });
  }

  async onDocTypeChange(e: any, idx: number) {
    let docId = e.value ? e.value : e;
    if (docId) {
      this.getDocArray.at(idx).get('docId').enable();
      let res = (await lastValueFrom(this.lookupService.getDocumentsSubtype(docId)))
        .result;
      this.docList = res ?? [];
      this.getDocArray
        .at(idx)
        .get('docList')
        .setValue(res ?? []);
    }
  }

  save() {
    if (this.getDocArray.invalid) {
      this.getAlertToaster().showToastWarn('', 'complete all doc required field');
      this.getDocArray.markAllAsTouched();
    } else {
      this.dialogRef.close({ cancel: false, confirm: true });
    }
  }
}
