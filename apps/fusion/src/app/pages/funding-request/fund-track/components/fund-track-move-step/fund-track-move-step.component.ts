import { Component, Injector, OnInit } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { WorkflowSetupService } from '@microSharedLib/services/workflow-setup.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';

@Component({
    selector: 'micro-finance-fund-track-move-step',
    templateUrl: './fund-track-move-step.component.html',
    styleUrls: ['./fund-track-move-step.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FundTrackMoveStepComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  stepsList: any[] = [];
  commentModel: string = '';
  stageIdModel: any = '';
  serviceId = null;
  wfStepsList: any = [];
  ticketIdModel: any;
  prodTypeModel: any;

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
    this.queryByServiceId();
  }

  queryByServiceId() {
    if (this.dialogConfig.data && this.dialogConfig.data.serviceId) {
      this.serviceId = this.dialogConfig.data.serviceId;
      if (this.serviceId) {
        this.fundService
          .queryFindByServiceId(this.serviceId)
          .pipe(untilDestroyed(this))
          .subscribe((data) => {
            if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
              this.stepsList = data.result.wfSteps;
              this.ticketIdModel = data.result?.ticketId;
              this.prodTypeModel = data.result?.prodType;
            }
          });
      }
    }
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

  closeDialog() {
    this.dialogRef.close({ cancel: true, confirm: false });
  }

  saveMoveStep() {
    let data = {
      amount: null,
      comment: this.commentModel,
      noOfksts: null,
      prodType: this.prodTypeModel,
      serviceId: this.serviceId,
      stageId: this.stageIdModel,
      ticketId: this.ticketIdModel,
    };
    this.fundService
      .moveToStep(data)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.getAlertToaster().showToastSuccess(
            '',
            this.Locz(`${this.commonMessages}CREATED-TEXT`)
          );
          this.dialogRef.close({ cancel: false, confirm: true });
          this.getRouter().navigate([`/dashboard`]);
        }
      });
  }
}
