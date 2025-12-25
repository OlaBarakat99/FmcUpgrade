import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormGroup, UntypedFormArray, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { FinancialPoliciesService } from '@microSharedLib/services/financial-policies.service';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { forkJoin, lastValueFrom } from 'rxjs';

@Component({
    selector: 'micro-finance-add-edit-issue-source',
    templateUrl: './add-edit-issue-source.component.html',
    styleUrls: ['./add-edit-issue-source.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class AddEditIssueSourceComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'INSERT';
  editObject: any = {};
  issueSourceForm!: FormGroup;
  userSession!: LoginResponseModel;
  operTypes = [];
  productTypeList = [];
  glNumberList = [];
  glSubNumberList = {};
  glCommissionNumberList = [];
  glCommissionSubNumberList = [];

  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private financialPoliciesService: FinancialPoliciesService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.ISSUE-SOURCE-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.createInterestsForm();
    await this.getAllLookups();
    this.getAppLanguage();
    await this.getScreenPermissionOnStart();
    await this.getParamsOnStart();
  }

  createInterestsForm() {
    this.issueSourceForm = this.getFormBuilder.group({
      providerCode: [null, [Validators.required]],
      nameAr: [null, [Validators.required, CustomValidation.isArabicOnly]],
      nameEn: [null, [Validators.required, CustomValidation.isEnglishOnly]],
      activeFlag: ['Y'],
      gls: this.getFormBuilder.array([]),
    });
  }

  getDataArray() {
    return this.issueSourceForm.get('gls') as UntypedFormArray;
  }
  patchDataArrayItem(data?: any, i?: any) {
    this.getDataArray().push(
      this.getFormBuilder.group({
        operationType: [String(data.operationType), [Validators.required]],
        glno: [data.glno, [Validators.required]],
        glsub: [data.glsub, []],
        activeStatus: [data.activeStatus, []],
      })
    );
    if (i || i == 0) {
      this.onChageGlNumber(data.glno, i);
    }
  }
  addDataArrayItem() {
    this.getDataArray().push(this.createDataArrayItem());
  }

  createDataArrayItem(data?: any) {
    if (data) {
      return this.getFormBuilder.group({
        operationType: [data.operationType, [Validators.required]],
        glno: [data.glno, [Validators.required]],
        glsub: [data.glsub, []],
        activeStatus: [data.activeStatus, []],
      });
    } else {
      return this.getFormBuilder.group({
        operationType: [null, [Validators.required]],
        glno: [null, [Validators.required]],
        glsub: [null, []],
        activeStatus: ["N", []],
      });
    }
  }

  removeDataArrayItem(idx: number) {
    this.getDataArray().removeAt(idx);
  }

  async getAllLookups() {
    try {
      const data = await lastValueFrom(
        forkJoin([
          this.lookupService.getAllOperTypes(),
          this.lookupService.getAllGlNumber(),
        ]).pipe(untilDestroyed(this))
      );

      this.operTypes = data[0].result;
      this.glNumberList = data[1].result;
    } catch (error) {
      console.error('Error fetching lookups:', error);
    }
  }

  onChageGlNumber(glNo, i) {
    let glKind = this.glNumberList.find((ele) => ele.glNo === glNo);
    if (glKind.glKind == '5') {
      this.lookupService
        .getSubGlNumber(glNo)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.glSubNumberList[i] = data.result;
        });
      // this.issueSourceForm.get('glsub').enable();
      this.getDataArray().at(i).get('glsub').enable();
    } else {
      this.getDataArray().at(i).get('glsub').disable();

      // this.issueSourceForm.get('glsub').disable();
    }
  }

  closeDialog() {
    this.getRouter().navigate(['/financial-policies/issue-soruce']);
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
        if (data['providerCode']) {
          console.log(data);
          if (data['mode'] === 'VIEW') {
            this.isEditMode = 'VIEW';
            this.issueSourceForm.patchValue(data);
            this.issueSourceForm.disable({ emitEvent: true });
            this.getOneApiSetupData();
          } else {
            this.issueSourceForm.patchValue(data);
            this.isEditMode = 'UPDATE';
            this.getOneApiSetupData();
            this.issueSourceForm.controls['providerCode'].disable();
          }
        } else {
          this.isEditMode = 'INSERT';
        }
      });
  }

  populateBasicData(issueSourceData: any) {
    let data = issueSourceData;
    this.issueSourceForm.patchValue(data);
  }
  getOneApiSetupData() {
    const providerCode = this.issueSourceForm.controls['providerCode'].value;
    this.financialPoliciesService
      .getOneApiSetupData(providerCode)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.issueSourceForm.patchValue(data.result);
        data.result.gls.forEach((gl, i) => {
          this.patchDataArrayItem(gl, i);
        });
      });
  }
  update() {
    if (this.issueSourceForm.invalid) {
      this.issueSourceForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const issueSourceData = this.issueSourceForm.getRawValue();
      this.financialPoliciesService
        .updateApiSetupData(issueSourceData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.closeDialog();
        });
    }
  }
  save() {
    if (this.issueSourceForm.invalid) {
      this.issueSourceForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const issueSourceData = this.issueSourceForm.getRawValue();
      this.financialPoliciesService
        .saveApiSetupData(issueSourceData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.closeDialog();
        });
    }
  }
}
