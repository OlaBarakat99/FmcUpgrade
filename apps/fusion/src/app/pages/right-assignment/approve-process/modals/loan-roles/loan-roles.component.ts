import { Component, Injector, OnInit } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { OffloadingService } from '@microSharedLib/services/offloading.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';

@Component({
    selector: 'micro-finance-loan-roles',
    templateUrl: './loan-roles.component.html',
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class LoanRolesComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'INSERT';
  stageRolesList: any;
  currentWfCode: any = null;
  currentStageId: any = null;
  selectedRoles = [];
  currentControl;
  formInstance:FormGroup
  constructor(
    injector: Injector,
    private dialogRef: DynamicDialogRef,
    private dialogConfig: DynamicDialogConfig,
    private offloadingService: OffloadingService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.OFFLOADING-APPROVE-PROCESS.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.offloadingService
      .getAllWfRoles()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.stageRolesList = data.result;
        if (this.getButtonsArray) {
          this.selectedRoles = this.getButtonsArray.value || [];
        }
      });

      this.currentControl = this.dialogConfig.data.parentIndex;
      this.formInstance = this.dialogConfig.data.formInstance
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
  get getButtonsArray() {
    const dataControl = this.formInstance?.get('data') as FormArray;
    if (dataControl && dataControl.at(this.currentControl)) {
      return dataControl?.at(this.currentControl)?.get('roleIds');
    }
    return null;
  }

  saveData() {
    this.getButtonsArray.patchValue(this.selectedRoles)
    this.dialogRef.close({ cancel: false, confirm: true });
  }
}
