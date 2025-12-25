import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import {
  FormGroup,
  Validators,
} from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import {
  DialogService,
  DynamicDialogRef,
} from 'primeng/dynamicdialog';
import { InterestsTableComponent } from './interests-table/interests-table.component';

@Component({
    selector: 'micro-finance-premium-calc',
    templateUrl: './premium-calc.component.html',
    styleUrls: ['./premium-calc.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class PremiumCalcComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  premiumCalculationForm!: FormGroup;
  userSession!: LoginResponseModel;
  ref: DynamicDialogRef;
  intTypeList: any;
  periodTypeList: any;
  PremiumCalcObj: any;
  tableData: [] = [];
  total: any = {
    kstAmt: 0,
    kstBal: 0,
    kstInt: 0,
  };
  isSelectPremiumNumber: boolean = false;
  isShowTable: boolean = false;

  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    public dialogService: DialogService,
    private fundingRequestService: FundingRequestService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.PREMIUM-CALCULATION-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.getAllLookups();
    this.createPremiumCalculationForm();
    await this.getScreenPermissionOnStart();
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

  createPremiumCalculationForm() {
    this.premiumCalculationForm = this.getFormBuilder.group({
      intType: [null, [Validators.required]],
      periodType: [null, [Validators.required]],
      periodValue: [null, [Validators.required]],
      premiumCount: [null, [Validators.required]],
      rate: [null, [Validators.required]],
      requestedAmt: [null, [Validators.required]],
    });
  }

  getAllLookups() {
    //int type list
    this.lookupService
      .getDomainSystemInterestCalculationTypes()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.intTypeList = data.result;
      });
    //int type list

    //period type list
    this.lookupService
      .getInstallmentPeriod()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.periodTypeList = data.result;
      });
    //period type list
  }

  selectPremiumCalc() {
    let x = this.premiumCalculationForm.getRawValue();
    Object.values(x).forEach((z) => {
      if (z == null) {
        this.isSelectPremiumNumber = false;
      } else {
        this.isSelectPremiumNumber = true;
      }
    });

    if (!this.isSelectPremiumNumber) {
      this.premiumCalculationForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      this.ref = this.dialogService.open(InterestsTableComponent, {
        header: '',
        width: '85%',
        contentStyle: { overflow: 'auto' },
        baseZIndex: 10000,
        data: this.premiumCalculationForm.value,
      });
      this.ref.onClose.subscribe((output: any) => {
        if (output) {
          this.premiumCalculationForm.get('premiumCount').setValue(output.kstNo);
        }
      });
    }
  }

  getPeriodValue(event: any) {
    let periodType = this.premiumCalculationForm.get('periodType').value;
    console.log(periodType);
    if ((periodType === "M" || periodType === "Y") && event > 10) {
      this.premiumCalculationForm
        .get('periodValue')
        .setErrors({ invalidperiodValueMoreThan10: true }, { emitEvent: true });
    } else if (event > 45) {
      this.premiumCalculationForm
        .get('periodValue')
        .setErrors({ invalidperiodValueMoreThan45: true }, { emitEvent: true });
    }
  }

  showPremiumTable() {
    if (
      this.premiumCalculationForm.invalid ||
      !this.premiumCalculationForm.get('premiumCount').value
    ) {
      this.premiumCalculationForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      let premiumCalcData = this.premiumCalculationForm.getRawValue();
      premiumCalcData.noOfKst = Number(premiumCalcData.premiumCount);
      delete premiumCalcData.premiumCount;
      premiumCalcData.intType = Number(premiumCalcData.intType);
      this.fundingRequestService
        .showPremiumCalcTable(premiumCalcData)
        .subscribe((data) => {
          if (data) {
            this.isShowTable = true;
            this.tableData = data.result;
            console.log('this.tableData', this.tableData);

            let kstAmt = this.tableData
              .map((item: any) => item.kstAmt)
              .reduce((prev, curr) => prev + curr, 0);
            this.total.kstAmt = Number.parseFloat(kstAmt).toFixed(2);

            let kstBal = this.tableData
              .map((item: any) => item.kstBal)
              .reduce((prev, curr) => prev + curr, 0);
            this.total.kstBal = Number.parseFloat(kstBal).toFixed(2);

            let kstInt = this.tableData
              .map((item: any) => item.kstInt)
              .reduce((prev, curr) => prev + curr, 0);
            this.total.kstInt = Number.parseFloat(kstInt).toFixed(2);
          }

          console.log('this.total', this.total);
        });
    }
  }
}
