import { Component, Injector, OnInit } from '@angular/core';
import { FormArray, FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { forkJoin } from 'rxjs';

@Component({
    selector: 'micro-finance-permission-modal',
    templateUrl: './permission-modal.component.html',
    styleUrls: ['./permission-modal.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class PermissionModalComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  formInstance!: FormGroup;
  originalPermissionList: any[] = [];
  permissionList: any[] = [];
  requestQithdrawScopeList: any[] = [];
  parentIndex!: number;
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'INSERT';

  constructor(
    injector: Injector,
    private dialogRef: DynamicDialogRef,
    private dialogConfig: DynamicDialogConfig,
    private lookupService: ApplicationLookupsService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.WORKFLOW-SETUP-ADD-EDIT.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.getLookupOnStart();
    this.formInstance = this.dialogConfig.data.formInstance;
    this.parentIndex = this.dialogConfig.data.parentIndex;
    this.isEditMode = this.dialogConfig.data.isEditMode;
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
    forkJoin([
      this.lookupService.getAllPermissions(),
      this.lookupService.getWithdrawScope(),
    ])
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.permissionList = data[0].result.map((ele) => ({ ...ele, disabled: false }));
        this.originalPermissionList = data[0].result.map((ele) => ({
          ...ele,
          disabled: false,
        }));
        this.requestQithdrawScopeList = data[1].result;

        let rolesList = this.getPermissionArray.getRawValue().map((ele) => ele.roleId);
        console.log(rolesList);
        this.permissionList = this.originalPermissionList.map((role) => {
          if (rolesList.includes(role.codeId)) {
            return { ...role, disabled: true };
          } else {
            return { ...role, disabled: false };
          }
        });
      });
  }

  get getPermissionArray() {
    return (this.formInstance.get('wfStagesRows') as FormArray)
      .at(this.parentIndex)
      .get('wfStagesEntity.wfStagesRolesEntities') as FormArray;
  }

  onPermissionChange(e: any) {
    let permId = e.value;
    let rolesList = this.getPermissionArray.getRawValue().map((ele) => ele.roleId);
    console.log(rolesList);
    this.permissionList = this.originalPermissionList.map((role) => {
      if (rolesList.includes(role.codeId)) {
        return { ...role, disabled: true };
      } else {
        return { ...role, disabled: false };
      }
    });
  }

  addRoleItem() {
    let rolesList = this.getPermissionArray.getRawValue().map((ele) => ele.roleId);
    console.log(rolesList);
    this.permissionList = this.originalPermissionList.map((role) => {
      if (rolesList.includes(role.codeId)) {
        return { ...role, disabled: true };
      } else {
        return { ...role, disabled: false };
      }
    });
    if (this.getPermissionArray.length === 0)
      this.getPermissionArray.push(this.roleItem());
    if (this.getPermissionArray.at(this.getPermissionArray.length - 1).invalid) {
      this.getPermissionArray.at(this.getPermissionArray.length - 1).markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Please fill required row data');
    } else {
      this.getPermissionArray.push(this.roleItem());
    }
  }

  roleItem() {
    return this.getFormBuilder.group({
      maxNoOfTkts: [999, [Validators.required]],
      maxTimePinding: [999, [Validators.required]],
      reviewRegion: [null, [Validators.required]],
      roleId: [null, [Validators.required]],
    });
  }

  removeRoleItem(idx: number) {
    this.getPermissionArray.removeAt(idx);
    let rolesList = this.getPermissionArray.getRawValue().map((ele) => ele.roleId);
    console.log(rolesList);
    this.permissionList = this.originalPermissionList.filter((role) => {
      if (rolesList.includes(role.codeId)) {
        return { ...role, disabled: true };
      } else {
        return { ...role, disabled: false };
      }
    });
  }

  get getWfStageRowsArray() {
    return this.formInstance.get('wfStagesRows') as FormArray;
  }

  closeDialog() {
    this.dialogRef.close({ cancel: true, confirm: false });
  }

  savePermission() {
    console.log('all data');
    console.log(this.formInstance.getRawValue());
    console.log(this.getPermissionArray.getRawValue());
    this.dialogRef.close({ cancel: false, confirm: true });
  }
}
