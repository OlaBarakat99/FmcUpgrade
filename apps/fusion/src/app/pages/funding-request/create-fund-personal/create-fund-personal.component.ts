import { Component, Injector, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { Menu } from 'primeng/menu';
import { FundProductsType } from '../models/FundProductsType.enum';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';

@Component({
    selector: 'micro-finance-create-fund-personal',
    templateUrl: './create-fund-personal.component.html',
    styleUrls: ['./create-fund-personal.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class CreateFundPersonalComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  userSession!: LoginResponseModel;
  fundPersonalForm: FormGroup;
  isEditMode: 'INSERT' | 'UPDATE' = 'INSERT';

  constructor(injector: Injector) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUNDING-PERSONAL-REQUEST.MESSAGES.';
  }

  async ngOnInit() {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.createFundPersonalForm();
    this.getAppLanguage();
    this.isEditMode = 'INSERT';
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

  createFundPersonalForm() {
    this.fundPersonalForm = this.getFormBuilder.group({
      // بيانات التمويل
      fundInfo: this.formBuilder.group({
        prodType: [FundProductsType.FUND_PERSONAL],
        loanType: [null, [Validators.required]],
        ticketId: [null],
        reqAmount: [null, [Validators.required]],
        reqNoOfksts: [null, [Validators.required]],
        idno: [null, [Validators.required, CustomValidation.isValidNationalId]],
        customerName: [{ value: null, disabled: true }],
        orgId: [{ value: null, disabled: true }, []],
        approvedAmount: [null],
        approvedNoOfksts: [{ value: null, disabled: true }],
        serviceId: [{ value: null, disabled: true }],
        wfCode: [{ value: null, disabled: true }],
        risk: [{ value: null, disabled: true }],
        riskState: [{ value: null, disabled: true }],
        kstValue: [{ value: null, disabled: true }],
        pTotalAmount: [{ value: null, disabled: true }],
        pAddedValue: [{ value: null, disabled: true }],
        pNetDeliveredToCust: [{ value: null, disabled: true }],
        fundingTotalAmount: [{ value: null, disabled: true }],
        approveValue: [{ value: null, disabled: true }],
        promotionName: [{ value: '', disabled: true }],
        brCode: [this.userSession.brCode],
        templates: [],
      }),
    });
  }
}
