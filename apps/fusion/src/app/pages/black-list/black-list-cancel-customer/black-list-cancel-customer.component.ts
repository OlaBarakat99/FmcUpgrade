import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { FinancialPoliciesService } from '@microSharedLib/services/financial-policies.service';
import { PortfolioService } from '@microSharedLib/services/portfolio.service';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';

@Component({
    selector: 'micro-finance-black-list-cancel-customer',
    templateUrl: './black-list-cancel-customer.component.html',
    styleUrls: ['./black-list-cancel-customer.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class BlackListCancelCustomerComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' = 'INSERT';
  blackListForm!: FormGroup;
  userSession!: LoginResponseModel;

  constructor(
    injector: Injector,
    private portfolioService: PortfolioService,
    private financialPoliciesService: FinancialPoliciesService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.BLACK-LIST-ADD-CUSTOMER-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.createBlackListForm();
    await this.getScreenPermissionOnStart();

  }
  getCustomerId() {
    if (!this.blackListForm.get('idNo').valid) return;
    let customerId = this.blackListForm.get('idNo').value;
    this.financialPoliciesService
      .getCustomerFullName(customerId)
      .pipe(untilDestroyed(this))
      .subscribe((res: any) => {
        if (res.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.blackListForm.get('usrName').setValue(res.result[0]?.fullname);
        }
      });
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

  createBlackListForm() {
    this.blackListForm = this.getFormBuilder.group({
      idNo: [null, [Validators.required, CustomValidation.isValidNationalId]],
      usrName: [{ value: null, disabled: true }],
      usrNo: [{ value: this.userSession.usrno, disabled: true }, [Validators.required]],
      notes: [null, [Validators.required]],
    });
  }

  closeDialog() {
    this.getRouter().navigate(['/dashboard']);
  }

  save() {
    if (this.blackListForm.invalid) {
      this.blackListForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const blackListData = this.blackListForm.getRawValue();
      blackListData.idNo = blackListData.idNo.toString();
      delete blackListData.usrName;
      this.portfolioService
        .deleteCustomerBlackList(blackListData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.closeDialog();
        });
    }
  }
}
