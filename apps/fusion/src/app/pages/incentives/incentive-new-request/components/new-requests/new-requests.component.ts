import {
  Component,
  Injector,
  KeyValueDiffers,
  OnInit,
  ViewEncapsulation,
} from '@angular/core';
import {
  FormArray,
  FormControl,
  FormGroup,
  UntypedFormArray,
  Validators,
} from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { IncentiveService } from '@microSharedLib/services/incentive.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { forkJoin, lastValueFrom } from 'rxjs';

@Component({
    selector: 'micro-finance-new-requests',
    templateUrl: './new-requests.component.html',
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class NewRequestsComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  incentiveNewRequestForm!: FormGroup;
  userSession!: LoginResponseModel;
  valueTypeList: any;
  hireMonthList: any;
  experiencesMonthsList: any;
  riskRateList: any;

  constructor(injector: Injector, private incentiveService: IncentiveService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.INCENTIVE-NEW-REQUESTS-MODAL-PAGE.MESSAGES.';
  }

  ngOnInit(): void {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.createForm();
    this.getAllLookups();

    this.getParamsOnStart();
    this.getAppLanguage();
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
              this.incentiveService.getAllIncentiveNewRequest(data['loanType'])
            )
          )?.result;
          let incentiveData = allData;
          this.populateBasicData(incentiveData);
          this.incentiveNewRequestForm
            .get('prodType')
            .setValue(parseInt(data['prodType']));
          this.incentiveNewRequestForm
            .get('loanType')
            .setValue(parseInt(data['loanType']));
        }
      });
  }

  populateBasicData(incentiveData: any) {
    this.incentiveNewRequestForm.patchValue(incentiveData);

    if (incentiveData?.details) {
      this.getDataArray().clear();
      if (incentiveData.details?.length == 0) {
        this.addDataArrayItem();
      } else {
        incentiveData.details?.forEach((data: any) => {
          this.getDataArray().push(
            this.getFormBuilder.group({
              valueRenew: [data.valueRenew],
              valueNew: [data.valueNew],
              risk: [data.risk],
              hireMonth: [data.hireMonth],
              experienceMonths: [data.experienceMonths],
              seq: [data.seq],
            })
          );
        });
      }
    }
  }

  createForm() {
    this.incentiveNewRequestForm = this.getFormBuilder.group({
      loanType: [null, [Validators.required]],
      prodType: [null, [Validators.required]],
      valueType: [0, [Validators.required]],
      details: this.getFormBuilder.array([
        this.getFormBuilder.group({
          valueRenew: [null, [Validators.required]],
          valueNew: [null, [Validators.required]],
          risk: [0, [Validators.required]],
          hireMonth: [0, [Validators.required]],
          experienceMonths: [0, [Validators.required]],
          seq: [null],
        }),
      ]),
    });
  }

  getAllLookups() {
    forkJoin([
      this.incentiveService.getLookupIncentiveByCatId('VALUE_TYPE'),
      this.incentiveService.getLookupIncentiveByCatId('HIRE_MONTH'),
      this.incentiveService.getLookupIncentiveByCatId('EXPERIENCE_MONTHS'),
      this.incentiveService.getLookupIncentiveByCatId('RISK_RATE'),
    ])
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.valueTypeList = data[0].result;
        this.hireMonthList = data[1].result;
        this.experiencesMonthsList = data[2].result;
        this.riskRateList = data[3].result;
      });
  }

  dataArrayItem(data?: any) {
    if (data) {
      return this.getFormBuilder.group({
        valueRenew: [data.valueRenew],
        valueNew: [data.valueNew],
        risk: [data.risk],
        hireMonth: [data.hireMonth],
        experienceMonths: [data.experienceMonths],
        seq: [data.seq],
      });
    } else {
      return this.getFormBuilder.group({
        valueRenew: [null, [Validators.required]],
        valueNew: [null, [Validators.required]],
        risk: [0, [Validators.required]],
        hireMonth: [0, [Validators.required]],
        experienceMonths: [0, [Validators.required]],
        seq: [null],
      });
    }
  }

  getDataArray() {
    return this.incentiveNewRequestForm.get('details') as UntypedFormArray;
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

  save() {
    if (this.incentiveNewRequestForm.invalid) {
      this.incentiveNewRequestForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      let incentiveNewRequestData = this.incentiveNewRequestForm.getRawValue();
      incentiveNewRequestData.details?.map((ele) => delete ele.seq);
      incentiveNewRequestData.details?.map((ele: any, index: number) => {
        ele.seq ? (ele.seq = ele.seq) : (ele.seq = index + 1);
      });
      this.incentiveService
        .saveIncentiveNewRequest(incentiveNewRequestData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.getAlertToaster().showToastSuccess('', 'Incentive Updated Well');
          this.closeDialog();
        });
    }
  }

  closeDialog() {
    this.getRouter().navigate(['/incentives/incentive-new-request']);
  }
}
