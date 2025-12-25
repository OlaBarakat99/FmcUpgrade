import { Component, Injector, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';

@Component({
    selector: 'micro-finance-review-modal',
    templateUrl: './review-modal.component.html',
    styleUrls: ['./review-modal.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class ReviewModalComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  formInstance: FormGroup;
  reviewCountModel: number = 1;
  approveCountModel: number = 1;
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'INSERT';
 
  constructor(
    injector: Injector,
    private dialogRef: DynamicDialogRef,
    private dialogConfig: DynamicDialogConfig
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.WORKFLOW-SETUP-ADD-EDIT.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.formInstance = this.dialogConfig.data.formInstance;
    this.isEditMode=this.dialogConfig.data.isEditMode
    if(this.dialogConfig.data.approveCount && this.dialogConfig.data.reviewCount){

      this.approveCountModel = this.dialogConfig.data.approveCount ?? 1;
      this.reviewCountModel = this.dialogConfig.data.reviewCount ?? 1;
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

  closeDialog() {
    this.dialogRef.close({ cancel: true, confirm: false });
  }

  saveData() {
    this.dialogRef.close({
      cancel: false,
      confirm: true,
      data: { reviewCount: this.reviewCountModel, approveCount: this.approveCountModel },
    });
  }
}
