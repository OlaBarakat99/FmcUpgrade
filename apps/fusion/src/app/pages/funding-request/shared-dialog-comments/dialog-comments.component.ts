import { Component, Injector, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';

@Component({
    selector: 'micro-finance-dialog-comments',
    templateUrl: './dialog-comments.component.html',
    styleUrls: ['./dialog-comments.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class DialogCommentsComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  saveRequestComment: string = null;
  saveRequestStage: number = null;
  wfStagesList: any;
  dialogConfig: any;
  noOfKsts: number;
  amount: number;
  requestForm: FormGroup;
  maxAmount: number;
  maxNoOfKsts: number;
  constructor(
    injector: Injector,
    private ref: DynamicDialogRef,
    public config: DynamicDialogConfig,
    private fundService: FundingRequestService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUNDING-PERSONAL-REQUEST.MESSAGES.';
    this.dialogConfig = this.config.data;
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.requestForm = this.getFormBuilder.group({
      saveRequestComment: [
        '',
        [
          Validators.required,
          CustomValidation.startWithSpace,
          CustomValidation.isFirstLetterEnglishArabicAlphaNumeric,
        ],
      ],
      noOfKsts: [null, []],
      amount: [null, []],
    });
    if (this.config.data.id == 'DELEGATE') {
      this.fundService
        .queryFindByTicketUsers(this.config.data.ticketId)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.wfStagesList = data.result;
          }
        });
    }
  }
  getMaxAmout() {
    this.maxAmount = this.dialogConfig.loanDataRef
      ? this.dialogConfig.loanDataRef.fundInfo.approvedAmount
        ? this.dialogConfig.loanDataRef.fundInfo.approvedAmount
        : this.dialogConfig.loanDataRef.fundInfo.reqAmount
      : null;
    return this.maxAmount;
  }
  getMaxNoOfKsts() {
    this.dialogConfig.loanDataRef
      ? (this.maxNoOfKsts = this.dialogConfig.loanDataRef.fundInfo.approvedNoOfksts
          ? this.dialogConfig.loanDataRef.fundInfo.approvedNoOfksts
          : this.dialogConfig.loanDataRef.fundInfo.reqNoOfksts)
      : null;
    return this.maxNoOfKsts;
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

  onCloseDialog() {
    this.ref.close({ cancel: true, confirm: false });
  }
  get requestFormObj() {
    return this.requestForm.getRawValue();
  }
  save() {
    this.ref.close({
      comment: this.requestFormObj.saveRequestComment,
      stageId: this.saveRequestStage,
      currentCommand: this.config.data.id,
      noOfKsts: this.requestFormObj.noOfKsts,
      amount: this.requestFormObj.amount,
    });
  }
}
