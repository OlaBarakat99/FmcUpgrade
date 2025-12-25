import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormArray, FormGroup, UntypedFormArray, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { PortfolioService } from '@microSharedLib/services/portfolio.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { lastValueFrom } from 'rxjs';

@Component({
    selector: 'micro-finance-risk-branch-limit',
    templateUrl: './risk-branch-limit.component.html',
    styleUrls: ['./risk-branch-limit.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class RiskBranchLimitComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  riskBranchLimitForm!: FormGroup;
  userSession!: LoginResponseModel;
  tableData: any;
  constructor(injector: Injector, private portfolioService: PortfolioService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.RISK-BRANCH-LIMIT-PAGE.MESSAGES.';
  }

  ngOnInit(): void {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.getAllBranchLimitData();
    this.createRiskBranchLimitForm();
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

  async getAllBranchLimitData() {
    this.getActivatedRoute()
      .params.pipe(untilDestroyed(this))
      .subscribe(async (data) => {
        if (data && data['prodType'] && data['loanType']) {
          let allData = (
            await lastValueFrom(
              this.portfolioService.getRiskBranchLimit(data['prodType'], data['loanType'])
            )
          )?.result;
          this.populate(allData);
        }
      });
  }

  populate(data: any): void {
    this.riskBranchLimitForm.patchValue(data);

    if (data.data.length >= 1) {
      this.getDataArray.clear();
      data.data.forEach((row: any) => {
        this.getDataArray.push(
          this.getFormBuilder.group({
            brCode: [row.brCode],
            nameAr: [row.nameAr],
            nameEn: [row.nameEn],
            limitAmt: [row.limitAmt],
          })
        );
      });
    }
    this.tableData = this.riskBranchLimitForm.get('data').value;
  }

  createRiskBranchLimitForm() {
    this.riskBranchLimitForm = this.getFormBuilder.group({
      loanType: [null],
      prodType: [null],
      data: this.getFormBuilder.array([
        this.getFormBuilder.group({
          brCode: [null],
          nameAr: [{ value: null, disabled: true }],
          nameEn: [{ value: null, disabled: true }],
          limitAmt: [null],
        }),
      ]),
    });
  }
  getName(i) {
    const data = this.riskBranchLimitForm.get('data').value;
    return this.currentLanguage === 'ar' ? data[i].nameAr : data[i].nameEn;
  }
  getBrCode(i) {
    const data = this.riskBranchLimitForm.get('data').value;
    return data[i].brCode;
  }

  get getDataArray() {
    return this.riskBranchLimitForm.get('data') as UntypedFormArray;
  }

  closeDialog() {
    this.getRouter().navigate(['/oversight-review/risks-setting']);
  }

  update() {
    if (this.riskBranchLimitForm.invalid) {
      this.riskBranchLimitForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      // const oldBranchRiskForm = this.riskBranchLimitForm.getRawValue().data;
      // const newBranchRiskForm = this.riskBranchLimitForm
      //   .getRawValue()
      //   .data.map((data) => {
      //     return {
      //       brCode: data.brCode,
      //       limitAmt: data.limitAmt,
      //     };
      //   });
      // let branchRiskData = {
      //   loanType: oldBranchRiskForm[0].loanType,
      //   prodType: oldBranchRiskForm[0].prodType,
      //   data: newBranchRiskForm,
      // };
      const branchRiskLimitData = this.riskBranchLimitForm.getRawValue();
      branchRiskLimitData.data = branchRiskLimitData.data.filter((res) => !!res.limitAmt);
      this.portfolioService
        .updateRiskBranchLimit(branchRiskLimitData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.getAlertToaster().showToastSuccess('', 'Branch Limit Risk Updated Well');
          this.closeDialog();
        });
    }
  }
}
