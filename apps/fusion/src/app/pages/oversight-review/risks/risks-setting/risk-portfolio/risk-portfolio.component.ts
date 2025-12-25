import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormGroup, UntypedFormArray, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { PortfolioService } from '@microSharedLib/services/portfolio.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DynamicDialogRef } from 'primeng/dynamicdialog';
import { forkJoin, lastValueFrom } from 'rxjs';

@Component({
    selector: 'micro-finance-risk-portfolio',
    templateUrl: './risk-portfolio.component.html',
    styleUrls: ['./risk-portfolio.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class RiskPortfolioComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'UPDATE';
  editObject: any = {};
  riskPortfolioForm!: FormGroup;
  userSession!: LoginResponseModel;
  isModal: boolean = false;
  requestTypeList: any;
  constructor(
    injector: Injector,
    private portfolioService: PortfolioService,
    private lookupService: ApplicationLookupsService,
    private dialogRef: DynamicDialogRef
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.RISK-PORTFOLIO-PAGE.MESSAGES.';
  }

  ngOnInit(): void {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.createRiskPortfolioForm();
    this.getParamsOnStart();
    this.getAllLookups();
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
          console.log(data);
          let allData = (
            await lastValueFrom(
              this.portfolioService.getRiskPortfolio(data['prodType'], data['loanType'])
            )
          )?.result;
          let riskData = allData;
          this.riskPortfolioForm.get('loanType').setValue(data['loanType']);
          this.riskPortfolioForm.get('prodType').setValue(data['prodType']);
          riskData.regionArea = 0;
          this.populateBasicData(riskData);

          if (data['mode']) {
            this.isEditMode = 'VIEW';
          } else {
            this.isEditMode = 'UPDATE';
          }
        } else {
          this.isEditMode = 'INSERT';
        }
      });
  }

  getAllLookups() {
    this.lookupService.getDomainSystemLoanStatus().subscribe((data) => {
      this.requestTypeList = data?.result;
    });
  }

  populateBasicData(riskData: any) {
    if (riskData) {
      this.riskPortfolioForm.patchValue(riskData);

      this.getDataArray().removeAt(0);
      if (riskData.data?.length == 0) {
        this.addDataArrayItem();
      } else {
        riskData.data?.forEach((data: any) => {
          this.getDataArray().push(
            this.getFormBuilder.group({
              experienceMonthsF: [data.experienceMonthsF, Validators.required],
              experienceMonthsT: [data.experienceMonthsT, Validators.required],
              hireMonthsF: [data.hireMonthsF, Validators.required],
              hireMonthsT: [data.hireMonthsT, Validators.required],
              pfActiveAmtSrvF: [data.pfActiveAmtSrvF, Validators.required],
              pfActiveAmtSrvT: [data.pfActiveAmtSrvT, Validators.required],
              pfActiveNoofSrvF: [data.pfActiveNoofSrvF, Validators.required],
              pfActiveNoofSrvT: [data.pfActiveNoofSrvT, Validators.required],
              renew: [data.renew, Validators.required],
              seq: [data.seq],
            })
          );
        });
      }
    }
  }

  createRiskPortfolioForm() {
    this.riskPortfolioForm = this.getFormBuilder.group({
      loanType: [null],
      prodType: [null],
      regionArea: [0],
      data: this.getFormBuilder.array([
        this.getFormBuilder.group({
          experienceMonthsF: [null, Validators.required],
          experienceMonthsT: [null, Validators.required],
          hireMonthsF: [null, Validators.required],
          hireMonthsT: [null, Validators.required],
          pfActiveAmtSrvF: [null, Validators.required],
          pfActiveAmtSrvT: [null, Validators.required],
          pfActiveNoofSrvF: [null, Validators.required],
          pfActiveNoofSrvT: [null, Validators.required],
          renew: ['ALL', Validators.required],
          seq: [null],
        }),
      ]),
    });
  }

  closeModal() {
    this.dialogRef.close({ cancel: true, confirm: false });
  }

  closeDialog() {
    this.getRouter().navigate(['/oversight-review/risks-setting']);
  }

  dataArrayItem(data?: any) {
    if (data) {
      return this.getFormBuilder.group({
        experienceMonthsF: [data.experienceMonthsF],
        experienceMonthsT: [data.experienceMonthsT],
        hireMonthsF: [data.hireMonthsF],
        hireMonthsT: [data.hireMonthsT],
        pfActiveAmtSrvF: [data.pfActiveAmtSrvF],
        pfActiveAmtSrvT: [data.pfActiveAmtSrvT],
        pfActiveNoofSrvF: [data.pfActiveNoofSrvF],
        pfActiveNoofSrvT: [data.pfActiveNoofSrvT],
        renew: [data.renew],
        seq: [data.seq],
      });
    } else {
      return this.getFormBuilder.group({
        experienceMonthsF: [null, Validators.required],
        experienceMonthsT: [null, Validators.required],
        hireMonthsF: [null, Validators.required],
        hireMonthsT: [null, Validators.required],
        pfActiveAmtSrvF: [null, Validators.required],
        pfActiveAmtSrvT: [null, Validators.required],
        pfActiveNoofSrvF: [null, Validators.required],
        pfActiveNoofSrvT: [null, Validators.required],
        renew: ['ALL'],
        seq: [null],
      });
    }
  }

  getDataArray() {
    return this.riskPortfolioForm.get('data') as UntypedFormArray;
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

  ValidateFromAndToValues(event, i) {
    if (event.target.id == 'hireMonthsT') {
      let fromValue = this.getDataArray().at(i).get('hireMonthsF').value;
      if (fromValue >= event.target.value) {
        this.getDataArray().at(i).get('hireMonthsT').setErrors({ required: true });
        this.toasterService.showToastWarn(
          '',
          this.currentLanguage == 'ar'
            ? 'قيمة هذا الحقل يجب ان تكون اكبر من القيمة السابقة'
            : 'This field cannot be less than the previous field'
        );
      }
    }

    if (event.target.id == 'experienceMonthsT') {
      let fromValue = this.getDataArray().at(i).get('experienceMonthsF').value;
      if (fromValue >= event.target.value) {
        this.getDataArray().at(i).get('experienceMonthsT').setErrors({ required: true });
        this.toasterService.showToastWarn(
          '',
          this.currentLanguage == 'ar'
            ? 'قيمة هذا الحقل يجب ان تكون اكبر من القيمة السابقة'
            : 'This field cannot be less than the previous field'
        );
      }
    }

    if (event.target.id == 'pfActiveNoofSrvT') {
      let fromValue = this.getDataArray().at(i).get('pfActiveNoofSrvF').value;
      if (fromValue >= event.target.value) {
        this.getDataArray().at(i).get('pfActiveNoofSrvT').setErrors({ required: true });
        this.toasterService.showToastWarn(
          '',
          this.currentLanguage == 'ar'
            ? 'قيمة هذا الحقل يجب ان تكون اكبر من القيمة السابقة'
            : 'This field cannot be greater than the previous field'
        );
      }
    }

    if (event.target.id == 'pfActiveAmtSrvT') {
      let fromValue = this.getDataArray().at(i).get('pfActiveAmtSrvF').value;
      if (fromValue >= event.target.value) {
        this.getDataArray().at(i).get('pfActiveAmtSrvT').setErrors({ required: true });
        this.toasterService.showToastWarn(
          '',
          this.currentLanguage == 'ar'
            ? 'قيمة هذا الحقل يجب ان تكون اكبر من القيمة السابقة'
            : 'This field cannot be greater than the previous field'
        );
      }
    }
  }

  update() {
    const riskData = this.riskPortfolioForm.getRawValue();
    riskData.data?.map((ele: any, index: number) => {
      ele.seq == null ? (ele.seq = index + 1) : (ele.seq = ele.seq);
    });

    this.portfolioService
      .updateRiskPortfolio(riskData)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (this.isModal) {
          this.dialogRef.close({ cancel: false, confirm: true });
        } else {
          this.closeDialog();
        }
      });
  }
}
