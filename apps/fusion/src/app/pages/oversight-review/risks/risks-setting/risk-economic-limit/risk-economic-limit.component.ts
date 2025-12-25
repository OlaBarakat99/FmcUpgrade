import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormArray, FormGroup, UntypedFormArray, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { PortfolioService } from '@microSharedLib/services/portfolio.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { lastValueFrom } from 'rxjs';

@Component({
    selector: 'micro-finance-risk-economic-limit',
    templateUrl: './risk-economic-limit.component.html',
    styleUrls: ['./risk-economic-limit.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class RiskEconomicLimitComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  riskEconomicLimitForm!: FormGroup;
  userSession!: LoginResponseModel;

  constructor(injector: Injector, private portfolioService: PortfolioService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.RISK-ECONOMIC-LIMIT-PAGE.MESSAGES.';
  }

  ngOnInit(): void {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.getAllEconomicLimitData();
    this.createriskEconomicLimitForm();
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

  async getAllEconomicLimitData() {
    this.getActivatedRoute()
      .params.pipe(untilDestroyed(this))
      .subscribe(async (data) => {
        if (data && data['prodType'] && data['loanType']) {
          let allData = (
            await lastValueFrom(
              this.portfolioService.getRiskEconomicLimit(
                data['prodType'],
                data['loanType']
              )
            )
          )?.result;
          this.populate(allData);
        }
      });
  }

  populate(data: any): void {
    this.riskEconomicLimitForm.patchValue(data);

    if (data.data.length >= 1) {
      this.getDataArray.clear();
      data.data.forEach((row: any) => {
        this.getDataArray.push(
          this.getFormBuilder.group({
            econCode1: [{ value: row.econCode1, disabled: true }],
            econNameAr: [{ value: row.econNameAr, disabled: true }],
            econNameEn: [{ value: row.econNameEn, disabled: true }],
            seq: [{ value: row.seq, disabled: true }],
            limitAmt: [row.limitAmt],
          })
        );
      });
    }
  }

  createriskEconomicLimitForm() {
    this.riskEconomicLimitForm = this.getFormBuilder.group({
      loanType: [null],
      prodType: [null],
      data: this.getFormBuilder.array([
        this.getFormBuilder.group({
          econCode1: [{ value: null, disabled: true }],
          econNameAr: [{ value: null, disabled: true }],
          econNameEn: [{ value: null, disabled: true }],
          seq: [{ value: null, disabled: true }],
          limitAmt: [null],
        }),
      ]),
    });
  }

  get getDataArray() {
    return this.riskEconomicLimitForm.get('data') as UntypedFormArray;
  }

  closeDialog() {
    this.getRouter().navigate(['/oversight-review/risks-setting']);
  }

  update() {
    if (this.riskEconomicLimitForm.invalid) {
      this.riskEconomicLimitForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      let total = this.riskEconomicLimitForm
        .get('data')
        .value.map((item: any) => item.limitAmt)
        .reduce((prev: number, curr: number) => prev + curr, 0);
      if (total !== 100 && total !== 0) {
        this.getAlertToaster().showToastWarn(
          '',
          'مجموع نسب الحد الإئتماني للمحفظة يجب أن تساوي 100 أو 0'
        );
      } else {
        const economicRiskForm = this.riskEconomicLimitForm.getRawValue();
        this.portfolioService
          .updateRiskEconomicLimit(economicRiskForm)
          .pipe(untilDestroyed(this))
          .subscribe((data) => {
            this.getAlertToaster().showToastSuccess(
              '',
              'Ecoonomic Sector Limit Risk Updated Well'
            );
            this.closeDialog();
          });
      }
    }
  }
}
