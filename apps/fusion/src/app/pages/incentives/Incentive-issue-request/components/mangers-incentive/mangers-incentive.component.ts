import { Component, Injector, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormGroup, UntypedFormArray, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { IncentiveService } from '@microSharedLib/services/incentive.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { Menu } from 'primeng/menu';
import { forkJoin, lastValueFrom } from 'rxjs';
import { GenericMangersDialogComponent } from './genericDialog/generic-dialog.component';
@Component({
    selector: 'micro-finance-mangers-incentive',
    templateUrl: './mangers-incentive.component.html',
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class MangersIncentiveComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  incentiveIssueRequestForm!: FormGroup;
  userSession!: LoginResponseModel;
  jobCodeList: any;

  constructor(
    injector: Injector,
    private incentiveService: IncentiveService,
    private dialogService: DialogService,
    private lookupService: ApplicationLookupsService
  ) {
    super(injector);
    this.messageTranslationPrefix =
      'PAGES.INCENTIVE-WORKERS-AND-MANGERS-MODAL-PAGE.MESSAGES.';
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

  incentiveAmountAndRatioChange(inputId: any, index: number) {
    if (inputId == 'incAmt') this.getDataArray().at(index).get('incRate').reset();
    if (inputId == 'incRate') this.getDataArray().at(index).get('incAmt').reset();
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
              this.incentiveService.getAllIncentivMangers({
                loanType: data['loanType'],
                prodType: data['prodType'],
              })
            )
          )?.result;
          let incentiveData = allData;
          this.incentiveIssueRequestForm
            .get('prodType')
            .setValue(parseInt(data['prodType']));
          this.incentiveIssueRequestForm
            .get('loanType')
            .setValue(parseInt(data['loanType']));
          this.populateBasicData(incentiveData);
        }
      });
  }

  populateBasicData(incentiveData: any) {
    if (incentiveData.details) {
      this.getDataArray().clear();
      if (incentiveData?.details?.length == 0) {
        this.addDataArrayItem();
      } else {
        incentiveData.details.forEach((data: any) => {
          this.getDataArray().push(
            this.getFormBuilder.group({
              experienceMonths: [data.experienceMonths],
              hireMonth: [data.hireMonth],
              incAmt: [data.incAmt],
              incRate: [data.incRate],
              incRateFinal: [data.incRateFinal],
              jobCode: [data.jobCode],
              monthlyNoActiveSrv: [data.monthlyNoActiveSrv],
              noActiveUsers: [data.noActiveUsers],
              portofolioPayRate: [data.portofolioPayRate],
              renew: [data.renew],
              riskRate: [data.riskRate],
              seq: [data.seq],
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
      details: this.getFormBuilder.array([
        this.getFormBuilder.group({
          experienceMonths: [0, [Validators.required]],
          hireMonth: [0, [Validators.required]],
          incAmt: [null],
          incRate: [null],
          incRateFinal: [100, [Validators.required]],
          jobCode: [null, [Validators.required]],
          monthlyNoActiveSrv: [0, [Validators.required]],
          noActiveUsers: [0, [Validators.required]],
          portofolioPayRate: [0, [Validators.required]],
          renew: ['ALL', [Validators.required]],
          riskRate: [0, [Validators.required]],
          seq: [null],
        }),
      ]),
    });
  }

  getAllLookups() {
    forkJoin([this.lookupService.getOneBasicData('USER_JOB')])
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.jobCodeList = data[0].result;
      });
  }

  dataArrayItem(data?: any) {
    if (data) {
      return this.getFormBuilder.group({
        experienceMonths: [data.experienceMonths],
        hireMonth: [data.hireMonth],
        incAmt: [data.incAmt],
        incRate: [data.incRate],
        incRateFinal: [data.incRateFinal],
        jobCode: [data.jobCode],
        monthlyNoActiveSrv: [data.monthlyNoActiveSrv],
        noActiveUsers: [data.noActiveUsers],
        portofolioPayRate: [data.portofolioPayRate],
        renew: [data.renew],
        riskRate: [data.riskRate],
        seq: [data.seq],
      });
    } else {
      return this.getFormBuilder.group({
        experienceMonths: [0, [Validators.required]],
        hireMonth: [0, [Validators.required]],
        incAmt: [null],
        incRate: [null],
        incRateFinal: [100, [Validators.required]],
        jobCode: [null, [Validators.required]],
        monthlyNoActiveSrv: [0, [Validators.required]],
        noActiveUsers: [0, [Validators.required]],
        portofolioPayRate: [0, [Validators.required]],
        renew: ['ALL', [Validators.required]],
        riskRate: [0, [Validators.required]],
        seq: [null],
      });
    }
  }

  getDataArray() {
    return this.incentiveIssueRequestForm.get('details') as UntypedFormArray;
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

  openDialog(selectedItem: any) {
    let ref: DynamicDialogRef;
    ref = this.dialogService.open(GenericMangersDialogComponent, {
      modal: true,
      closable: true,
      closeOnEscape: true,
      showHeader: false,
      width: '80vw',
      data: {
        formInstance: selectedItem,
        values: selectedItem.getRawValue(),
      },
    });

    ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {
      if (!data.cancel && data.confirm) {
        this.save();
      }
    });
  }

  save() {
    if (this.incentiveIssueRequestForm.invalid) {
      console.log(this.incentiveIssueRequestForm);
      this.incentiveIssueRequestForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      let incentiveNewRequestData = this.incentiveIssueRequestForm.getRawValue();
      incentiveNewRequestData.details?.map((ele) => delete ele.seq);
      incentiveNewRequestData.details?.map((ele: any, index: number) => {
        ele.seq ? (ele.seq = ele.seq) : (ele.seq = index + 1);
      });
      this.incentiveService
        .saveIncentiveMangers(incentiveNewRequestData)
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
