import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { FinancialPoliciesService } from '@microSharedLib/services/financial-policies.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { forkJoin, lastValueFrom } from 'rxjs';

@Component({
  selector: 'micro-finance-add-edit-issue-source',
  templateUrl: './add-edit-issue-source.component.html',
  styleUrls: ['./add-edit-issue-source.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
@UntilDestroy({ checkProperties: true })
export class AddEditIssueSourceComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'INSERT';
  editObject: any = {};
  issueSourceForm!: FormGroup;
  userSession!: LoginResponseModel;
  productTypeList = [];
  glNumberList = [];
  glSubNumberList = [];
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
    this.getAppLanguage();
    this.getAllLookups();
    this.getParamsOnStart();
    this.createInterestsForm();
    await this.getScreenPermissionOnStart();
  }

  createInterestsForm() {
    this.issueSourceForm = this.getFormBuilder.group({
      codeId: [{ value: null, disabled: true }],
      glno: [null, Validators.required],
      glsub: [{ value: null, disabled: true }],
      nameAr: [null, Validators.required],
      nameEn: [null, Validators.required],
      notes: [null],
      prodType: [null, Validators.required],
      commAmount: [null],
      commGlNo: [null],
      commGlSub: [{ value: null, disabled: true }],
    });
  }

  getAllLookups() {
    forkJoin([
      this.lookupService.getAllProductTypes(),
      this.lookupService.getAllGlNumber(),
    ])
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.productTypeList = data[0].result.map((x) => {
          return {
            ...x,
            prodType: parseInt(x.prodType),
          };
        });
        this.glNumberList = data[1].result;
        this.glCommissionNumberList = data[1].result;

        if (this.isEditMode == 'UPDATE') {
          console.log(this.editObject);
          let glKind = this.glNumberList.find((ele) => ele.glNo === this.editObject.glno);
          if (glKind.glKind == '5') {
            this.lookupService
              .getSubGlNumber(this.editObject.glno)
              .pipe(untilDestroyed(this))
              .subscribe((data) => {
                this.glSubNumberList = data.result;
              });
            this.issueSourceForm.get('glsub').enable();
          } else {
            this.issueSourceForm.get('glsub').disable();
          }
          let commonGlKind = this.glCommissionNumberList.find(
            (ele) => ele.glNo === this.editObject.commGlNo
          );
          if (commonGlKind.glKind == '5') {
            this.lookupService
              .getSubGlNumber(this.editObject.commGlNo)
              .pipe(untilDestroyed(this))
              .subscribe((data) => {
                this.glCommissionSubNumberList = data.result;
              });
            this.issueSourceForm.get('commGlSub').enable();
          } else {
            this.issueSourceForm.get('commGlSub').disable();
          }
        }
      });
  }

  onChageGlNumber(glNo) {
    let glKind = this.glNumberList.find((ele) => ele.glNo === glNo);
    if (glKind.glKind == '5') {
      this.lookupService
        .getSubGlNumber(glNo)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.glSubNumberList = data.result;
        });
      this.issueSourceForm.get('glsub').enable();
    } else {
      this.issueSourceForm.get('glsub').disable();
    }
  }

  onChageCommissionGlNumber(glNo) {
    let glKind = this.glCommissionNumberList.find((ele) => ele.glNo === glNo);
    if (glKind.glKind == '5') {
      this.lookupService
        .getSubGlNumber(glNo)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.glCommissionSubNumberList = data.result;
        });
      this.issueSourceForm.get('commGlSub').enable();
    } else {
      this.issueSourceForm.get('commGlSub').disable();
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
        if (data && data['id']) {
          this.editObject = (
            await lastValueFrom(
              this.financialPoliciesService.getOneIssueSource(data['id'])
            )
          )?.result[0];
          this.populateBasicData(this.editObject);
          if (data['mode'] === 'VIEW') {
            this.isEditMode = 'VIEW';
            this.issueSourceForm.disable({ emitEvent: true });
          } else {
            this.isEditMode = 'UPDATE';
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

  update() {
    if (this.issueSourceForm.invalid) {
      this.issueSourceForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const issueSourceData = this.issueSourceForm.getRawValue();
      this.financialPoliciesService
        .updateIssueSource(issueSourceData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.getAlertToaster().showToastSuccess('', 'Issue Source Updated Succefully');
          this.closeDialog();
        });
    }
  }
}
