import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormGroup, UntypedFormArray, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';

import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { lastValueFrom } from 'rxjs';
@Component({
    selector: 'micro-finance-add-edit-roles',
    templateUrl: './add-edit-roles.component.html',
    styleUrls: ['./add-edit-roles.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class AddEditRolesComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'INSERT';
  editObject: any = {};
  rolesForm!: FormGroup;
  userSession!: LoginResponseModel;
  reportsList = [];
  pagesList = [];
  pageFunctionsObjTree: { [key: string]: any[] } = {};

  constructor(injector: Injector, private lookupService: ApplicationLookupsService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.ROLES-ADD-EDIT-PAGE.MESSAGES.';
  }

  ngOnInit() {
    this.getAllLookups();
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.createRolesForm();
    this.getParamsOnStart();
    this.getScreenPermissionOnStart();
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
          let allData = (await lastValueFrom(this.lookupService.getOneRoles(data['id'])))
            ?.result;
          let roleData = allData;
          this.populateBasicData(roleData);
          if (data['mode']) {
            this.isEditMode = 'VIEW';
            this.rolesForm.disable({ emitEvent: true });
          } else {
            this.isEditMode = 'UPDATE';
          }
        } else {
          this.isEditMode = 'INSERT';
        }
      });
  }
  async getPageFunctions(value: any, idx: any) {
    const pageId = value;
    let allData = await lastValueFrom(this.lookupService.getPagesFunctions(pageId));
    this.pageFunctionsObjTree[idx] = allData.result;
  }
  populateBasicData(roleData: any) {
    if (roleData) {
      if (roleData.adminPagesRoles.length > 0) {
        this.getPagesDataArray().removeAt(0);
        roleData.adminPagesRoles.forEach((ele: any, i: any) => {
          this.getPageFunctions(ele.pageId, i);
          this.getPagesDataArray().push(
            this.getFormBuilder.group({
              pageId: [ele.pageId, [Validators.required]],
              functionId: [ele.functionId,[Validators.required]],
              roleId: [ele.roleId],
            })
          );
        });
      }
      let a = roleData.reportsRoles.map((x: any) => {
        return x.repCode;
      });
      this.rolesForm.get('repCode')?.patchValue(a);
      this.rolesForm.get('adminDomain')?.patchValue(roleData.admin_DomainsEntity[0]);
      this.rolesForm.get('codeId')?.patchValue(roleData.admin_DomainsEntity[0].codeId);
      this.rolesForm.get('adminDomain').get('codeId').disable();
    }
  }

  createRolesForm() {
    this.rolesForm = this.getFormBuilder.group({
      adminDomain: this.getFormBuilder.group({
        catId: [''],
        codeId: [{ value: null, disabled: true }],
        nameAr: ['', [Validators.required, CustomValidation.startWithSpace,CustomValidation.isArabicOnly,CustomValidation.startWithSpecialCharacter]],
        nameEn: ['',[Validators.required,CustomValidation.startWithSpace,CustomValidation.isEnglishOnly,CustomValidation.startWithSpecialCharacter]],
        notes: ['',[CustomValidation.startWithSpecialCharacter,CustomValidation.startWithSpace]],
      }),
      codeId: [null],
      pagesRoles: this.getFormBuilder.array([
        this.getFormBuilder.group({
          pageId: [null, [Validators.required]],
          functionId: [null, [Validators.required]],
          roleId: [null],
        }),
      ]),
      repCode: [[]],
    });
  }

  closeDialog() {
    this.getRouter().navigate(['/lookups/roles'], { replaceUrl: true });
  }

  getAllLookups() {
    //get pages lookup
    this.lookupService
      .getAllPagesLookup()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.pagesList = data.result;
      });
    //get pages lookup

    //get reports lookup
    this.lookupService
      .getAllReportsLookup()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.reportsList = data.result;
      });
    //get reports lookup
  }

  save() {
    if (this.rolesForm.invalid) {
      this.rolesForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae Fill Required Fields');
    } else {
      const roleData = this.rolesForm.getRawValue();
      let roleId = roleData.adminDomain.codeId;
      console.log(this.rolesForm.value);

      // if (
      //   (roleData.pagesRoles.length > 0 || roleData.pagesRoles) &&
      //   roleData.pagesRoles[0].pageId
      // ) {
      // roleData.pagesRoles.forEach((element: any) => {
      //   element.roleId = roleId;
      //   element.addRole == true ? (element.addRole = 'Y') : (element.addRole = 'N');
      //   element.copyRole == true ? (element.copyRole = 'Y') : (element.copyRole = 'N');
      //   element.deleteRole == true
      //     ? (element.deleteRole = 'Y')
      //     : (element.deleteRole = 'N');
      //   element.editRole == true ? (element.editRole = 'Y') : (element.editRole = 'N');
      //   element.extractRole == true
      //     ? (element.extractRole = 'Y')
      //     : (element.extractRole = 'N');
      //   element.helpRole == true ? (element.helpRole = 'Y') : (element.helpRole = 'N');
      //   element.viewRole == true ? (element.viewRole = 'Y') : (element.viewRole = 'N');
      // });
      // }
      roleData.codeId = roleData.adminDomain.codeId;
      delete roleData.adminDomain.codeId;
      delete roleData.adminDomain.catId;

      this.lookupService
        .createRole(roleData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.status == FusionHttpStatus.STATUS_EXCEPTION) {
            this.getAlertToaster().showToastError('', data.messages[0]);
          } else if (data.result.P_ERR_CODE > 0) {
            this.getAlertToaster().showToastError('', data.result.P_ERR_MSG);
          } else if (data.status == FusionHttpStatus.STATUS_SUCCESS) {
            this.getAlertToaster().showToastSuccess('', 'New Role Created Successfully');
            this.closeDialog();
          }
        });
    }
  }

  update() {
    if (this.rolesForm.invalid) {
      this.rolesForm.markAllAsTouched();
      console.log(this.rolesForm.getRawValue());
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const roleData = this.rolesForm.getRawValue();

      // roleData.pagesRoles.forEach((element: any) => {
      //   element.addRole == true ? (element.addRole = 'Y') : (element.addRole = 'N');
      //   element.copyRole == true ? (element.copyRole = 'Y') : (element.copyRole = 'N');
      //   element.deleteRole == true
      //     ? (element.deleteRole = 'Y')
      //     : (element.deleteRole = 'N');
      //   element.editRole == true ? (element.editRole = 'Y') : (element.editRole = 'N');
      //   element.extractRole == true
      //     ? (element.extractRole = 'Y')
      //     : (element.extractRole = 'N');
      //   element.helpRole == true ? (element.helpRole = 'Y') : (element.helpRole = 'N');
      //   element.viewRole == true ? (element.viewRole = 'Y') : (element.viewRole = 'N');
      // });
      roleData.codeId = roleData.adminDomain.codeId;
      this.rolesForm;
      this.lookupService
        .updateRole(roleData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.status == FusionHttpStatus.STATUS_EXCEPTION) {
            this.getAlertToaster().showToastError('', data.messages[0]);
          } else if (data.result.P_ERR_CODE > 0) {
            this.getAlertToaster().showToastError('', data.result.P_ERR_MSG);
          } else if (data.status == FusionHttpStatus.STATUS_SUCCESS) {
            this.getAlertToaster().showToastSuccess('', 'role updated well');
            this.closeDialog();
          }
        });
    }
  }

  pagesArrayItem(data?: any) {
    if (data) {
      return this.getFormBuilder.group({
        addRole: [data.addRole],
        copyRole: [data.copyRole],
        deleteRole: [data.deleteRole],
        editRole: [data.editRole],
        extractRole: [data.extractRole],
        helpRole: [data.helpRole],
        pageId: [data.pageId,[Validators.required]],
        functionId: [data.functionId,[Validators.required]],
        roleId: [data.roleId],
        viewRole: [data.viewRole],
      });
    } else {
      return this.getFormBuilder.group({
        addRole: [null],
        copyRole: [null],
        deleteRole: [null],
        editRole: [null],
        extractRole: [null],
        helpRole: [null],
        pageId: [null,[Validators.required]],
        functionId: [null,[Validators.required]],
        roleId: [null],
        viewRole: [null],
      });
    }
  }

  getPagesDataArray() {
    return this.rolesForm.get('pagesRoles') as UntypedFormArray;
  }

  addPagesDataArrayItem() {
    this.getPagesDataArray().push(this.pagesArrayItem());
  }

  removeBasicDataArrayItem(idx: number) {
    this.getPagesDataArray().removeAt(idx);
    this.pageFunctionsObjTree = Object.keys(this.pageFunctionsObjTree)
      .filter((key) => parseInt(key, 10) !== idx)
      .reduce((acc, key, newIndex) => {
        acc[newIndex] = this.pageFunctionsObjTree[key];
        return acc;
      }, {});
  }
}
