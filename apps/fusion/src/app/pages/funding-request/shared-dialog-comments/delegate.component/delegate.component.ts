import { Component, Injector, Input, OnChanges, OnInit } from '@angular/core';
import { FormArray, FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as moment from 'moment';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { lastValueFrom } from 'rxjs';

@Component({
    selector: 'micro-finance-delegate-component',
    templateUrl: './delegate.component.html',
    styleUrls: ['./delegate.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class DelegateComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  refuseList: any[] = [];
  wfStagesList: any;
  docsList = [];
  @Input('isEditMode') isEditMode: 'INSERT' | 'UPDATE';
  delegateForm: FormGroup;
  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private fundService: FundingRequestService,
    private ref: DynamicDialogRef,
    public config: DynamicDialogConfig
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUNDING-SME-REQUEST.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.getLookupOnStart();
    this.createDelegateForm();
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
    this.wfStagesList =
      (
        await lastValueFrom(
          this.fundService.queryFindByTicketUsers(this.config.data.ticketId)
        )
      ).result ?? [];
    ///////docs list
    const data = this.config.data.data;
    const docsPayload = {
      layerCode: data.layerCode,
      loanType: data.loanType,
      prodType: data.prodType,
    };
    this.docsList =
      (await lastValueFrom(this.lookupService.getProductsDocs(docsPayload))).result ?? [];
  }
  createDelegateForm() {
    this.delegateForm = this.getFormBuilder.group({
      steps: this.getFormBuilder.array([
        this.getFormBuilder.group({
          itemId: [null, [Validators.required]],
          stageId: [null, [Validators.required]],
          rejectedComment: [
            null,
            [
              Validators.required,
              CustomValidation.startWithSpace,
              CustomValidation.isFirstLetterEnglishArabicAlphaNumeric,
            ],
          ],
          ids: [[]],
        }),
      ]),
    });
  }
  onChangeItemId(e: any, idx: any) {
    if (e == 701) {
      this.getRefusseArray.at(idx).get('ids').addValidators(Validators.required);
      this.getRefusseArray.updateValueAndValidity();
    } else {
      this.getRefusseArray.at(idx).get('ids').setValue([]);
      this.getRefusseArray.at(idx).get('ids').setValidators([]);
      this.getRefusseArray.at(idx).get('ids').updateValueAndValidity();
    }
  }
  get getRefusseArray() {
    return this.delegateForm.get('steps') as FormArray;
  }

  addRefuseItem() {
    this.getRefusseArray.push(
      this.getFormBuilder.group({
        itemId: [null, [Validators.required]],
        stageId: [null, [Validators.required]],
        rejectedComment: [
          null,
          [
            Validators.required,
            CustomValidation.startWithSpace,
            CustomValidation.isFirstLetterEnglishArabicAlphaNumeric,
          ],
        ],
        ids: [[]],
      })
    );
  }
  removeRefuseItem(idx: number) {
    this.getRefusseArray.removeAt(idx);
  }
  save() {
    this.ref.close({
      steps: this.getRefusseArray.getRawValue(),
      currentCommand: this.config.data.id,
    });
  }
}
