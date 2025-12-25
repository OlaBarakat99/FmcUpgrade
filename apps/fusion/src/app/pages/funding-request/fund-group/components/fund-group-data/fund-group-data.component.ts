import {
  Component,
  EventEmitter,
  Injector,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import { FormGroup, UntypedFormArray } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FundTabsButtonModel } from '@fusionPages/funding-request/models/FundTabsButtons.interface';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { FinancialPoliciesService } from '@microSharedLib/services/financial-policies.service';
import { ProductsService } from '@microSharedLib/services/products.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { Table } from 'jspdf-autotable';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { lastValueFrom } from 'rxjs';

@Component({
    selector: 'micro-finance-fund-group-data',
    templateUrl: './fund-group-data.component.html',
    styleUrls: ['./fund-group-data.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FundGroupDataComponent extends FusionBase implements OnInit, OnChanges {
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
  tableData: any[] = [];
  tableMenuActions: MenuItem[] = [];
  selectedItem: any;
  @ViewChild('tableMenu') tableMenu!: Menu;
  @ViewChild('dt') dt!: Table;
  editTable = false;

  /** @description send tabs roles and buttons for security */
  @Output('fundTabsButtonsRoles') fundTabsButtonsRoles: EventEmitter<any> =
    new EventEmitter<any>(true);

  constructor(
    injector: Injector,
    private fundRequestService: FundingRequestService,
    private productService: ProductsService,
    private financialPoliciesService: FinancialPoliciesService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUNDING-GROUP-REQUEST.MESSAGES.';
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.fundUpdateObj) {
      this.isEditMode === 'UPDATE';
      this.populateGroupForm(this.fundUpdateObj);
      this.populateFinalApproveForm(this.fundUpdateObj);
    } else {
      this.isEditMode === 'INSERT';
    }
    this.checkRequest();
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.getLookupOnStart();
    this.tableData = this.formInstance.get('fundInfo.customers').value;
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
    let data = (await lastValueFrom(this.productService.getAllProductsByType(3))).result;
    data ? (this.productTypeList = data) : (this.productTypeList = []);
  }

  translateHeaderMenuItems(
    childeren: MenuItem[],
    outItem: any,
    translationPrefix = this.commonMessages
  ) {
    for (let item of childeren) {
      if (item.separator) continue;
      item.label = this.getTranslation().instant(`${translationPrefix}${item.id}`);
      if (item.items) {
        this.translateHeaderMenuItems(item.items, outItem);
      }
    }
    outItem = [...childeren];
  }

  checkRequest() {
    if (this.isEditMode === 'UPDATE') this.update();
    else if (this.isEditMode === 'INSERT') this.save();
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
      delete formData.approveValue;
      delete formData.kstAmt;
      delete formData.layerCode;
      delete formData.requiredValue;
      delete formData.reqNoOfksts;
      delete formData.noOfKsts;
      delete formData.groupId;
      delete formData.noOfMonth;
      delete formData.approvedNoOfksts;
      delete formData.stepId;
      delete formData.stageId;
      delete formData.wfCode;
      let customersObj = JSON.parse(
        JSON.stringify(
          this.formInstance.get('fundInfo.customers').value.map((x) => {
            return {
              custId: x.idno,
              keyPersonFlag: x.keyPersonFlag,
              requiredValue: x.reqAmount,
            };
          })
        )
      );
      this.fundRequestService
        .createGroupRequest({
          ...formData,
          customers: customersObj,
          requiredNoOfKst: this.formInstance.get('fundInfo').getRawValue().reqNoOfksts,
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
              this.fundRequestService
                .callCreateGroupRequestproc({
                  ...formData,
                  customers: customersObj,
                  requiredNoOfKst: this.formInstance.get('fundInfo').getRawValue()
                    .reqNoOfksts,
                })
                .pipe(untilDestroyed(this))
                .subscribe((data) => {
                  if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
                    this.getAlertToaster().showToastSuccess(
                      '',
                      this.Locz(`${this.commonMessages}CREATED-TEXT`)
                    );
                    const res = data?.result;
                    this.formInstance.get('fundInfo.noOfMonth').setValue(res?.noOfMonth);
                    this.fundInfoDataEv.emit({ serviceId: res[0]?.groupId });
                    this.buttonTabs = {
                      buttons: res?.buttons,
                      visibleTabs: res?.visibleTabs,
                      enabledTabs: res?.enabledTabs,
                    };
                    if (res.buttons?.length > 0) {
                      this.fundTabsButtonsRoles.emit({
                        segmentationFlag: res?.segmentationFlag,
                        buttons: res?.buttons,
                        visibleTabs: res?.visibleTabs,
                        enabledTabs: res?.enabledTabs,
                      });
                    }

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

  update() {
    if (this.formInstance.get('fundInfo').invalid) {
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
      this.formInstance.get('fundInfo').markAllAsTouched();
    } else {
      const formData = this.formInstance.get('fundInfo').getRawValue();
      delete formData.approveValue;
      delete formData.kstAmt;
      delete formData.layerCode;
      delete formData.requiredValue;
      delete formData.noOfKsts;

      let customersObj = JSON.parse(
        JSON.stringify(this.formInstance.get('fundInfo.customers').getRawValue())
      );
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
            this.fundInfoDataEv.emit({ serviceId: res[0]?.groupId });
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
                    this.buttonTabs = {
                      buttons: res.buttons,
                      visibleTabs: res.visibleTabs,
                      enabledTabs: res.enabledTabs,
                    };
                    if (res.buttons?.length > 0) {
                      this.fundTabsButtonsRoles.emit({
                        segmentationFlag: res?.segmentationFlag,
                        buttons: res?.buttons,
                        visibleTabs: res?.visibleTabs,
                        enabledTabs: res?.enabledTabs,
                      });
                    }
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

  changeCustId(event, index) {
    let custId = event.target.value;
    this.financialPoliciesService.getCustomerFullName(custId).subscribe((data) => {
      if (data.result && data.result.length >= 1) {
        this.getCustomersArray()
          .at(index)
          .get('custName')
          .setValue(data.result[0].fullname);
      } else {
        this.getCustomersArray().at(index).get('idno').setValue(custId);

        this.getAlertToaster().showToastError(
          '',
          this.Locz(`${this.commonMessages}NO-DATA-FOUN`)
        );
      }
    });
  }

  enableTableRow(item: any) {
    this.editTable = true;
  }

  deleteTableRow(item: any) {
    this.tableData.splice(
      this.formInstance.get('fundInfo.customers').value.findIndex(function (i) {
        return i.custId === item.custId;
      }),
      1
    );
  }

  populateGroupForm(data: any) {
    this.formInstance.get('fundInfo.groupId').setValue(data.groupId);
    this.formInstance.get('fundInfo.approveValue').setValue(data.approveValue);
    this.formInstance.get('fundInfo.customers').patchValue(data.customers);
    data.customers = data.customers.map((x) => {
      return {
        ...x,
        keyPersonFlag: x.groupKeyPerson,
        reqAmount: x.requiredValue,
        idno: x.custId,
        approvedAmount: x.approveValue,
        custName: [x.custName],
      };
    });
    this.getCustomersArray().clear();
    data.customers.forEach((data: any) => {
      this.getCustomersArray().push(
        this.getFormBuilder.group({
          approvedAmount: [data.approvedAmount],
          idno: [data.idno],
          keyPersonFlag: [data.keyPersonFlag],
          reqAmount: [data.reqAmount],
          serviceId: [data.serviceId],
          custName: [{ value: data.custName, disabled: true }],
        })
      );
    });
    this.tableData = this.formInstance.get('fundInfo.customers').value;
    this.formInstance.get('fundInfo.kstAmt').setValue(data.kstAmt);
    this.formInstance.get('fundInfo.layerCode').setValue(data.layerCode);
    this.formInstance.get('fundInfo.noOfKsts').setValue(data.noOfKsts);
    this.formInstance.get('fundInfo.reqNoOfksts').setValue(data.requiredNoOfKst);
    this.formInstance.get('fundInfo.requiredValue').setValue(data.requiredValue);
    this.formInstance.get('fundInfo.loanType').setValue(data.loanType);
    this.formInstance.get('fundInfo.noOfMonth').setValue(data.noOfMonth);
  }

  populateFinalApproveForm(data: any) {
    this.getFinalApprovalCustomersArray().clear();
    data.customers.forEach((x: any) => {
      this.getFinalApprovalCustomersArray().push(
        this.getFormBuilder.group({
          serviceId: [x.serviceId],
          custno: [x.custno],
          custName: [x.custName],
          requiredValue: [x.requiredValue],
          requiredNoOfKst: [x.requiredNoOfKst],
          approveValue: [x.approveValue],
          noOfKsts: [x.noOfKsts],
          kstAmt: [x.kstAmt],
          custId: [x.custId],
          groupKeyPerson: [x.groupKeyPerson],
        })
      );
    });
  }

  customersArrayItem(data?: any) {
    if (data) {
      return this.getFormBuilder.group({
        approvedAmount: [data.approvedAmount],
        idno: [data.idno],
        keyPersonFlag: [data.keyPersonFlag],
        reqAmount: [data.reqAmount],
        serviceId: [data.serviceId],
        custName: [{ value: data.custName, disabled: true }],
      });
    } else {
      return this.getFormBuilder.group({
        approvedAmount: [null],
        idno: [null],
        keyPersonFlag: ['N'],
        reqAmount: [null],
        serviceId: [null],
        custName: [null],
      });
    }
  }

  getCustomersArray() {
    return this.formInstance.get('fundInfo.customers') as UntypedFormArray;
  }
  getFinalApprovalCustomersArray() {
    return this.formInstance.get('finalApprove.customers') as UntypedFormArray;
  }

  addCustomersDataArrayItem() {
    this.getCustomersArray().push(this.customersArrayItem());
    this.tableData = this.getCustomersArray().getRawValue();
  }

  removeCustomersDataArrayItem(idx: number) {
    if (this.getCustomersArray().length > 0) this.getCustomersArray().removeAt(idx);
    this.tableData = this.getCustomersArray().getRawValue();
  }

  clearCustomersDataArrayItem() {
    this.getCustomersArray().removeAt(0);
    this.getCustomersArray().push(this.customersArrayItem());
    this.tableData = this.getCustomersArray().getRawValue();
  }
}
