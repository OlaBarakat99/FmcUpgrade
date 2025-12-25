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
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { ProductsService } from '@microSharedLib/services/products.service';
import { CifService } from '@microSharedLib/services/cif.service';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { forkJoin, lastValueFrom } from 'rxjs';
import { DialogService } from 'primeng/dynamicdialog';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { AddEditOrganizationComponent } from '@fusionPages/funding-request/organization/add-edit-organization/add-edit-organization.component';
import { FundProductsType } from '@fusionPages/funding-request/models/FundProductsType.enum';
import { AddEditCustomerBasicDataComponent } from '@fusionPages/funding-request/customer-basic-data/add-edit-customer-basic-data/add-edit-customer-basic-data.component';
import { FundTabsButtonModel } from '@fusionPages/funding-request/models/FundTabsButtons.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';

@Component({
    selector: 'micro-finance-fund-power-data',
    templateUrl: './fund-power-data.component.html',
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FundPowerDataComponent extends FusionBase implements OnInit {
  @Input('formInstance') formInstance: FormGroup;
  @Input('isEditMode') isEditMode: 'INSERT' | 'UPDATE' = 'INSERT';
  /** @description send fund info data to parent to save it */
  @Output('fundInfoDataEv') fundInfoDataEv: EventEmitter<any> = new EventEmitter<any>(
    true
  );
  /** @description send tabs roles and buttons for security */
  @Output('fundTabsButtonsRoles') fundTabsButtonsRoles: EventEmitter<any> =
    new EventEmitter<any>(true);
  @Input('fundUpdateObj') fundUpdateObj!: any;
  currentLanguage: string = '';
  buttonTabs!: FundTabsButtonModel;
  userSession!: LoginResponseModel;
  productTypeList: any[] = [];
  organizationList: any[] = [];
  merchantsList: any[] = [];
  merchantsProjectsList: any[] = [];
  merchantItemCodeList: any[] = [];

  constructor(
    injector: Injector,
    private productService: ProductsService,
    private lookupsService: ApplicationLookupsService,
    private fundRequestService: FundingRequestService,
    private cifService: CifService,
    private dialogService: DialogService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUNDING-POWER-REQUEST.MESSAGES.';

    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
  }

  async ngOnChanges(changes: SimpleChanges) {
    if (this.isEditMode === 'UPDATE') {
      this.getDataOnStart(this.fundUpdateObj);
      await this.populateFinalApproveForm(this.fundUpdateObj);
      this.fundUpdateObj
        ? await this.getCustomerNameByIdOnUpdate(this.fundUpdateObj.custId)
        : '';
    }
    setTimeout(() => {
      this.save();
    }, 0);
  }

  ngOnInit(): void {
    this.getAppLanguage();
    if (this.isEditMode === 'INSERT') {
      this.getLookupOnStart();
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

  async getDataOnStart(data: any) {
    if (data) {
      forkJoin([
        this.productService.getAllProductsByType(4),
        this.lookupsService.getAllMerchantsData(this.userSession.brCode, data?.loanType),
      ])
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.productTypeList = data[0].result;
          this.merchantsList = data[1].result;
        });

      if (data?.serviceId) {
        this.merchantsProjectsList = (
          await lastValueFrom(
            this.fundRequestService
              .getMerchantProjectsByCodeAndServiceId(data?.merchantCode, data?.serviceId)
              .pipe(untilDestroyed(this))
          )
        ).result;
      } else {
        this.merchantsProjectsList = (
          await lastValueFrom(
            this.fundRequestService
              .getMerchantProjectsByCode(data?.merchantCode)
              .pipe(untilDestroyed(this))
          )
        ).result;
      }
      setTimeout(() => {
        this.populatePowerForm(data);
      }, 350);
    }
  }

  async getLookupOnStart() {
    let res = (
      await lastValueFrom(
        this.productService.getAllProductsByType(4).pipe(untilDestroyed(this))
      )
    ).result;

    this.productTypeList = res;
  }

  async changeLoanType(e: any) {
    let res = (
      await lastValueFrom(
        this.lookupsService
          .getAllMerchantsData(this.userSession.brCode, e.value)
          .pipe(untilDestroyed(this))
      )
    ).result;
    this.merchantsList = res;
  }

  async changeMerchantCode(e: any, serviceId?: number) {
    if (serviceId) {
      if (typeof e == 'number') {
        let res = (
          await lastValueFrom(
            this.fundRequestService
              .getMerchantProjectsByCodeAndServiceId(e, serviceId)
              .pipe(untilDestroyed(this))
          )
        ).result;
        this.merchantsProjectsList = res;
      } else {
        let res = (
          await lastValueFrom(
            this.fundRequestService
              .getMerchantProjectsByCodeAndServiceId(e.value, serviceId)
              .pipe(untilDestroyed(this))
          )
        ).result;
        this.merchantsProjectsList = res;
      }
    } else {
      if (typeof e == 'number') {
        let res = (
          await lastValueFrom(
            this.fundRequestService
              .getMerchantProjectsByCode(e)
              .pipe(untilDestroyed(this))
          )
        ).result;
        this.merchantsProjectsList = res;
      } else {
        let res = (
          await lastValueFrom(
            this.fundRequestService
              .getMerchantProjectsByCode(e.value)
              .pipe(untilDestroyed(this))
          )
        ).result;
        this.merchantsProjectsList = res;
      }
    }
  }

  changeMerchantProject(e: any) {
    if (e?.value!) {
      let selectedMerchantProject = this.merchantsProjectsList.find(
        (x) => x.projectCode == e.value
      );
      this.merchantItemCodeList = selectedMerchantProject.items;
    } else {
      if (this.merchantsProjectsList) {
        let selectedMerchantProject = this.merchantsProjectsList?.find(
          (x) => x.projectCode == e
        );
        this.merchantItemCodeList = selectedMerchantProject?.items;
      }
    }
  }

  changeMerchantItem(e: any) {
    this.formInstance.get('fundInfo.advancedAmount').valueChanges.subscribe((x) => {
      if (this.formInstance.get('fundInfo.merchantItemPrice').value) {
        let reqAmout =
          this.formInstance.get('fundInfo.merchantItemPrice').value -
          this.formInstance.get('fundInfo.advancedAmount').value;

        if (reqAmout > 0) {
          this.formInstance.get('fundInfo.reqAmount').setValue(reqAmout);
        } else {
          this.formInstance.get('fundInfo.reqAmount').setValue(0);
        }
      }
    });

    let selectedMerchantItem = this.merchantItemCodeList.find(
      (x) => x.itemCode == e.value
    );

    this.formInstance
      .get('fundInfo.merchantItemPrice')
      .setValue(selectedMerchantItem.itemPrice);
    this.formInstance
      .get('fundInfo.advancedAmount')
      .setValue(selectedMerchantItem.advancedAmount);
  }

  async getCustomerNameById(idno?: any) {
    let val = String(this.formInstance.get('fundInfo.idno').value);
    try {
      if (val && val.length === 14) {
        let custData = (
          await lastValueFrom(this.cifService.getOneCustomerNameById(idno ? idno : val))
        ).result[0];

        if (custData) {
          this.formInstance.get('fundInfo.customerName').setValue(custData.fullname);
        } else {
          this.formInstance.get('fundInfo.customerName').setValue('');
          this.showCustomerModal('INSERT');
        }
      }
    } catch (error) {
      this.showCustomerModal('INSERT');
    }
  }

  async getCustomerNameByIdOnUpdate(idno: any) {
    try {
      let custData = (await lastValueFrom(this.cifService.getOneCustomerNameById(idno)))
        .result[0];
      if (custData) {
        this.formInstance.get('fundInfo.customerName').setValue(custData.fullname);
      } else {
        this.formInstance.get('fundInfo.customerName').setValue('');
      }
    } catch (error) {}
  }

  showCustomerModal(mode: 'INSERT' | 'UPDATE' | 'VIEW' = 'VIEW') {
    const ref = this.dialogService.open(AddEditCustomerBasicDataComponent, {
      width: '75vw',
      height: '80vh',
      modal: true,
      rtl: true,
      showHeader: false,
      closeOnEscape: true,
      closable: true,
      data: {
        isModal: true,
        idno: this.formInstance.get('fundInfo.idno').value,
        isEditMode: mode,
      },
      styleClass: 'p-2',
    });

    ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {
      if (data.cancel && !data.confirm) {
        this.getAlertToaster().showToastError('', 'Add customer cancelled');
      }
      if (!data.cancel && data.confirm) {
        this.getAlertToaster().showToastSuccess('', 'New customer added succefully');
        this.getCustomerNameById();
      }
    });
  }

  async save() {
    if (this.formInstance.get('fundInfo').invalid) {
      this.formInstance.get('fundInfo').markAllAsTouched();
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
    } else {
      this.getAlertToaster().closeToaster();
      const formData = this.formInstance.get('fundInfo').getRawValue();
      delete formData.customerName;
      delete formData.risk;
      delete formData.riskState;
      delete formData.kstValue;
      if (this.formInstance.get('currentStepId').value == '1') {
        formData.approvedAmount = formData.reqAmount;
        formData.approvedNoOfksts = formData.reqNoOfksts;
      }
      let response = await lastValueFrom(
        this.fundRequestService.checkPowerRequest({
          ...formData,
          stepId: this.formInstance.get('currentStepId').value
            ? this.formInstance.get('currentStepId').value
            : null,
          stageId: this.formInstance.get('currentStageId').value
            ? this.formInstance.get('currentStageId').value
            : null,
        })
      );

      if (this.isEditMode == 'INSERT') {
        if (response.result?.p_err_msg || response.status !== 'SUCCESS') {
          this.getAlertToaster().showToastError('', response.result?.p_err_msg);
        } else {
          this.formInstance
            .get('finalApprove.kstUploadManually')
            .setValue(response.result?.kstUploadManually);
          this.fundInfoDataEv.emit({
            ...response.result,
            serviceId: this.fundUpdateObj.serviceId!,
          });
          this.buttonTabs = {
            buttons: response.result?.buttons,
            visibleTabs: response.result?.visibleTabs,
            enabledTabs: response.result?.enabledTabs,
          };
          if (response.result?.buttons?.length > 0) {
            this.fundTabsButtonsRoles.emit({
              segmentationFlag: response.result?.segmentationFlag,
              buttons: response.result?.buttons,
              visibleTabs: response.result?.visibleTabs,
              enabledTabs: response.result?.enabledTabs,
            });
          }
          this.getAlertToaster().showToastSuccess(
            '',
            this.Locz(`${this.commonMessages}CREATED-TEXT`)
          );
          setTimeout(() => {
            this.getRouter().navigate(['/funding-requests']);
          }, 1000);
        }
      } else {
        if (response.result?.p_err_msg || response.status !== 'SUCCESS') {
          this.getAlertToaster().showToastError('', response.result?.p_err_msg);
        } else {
          this.formInstance
            .get('finalApprove.kstUploadManually')
            .setValue(response.result?.kstUploadManually);

          this.fundInfoDataEv.emit({
            ...response.result,
            serviceId: this.fundUpdateObj.serviceId!,
          });
          this.buttonTabs = {
            buttons: response.result?.buttons,
            visibleTabs: response.result?.visibleTabs,
            enabledTabs: response.result?.enabledTabs,
          };
          if (response.result?.buttons?.length > 0) {
            this.fundTabsButtonsRoles.emit({
              segmentationFlag: response.result?.segmentationFlag,
              buttons: response.result?.buttons,
              visibleTabs: response.result?.visibleTabs,
              enabledTabs: response.result?.enabledTabs,
            });
          }
          this.getAlertToaster().showToastSuccess(
            '',
            this.Locz(`${this.commonMessages}CREATED-TEXT`)
          );
        }
      }
    }
  }

  async populatePowerForm(data: any) {
    this.formInstance.get('fundInfo.prodType').setValue(data?.prodType);
    this.formInstance.get('fundInfo.loanType').setValue(data?.loanType);
    this.formInstance.get('fundInfo.merchantCode').setValue(data?.merchantCode);
    this.formInstance.get('fundInfo.projectCode').setValue(data?.projectCode);
    this.formInstance.get('fundInfo.idno').setValue(data?.custId);
    this.formInstance.get('fundInfo.customerName').setValue(data?.customerName);
    this.formInstance.get('fundInfo.merchantItemCode').setValue(data?.merchantItemCode);
    this.formInstance.get('fundInfo.merchantItemPrice').setValue(data?.merchantItemPrice);
    this.formInstance.get('fundInfo.advancedAmount').setValue(data?.finalAdvAmount);
    this.formInstance.get('fundInfo.reqAmount').setValue(data?.requiredValue);
    this.formInstance.get('fundInfo.reqNoOfksts').setValue(data?.requiredNoOfKst);
    this.formInstance.get('fundInfo.kstAmt').setValue(data?.kstAmt);

    this.formInstance.get('fundInfo.serviceId').setValue(data?.serviceId);
    this.formInstance.get('fundInfo.wfCode').setValue(data?.wfCode);
    this.formInstance.get('fundInfo.stageId').setValue(data?.stageId);
    this.formInstance.get('fundInfo.stepId').setValue(data?.stepId);

    this.formInstance.get('fundInfo').updateValueAndValidity({ emitEvent: true });
    this.getCustomerNameById(data?.custId);
    if (data?.serviceId) this.changeMerchantCode(data?.merchantCode, data?.serviceId);
    this.changeMerchantProject(data?.projectCode);
    this.save();
  }

  async populateFinalApproveForm(data: any) {
    this.formInstance.get('finalApprove.serviceId').setValue(data?.serviceId);
    this.formInstance.get('finalApprove.reqNoOfksts').setValue(data?.requiredNoOfKst);
    this.formInstance.get('finalApprove.reqAmount').setValue(data?.requiredValue);
    this.formInstance.get('finalApprove.idno').setValue(data?.custId);
    this.formInstance.get('finalApprove.loanType').setValue(data?.loanType);
    this.formInstance.get('finalApprove.orgId').setValue(data?.orgId);

    this.formInstance
      .get('finalApprove.prodType')
      .setValue(FundProductsType.FUND_PERSONAL);
    this.formInstance.get('finalApprove.wfCode').setValue(data?.wfCode);
    this.formInstance.get('finalApprove.customerName').setValue(data?.custName);
    this.formInstance.get('finalApprove.approvedAmount').setValue(data?.approveValue);
    this.formInstance.get('finalApprove.approvedNoOfksts').setValue(data?.noOfKsts);
  }
}
