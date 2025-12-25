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
    selector: 'micro-finance-review-requests',
    templateUrl: './review-requests.component.html',
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class ReviewRequestsComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  incentiveReviewRequestForm!: FormGroup;
  userSession!: LoginResponseModel;
  wfCodeList: any;
  stageIdList: any;

  constructor(
    injector: Injector,
    private incentiveService: IncentiveService,
    private lookupService: ApplicationLookupsService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.INCENTIVE-REVIEW-REQUEST-PAGE.MESSAGES.';
  }

  ngOnInit(): void {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.createForm();
    this.getParamsOnStart();
    this.getAppLanguage();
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
          let allData = (
            await lastValueFrom(
              this.incentiveService.getAllIncentiveReviewRequest({
                loanType: data['loanType'],
                prodType: data['prodType'],
              })
            )
          )?.result;
          let incentiveData = allData;
          this.populateBasicData(incentiveData);
          this.incentiveReviewRequestForm
            .get('prodType')
            .setValue(parseInt(data['prodType']));
          this.incentiveReviewRequestForm
            .get('loanType')
            .setValue(parseInt(data['loanType']));
        }
      });
  }

  populateBasicData(incentiveData: any) {
    if (incentiveData) {
      this.incentiveReviewRequestForm.patchValue(incentiveData);
    }
    if (incentiveData?.details) {
      this.getDataArray().clear();
      if (incentiveData.details?.length == 0) {
        this.addDataArrayItem();
      } else {
        this.getDataArray().clear();
        incentiveData.details?.forEach((data: any, index) => {
          this.onWfCodeChange(data.wfCode, index);
          this.getDataArray().push(
            this.getFormBuilder.group({
              wfCode: [data.wfCode],
              stageId: [data.stageId],
              amountNew: [data.amountNew],
              amountRenew: [data.amountRenew],
              options: [],
            })
          );
        });
      }
    }
  }

  createForm() {
    this.incentiveReviewRequestForm = this.getFormBuilder.group({
      prodType: [null, [Validators.required]],
      loanType: [null, [Validators.required]],
      details: this.getFormBuilder.array([
        this.getFormBuilder.group({
          wfCode: [null, [Validators.required]],
          stageId: [null, [Validators.required]],
          amountNew: [null, [Validators.required]],
          amountRenew: [null, [Validators.required]],
          options: [],
        }),
      ]),
    });
  }

  async onWfCodeChange(event: number, idx: number) {
    let res = (await lastValueFrom(this.lookupService.getAllReviewStageById(event)))
      .result;
    this.stageIdList = res.result ?? [];
    this.getDataArray()
      .at(idx)
      .get('options')
      .setValue(res ?? []);
  }

  getAllLookups() {
    forkJoin([this.lookupService.getWorkProcedure()])
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.wfCodeList = data[0].result.map((x) => {
          return {
            ...x,
            codeId: parseInt(x.codeId),
          };
        });
      });
  }

  dataArrayItem(data?: any) {
    if (data) {
      return this.getFormBuilder.group({
        wfCode: [data.wfCode],
        stageId: [data.stageId],
        amountNew: [data.amountNew],
        amountRenew: [data.amountRenew],
        options: [],
      });
    } else {
      return this.getFormBuilder.group({
        wfCode: [null, [Validators.required]],
        stageId: [null, [Validators.required]],
        amountNew: [null, [Validators.required]],
        amountRenew: [null, [Validators.required]],
        options: [],
      });
    }
  }

  getDataArray() {
    return this.incentiveReviewRequestForm.get('details') as UntypedFormArray;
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
    if (this.incentiveReviewRequestForm.invalid) {
      this.incentiveReviewRequestForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const incentiveNewRequestData = this.incentiveReviewRequestForm.getRawValue();
      incentiveNewRequestData.details.forEach((ele) => {
        delete ele.options;
      });
      this.incentiveService
        .saveIncentiveReviewRequest(incentiveNewRequestData)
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
