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
    selector: 'micro-finance-transportation',
    templateUrl: './transportation.component.html',
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class TransportationComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  incentiveTransportationForm!: FormGroup;
  userSession!: LoginResponseModel;
  jobCodeList: any;

  constructor(
    injector: Injector,
    private incentiveService: IncentiveService,
    private lookupService: ApplicationLookupsService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.INCENTIVE-TRANSPORTATION-PAGE.MESSAGES.';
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
              this.incentiveService.getAllIncentiveTransportation({
                loanType: data['loanType'],
                prodType: data['prodType'],
              })
            )
          )?.result;
          let incentiveData = allData;
          this.populateBasicData(incentiveData);
          this.incentiveTransportationForm
            .get('prodType')
            .setValue(parseInt(data['prodType']));
          this.incentiveTransportationForm
            .get('loanType')
            .setValue(parseInt(data['loanType']));
        }
      });
  }

  populateBasicData(incentiveData: any) {
    this.incentiveTransportationForm.patchValue(incentiveData);
    if (incentiveData) {
      this.getDataArray().clear();
      if (incentiveData?.length == 0) {
        this.addDataArrayItem();
      } else {
        this.getDataArray().clear();
        incentiveData?.details.forEach((data: any) => {
          this.getDataArray().push(
            this.getFormBuilder.group({
              jobCode: [data.jobCode],
              amountNew: [data.amountNew],
              amountRenew: [data.amountRenew],
            })
          );
        });
      }
    }
  }

  createForm() {
    this.incentiveTransportationForm = this.getFormBuilder.group({
      prodType: [null, [Validators.required]],
      loanType: [null, [Validators.required]],
      details: this.getFormBuilder.array([
        this.getFormBuilder.group({
          jobCode: [null, [Validators.required]],
          amountNew: [null, [Validators.required]],
          amountRenew: [null, [Validators.required]],
        }),
      ]),
    });
  }

  getAllLookups() {
    forkJoin([this.lookupService.getOneBasicData('USER_JOB')])
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.jobCodeList = data[0].result;
        // .map((x) => {
        //   return {
        //     ...x,
        //     codeId: parseInt(x.codeId),
        //   };
        // });
      });
  }

  dataArrayItem(data?: any) {
    if (data) {
      return this.getFormBuilder.group({
        jobCode: [data.jobCode],
        amountNew: [data.amountNew],
        amountRenew: [data.amountRenew],
      });
    } else {
      return this.getFormBuilder.group({
        jobCode: [null, [Validators.required]],
        amountNew: [null, [Validators.required]],
        amountRenew: [null, [Validators.required]],
      });
    }
  }

  getDataArray() {
    return this.incentiveTransportationForm.get('details') as UntypedFormArray;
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
    if (this.incentiveTransportationForm.invalid) {
      this.incentiveTransportationForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const incentiveNewRequestData = this.incentiveTransportationForm.getRawValue();
      this.incentiveService
        .saveIncentiveTransportation(incentiveNewRequestData)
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
