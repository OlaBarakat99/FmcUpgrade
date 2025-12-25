import { Component, Injector, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { FinanceService } from '@microSharedLib/services/finance.service';
import { ProductsService } from '@microSharedLib/services/products.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { lastValueFrom } from 'rxjs';

@Component({
    selector: 'micro-finance-financial-accounts',
    templateUrl: './financial-accounts.component.html',
    styleUrls: ['./financial-accounts.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FinancialAccountsComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  @Input('formInstance') formInstance: FormGroup;
  @Input('isEditMode') isEditMode: 'INSERT' | 'UPDATE' | 'VIEW';
  @Input('financialData') financialData!: any;
  glList: any[] = [];
  GlListType41: any[] = [];
  GlListType11: any[] = [];
  GlListType21: any[] = [];
  GlListType021: any[] = [];
  penaltyGlSubList: any[] = [];
  safeGlSubList: any[] = [];
  hangGlSubList: any[] = [];
  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private financeService: FinanceService,
    private productService: ProductsService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FINANCE-ACCOUNT.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.getLookupOnStart();
    this.onPenaltyRevChange(this.financialData.penaltyRevGlno);
    this.onSafeRevChange(this.financialData.intRevGlno);
    this.onHangChange(this.financialData.intHangGlno);
    this.formInstance.get('financialAccounts').patchValue(this.financialData);
    this.formInstance
      .get('financialAccounts')
      .updateValueAndValidity({ emitEvent: true });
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
    // this.financeService
    //   .getAllFinancialChart()
    //   .pipe(untilDestroyed(this))
    //   .subscribe((data) => {
    //     this.glList = data.result;
    //   });
    this.financeService
      .getAllglType41()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        console.log(data)
        this.GlListType41 = data.result;
      });
      
    this.financeService
      .getAllglType11()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        console.log(data)
        this.GlListType11 = data.result;
      });
    this.financeService
      .getAllglType21()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        console.log(data)
        this.GlListType21 = data.result;
      });
    this.financeService
      .getAllglType021()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        console.log(data)
        this.GlListType021 = data.result;
      });
  }

  async onPenaltyRevChange(e: any) {
    let val = e.value ? e.value : e;
    if (val) {
      this.penaltyGlSubList = (
        await lastValueFrom(this.financeService.getSubGlNumber(val))
      ).result;
    }
  }

  async onSafeRevChange(e: any) {
    let val = e.value ? e.value : e;
    if (val) {
      this.safeGlSubList = (
        await lastValueFrom(this.financeService.getSubGlNumber(val))
      ).result;
    }
  }

  async onHangChange(e: any) {
    let val = e.value ? e.value : e;
    if (val) {
      this.hangGlSubList = (
        await lastValueFrom(this.financeService.getSubGlNumber(val))
      ).result;
    }
  }

  save() {
    if (this.formInstance.get('financialAccounts').invalid) {
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
    } else {
      const financeData = this.formInstance.get('financialAccounts').getRawValue();
      this.productService
        .updateGlFinance({
          ...financeData,
          prodType: this.formInstance.get('prodBasicInfo.prodType').value,
          loanType: this.formInstance.get('prodBasicInfo.loanType').value,
        })
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.result) {
            this.getAlertToaster().showToastSuccess('', 'finance data saved succefuly');
          }
        });
    }
  }
}
