import { Component, Injector, Input, OnInit, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FundTabsButtonModel } from '@fusionPages/funding-request/models/FundTabsButtons.interface';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';

@Component({
    selector: 'micro-finance-fund-group-final-approval',
    templateUrl: './fund-group-final-approval.component.html',
    styleUrls: ['./fund-group-final-approval.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FundGroupFinalApprovalComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  @Input('formInstance') formInstance: FormGroup;
  @Input('isEditMode') isEditMode: 'INSERT' | 'UPDATE';
  @Input('buttonTabRoles') buttonTabRoles!: FundTabsButtonModel;
  tableData: any;

  constructor(injector: Injector, private fundRequestService: FundingRequestService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUNDING-GROUP-REQUEST.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAppLanguage();

    setTimeout(() => {
      this.tableData = this.formInstance.get('finalApprove.customers').getRawValue();
    }, 1500);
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

  get getFinalApproveForm() {
    return this.formInstance.get('finalApprove');
  }

  save() {
    const formData = this.formInstance.get('fundInfo').getRawValue();
    delete formData.approveValue;
    delete formData.kstAmt;
    delete formData.layerCode;
    delete formData.requiredValue;
    delete formData.noOfKsts;
    delete formData.noOfMonth;

    let customersObj = JSON.parse(
      JSON.stringify(this.formInstance.get('finalApprove.customers').getRawValue())
    );

    customersObj = customersObj.map((x) => {
      return {
        keyPersonFlag: x.groupKeyPerson,
        reqAmount: x.requiredValue,
        idno: x.custId,
        approvedAmount: x.approveValue,
        custName: [x.custName],
        serviceId: x.serviceId,
      };
    });
    customersObj.forEach((x) => {
      delete x.custName;
    });
    this.fundRequestService
      .updateGroupRequest({
        ...formData,
        customers: customersObj,
        approvedNoOfksts: this.formInstance.get('fundInfo').getRawValue().noOfKsts,
        stepId: this.formInstance.get('currentStepId').value
          ? parseInt(this.formInstance.get('currentStepId').value)
          : null,
        stageId: this.formInstance.get('currentStageId').value
          ? parseInt(this.formInstance.get('currentStageId').value)
          : null,
        wfCode: this.formInstance.get('wfCode').value
          ? parseInt(this.formInstance.get('wfCode').value)
          : null,
      })
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.result) {
          const res = data.result;
          if (res.p_err_msg) {
            this.getAlertToaster().showToastError('', res?.p_err_msg);
            this.formInstance.get('fundInfo.risk').setValue(res?.p_risknotes);
            this.formInstance.get('fundInfo.riskState').setValue(res?.p_blacklistnotes);
            this.formInstance.get('fundInfo.kstValue').setValue(null);
            this.formInstance.get('fundInfo.noOfMonth').setValue(null);
          } else {
            this.fundRequestService
              .callUpdateGroupRequestProc({
                ...formData,
                approvedNoOfksts: this.formInstance.get('fundInfo').getRawValue()
                  .noOfKsts,
                stepId: this.formInstance.get('currentStepId').value
                  ? parseInt(this.formInstance.get('currentStepId').value)
                  : null,
                stageId: this.formInstance.get('currentStageId').value
                  ? parseInt(this.formInstance.get('currentStageId').value)
                  : null,
                wfCode: this.formInstance.get('wfCode').value
                  ? parseInt(this.formInstance.get('wfCode').value)
                  : null,
              })
              .pipe(untilDestroyed(this))
              .subscribe((data) => {
                if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
                  this.getAlertToaster().showToastSuccess(
                    '',
                    this.Locz(`${this.commonMessages}CREATED-TEXT`)
                  );
                  const res = data.result;
                  this.formInstance.get('fundInfo.noOfMonth').setValue(res.noOfMonth);
                  this.getRouter().navigate(['/funding-requests']);
                } else {
                  this.getAlertToaster().showToastError(
                    '',
                    this.Locz(`${this.commonMessages}CREATED-ERROR-TEXT`)
                  );
                }
              });
          }
        }
      });
  }
}
