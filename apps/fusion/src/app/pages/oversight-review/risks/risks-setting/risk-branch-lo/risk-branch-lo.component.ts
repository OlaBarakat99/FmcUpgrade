import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormGroup, UntypedFormArray, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { PortfolioService } from '@microSharedLib/services/portfolio.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DynamicDialogRef } from 'primeng/dynamicdialog';
import { lastValueFrom } from 'rxjs';

@Component({
    selector: 'micro-finance-risk-branch-lo',
    templateUrl: './risk-branch-lo.component.html',
    styleUrls: ['./risk-branch-lo.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class RiskBranchLoComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'UPDATE';
  editObject: any = {};
  riskBranchLoForm!: FormGroup;
  userSession!: LoginResponseModel;
  isModal: boolean = false;

  constructor(
    injector: Injector,
    private portfolioService: PortfolioService,
    private dialogRef: DynamicDialogRef
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.RISK-BRANCH-LO-PAGE.MESSAGES.';
  }

  ngOnInit(): void {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.createRiskBranchLoForm();
    this.getParamsOnStart();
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
              this.portfolioService.getRiskBranchLo(data['prodType'], data['loanType'])
            )
          )?.result;
          let riskLayersData = allData;
          riskLayersData.regionArea = 0;
          this.populateBasicData(riskLayersData);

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

  populateBasicData(riskData: any) {
    if (riskData) {
      this.riskBranchLoForm.patchValue(riskData);
    }
  }

  createRiskBranchLoForm() {
    this.riskBranchLoForm = this.getFormBuilder.group({
      loanType: [null],
      prodType: [null],
      regionArea: [0],
      branchSetup: this.getFormBuilder.group({
        riskRateNew: [null, Validators.required],
        riskRateRenew: [null, Validators.required],
        riskRate: [null, Validators.required],
      }),
      loSetup: this.getFormBuilder.group({
        riskRateNew: [null, Validators.required],
        riskRateRenew: [null, Validators.required],
        riskRate: [null, Validators.required],
      }),
    });
  }

  closeModal() {
    this.dialogRef.close({ cancel: true, confirm: false });
  }

  closeDialog() {
    this.getRouter().navigate(['/oversight-review/risks-setting']);
  }

  update() {
    if (this.riskBranchLoForm.invalid) {
      this.riskBranchLoForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const riskData = this.riskBranchLoForm.getRawValue();

      this.portfolioService
        .updateRiskBranchLo(riskData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (this.isModal) {
            this.dialogRef.close({ cancel: false, confirm: true });
          } else {
            this.getAlertToaster().showToastSuccess(
              '',
              'Branch and loan officier Risk Updated Well'
            );
            this.closeDialog();
          }
        });
    }
  }
}
