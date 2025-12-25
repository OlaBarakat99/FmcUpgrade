import {
  Component,
  Injector,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
} from '@angular/core';
import { FormArray, FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FundTabsButtonModel } from '@fusionPages/funding-request/models/FundTabsButtons.interface';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as moment from 'moment';
import { lastValueFrom } from 'rxjs';

@Component({
    selector: 'micro-finance-fund-group-refuse-reason',
    templateUrl: './fund-group-refuse-reason.component.html',
    styleUrls: ['./fund-group-refuse-reason.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FundGroupRefuseReasonComponent
  extends FusionBase
  implements OnInit, OnChanges
{
  currentLanguage: string = '';
  refuseList: any[] = [];
  @Input('formInstance') formInstance: FormGroup;
  @Input('isEditMode') isEditMode: 'INSERT' | 'UPDATE';
  @Input('buttonTabRoles') buttonTabRoles!: FundTabsButtonModel;

  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private fundService: FundingRequestService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUNDING-GROUP-REQUEST.MESSAGES.';
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.isEditMode === 'UPDATE') {
      this.getLookupOnStart();
      this.getAllRejectionData();
    }
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.getLookupOnStart();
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

  async getLookupOnStart() {
    let res = (await lastValueFrom(this.lookupService.getRefuseReasons())).result ?? [];
    this.refuseList = res;
  }

  async getAllRejectionData() {
    try {
      const res = (
        await lastValueFrom(
          this.fundService.getRejectionData(
            this.formInstance.get('fundInfo.ticketId').value
          )
        )
      ).result;
      // start fill data
      if (res.length > 0) {
        this.getRefusseArray.removeAt(0);
        res.forEach((ele, idx) => {
          this.getRefusseArray.push(
            this.getFormBuilder.group({
              itemId: [String(ele.itemId).valueOf(), [Validators.required]],
              seqNo: [ele.seqNo],
              rejectedComment: [ele.rejectedComment, [Validators.required]],
              createDate: [moment(new Date()).format('DD/MM/YYYY')],
              rejectId: [ele.rejectId],
              solvedComment: [ele.solvedComment],
            })
          );
        });
        this.getRefusseArray.disable({ emitEvent: true });
      }
    } catch (error) {
      this.getAlertToaster().showToastError('', 'Cannot fetch data, pleae try again');
    }
  }

  get getRefusseArray() {
    return this.formInstance.get('refuseReasons') as FormArray;
  }

  addRefuseItem() {
    if (this.getRefusseArray.at(this.getRefusseArray.length - 1).invalid) {
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
    } else {
      this.getRefusseArray.push(this.refuseControlItem());
    }
  }

  refuseControlItem() {
    return this.getFormBuilder.group({
      createDate: [moment(new Date()).format('DD/MM/YYYY')],
      itemId: [null, [Validators.required]],
      rejectedComment: [null, [Validators.required]],
      rejectId: [null],
      solvedComment: [null],
    });
  }

  removeRefuseItem(idx: number) {
    this.getRefusseArray.removeAt(idx);
  }

  save() {
    if (this.getRefusseArray.invalid) {
      this.getRefusseArray.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Please fill required fields');
    } else {
      const formData = this.getRefusseArray.getRawValue();
      let finalData = {
        serviceId: this.formInstance.get('fundInfo.serviceId').value,
        seqNo: +this.formInstance.get('currentStepId').value,
        data: formData,
      };
      this.fundService
        .updateRejection(finalData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.getAlertToaster().showToastSuccess('', 'Saved Success');
          } else {
            this.getAlertToaster().showToastError('', 'Please try to save again');
          }
        });
    }
  }
}
