import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormGroup, UntypedFormArray, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { IncentiveService } from '@microSharedLib/services/incentive.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { forkJoin, lastValueFrom } from 'rxjs';

@Component({
    selector: 'micro-finance-target-issue',
    templateUrl: './target-issue.component.html',
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class TargetIssueComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  incentiveIssueRequestForm!: FormGroup;
  userSession!: LoginResponseModel;
  periodIdList: any;
  hireMonthList: any;
  experiencesMonthsList: any;
  jobCodeList: any;

  constructor(
    injector: Injector,
    private incentiveService: IncentiveService,
    private lookupService: ApplicationLookupsService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.INCENTIVE-TARGET-ISSUE-MODAL-PAGE.MESSAGES.';
  }

  ngOnInit(): void {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.createForm();
    this.getAllLookups();
    this.getParamsOnStart();
    this.getAppLanguage();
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
        if (data && data['prodType'] && data['loanType']) {
          let allData = (
            await lastValueFrom(
              this.incentiveService.getAllIncentivTargetIssue({
                loanType: data['loanType'],
                prodType: data['prodType'],
              })
            )
          )?.result;
          let incentiveData = allData;
          this.populateBasicData(incentiveData);
          this.incentiveIssueRequestForm
            .get('prodType')
            .setValue(parseInt(data['prodType']));
          this.incentiveIssueRequestForm
            .get('loanType')
            .setValue(parseInt(data['loanType']));
        }
      });
  }

  populateBasicData(incentiveData: any) {
    this.incentiveIssueRequestForm.patchValue(incentiveData);

    if (incentiveData?.data) {
      this.getDataArray().clear();
      if (incentiveData.data?.length == 0) {
        this.addDataArrayItem();
      } else {
        incentiveData.data?.forEach((data: any) => {
          this.getDataArray().push(
            this.getFormBuilder.group({
              jobCode: [data.jobCode],
              seq: [data.seq],
              hireMonth: [data.hireMonth],
              experienceMonths: [data.experienceMonths],
              noOfLoansNew: [data.noOfLoansNew],
              noOfLoansRenew: [data.noOfLoansRenew],
              amountRequestNew: [data.amountRequestNew],
              amountRequestRenew: [data.amountRequestNew],
            })
          );
        });
      }
    }
  }

  createForm() {
    this.incentiveIssueRequestForm = this.getFormBuilder.group({
      loanType: [null, [Validators.required]],
      prodType: [null, [Validators.required]],
      periodId: [null, [Validators.required]],
      data: this.getFormBuilder.array([
        this.getFormBuilder.group({
          jobCode: [null, [Validators.required]],
          seq: [null],
          hireMonth: [0, [Validators.required]],
          experienceMonths: [0, [Validators.required]],
          noOfLoansNew: [0, [Validators.required]],
          noOfLoansRenew: [0, [Validators.required]],
          amountRequestNew: [0, [Validators.required]],
          amountRequestRenew: [0, [Validators.required]],
        }),
      ]),
    });
  }

  getAllLookups() {
    forkJoin([
      this.lookupService.getInstallmentPeriod(),
      this.incentiveService.getLookupIncentiveByCatId('HIRE_MONTH'),
      this.incentiveService.getLookupIncentiveByCatId('EXPERIENCE_MONTHS'),
      this.lookupService.getOneBasicData('USER_JOB'),
    ])
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.periodIdList = data[0].result;
        this.hireMonthList = data[1].result;
        this.experiencesMonthsList = data[2].result;
        this.jobCodeList = data[3].result;
      });
  }

  dataArrayItem(data?: any) {
    if (data) {
      return this.getFormBuilder.group({
        jobCode: [data.jobCode],
        seq: [data.seq],
        hireMonth: [data.hireMonth],
        experienceMonths: [data.experienceMonths],
        noOfLoansNew: [data.noOfLoansNew],
        noOfLoansRenew: [data.noOfLoansRenew],
        amountRequestNew: [data.amountRequestNew],
        amountRequestRenew: [data.amountRequestNew],
      });
    } else {
      return this.getFormBuilder.group({
        jobCode: [null, [Validators.required]],
        seq: [null],
        hireMonth: [0, [Validators.required]],
        experienceMonths: [0, [Validators.required]],
        noOfLoansNew: [0, [Validators.required]],
        noOfLoansRenew: [0, [Validators.required]],
        amountRequestNew: [0, [Validators.required]],
        amountRequestRenew: [0, [Validators.required]],
      });
    }
  }

  getDataArray() {
    return this.incentiveIssueRequestForm.get('data') as UntypedFormArray;
  }

  addDataArrayItem() {
    this.getDataArray().push(this.dataArrayItem());
  }

  removeDataArrayItem(idx: number) {
    this.getDataArray().removeAt(idx);
  }

  clearDataArrayItem() {
    this.getDataArray().removeAt(0);
    this.getDataArray().push(this.dataArrayItem());
  }

  save() {
    if (this.incentiveIssueRequestForm.invalid) {
      this.incentiveIssueRequestForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      let incentiveNewRequestData = this.incentiveIssueRequestForm.getRawValue();
      incentiveNewRequestData.data?.map((ele) => delete ele.seq);
      incentiveNewRequestData.data?.map((ele: any, index: number) => {
        ele.seq ? (ele.seq = ele.seq) : (ele.seq = index + 1);
      });
      this.incentiveService
        .saveIncentiveTargetIssue(incentiveNewRequestData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.getAlertToaster().showToastSuccess('', 'Incentive Updated Well');
          this.closeDialog();
        });
    }
  }

  closeDialog() {
    this.getRouter().navigate(['/incentives/incentive-issue-request']);
  }
}
