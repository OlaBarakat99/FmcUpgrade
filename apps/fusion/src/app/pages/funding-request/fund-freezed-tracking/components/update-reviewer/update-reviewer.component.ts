import { Component, Injector, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { WorkflowSetupService } from '@microSharedLib/services/workflow-setup.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';

@Component({
    selector: 'micro-finance-update-reviewer',
    templateUrl: './update-reviewer.component.html',
    styleUrls: ['./update-reviewer.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class UpdateReviewerComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  stepsList: any[] = [];
  commentModel: string = '';
  stageIdModel: any = '';
  ticketId = null;
  wfStepsList: any = [];
  //page Variables
  currentUsrnoName: any;
  currentStageDescr: any;
  currentRoleDescr: any;
  usersList: any[];
  newUsrNo: any;

  constructor(
    injector: Injector,
    private dialogRef: DynamicDialogRef,
    private dialogConfig: DynamicDialogConfig,
    private fundService: FundingRequestService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUND-TRACK-PAGE.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAppLanguage();
    console.log(this.dialogConfig.data);
    this.getTicketReviewer();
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
  getTicketReviewer() {
    if (this.dialogConfig.data && this.dialogConfig.data.ticketId) {
      this.ticketId = this.dialogConfig.data.ticketId;
      if (this.ticketId) {
        this.fundService
          .getTicketReviewer(this.ticketId)
          .pipe(untilDestroyed(this))
          .subscribe((data) => {
            if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
              this.currentUsrnoName = data.result?.currentUsrnoName;
              this.currentStageDescr = data.result?.currentStageDescr;
              this.currentRoleDescr = data.result?.currentRoleDescr;
              this.usersList = data.result?.usersList;
            }
          });
      }
    }
  }
  save() {
    const payload = {
      ticketId: this.ticketId,
      newUsrNo: this.newUsrNo,
    };
    this.fundService
      .changeTicketReviewer(payload)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.dialogRef.close({ cancel: false, confirm: true });
        }
      });
  }

  closeDialog() {
    this.dialogRef.close({ cancel: true, confirm: false });
  }
}
