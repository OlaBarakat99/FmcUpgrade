import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Injector,
  Input,
  OnInit,
  Output,
  ChangeDetectionStrategy,
} from '@angular/core';
import { FormGroup, Validators, AbstractControl } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DialogService } from 'primeng/dynamicdialog';
import { Observable, catchError, map, of, switchMap, tap, lastValueFrom } from 'rxjs';
import {
  FundPersonalInfo,
  ProductType,
  WfActionData,
} from '../../../models/fund-personal.interface';
import { ProductsService } from '@microSharedLib/services/products.service';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { CifService } from '@microSharedLib/services/cif.service';
import { RejectionReasonsService } from '@microSharedLib/services/rejection-reasons.service';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { AddEditCustomerBasicDataComponent } from '../../../customer-basic-data/add-edit-customer-basic-data/add-edit-customer-basic-data.component';
import { AddEditOrganizationComponent } from '../../../organization/add-edit-organization/add-edit-organization.component';

@Component({
    selector: 'micro-finance-create-fund-personal-data',
    templateUrl: './create-fund-personal-data.component.html',
    styleUrls: ['./create-fund-personal-data.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class CreateFundPersonalDataComponent extends FusionBase implements OnInit {
  @Input() formInstance!: FormGroup;
  @Input() isEditMode: 'INSERT' | 'UPDATE' = 'INSERT';

  userSession: LoginResponseModel;
  currentLanguage = '';
  oldCustId: number;
  productTypeList: ProductType[] = [];
  organizationList: any[] = [];
  selectedProduct: ProductType[] = [];

  requiredAmt: number;
  requiredNoOfKst: number;
  isOrgRequired = true;

  private _idnoControl: AbstractControl;
  private _orgIdControl: AbstractControl;
  private _customerNameControl: AbstractControl;
  private _loanType: AbstractControl;
  private fundInfoForm: FormGroup;

  constructor(
    injector: Injector,
    private readonly productService: ProductsService,
    private readonly fundRequestService: FundingRequestService,
    private readonly cifService: CifService,
    private readonly dialogService: DialogService,
    private readonly rejectionReasonsService: RejectionReasonsService,
    private cdr: ChangeDetectorRef
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUNDING-PERSONAL-REQUEST.MESSAGES.';
    this.validationTranslationPrefix = 'PAGES.FUNDING-PERSONAL-REQUEST.VALIDATION.';
  }

  ngOnInit(): void {
    this.initializeFormControls();
    this.initializeComponent();
    this.setupLoanTypeSubscription();
  }

  /**
   * Initialize form controls after formInstance is available
   */
  private initializeFormControls(): void {
    this.fundInfoForm = this.formInstance.get('fundInfo') as FormGroup;
    this._idnoControl = this.fundInfoForm.get('idno');
    this._orgIdControl = this.fundInfoForm.get('orgId');
    this._loanType = this.fundInfoForm.get('loanType');
    this._customerNameControl = this.fundInfoForm.get('customerName');
  }
  get orgId() {
    return this.formInstance.get('fundInfo.orgId').value;
  }
  get fullName() {
    return this.formInstance.get('fundInfo.customerName').value;
  }
  /**
   * Implementation of abstract method from FusionBase
   */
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
  /**
   * Loads product types from service
   */
  private async loadProductTypes(): Promise<void> {
    try {
      const response = await lastValueFrom(this.productService.getAllProductsByType(1));
      this.productTypeList = response.result;
    } catch (error) {}
  }

  /**
   * Fetches customer data from service
   */
  private async fetchCustomerData(idno: string): Promise<any> {
    const response = await lastValueFrom(this.cifService.getOneCustomerNameById(idno));
    return response.result[0];
  }

  /**
   * Fetches company data by ID number
   */
  async getCompanyDataByID(idno: any, val?: any) {
    this.organizationList = [];
    try {
      let compData = (
        await lastValueFrom(this.cifService.getOrganizationByIdno(idno ? idno : val))
      ).result;
      this.organizationList = compData || [];
    } catch (error) {
      this.organizationList = [];
    }
    if (this.rejectionReasonsService.pervState === 'REFUSED') {
      this._orgIdControl.disable();
    } else {
      this._orgIdControl.enable();
    }
    this.cdr.detectChanges();
  }

  /**
   * Handles customer data response
   */
  private async handleCustomerData(custData: any, idno: string): Promise<void> {
    if (custData) {
      this._customerNameControl.patchValue(custData.fullname);
      if (this.isOrgRequired) {
        await this.getCompanyDataByID(idno);
      }
    } else {
      this._customerNameControl.patchValue('');
      this._orgIdControl.patchValue(null);
      this._orgIdControl.disable();
      this.organizationList = [];
      this.showCustomerModal('INSERT');
    }
  }

  /**
   * Shows customer modal dialog
   */
  showCustomerModal(mode: 'INSERT' | 'UPDATE' | 'VIEW' = 'UPDATE'): void {
    if (this._idnoControl.invalid) {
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
        idno: this._idnoControl.value,
        isEditMode: mode,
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
        this.getCompanyDataByID(data.newIdno);
        this.cifService
          .getOneCustomerNameById(formValue.fundInfo.idno)
          .pipe(untilDestroyed(this))
          .subscribe((res) => {
            let custData = res.result[0];
            if (custData) {
              this.formInstance.get('fundInfo.customerName').setValue(custData.fullname);
            }
          });
      }
    });
  }
  showCustomeViewrModal(mode: 'INSERT' | 'UPDATE' | 'VIEW' = 'UPDATE'): void {
    mode = 'VIEW';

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
        idno: this._idnoControl.value,
        isEditMode: mode,
      },
      styleClass: 'p-2',
    });

    ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {});
  }
  /**
   * Shows company modal dialog
   */
  showCompanyModal(mode: 'INSERT' | 'UPDATE' | 'VIEW' = 'UPDATE'): void {
    if (!this.isOrgRequired) return;

    if (!this._orgIdControl.value && mode === 'VIEW') return;
    if (!this._orgIdControl.value) mode = 'INSERT';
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
        idno: this._idnoControl.value,
        orgId: this._orgIdControl.value,
        fullName: this.formInstance.get('fundInfo.customerName').value,
        isEditMode: mode,
      },
    });

    ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {
      if (data.cancel && !data.confirm) {
      }

      if (!data.cancel && data.confirm) {
        this.getCompanyDataByID(String(this._idnoControl.value));
      }
    });
  }

  /**
   * Prepares fund request data for submission
   */
  private prepareFundRequestData(): any {
    const formData = this.fundInfoForm.getRawValue();
    delete formData.customerName;
    delete formData.risk;
    delete formData.riskState;
    delete formData.kstValue;
    delete formData.fundingTotalAmount;

    return {
      ...formData,
      stepId: this.formInstance.get('currentStepId')?.value ?? null,
      stageId: this.formInstance.get('currentStageId')?.value ?? null,
    };
  }

  /**
   * Handles save response
   */
  private handleSaveResponse(response: any): void {
    if (response?.status === FusionHttpStatus.STATUS_SUCCESS) {
      this.fundInfoForm.patchValue(response.result);
      this.saveTempRequestAction();
    }
  }

  /**
   * Initializes component by setting up language and loading initial data
   */
  private initializeComponent(): void {
    this.getAppLanguage();
    this.loadUserSession();

    if (this.isEditMode === 'INSERT') {
      this.loadProductTypes();
    }
  }

  /**
   * Loads and sets user session from local storage
   */
  private loadUserSession(): void {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION
    );
  }

  /**
   * Sets up subscription to loan type changes to handle organization requirements
   */
  private setupLoanTypeSubscription(): void {
    this.fundInfoForm
      .get('loanType')
      .valueChanges.pipe(
        untilDestroyed(this),
        tap((loanType) => this.handleLoanTypeChange(loanType))
      )
      .subscribe();
  }

  /**
   * Handles changes to loan type selection
   */
  private handleLoanTypeChange(loanType: string): void {
    const loanItem = this.productTypeList.find((item) => item.loanType === loanType);
    this.isOrgRequired = loanItem?.orgFlag === 'Y';

    if (this.isOrgRequired) {
      this._orgIdControl.addValidators(Validators.required);
    } else {
      this._orgIdControl.removeValidators(Validators.required);
      this._orgIdControl.patchValue(null);
    }
    this._orgIdControl.updateValueAndValidity();
  }
  /**
   * Handles product selection change
   */
  onProductChange(event: { value: string }): void {
    this.selectedProduct = this.productTypeList.filter(
      (prod) => prod.loanType === event.value
    );
    this.updateRequiredValues();
  }

  /**
   * Updates required amount and installment values based on selected product
   */
  private updateRequiredValues(): void {
    if (this.selectedProduct[0]) {
      this.requiredAmt = this.selectedProduct[0].requiredAmt;
      this.requiredNoOfKst = this.selectedProduct[0].requiredNoOfKst;
    }
  }

  /**
   * Validates requested amount against ceiling and maximum values
   */
  getReqAmount(amount: number): void {
    const amountControl = this.fundInfoForm.get('reqAmount');
    // Clear previous errors

    // Check if amount is empty, zero, or undefined
    if (!amount || amount === 0) {
      amountControl.setErrors({ required: true });
      return;
    }

    // Check ceiling value
    const ceilingValue = Math.ceil(amount / 500) * 500;
    if (ceilingValue !== amount) {
      amountControl.setErrors({ invalidCeilingAmt: true });
      return;
    }

    // Check maximum amount
    if (amount > this.requiredAmt) {
      amountControl.setErrors({ invalidrequiredAmt: true });
      return;
    }
    amountControl.setErrors(null);
    // Mark as touched to show validation messages
    amountControl.markAsTouched();
  }

  /**
   * Validates requested number of installments
   */
  getReqNoOfksts(ksts: number): void {
    if (ksts === 0 || ksts > this.requiredNoOfKst) {
      this.fundInfoForm.get('reqNoOfksts').setErrors({ invalidNoOfKsts: true });
    }
  }

  /**
   * Fetches customer data by ID number
   */
  async getCustomerNameById(idno?: string): Promise<void> {
    if (!this._idnoControl.valid) return;
    const custId = this.formInstance.get('fundInfo.idno').value;
    if (this.oldCustId == custId) return;
    this.oldCustId = custId;
    const val = String(idno || this._idnoControl.value);
    if (val?.length !== 14) return;

    try {
      const custData = await this.fetchCustomerData(val);
      console.log(val, '1');
      this.handleCustomerData(custData, val);
    } catch (error) {
      this.showCustomerModal('INSERT');
    }
  }

  /**
   * Handles the save operation for the funding request
   */
  async save(): Promise<void> {
    console.log(this.fundInfoForm);
    if (this.formInstance.get('fundInfo').invalid) {
      this.formInstance.get('fundInfo').markAllAsTouched();
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
      return;
    }
    const formData = this.prepareFundRequestData();
    console.log(formData);
    this.fundRequestService
      .createPersonalRequest(formData)
      .pipe(
        untilDestroyed(this),
        tap((response) => this.handleSaveResponse(response))
      )
      .subscribe();
  }

  /**
   * Saves temporary request action
   */
  private async saveTempRequestAction(): Promise<void> {
    const data: WfActionData = {
      ticketId: this.fundInfoForm.get('ticketId')?.value,
      serviceId: this.fundInfoForm.get('serviceId')?.value,
      prodType: this.fundInfoForm.get('prodType')?.value,
      comment: '',
      amount: null,
      noOfksts: null,
      stageId: this.formInstance.get('currentStageId')?.value,
    };

    try {
      const response = await lastValueFrom(this.fundRequestService.wfActionSave(data));

      if (response.status === FusionHttpStatus.STATUS_SUCCESS) {
        this.getRouter().navigate(['/funding-requests']);
      }
    } catch (error) {}
  }

  // ... Additional helper methods and remaining functionality

  // Public getters for template access
  get idnoControl(): AbstractControl {
    return this._idnoControl;
  }

  get orgIdControl(): AbstractControl {
    return this._orgIdControl;
  }

  get customerNameControl(): AbstractControl {
    return this._customerNameControl;
  }
}
