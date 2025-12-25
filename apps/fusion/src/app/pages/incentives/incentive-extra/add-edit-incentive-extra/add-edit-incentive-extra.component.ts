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
import { IncentiveService } from '@microSharedLib/services/incentive.service';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as moment from 'moment';
import { forkJoin, lastValueFrom } from 'rxjs';
@Component({
    selector: 'micro-finance-add-edit-incentive-extra',
    templateUrl: './add-edit-incentive-extra.component.html',
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class AddEditIncentiveExtraComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'INSERT';
  incentiveForm!: FormGroup;
  userSession!: LoginResponseModel;
  branchesList: any;
  actionTypeList: any;
  usersList: any;
  reasonList: any;

  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private incentiveService: IncentiveService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.INCENTIVE-EXTRA-PAGE.MESSAGES.';
  }

  ngOnInit() {
    this.getAllLookups();
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.createIncentiveForm();
    this.getParamsOnStart();
    this.startDateChange();
    this.endDateChange();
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
        if (data && data['seq']) {
          this.isEditMode = 'UPDATE';
          let allData = (
            await lastValueFrom(
              this.incentiveService.getIncentiveExtraBySeq({
                seq: data['seq'],
              })
            )
          )?.result;
          let incentiveData = allData;
          this.incentiveForm.get('seq').setValue(data['seq']);
          this.populateBasicData(incentiveData);
        }
      });
  }

  populateBasicData(incentiveData: any) {
    this.incentiveForm.patchValue(incentiveData);
    this.changeBranch(incentiveData.brCode);
    this.incentiveForm.get('brCode').disable();
    this.incentiveForm.get('usrNo').disable();
    this.incentiveForm.get('actionType').disable();
    let postedAmt = this.incentiveForm.get('postedAmt').value;
    if (postedAmt == 0 || this.isEditMode === 'UPDATE') {
      this.incentiveForm.get('startDate').disable();
    } else {
      this.incentiveForm.get('startDate').enable();
    }
  }

  getAllLookups() {
    forkJoin([
      this.lookupService.getAllBranches(),
      this.incentiveService.getLookupIncentiveByCatId('EXTRA_ACTION_TYPE'),
      this.lookupService.getOneBasicData('EXTRA_INC_REASON'),
    ])
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.branchesList = data[0].result;
        this.actionTypeList = data[1].result;
        this.reasonList = data[2].result.map((res) => {
          return {
            ...res,
            codeId: parseInt(res.codeId),
          };
        });
      });
  }

  changeAmt(e) {
    let postedAmt = this.incentiveForm.get('postedAmt').value;
    if (e < postedAmt) {
      this.incentiveForm.get('amt').setErrors([Validators.required]);
      this.getAlertToaster().showToastWarn(
        '',
        'المبلغ المخصص يجب ان يكون أكبر من القيمة المرحلة'
      );
    } else {
      this.incentiveForm.get('amt').clearValidators();
      this.getAlertToaster().closeToaster();
    }
  }

  async changeBranch(e: any) {
    let res = (await lastValueFrom(this.lookupService.getAllUserByBranchCode(e))).result;
    this.usersList = res ?? [];
  }

  createIncentiveForm() {
    this.incentiveForm = this.getFormBuilder.group({
      seq: [null],
      brCode: [null, [Validators.required]],
      brNameAr: [null],
      brNameEn: [null],
      usrNo: [null, [Validators.required]],
      usrNameAr: [null],
      usrNameEn: [null],
      amt: [null, [Validators.required]],
      actionType: [null, [Validators.required]],
      actionTypeAr: [null],
      actionTypeEn: [null],
      reason: [null, [Validators.required]],
      startDate: [null, [Validators.required]],
      endDate: [null, [Validators.required]],
      activeFlag: ['Y', [Validators.required]],
      lastPostDate: [{ value: null, disabled: true }],
      postedAmt: [{ value: null, disabled: true }],
      notPostedAmt: [{ value: null, disabled: true }],
    });
  }

  startDateChange() {
    if (this.isEditMode == 'INSERT') {
      let startDate: Date;
      let appDate: Date;

      this.incentiveForm
        .get('startDate')
        .valueChanges.pipe(untilDestroyed(this))
        .subscribe((date) => {
          startDate = new Date(date);
          appDate = new Date(this.userSession.appDate);

          if (startDate < appDate) {
            this.incentiveForm
              .get('startDate')
              .setErrors({ greaterThanAppDate: true }, { emitEvent: true });
          } else {
            this.incentiveForm.get('startDate').setErrors(null);
          }
        });
    }
  }

  endDateChange() {
    let startDate: Date;
    let endDate: Date;

    this.incentiveForm
      .get('endDate')
      .valueChanges.pipe(untilDestroyed(this))
      .subscribe((date) => {
        startDate = new Date(this.incentiveForm.get('startDate').value);
        endDate = new Date(date);
        if (endDate < startDate) {
          this.incentiveForm
            .get('endDate')
            .setErrors({ endDateGreaterThanOpenDate: true }, { emitEvent: true });
        } else {
          this.incentiveForm.get('endDate').setErrors(null);
        }
      });
  }

  save() {
    if (this.incentiveForm.invalid) {
      this.incentiveForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      let incentiveData = this.incentiveForm.getRawValue();
      for (const key in incentiveData) {
        if (incentiveData[key] instanceof Date) {
          incentiveData[key] = moment(incentiveData[key]).format('DD/MM/YYYY');
        }
      }
      this.incentiveService
        .saveIncentiveExtra(incentiveData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.getAlertToaster().showToastSuccess('', 'Incentive Saved Well');
          this.closeDialog();
        });
    }
  }

  update() {
    if (this.incentiveForm.invalid) {
      this.incentiveForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      let incentiveData = this.incentiveForm.getRawValue();
      for (const key in incentiveData) {
        if (incentiveData[key] instanceof Date) {
          incentiveData[key] = moment(incentiveData[key]).format('DD/MM/YYYY');
        }
      }
      this.incentiveService
        .updateIncentiveExtra(incentiveData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.getAlertToaster().showToastSuccess('', 'Incentive Updated Well');
          this.closeDialog();
        });
    }
  }

  closeDialog() {
    this.getRouter().navigate(['/incentives/incentive-extra']);
  }
}
