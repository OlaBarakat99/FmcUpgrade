import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import {
  FormArray,
  FormControl,
  FormGroup,
  UntypedFormArray,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { FinancialPoliciesService } from '@microSharedLib/services/financial-policies.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { lastValueFrom } from 'rxjs';
import { FundingSourcesModel } from '@microSharedLib/core/models/interfaace/Entity/FundingSourcesModel.interface';
import * as moment from 'moment';
import { GlEntriesService } from '@microSharedLib/services/gl-entries.service';
import { FinanceService } from '@microSharedLib/services/finance.service';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';

@Component({
    selector: 'micro-finance-add-edit-funding-sources',
    templateUrl: './add-edit-funding-sources.component.html',
    styleUrls: ['./add-edit-funding-sources.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class AddEditFundingSourcesComponent extends FusionBase implements OnInit {
  fundingSourcesLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'INSERT';
  editObject: any = {};
  fundingSourcesForm!: FormGroup;
  userSession!: LoginResponseModel;
  intCalcTypeList = [];
  intVarList = [];
  glNumberList = [];
  SubglList = [];
  SubglBalList = [];
  banksList = [];
  constructor(
    injector: Injector,
    private financeService: FinanceService,
    private lookupService: ApplicationLookupsService,
    private financialPoliciesService: FinancialPoliciesService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUNDING-SOURCES-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAllLookups();
    this.getAppLanguage();
    this.getParamsOnStart();
    this.createInterestsForm();
    this.getScreenPermissionOnStart();

    this.fundingSourcesForm.get('debtIntGlno').valueChanges.subscribe((data) => {
      if (data)
        this.financeService.getSubGlNumber(data).subscribe((result) => {
          this.SubglList = result.result;
        });
    });

    this.fundingSourcesForm.get('debtBalGlno').valueChanges.subscribe((data) => {
      if (data)
        this.financeService.getSubGlNumber(data).subscribe((result) => {
          this.SubglBalList = result.result;
        });
    });
  }

  createInterestsForm() {
    this.fundingSourcesForm = this.getFormBuilder.group({
      fsCode: [null, []],
      nameAr: [null, [Validators.required, CustomValidation.isArabicOnly, CustomValidation.startWithSpace]],
      nameEn: [null, [ Validators.required, CustomValidation.isEnglishOnly, CustomValidation.startWithSpace]],
      accountNo: [null, [Validators.required, CustomValidation.isnumeric]],
      fundingAmount: [null, [Validators.required]],
      bankNo: [null, [Validators.required]],
      usedAmt: [0],
      debtIntGlno: [null, []],
      debtBalGlno: [null, []],
      debtRate: [null, []],
      debtIntGlsub: [null, []],
      debtBalGlsub: [null, []],
      endDate: [null],
      startDate: [moment(new Date()).toDate(), [Validators.required]],
    });
    this.fundingSourcesForm.get('usedAmt').disable();
  }

  getAllLookups() {
    this.lookupService.getDomainSystemInterestCalculationTypes().subscribe((data) => {
      this.intCalcTypeList = data.result;
    });

    this.lookupService.getDomainSystemInterestVariable().subscribe((data) => {
      this.intVarList = data.result;
    });
    this.financeService.getGlNumberList().subscribe((data: any) => {
      this.glNumberList = data.result;
    });
    this.lookupService.getAllBanks().subscribe((data: any) => {
      this.banksList = data.result.map((x) => {
        return {
          ...x,
          codeId: Number(x.codeId),
        };
      });
    });
  }

  closeDialog() {
    this.getRouter().navigate(['/financial-policies/funding-sources']);
  }

  getAppLanguage(): void {
    this.fundingSourcesLanguage = this.getFusionHelper().getActiveLanguage(
      LocalStorageKeys.APP_LANG
    );
    this.getTranslation()
      .onLangChange.pipe(untilDestroyed(this))
      .subscribe((lang) => {
        this.fundingSourcesLanguage = lang?.lang;
      });
  }

  async getParamsOnStart() {
    this.getActivatedRoute()
      .params.pipe(untilDestroyed(this))
      .subscribe(async (data) => {
        if (data && data['id']) {
          let allData = (
            await lastValueFrom(
              this.financialPoliciesService.getOneFundingSources(data['id'])
            )
          )?.result;
          this.populateBasicData(allData);
          if (data['mode'] === 'VIEW') {
            this.isEditMode = 'VIEW';
            this.fundingSourcesForm.disable({ emitEvent: true });
          } else {
            this.isEditMode = 'UPDATE';
          }
        } else {
          this.isEditMode = 'INSERT';
        }
      });
  }

  populateBasicData(userData: any) {
    let data: FundingSourcesModel = userData;
    this.fundingSourcesForm.patchValue(data[0]);
    this.fundingSourcesForm.get('usedAmt').disable();
    this.fundingSourcesForm.get('startDate').disable();
  }

  save() {
    const fundingSourcesData = this.fundingSourcesForm.getRawValue();
    delete fundingSourcesData.expCode;
    (fundingSourcesData.startDate = moment(fundingSourcesData.refDate).format(
      'DD/MM/YYYY'
    )),
      (fundingSourcesData.endDate = moment(fundingSourcesData.refDate).format(
        'DD/MM/YYYY'
      )),
      this.financialPoliciesService
        .createFundingSources(fundingSourcesData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.closeDialog();
        });
  }

  update() {
    const fundingSourcesData = this.fundingSourcesForm.getRawValue();
    (fundingSourcesData.startDate = moment(fundingSourcesData.refDate).format(
      'DD/MM/YYYY'
    )),
      (fundingSourcesData.endDate = moment(fundingSourcesData.refDate).format(
        'DD/MM/YYYY'
      )),
      this.financialPoliciesService
        .updateFundingSources(fundingSourcesData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.closeDialog();
        });
  }
}
