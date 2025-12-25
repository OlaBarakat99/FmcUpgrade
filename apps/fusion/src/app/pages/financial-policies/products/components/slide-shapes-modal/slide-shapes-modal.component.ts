import { Component, Injector, OnInit } from '@angular/core';
import { FormArray, FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';

@Component({
    selector: 'micro-finance-slide-shapes-modal',
    templateUrl: './slide-shapes-modal.component.html',
    styleUrls: ['./slide-shapes-modal.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class SlideShapesModalComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  formInstance: FormGroup;
  isEditMode: 'INSERT' | 'UPDATE' = 'INSERT';
  reviewStepList: any[] = [];
  reportsRolesList: any[] = [];
  constructor(
    injector: Injector,
    private dialogRef: DynamicDialogRef,
    private dialogConfig: DynamicDialogConfig
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.PROD-FINANCING-SLIDES.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.reviewStepList = this.dialogConfig.data.reviewStepList;
    this.reportsRolesList = this.dialogConfig.data.reportsRolesList;
    this.formInstance = this.dialogConfig.data.formInstance;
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

  get getShapeArray() {
    return this.formInstance.get('productTmpReportsEntities') as FormArray;
  }

  addShpeItem() {
    if (this.getShapeArray.length > 0) {
      if (this.getShapeArray.at(this.getShapeArray.value.length - 1).invalid) {
        this.getAlertToaster().showToastWarn('', 'Please fill required fields');
        this.getShapeArray.markAllAsTouched();
      } else {
        this.getShapeArray.push(this.shapeItem());
      }
    } else {
      this.getShapeArray.push(this.shapeItem());
    }
  }

  copyItem(item) {
    if (this.getShapeArray.length > 0) {
      if (this.getShapeArray.at(this.getShapeArray.value.length - 1).invalid) {
        this.getAlertToaster().showToastWarn('', 'Please fill required fields');
        this.getShapeArray.markAllAsTouched();
      } else {
        this.getShapeArray.push(
          this.formBuilder.group({
            repCodes: [item.value.repCodes, [Validators.required]],
            stageId: [item.value.stageId, [Validators.required]],
            wfCode: [item.value.wfCode, [Validators.required]],
          })
        );
      }
    } else {
      this.getShapeArray.push(
        this.formBuilder.group({
          repCodes: [item.value.repCodes, [Validators.required]],
          stageId: [item.value.stageId, [Validators.required]],
          wfCode: [item.value.wfCode, [Validators.required]],
        })
      );
    }
  }

  shapeItem() {
    return this.formBuilder.group({
      repCodes: [null, [Validators.required]],
      stageId: [null, [Validators.required]],
      wfCode: [this.formInstance.get('wfCode').value, [Validators.required]],
    });
  }

  removeShapeItem(idx: number) {
    this.getShapeArray.removeAt(idx);
  }

  closeDialog() {
    this.dialogRef.close({ cancel: true, confirm: false });
  }

  save() {
    if (this.getShapeArray.valid) {
      this.dialogRef.close({ cancel: false, confirm: true });
    }
  }
}
