import {
  ChangeDetectorRef,
  Component,
  Injector,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
} from '@angular/core';
import { FormArray, FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FormAuthorityService } from '@fusionServices/form-authority.service';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { LookupService } from '@microSharedLib/services/lookups.service';
import { RejectionReasonsService } from '@microSharedLib/services/rejection-reasons.service';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as moment from 'moment';
import { lastValueFrom } from 'rxjs';

@Component({
    selector: 'micro-finance-fund-personal-refuse-reasons',
    templateUrl: './fund-personal-refuse-reasons.component.html',
    styleUrls: ['./fund-personal-refuse-reasons.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FundPersonalRefuseReasonsComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  refuseList: any[] = [];
  statusList = [];
  docsList = [];
  @Input('formInstance') formInstance: FormGroup;
  @Input('isEditMode') isEditMode: 'INSERT' | 'UPDATE';
  @Input('buttonTabRoles') buttonTabRoles!: any;
  @Input('updateObj') updateObj!: any;
  fundState: string;
  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private fundService: FundingRequestService,
    private lookupMangementService: LookupService,
    private formAuthorityService: FormAuthorityService,
    public rejectionReasonsService: RejectionReasonsService,
    private cdr: ChangeDetectorRef
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUNDING-PERSONAL-REQUEST.MESSAGES.';
  }
  ngOnChanges() {
    this.applyFormAuthority();
  }
  ngOnInit(): void {
    this.getAppLanguage();
    this.getLookupOnStart();
    this.fundState = this.rejectionReasonsService.pervState;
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
    const docsPayload = {
      layerCode: this.updateObj.layerCode,
      loanType: this.updateObj.loanType,
      prodType: this.updateObj.prodType,
    };

    this.docsList =
      (await lastValueFrom(this.lookupService.getProductsDocs(docsPayload))).result ?? [];
    this.lookupMangementService
      .getLookup('getRefuseStatus', this.lookupService.getRefuseStatus())
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.statusList = data;
      });
    this.lookupMangementService
      .getLookup('getRefuseReasons', this.lookupService.getRefuseReasons())
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.refuseList = data;
        this.getAllRejectionData();
      });
  }
  onChangeItemId(e: any, idx: any) {
    if (e == 701) {
      this.getRefusseArray.at(idx).get('ids').addValidators(Validators.required);
      this.getRefusseArray.updateValueAndValidity();
    } else {
      this.getRefusseArray.at(idx).get('ids').removeValidators(Validators.required);
      this.getRefusseArray.updateValueAndValidity();
    }
  }
  private applyFormAuthority(): void {
    if (!this.getRefusseArray || !this.buttonTabRoles?.enabledTabs) {
      return;
    }

    setTimeout(() => {
      this.formAuthorityService.applyFormAuthority(
        this.formInstance,
        this.buttonTabRoles.enabledTabs
      );

      this.cdr.detectChanges();
    });
  }
  async getAllRejectionData() {
    this.getRefusseArray.clear();

    try {
      const res = (
        await lastValueFrom(
          this.fundService.getRejectionData(
            this.formInstance.get('fundInfo.ticketId').value
          )
        )
      ).result;
      if (res.length > 0) {
        res.forEach((ele, idx) => {
          this.getRefusseArray.push(
            this.getFormBuilder.group({
              itemId: [String(ele.itemId).valueOf(), [Validators.required]],
              rejectedComment: [
                ele.rejectedComment,
                [
                  Validators.required,
                  CustomValidation.startWithSpace,
                  CustomValidation.isFirstLetterEnglishArabicAlphaNumeric,
                ],
                ,
              ],
              createDate: [moment(new Date()).format('DD/MM/YYYY')],
              rejectId: [ele.rejectId],
              solvedComment: [ele.solvedComment],
              seqNo: [ele.seqNo],
              status: [ele.status],
              ids: [ele.ids.map(Number)],
            })
          );
        });
      }
      if (this.rejectionReasonsService.pervState === 'REFUSED') {
        this.rejectionReasonsService.disableAllForms();
      } else {
        this.applyFormAuthority();
      }
      this.cdr.detectChanges();
    } catch (error) {
      this.getAlertToaster().showToastError('', 'Cannot fetch data, pleae try again');
    }
  }
  get getRefusseArray() {
    return this.formInstance.get('refuseReasons') as FormArray;
  }

  addRefuseItem() {
    this.getRefusseArray.insert(
      0,
      this.getFormBuilder.group({
        createDate: [moment(new Date()).format('DD/MM/YYYY')],
        itemId: [null, [Validators.required]],
        rejectedComment: [
          null,
          [
            Validators.required,
            CustomValidation.startWithSpace,
            CustomValidation.isFirstLetterEnglishArabicAlphaNumeric,
          ],
        ],
        rejectId: [null],
        solvedComment: [null],
        seqNo: [null],
        status: ['O'],
        ids: [],
      })
    );
  }

  removeRefuseItem(idx: number) {
    this.getRefusseArray.removeAt(idx);
  }

  save() {
    if (this.getRefusseArray.invalid) {
      this.getRefusseArray?.markAllAsTouched();
      this.getRefusseArray?.markAsDirty();
      this.getAlertToaster().showToastWarn('', 'Please fill required fields');
    } else {
      const formData = this.getRefusseArray.getRawValue();
      let finalData = {
        ticketId: this.formInstance.get('fundInfo.ticketId').value,
        data: formData,
      };
      this.fundService
        .updateRejection(finalData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.getAllRejectionData();
          }
        });
    }
  }
}
