import {
  Component,
  EventEmitter,
  Injector,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import { FormGroup } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FundTabsButtonModel } from '@fusionPages/funding-request/models/FundTabsButtons.interface';
import { AddEditOrganizationComponent } from '@fusionPages/funding-request/organization/add-edit-organization/add-edit-organization.component';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { CifService } from '@microSharedLib/services/cif.service';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { ProductsService } from '@microSharedLib/services/products.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DialogService } from 'primeng/dynamicdialog';
import { lastValueFrom } from 'rxjs';

@Component({
    selector: 'micro-finance-fund-sme-data',
    templateUrl: './fund-sme-data.component.html',
    styleUrls: ['./fund-sme-data.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FundSmeDataComponent extends FusionBase implements OnInit, OnChanges {
  @Input('formInstance') formInstance: FormGroup;
  @Input('fundUpdateObj') fundUpdateObj: any;
  @Input('isEditMode') isEditMode: 'INSERT' | 'UPDATE' = 'INSERT';
  currentLanguage: string = '';
  productTypeList: any[] = [];
  organizationList: any[] = [];
  buttonTabs!: FundTabsButtonModel;
  @Output('fundInfoDataEv') fundInfoDataEv: EventEmitter<any> = new EventEmitter<any>(
    true
  );
  /** @description send tabs roles and buttons for security */
  @Output('fundTabsButtonsRoles') fundTabsButtonsRoles: EventEmitter<any> =
    new EventEmitter<any>(true);

  constructor(
    injector: Injector,
    private dialogService: DialogService,
    private fundRequestService: FundingRequestService,
    private productService: ProductsService,
    private cifService: CifService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUNDING-SME-REQUEST.MESSAGES.';
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.isEditMode === 'UPDATE') {
      if (this.fundUpdateObj) {
        this.getLookupOnStart();
        this.populatePersonalForm(this.fundUpdateObj);
        this.populateFinalApproveForm(this.fundUpdateObj);
        this.getCompanyNameById(this.fundUpdateObj.custId);
        this.save();
      }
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
    let data = (await lastValueFrom(this.productService.getAllProductsByType(2))).result;
    data ? (this.productTypeList = data) : (this.productTypeList = []);
  }

  async getCompanyNameById(regno?: any) {
    let val = String(this.formInstance.get('fundInfo.regNo').value);
    try {
      let compData = (
        await lastValueFrom(this.cifService.getOneCompanyByRegno(regno ? regno : val))
      ).result;
      if (compData) {
        this.formInstance.get('fundInfo.companyName').setValue(compData[0].nameAr);
      } else {
        this.formInstance.get('fundInfo.companyName').setValue('');
      }
    } catch (error) {
      this.formInstance.get('fundInfo.companyName').setValue('');
    }
  }

  showCompanyModal(mode: 'INSERT' | 'UPDATE' | 'VIEW' = 'UPDATE') {
    const ref = this.dialogService.open(AddEditOrganizationComponent, {
      width: '75vw',
      height: '80vh',
      modal: true,
      rtl: true,
      showHeader: false,
      closeOnEscape: false,
      closable: false,
      data: {
        isModal: true,
        isEditMode: mode,
        orgId: this.formInstance.get('fundInfo.regNo').value,
      },
      styleClass: 'p-2',
    });
  }

  save() {
    if (this.formInstance.get('fundInfo').invalid) {
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
      this.formInstance.get('fundInfo').markAllAsTouched();
    } else {
      this.getAlertToaster().closeToaster();
      const formData = this.formInstance.get('fundInfo').getRawValue();
      delete formData.companyName;
      delete formData.risk;
      delete formData.riskState;
      delete formData.kstValue;
      delete formData.noOfMonth;
      this.fundRequestService
        .checkSMERequest({
          ...formData,
          stepId: this.formInstance.get('currentStepId').value
            ? this.formInstance.get('currentStepId').value
            : null,
          stageId: this.formInstance.get('currentStageId').value
            ? this.formInstance.get('currentStageId').value
            : null,
        })
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          const res = data.result;
          if (data.result) {
            if (res.p_err_msg) {
              this.getAlertToaster().showToastError('', res?.p_err_msg);
              this.formInstance.get('fundInfo.risk').setValue(res?.p_risknotes);
              this.formInstance.get('fundInfo.riskState').setValue(res?.p_blacklistnotes);
              this.formInstance.get('fundInfo.kstValue').setValue(null);
              this.formInstance.get('fundInfo.noOfMonth').setValue(null);
            } else {
              this.formInstance
                .get('fundInfo.serviceId')
                .setValue(res?.serviceId ?? null);
              this.formInstance.get('fundInfo.risk').setValue(res?.riskNotes);
              this.formInstance.get('fundInfo.riskState').setValue(res?.blackListNotes);
              this.formInstance.get('fundInfo.kstValue').setValue(res?.kstAmount ?? null);
              this.formInstance
                .get('fundInfo.noOfMonth')
                .setValue(res?.noOfMonths ?? null);
              this.fundInfoDataEv.emit({ serviceId: res?.serviceId });
              this.buttonTabs = {
                buttons: res.buttons,
                visibleTabs: res.visibleTabs,
                enabledTabs: res.enabledTabs,
              };
              if (res.buttons?.length > 0) {
                this.fundTabsButtonsRoles.emit({
                  segmentationFlag: res.segmentationFlag,
                  buttons: res.buttons,
                  visibleTabs: res.visibleTabs,
                  enabledTabs: res.enabledTabs,
                });
              }
              this.saveTempRequest();
            }
          }
        });
    }
  }

  saveTempRequest() {
    const formData = this.formInstance.get('fundInfo').getRawValue();
    delete formData.companyName;
    delete formData.risk;
    delete formData.riskState;
    delete formData.kstValue;
    this.fundRequestService
      .createSMERequest(formData)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.getAlertToaster().showToastSuccess(
            '',
            this.Locz(`${this.commonMessages}CREATED-TEXT`)
          );
          if (!this.formInstance.get('currentStepId').value) {
            this.saveTempRequestAction();
          }
        } else {
          this.getAlertToaster().showToastError(
            '',
            this.Locz(`${this.commonMessages}CREATED-ERROR-TEXT`)
          );
        }
      });
  }

  /** save button */
  async saveTempRequestAction() {
    let data = {
      ticketId: this.formInstance.get('fundInfo.ticketId').value,
      serviceId: this.formInstance.get('fundInfo.serviceId').value,
      prodType: this.formInstance.get('fundInfo.prodType').value,
      comment: '',
      amount: null,
      noOfksts: null,
      stageId: this.formInstance.get('fundInfo.stageId').value,
    };
    try {
      let res = await lastValueFrom(
        this.fundRequestService.wfActionSave(data).pipe(untilDestroyed(this))
      );

      if (res.status === FusionHttpStatus.STATUS_SUCCESS) {
        this.getRouter().navigate(['/funding-requests']);
      }
    } catch (error) {
      this.getAlertToaster().showToastError('', 'Error when save  and transfear request');
    }
  }

  populatePersonalForm(data: any) {
    this.formInstance.get('fundInfo.serviceId').setValue(data[0].serviceId);
    this.formInstance.get('fundInfo.loanType').setValue(data[0].loanType);
    this.formInstance.get('fundInfo.reqAmount').setValue(data[0].requiredValue);
    this.formInstance.get('fundInfo.reqNoOfksts').setValue(data[0].requiredNoOfKst);
    this.formInstance.get('fundInfo.regNo').setValue(data[0].regNo);
    this.formInstance.get('fundInfo.companyName').setValue(data[0].custName);
    this.formInstance.get('fundInfo.approvedAmount').setValue(data[0].approvedAmount);
    this.formInstance.get('fundInfo.approvedNoOfksts').setValue(data[0].approvedNoOfksts);
    this.formInstance.get('fundInfo.wfCode').setValue(data[0].wfCode);
    this.formInstance.get('fundInfo.risk').setValue(data[0].risk);
    this.formInstance.get('fundInfo.riskState').setValue(data[0].riskState);
    this.formInstance.get('fundInfo.kstValue').setValue(data[0].kstValue);
    this.formInstance.get('fundInfo.stepId').setValue(data[0].stepId);
    this.formInstance.get('fundInfo.stageId').setValue(data[0].stageId);
  }

  populateFinalApproveForm(data: any) {
    this.formInstance.get('finalApprove.serviceId').setValue(data[0].serviceId);
    this.formInstance.get('finalApprove.approvedAmount').setValue(data[0]?.approveValue);
    this.formInstance.get('finalApprove.approvedNoOfksts').setValue(data[0]?.noOfKsts);
    this.formInstance.get('finalApprove.loanType').setValue(data[0].loanType);
    this.formInstance.get('finalApprove.regNo').setValue(data[0].regNo);
    this.formInstance.get('finalApprove.companyName').setValue(data[0].custName);
    this.formInstance.get('finalApprove.reqAmount').setValue(data[0].requiredValue);
    this.formInstance.get('finalApprove.reqNoOfksts').setValue(data[0].requiredNoOfKst);
  }
}
