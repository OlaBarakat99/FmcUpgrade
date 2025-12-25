import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormArray, FormGroup, UntypedFormArray, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { FinancialPoliciesService } from '@microSharedLib/services/financial-policies.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { forkJoin, lastValueFrom } from 'rxjs';

@Component({
    selector: 'micro-finance-banned-branches',
    templateUrl: './banned-branches.component.html',
    styleUrls: ['./banned-branches.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class BannedBranchesIssueSourceComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'INSERT';
  editObject: any = {};
  issueSourceForm!: FormGroup;
  userSession!: LoginResponseModel;
  branchList = [];
  operTypes = [];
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
    this.getAppLanguage();
    await this.getAllLookups();
    this.getParamsOnStart();
    await this.getScreenPermissionOnStart();
  }

  createInterestsForm() {
    this.issueSourceForm = this.getFormBuilder.group({
      providerCode: [{ value: null, disabled: true }],
      data: this.getFormBuilder.array([]),
    });
  }

  addOperation(): void {
    this.getDataArray().push(this.branchsBlockedArrayItem());
  }
  branchsBlockedArrayItem(data?: any) {
    if (data) {
      return this.getFormBuilder.group({
        brcode: [data.brcode, Validators.required],
        operationType: [data.operationType, Validators.required],
      });
    } else {
      return this.getFormBuilder.group({
        brcode: [null, Validators.required],
        operationType: [null, Validators.required],
      });
    }
  }
  getDataArray() {
    return this.issueSourceForm.get('data') as UntypedFormArray;
  }

  removeDataArrayItem(idx: number) {
    this.getDataArray().removeAt(idx);
  }
  async getAllLookups() {
    try {
      const data = await lastValueFrom(
        forkJoin([
          this.lookupService.getAllBranches(),
          this.lookupService.getAllOperTypes(),
        ]).pipe(untilDestroyed(this))
      );
      this.branchList = data[0].result;
      this.operTypes = data[1].result;
    } catch (error) {
      console.error('Error fetching lookups:', error);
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
        this.issueSourceForm.patchValue(data);
        this.getOneApiSetupBlockedBranches();
      });
  }
  getOneApiSetupBlockedBranches() {
    const providerCode = this.issueSourceForm.controls['providerCode'].value;
    this.financialPoliciesService
      .getOneApiSetupBlockedBranches(providerCode)
      .pipe(untilDestroyed(this))
      .subscribe((res) => {
        console.log(res);
        res.result.data.forEach((data:any) => {
          this.patchDataArrayItem(data);
        });
      });
  }
  patchDataArrayItem(data?: any) {
    this.getDataArray().push(
      this.getFormBuilder.group({
        operationType: [String(data.operationType), [Validators.required]],
        brcode : [data.brcode, [Validators.required]]
      })
    );
  }
  update() {
    const issueSourceData = this.issueSourceForm.getRawValue();
    if (this.issueSourceForm.invalid) {
      this.issueSourceForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const issueSourceData = this.issueSourceForm.getRawValue();
      this.financialPoliciesService
        .updateblockedBranches(issueSourceData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.closeDialog();
        });
    }
  }
}
