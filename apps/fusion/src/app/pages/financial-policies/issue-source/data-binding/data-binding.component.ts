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
    selector: 'micro-finance-data-binding',
    templateUrl: './data-binding.component.html',
    styleUrls: ['./data-binding.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class DataBindingIssueSourceComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'INSERT';
  editObject: any = {};
  issueSourceForm!: FormGroup;
  userSession!: LoginResponseModel;
  appDate!: Date;
  constructor(
    injector: Injector,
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
    this.getParamsOnStart();
    await this.getScreenPermissionOnStart();
    const [day, month, year] = this.userSession.appDate.split('/');
    this.appDate = new Date(+year, +month - 1, +day);
  }
  // get appDate(): Date {
  //   const [day, month, year] = this.userSession.appDate.split('/');
  //   return new Date(+year, +month - 1, +day); // Months are 0-indexed
  // }
  createInterestsForm() {
    this.issueSourceForm = this.getFormBuilder.group({
      providerCode: [null, Validators.required],
      apiUserName: [null, Validators.required],
      apiPassword: [null, Validators.required],
      expireDate: [null, Validators.required],
    });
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
        this.getOneApiSetupCredentials();
      });
  }
  getOneApiSetupCredentials() {
    const providerCode = this.issueSourceForm.controls['providerCode'].value;
    this.financialPoliciesService
      .getOneApiSetupCredentials(providerCode)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.issueSourceForm.patchValue(data.result);
      });
  }
  update() {
    if (this.issueSourceForm.invalid) {
      this.issueSourceForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const issueSourceData = this.issueSourceForm.getRawValue();
      this.financialPoliciesService
        .updateCredentials(issueSourceData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.closeDialog();
        });
    }
  }
}
