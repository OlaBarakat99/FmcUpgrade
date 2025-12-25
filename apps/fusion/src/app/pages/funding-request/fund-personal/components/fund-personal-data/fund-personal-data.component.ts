import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Injector,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { ProductsService } from '@microSharedLib/services/products.service';
import { CifService } from '@microSharedLib/services/cif.service';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { lastValueFrom } from 'rxjs';
import { DialogService } from 'primeng/dynamicdialog';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { AddEditOrganizationComponent } from '@fusionPages/funding-request/organization/add-edit-organization/add-edit-organization.component';
import { FundProductsType } from '@fusionPages/funding-request/models/FundProductsType.enum';
import { AddEditCustomerBasicDataComponent } from '@fusionPages/funding-request/customer-basic-data/add-edit-customer-basic-data/add-edit-customer-basic-data.component';
import { FundTabsButtonModel } from '@fusionPages/funding-request/models/FundTabsButtons.interface';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { RejectionReasonsService } from '@microSharedLib/services/rejection-reasons.service';
import { CheckTabRolePipe } from '@fusionPages/funding-request/pipes/check-tab-role.pipe';

@Component({
    selector: 'micro-finance-fund-personal-data',
    templateUrl: './fund-personal-data.component.html',
    styleUrls: ['./fund-personal-data.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FundPersonalDataComponent extends FusionBase implements OnInit {
  @Input() formInstance: FormGroup;
  @Input() fundUpdateObj!: any;
  @Input() buttonTabs: FundTabsButtonModel;
  /** @description send fund info data to parent to save it */

  isEditMode: 'INSERT' | 'UPDATE' = 'UPDATE';
  currentLanguage: string = '';
  productTypeList: any[] = [];
  organizationList: any[] = [];
  userSession!: LoginResponseModel;
  isOrgRequired: boolean = true;
  selectedProdect: any = [];
  requiredAmt: number;
  requiredNoOfKst: number;
  oldCustId: number;
  custBtnsFlag: boolean = true;
  orgBtnsFlag: boolean = true;
  constructor(
    injector: Injector,
    private productService: ProductsService,
    private fundRequestService: FundingRequestService,
    private cifService: CifService,
    private dialogService: DialogService,
    private fundService: FundingRequestService,
    public rejectionReasonsService: RejectionReasonsService,
    private cdr: ChangeDetectorRef
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUNDING-PERSONAL-REQUEST.MESSAGES.';
    this.validationTranslationPrefix = 'PAGES.FUNDING-PERSONAL-REQUEST.VALIDATION.';
  }
  ngOnChanges(changes: SimpleChanges) {
    if (changes['fundUpdateObj'] && this.fundUpdateObj && this.fundUpdateObj.custId) {
      this.getOrgNameByIdOnUpdate(this.fundUpdateObj.custId);
      this.save();
    }
  }
  async ngOnInit(): Promise<void> {
    this.getAppLanguage();
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    await this.getLookupOnStart();
    this.formInstance.get('fundInfo').patchValue(this.fundUpdateObj);
    this.onProductChange(this.fundUpdateObj.loanType);

    console.log(this.fundUpdateObj);
    this.formInstance
      .get(['fundInfo', 'loanType'])
      .valueChanges.pipe(untilDestroyed(this))
      .subscribe((res) => {
        this.onProductChange(res);

        if (this.rejectionReasonsService.pervState === 'REFUSED') {
          this.formInstance.get('fundInfo.orgId').disable();
          this.rejectionReasonsService.customerBtn$
            .pipe(untilDestroyed(this))
            .subscribe((res) => (this.custBtnsFlag = res));
          this.rejectionReasonsService.orgBtns$
            .pipe(untilDestroyed(this))
            .subscribe((res) => {
              this.orgBtnsFlag = res;
            });
        } else {
          this.formInstance.get('fundInfo.orgId').enable();
        }
      });
  }
  get orgId() {
    return this.formInstance.get('fundInfo.orgId').value;
  }
  get fullName() {
    return this.formInstance.get('fundInfo.customerName').value;
  }
  async onProductChange(event: any) {
    this.selectedProdect = this.productTypeList.find((item) => item.loanType == event);
    this.requiredAmt = this.selectedProdect?.requiredAmt;
    this.requiredNoOfKst = this.selectedProdect.requiredNoOfKst;
    this.isOrgRequired = this.selectedProdect?.orgFlag === 'Y';

    if (this.isOrgRequired) {
      this.formInstance.get('fundInfo.orgId').addValidators(Validators.required);
    } else {
      this.formInstance.get('fundInfo.orgId').removeValidators(Validators.required);
      this.formInstance.get('fundInfo.orgId').patchValue(null);
    }
    this.formInstance.get('fundInfo.orgId').updateValueAndValidity();
  }

  getReqAmount(event: any) {
    let ceilingValue = Math.ceil(event / 500) * 500;
    if (ceilingValue != Number(event)) {
      this.formInstance
        .get('fundInfo.reqAmount')
        .setErrors({ invalidCeilingAmt: true }, { emitEvent: true });
    }
    if (event == 0 || event > this.requiredAmt) {
      this.formInstance
        .get('fundInfo.reqAmount')
        .setErrors({ invalidrequiredAmt: true }, { emitEvent: true });
    }
  }
  getReqNoOfksts(event: any) {
    if (event == 0 || event > this.requiredNoOfKst) {
      this.formInstance.get('fundInfo.reqNoOfksts').setErrors({ invalidNoOfKsts: true });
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

  async getLookupOnStart() {
    let res = (await lastValueFrom(this.productService.getAllProductsByType(1))).result;

    this.productTypeList = res;
  }

  limitLength(event: any): void {
    const originalEvent = event.originalEvent; // Native input event
    const inputElement = originalEvent.target; // Access the underlying input element
    let value = inputElement.value;

    // Trim to 14 characters if necessary
    if (value.length > 14) {
      value = value.slice(0, 14);
      inputElement.value = value; // Update input's visible value
      this.formInstance.get('fundInfo.idno')?.setValue(value); // Sync with Angular form control
    }
  }
  async getCustomerNameById(idno?: any) {
    const custId = this.formInstance.get('fundInfo.idno').value;
    if (custId.toString().length != 14) return;
    if (this.oldCustId == custId) return;
    this.oldCustId = custId;
    if (this.formInstance.get('fundInfo.idno').valid) {
      let val = String(this.formInstance.get('fundInfo.idno').getRawValue());
      try {
        if (val && val.length === 14) {
          let custData = (
            await lastValueFrom(this.cifService.getOneCustomerNameById(idno ? idno : val))
          ).result[0];

          if (custData) {
            this.formInstance.get('fundInfo.customerName').setValue(custData.fullname);
            if (this.rejectionReasonsService.pervState === 'REFUSED') {
              this.formInstance.get('fundInfo.orgId').disable();
            } else {
              this.formInstance.get('fundInfo.orgId').enable();
            }
            if (this.isOrgRequired) await this.getCompanyDataByID(idno, val);
          } else {
            this.formInstance.get('fundInfo.customerName').setValue('');
            this.formInstance.get('fundInfo.orgId').setValue(null);
            this.formInstance.get('fundInfo.orgId').disable();
            this.organizationList = [];
            this.showCustomerModal('INSERT');
          }
        }
      } catch (error) {
        this.showCustomerModal('INSERT');
      }
    }
  }

  async getCompanyDataByID(idno: any, val?: any) {
    this.organizationList = [];
    try {
      let compData = (
        await lastValueFrom(this.cifService.getOrganizationByIdno(idno ? idno : val))
      ).result;
      this.organizationList = compData;
    } catch (error) {
      this.organizationList = [];
    }
    if (this.rejectionReasonsService.pervState === 'REFUSED') {
      this.formInstance.get('fundInfo.orgId').disable();
    } else {
      this.formInstance.get('fundInfo.orgId').enable();
    }
    this.cdr.detectChanges();
  }

  async getOrgNameByIdOnUpdate(idno: any) {
    try {
      let compData = (await lastValueFrom(this.cifService.getOrganizationByIdno(idno)))
        .result;
      if (compData) {
        const filterPipe = new CheckTabRolePipe();
        const fiteredArr = !filterPipe.transform(
          this.buttonTabs,
          'RT_ORG',
          'enabledTabs'
        );
        if (this.rejectionReasonsService.pervState === 'REFUSED' || !fiteredArr) {
          this.formInstance.get('fundInfo.orgId').disable();
        } else {
          this.formInstance.get('fundInfo.orgId').enable();
        }
        this.organizationList = compData;
      } else {
        this.formInstance.get('fundInfo.orgId').setValue(null);
        this.formInstance.get('fundInfo.orgId').disable();
      }
    } catch (error) {}
  }

  showCompanyModal(mode: 'INSERT' | 'UPDATE' | 'VIEW' = 'UPDATE') {
    if (!this.isOrgRequired) return;
    if (!this.formInstance.get('fundInfo.orgId').value && mode == 'VIEW') return;
    if (!this.formInstance.get('fundInfo.orgId').value) mode = 'INSERT';
    if (this.formInstance.get('fundInfo.idno').invalid) {
      this.getAlertToaster().showToastError('', 'برجاء ادخال رقم قومى صحيح');
      return;
    }
    if (!this.formInstance.get('fundInfo.customerName').value) {
      this.getAlertToaster().showToastError('', 'برجاء ادخال بينات العميل بشكل صحيح');
      return;
    }
    if (!this.formInstance.get('fundInfo.loanType').value) {
      this.getAlertToaster().showToastError('', 'برجاء ادخال منتج تمويلى صحيح');
      return;
    }
    const ref = this.dialogService.open(AddEditOrganizationComponent, {
      width: '75vw',
      modal: true,
      rtl: true,
      showHeader: false,
      closeOnEscape: true,
      closable: true,
      data: {
        isModal: true,
        idno: this.formInstance.get('fundInfo.idno').value,
        orgId: this.formInstance.get('fundInfo.orgId').value,
        fullName: this.formInstance.get('fundInfo.customerName').value,
        isEditMode: mode,
        ticketId: this.formInstance.get(['fundInfo', 'ticketId']).value,
      },
    });

    ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {
      if (data.cancel && !data.confirm) {
      }

      if (!data.cancel && data.confirm) {
        this.getCompanyDataByID(String(this.formInstance.get('fundInfo.idno').value));
      }
    });
  }

  showCustomerModal(mode: 'INSERT' | 'UPDATE' | 'VIEW' = 'UPDATE') {
    if (this.formInstance.get('fundInfo.idno').invalid) {
      this.getAlertToaster().showToastError('', 'برجاء ادخال رقم قومى صحيح');
      return;
    }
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
        ticketId: this.formInstance.get(['fundInfo', 'ticketId']).value,
      },
      styleClass: 'p-2',
    });

    ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {
      if (data.cancel && !data.confirm) {
        this.getAlertToaster().showToastError('', 'Add customer cancelled');
      }
      if (!data.cancel && data.confirm) {
        this.formInstance.get('fundInfo.idno').patchValue(data.newIdno);
        const formValue = this.formInstance.getRawValue();
        this.getCustomerNameById();
        this.cifService
          .getOneCustomerNameById(formValue.fundInfo.idno)
          .pipe(untilDestroyed(this))
          .subscribe((res) => {
            let custData = res.result[0];
            if (custData) {
              this.formInstance.get('fundInfo.customerName').setValue(custData.fullname);
            }
          });
        this.save();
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
      return;
    } else {
      const formData = this.formInstance.get('fundInfo').getRawValue();
      delete formData.customerName;
      delete formData.risk;
      delete formData.riskState;
      delete formData.kstValue;
      delete formData.fundingTotalAmount;
      delete formData.approveValue;
      delete formData.pNetDeliveredToCust;
      delete formData.templates;
      delete formData.promotionName;
      delete formData.pTotalAmount;
      delete formData.pAddedValue;
      console.log(formData, 'form', this.formInstance.get('fundInfo').getRawValue());
      if (!formData.brCode) formData.brCode = this.userSession.brCode;
      if (!this.isOrgRequired) formData.orgId = null;
      let data = await lastValueFrom(
        this.fundRequestService.createPersonalRequest({
          ...formData,
          stepId: this.formInstance.get('currentStepId').value
            ? this.formInstance.get('currentStepId').value
            : null,
          stageId: this.formInstance.get('currentStageId').value
            ? this.formInstance.get('currentStageId').value
            : null,
        })
      );

      const res = data.result;
      if (res) {
        this.formInstance.get('fundInfo').patchValue(res);
        if (res.p_err_msg) {
          this.getAlertToaster().showToastError('', res?.p_err_msg);
          this.formInstance.get('fundInfo.risk').setValue(res?.p_risknotes);
          this.formInstance.get('fundInfo.riskState').setValue(res?.p_blackListnotes);
          this.formInstance.get('fundInfo.kstValue').setValue(null);
        } else {
          if (!this.formInstance.get('fundInfo.serviceId').value)
            this.formInstance
              .get('finalApprove.kstUploadManually')
              .setValue(res?.kstUploadManually);
          this.formInstance.get('fundInfo.serviceId').setValue(res?.serviceId ?? null);
          this.formInstance.get('fundInfo.risk').setValue(res?.riskNotes);
          this.formInstance.get('fundInfo.riskState').setValue(res?.blackListNotes);
          this.formInstance.get('fundInfo.kstValue').setValue(res?.kstAmount ?? null);
          this.formInstance
            .get('fundInfo.wfCode')
            .setValue(res?.wfCode ?? this.formInstance.get('finalApprove.wfCode').value);
          this.formInstance
            .get('fundInfo.pTotalAmount')
            .setValue(res?.ptotalAmount ?? null);
          this.formInstance
            .get('fundInfo.pAddedValue')
            .setValue(res?.paddedValue ?? null);
          this.formInstance
            .get('fundInfo.pNetDeliveredToCust')
            .setValue(res.pnetDeliveredToCust ?? null);
          this.calculateTotalFundingAmount(res?.ptotalAmount, res?.profitValue);
        }
      }
    }
  }
  btnActionSaveTemplate(fundInfoData: any) {
    let data = {
      ticketId: this.formInstance.get('fundInfo').get('ticketId').value,
      serviceId: fundInfoData?.serviceId ?? null,
      prodType: this.fundUpdateObj?.prodType ?? 1,
      comment: fundInfoData?.comment,
      amount: null,
      noOfksts: null,
      stageId: fundInfoData?.stageId ?? null,
    };
    this.fundService
      .wfActionSave(data)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {});
  }

  saveTempRequest(fundInfoData) {
    const formData = this.formInstance.get('fundInfo').getRawValue();
    delete formData.customerName;
    delete formData.risk;
    delete formData.riskState;
    delete formData.kstValue;
    delete formData.fundingTotalAmount;
    this.fundRequestService
      .createPersonalRequest(formData)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.btnActionSaveTemplate(fundInfoData);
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
      stageId: this.formInstance.get('currentStageId').value,
    };
    let res = await lastValueFrom(
      this.fundRequestService.wfActionSave(data).pipe(untilDestroyed(this))
    );

    if (res.status === FusionHttpStatus.STATUS_SUCCESS) {
      this.getRouter().navigate(['/funding-requests']);
    }
  }
  calculateTotalFundingAmount(totalAmount: any, profitValue: any) {
    if (totalAmount && profitValue) {
      let fundingTotalAmount = totalAmount - profitValue;
      this.formInstance.get('fundInfo.fundingTotalAmount').setValue(fundingTotalAmount);
    }
  }
}
