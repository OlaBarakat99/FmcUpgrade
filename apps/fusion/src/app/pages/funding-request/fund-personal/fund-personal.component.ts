import {
  Component,
  ChangeDetectionStrategy,
  Injector,
  OnInit,
  ViewChild,
  TemplateRef,
  ChangeDetectorRef,
} from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { FundPersonalState, WfActionData } from '../models/fund-personal.interface';
import {
  catchError,
  concatMap,
  EMPTY,
  from,
  lastValueFrom,
  switchMap,
  tap,
  finalize,
} from 'rxjs';

import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { RejectionReasonsService } from '@microSharedLib/services/rejection-reasons.service';
import { AuthService } from '@microSharedLib/services/auth.service';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { FundDialogService } from '@microSharedLib/services/fund-dialog.service';
import { ButtonRolesNames } from '../models/FundTabsButtons.interface';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { FundProductsType } from '../models/FundProductsType.enum';
import * as moment from 'moment';
import { FormAuthorityService } from '@fusionServices/form-authority.service';

@Component({
    selector: 'micro-finance-fund-personal',
    templateUrl: './fund-personal.component.html',
    styleUrls: ['./fund-personal.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false
})
@UntilDestroy()
export class FundPersonalComponent extends FusionBase implements OnInit {
  @ViewChild('orderMenu') orderMenu!: Menu;
  @ViewChild('reportMenu') reportMenu!: Menu;
  @ViewChild('headerActionTemp') headerActionTemp!: TemplateRef<any>;
  @ViewChild('footerActionTemp') footerActionTemp!: TemplateRef<any>;

  // Form and state
  isEditMode: 'INSERT' | 'UPDATE' = 'UPDATE';

  // Component properties
  activeIndex = 0;
  requestOrderMenu: MenuItem[] = [];
  reportsOrderMenu: MenuItem[] = [];
  fundTabsButtonsRoles: any;
  fundUpdateObj: any;
  fundInfoData: any;
  currentLanguage = '';
  userSession: LoginResponseModel = this.localStorageService.getSessionStorage(
    LocalStorageKeys.APP_TOKEN_SESSION as string
  );
  authLoaded = false;
  fundPersonalForm: FormGroup = this.initializeForm();

  override messageTranslationPrefix = 'PAGES.FUNDING-PERSONAL-REQUEST.MESSAGES.';
  loading = true;
  error: string | null = null;
  constructor(
    injector: Injector,
    private fundService: FundingRequestService,
    private fundDialogService: FundDialogService,
    private rejectionReasonsService: RejectionReasonsService,
    private changeDetectorRef: ChangeDetectorRef,
    private fundRequestService: FundingRequestService,
    private formAuthorityService: FormAuthorityService
  ) {
    super(injector);
    this.buildRequestOrderMenu();
  }

  override getAppLanguage(): void {
    this.currentLanguage = this.getFusionHelper().getActiveLanguage(
      LocalStorageKeys.APP_LANG
    );

    this.getTranslation()
      .onLangChange.pipe(untilDestroyed(this))
      .subscribe((lang) => {
        this.currentLanguage = lang?.lang;
        this.translateHeaderMenuItems(
          this.requestOrderMenu,
          this.requestOrderMenu,
          this.messageTranslationPrefix
        );
      });
  }

  async ngOnInit(): Promise<void> {
    this.getAppLanguage();
    await this.getParamsOnStart();
    this.rejectionReasonsService.setpervState(history.state.previousStatus);
    if (this.rejectionReasonsService.pervState === 'REFUSED') {
      this.rejectionReasonsService.setFundForm(this.fundPersonalForm);
      this.rejectionReasonsService.getAllRejectionData();
    }
    console.log(this.userSession.appDate);
    // Split the date into parts
  }
  getAppDate() {
    const [day, month, year] = this.userSession.appDate.split('/').map(Number);
    const dateObject = new Date(year, month - 1, day);
    return dateObject;
  }
  ngOnDestroy(): void {
    this.rejectionReasonsService.clearState();
  }
  get firstGuarName() {
    const formValue = this.fundPersonalForm.getRawValue();
    return formValue?.guarantors[0]?.custName || '';
  }
  private initializeForm(): FormGroup {
    return this.getFormBuilder.group({
      // Fund Info
      fundInfo: this.getFormBuilder.group({
        prodType: [FundProductsType.FUND_PERSONAL],
        loanType: [null, [Validators.required]],
        ticketId: [null],
        reqAmount: [0, [Validators.required]],
        reqNoOfksts: [0, [Validators.required]],
        idno: [null, [Validators.required, CustomValidation.isValidNationalId]],
        customerName: [{ value: null, disabled: true }],
        orgId: [{ value: null, disabled: true }],
        approvedAmount: [null],
        approvedNoOfksts: [{ value: null, disabled: true }],
        serviceId: [{ value: null, disabled: true }],
        wfCode: [{ value: null, disabled: true }],
        risk: [{ value: null, disabled: true }],
        riskState: [{ value: null, disabled: true }],
        kstValue: [{ value: null, disabled: true }],
        pTotalAmount: [{ value: null, disabled: true }],
        pAddedValue: [{ value: null, disabled: true }],
        pNetDeliveredToCust: [{ value: null, disabled: true }],
        fundingTotalAmount: [{ value: null, disabled: true }],
        approveValue: [{ value: null, disabled: true }],
        promotionName: [{ value: '', disabled: true }],
        brCode: [null],
      }),
      // Guarantors
      guarantors: this.getFormBuilder.array([
        this.getFormBuilder.group({
          grantCustNo: [null],
          grantIdno: ['', [Validators.required]],
          custName: [{ value: '', disabled: true }],
          relationType: [null, [Validators.required]],
          orderby: [null, [Validators.required]],
        }),
      ]),
      // In-kind Guarantees
      inkindGuarantees: this.getFormBuilder.array([
        this.getFormBuilder.group({
          grantCode: ['', [Validators.required]],
          grantAmt: [0, [Validators.required]],
          acceptRete: [0, [Validators.required]],
          totalGrantAmt: [{ value: 0, disabled: true }],
          openDate: ['', [Validators.required]],
          endDate: ['', [Validators.required]],
        }),
      ]),

      // Documents
      clientDocs: this.getFormBuilder.array([]),
      companyDocs: this.getFormBuilder.array([]),
      fundingDocs: this.getFormBuilder.array([]),
      guarantorsDocs: this.getFormBuilder.array([]),

      // Field Visits
      fieldVisits: this.getFormBuilder.group({
        gps: this.getFormBuilder.group({
          visitDate: [this.getAppDate(), [Validators.required]],
          visitNote: [
            '',
            [
              Validators.required,
              CustomValidation.startWithSpace,
              CustomValidation.isFirstLetterEnglishArabicAlphaNumeric,
            ],
          ],
          googleLink: [
            '',
            [
              CustomValidation.startWithSpace,
              CustomValidation.isFirstLetterEnglishArabicAlphaNumeric,
              CustomValidation.googleMapsLinkValidator,
            ],
          ],
          latitude: [null],
          longitude: [null],
        }),
        activityDesc: [
          '',
          [
            Validators.required,
            CustomValidation.startWithSpace,
            CustomValidation.isEnglishArabicAlphaNumeric,
          ],
        ],
        address: [
          '',
          [
            Validators.required,
            CustomValidation.startWithSpace,
            CustomValidation.isFirstLetterEnglishArabicAlphaNumeric,
          ],
        ],
        fundReason: [
          '',
          [
            Validators.required,
            CustomValidation.startWithSpace,
            CustomValidation.isEnglishArabicAlphaNumeric,
          ],
        ],
        visitDate: [this.getAppDate()],
        revenue: [0],
        otherRevenue: [0],
        capitalRound: [0],
        totalRevenue: [0, [CustomValidation.totalRevenueValidation]],
        costExpenses: [0],
        marketExpenses: [0],
        workersExpenses: [0],
        rentExpenses: [0],
        taxExpenses: [0],
        otherExpenses: [0],
        totalExpenses: [{ value: 0, disabled: true }],
        netIncome: [{ value: 0, disabled: true }],
        actvRisk: ['2'],
        actvMng: ['2'],
        actvReputation: ['2'],
        actvCap: [0],
        actvWorkerM: [0],
        actvWorkerF: [0],
        temporaryEmployment: [0],
        actvClean: ['2'],
        actvBasics: ['Y'],
        fireExtinguisher: ['Y'],
        honestyResponse: ['2'],
        ctrctUnderstand: ['2'],
        latitude: [0],
        longitude: [0],
        approval: ['', [Validators.required]],
        notes: [
          '',
          [
            Validators.required,
            CustomValidation.startWithSpecialCharacter,
            CustomValidation.startWithSpace,
          ],
        ],
        recommendAmt: [0],
        recommendNoOfkst: [0],
        custno: [0, [Validators.required]],
        gpsNotes: [''],
        serviceId: [0],
        otherCash: [0],
        inventory: [0],
        otherCredits: [0],
        transportExpenses: [0],
        electricityExpenses: [0],
        otherDebits: [0],
        otherDues: [0],
        informalDebtValue: [0],
        propertyValue: [0],
        equipmentValue: [0],
        contractEvaluation: ['2'],
        professionalAmbition: ['2'],
        monthlyNetIncome: [{ value: 0, disabled: true }],
        currentRatio: [{ value: 0, disabled: true }],
      }),

      // Refuse Reasons
      refuseReasons: this.getFormBuilder.array([
        this.getFormBuilder.group({
          createDate: [moment(new Date()).format('DD/MM/YYYY')],
          itemId: [null, [Validators.required]],
          rejectId: [null],
          rejectedComment: [
            null,
            [
              Validators.required,
              CustomValidation.startWithSpace,
              CustomValidation.isFirstLetterEnglishArabicAlphaNumeric,
            ],
          ],
          solvedComment: [null],
          status: [null],
          ids: [[]],
        }),
      ]),

      // Follow-up
      followup: this.getFormBuilder.group({
        fsCode: [null],
        issueSource: [null, [Validators.required]],
        insDebtCoCode: [null],
        insLifeCoCode: [null],
        bookSerialNo: [null],
        archiveCode: [null],
        archiveNote: [null],
        serviceId: [null],
        merchantCode: [null],
      }),

      // Final Approve
      finalApprove: this.getFormBuilder.group({
        serviceId: [null, [Validators.required]],
        approvedAmount: [null, [Validators.required]],
        approvedNoOfksts: [
          null,
          [Validators.required, CustomValidation.isnumericAndBiggerThanZero],
        ],
        reqNoOfksts: [null, [Validators.required]],
        reqAmount: [null, [Validators.required]],
        idno: ['', [Validators.required]],
        customerName: [{ value: '', disabled: true }],
        loanType: [null, [Validators.required]],
        orgId: [null],
        prodType: [null, [Validators.required]],
        wfCode: [null, [Validators.required]],
        kstUploadManually: [null],
        kstAmt: [null],
      }),

      // Segmentation
      segmentation: this.getFormBuilder.group({
        serviceId: [null, [Validators.required]],
        segments: this.getFormBuilder.array([
          this.getFormBuilder.group({
            dueDate: [null, [Validators.required]],
            amount: [null, [Validators.required]],
            releaseDate: [null],
            releaseUsrno: [null],
            releaseOprno: [null],
            releaseNotes: [null],
            lastSegment: [null],
            seq: [null],
          }),
        ]),
      }),

      custno: [null],
      currentStepId: [''],
      currentStageId: [''],
    });
  }

  private async getParamsOnStart(): Promise<void> {
    this.loading = true;
    this.error = null;

    this.getActivatedRoute()
      .data.pipe(
        untilDestroyed(this),
        finalize(() => {
          this.loading = false;
          this.changeDetectorRef.markForCheck();
        })
      )
      .subscribe({
        next: async (data) => {
          if (data['fundData']) {
            const { fund, authority } = data['fundData'];
            try {
              // Set fund data
              this.fundUpdateObj = fund;
              this.populatePersonalForm(this.fundUpdateObj);
              this.populateFinalApproveForm(this.fundUpdateObj);
              // Set authority data
              if (authority) {
                this.fundTabsButtonsRoles = authority;
                this.buildRequestOrderMenu();
                this.checkTabEditRoles(this.fundTabsButtonsRoles.enabledTabs);
              }

              await this.getWfTemplate();
              this.isEditMode = 'UPDATE';
            } catch (error) {
              this.error = 'Error processing fund data';
              this.handleError(error);
            }
          } else {
            this.isEditMode = 'INSERT';
          }
        },
        error: (error) => {
          this.error = 'Error loading fund data';
          this.handleError(error);
        },
      });
  }
  calculateTotalFundingAmount(totalAmount: any, profitValue: any) {
    if (totalAmount && profitValue) {
      let fundingTotalAmount = totalAmount - profitValue;
      this.fundPersonalForm
        .get('fundInfo.fundingTotalAmount')
        .setValue(fundingTotalAmount);
    }
  }
  async populatePersonalForm(fund: any) {
    this.fundPersonalForm.patchValue({
      custno: fund.custno,
      currentStepId: this.getActivatedRoute().snapshot.params['stepId'],
      currentStageId: this.getActivatedRoute().snapshot.params['stageId'],
      fundInfo: {
        ticketId: this.getActivatedRoute().snapshot.params['ticketId'],
        brCode: fund.brcode,
        promotionName: fund.promotionName,
        serviceId: fund.serviceId,
        loanType: fund.loanType,
        reqAmount: fund.requiredValue,
        reqNoOfksts: fund.requiredNoOfKst,
        idno: fund.custId,
        customerName: fund.custName,
        orgId: fund.orgId,
        approvedAmount: fund.approveValue,
        approvedNoOfksts: fund.noOfKsts,
        wfCode: fund.wfCode,
        risk: fund.risk,
        riskState: fund.riskState,
        kstValue: fund.kstValue,
        pTotalAmount: fund.pTotalAmount,
        pAddedValue: fund.pAddedValue,
        pNetDeliveredToCust: fund.pNetDeliveredToCust,
        approveValue: fund.approveValue,
      },
    });
  }

  async populateFinalApproveForm(data: any) {
    this.fundPersonalForm.get('finalApprove.serviceId').setValue(data?.serviceId);
    this.fundPersonalForm.get('finalApprove.reqNoOfksts').setValue(data?.requiredNoOfKst);
    this.fundPersonalForm.get('finalApprove.reqAmount').setValue(data?.requiredValue);
    this.fundPersonalForm.get('finalApprove.idno').setValue(data?.custId);
    this.fundPersonalForm.get('finalApprove.loanType').setValue(data?.loanType);
    this.fundPersonalForm.get('finalApprove.orgId').setValue(data?.orgId);
    this.fundPersonalForm.get('finalApprove.kstAmt').setValue(data?.kstAmt);
    console.log(data);

    this.fundPersonalForm
      .get('finalApprove.prodType')
      .setValue(FundProductsType.FUND_PERSONAL);
    this.fundPersonalForm.get('finalApprove.wfCode').setValue(data?.wfCode);
    this.fundPersonalForm.get('finalApprove.customerName').setValue(data?.custName);
    this.fundPersonalForm.get('finalApprove.approvedAmount').setValue(data?.approveValue);
    this.fundPersonalForm.get('finalApprove.approvedNoOfksts').setValue(data?.noOfKsts);
  }

  /**
   * Builds the request order menu items
   */
  async buildRequestOrderMenu() {
    this.requestOrderMenu = [
      {
        id: 'MENU-PRINT-TEMPLATE',
        label: '',
        command: () => {
          this.showCommentDialogComponent(ButtonRolesNames.REPORTS);
        },
        visible: this.checkActionButtonRole(ButtonRolesNames.REPORTS),
      },
      {
        id: 'MENU-TEMORARY-SAVE',
        label: '',
        command: () => {
          this.showCommentDialogComponent(ButtonRolesNames.SAVE);
        },
        visible: this.checkActionButtonRole(ButtonRolesNames.SAVE),
      },
      {
        id: 'MENU-REQUEST-APPROVAL',
        label: '',
        command: () => {
          this.showCommentDialogComponent(ButtonRolesNames.APPROVED);
        },
        visible: this.checkActionButtonRole(ButtonRolesNames.APPROVED),
      },
      {
        id: 'MENU-REFUSE-MODIFY',
        label: '',
        command: () => {
          this.showCommentDialogComponent(ButtonRolesNames.REFUSED);
        },
        visible: this.checkActionButtonRole(ButtonRolesNames.REFUSED),
      },
      {
        id: 'MENU-FINAL-REJECT',
        label: '',
        command: () => {
          this.showCommentDialogComponent(ButtonRolesNames.REJECTED);
        },
        visible: this.checkActionButtonRole(ButtonRolesNames.REJECTED),
      },
      {
        id: 'MENU-CANCEL-ORDER',
        label: '',
        command: () => {
          this.showCommentDialogComponent(ButtonRolesNames.CANCELLED);
        },
        visible: this.checkActionButtonRole(ButtonRolesNames.CANCELLED),
      },
      {
        id: 'MENU-REJECT-BAD-CLIENT',
        label: '',
        command: () => {
          this.showCommentDialogComponent(ButtonRolesNames.BLACKLIST);
        },
        visible: this.checkActionButtonRole(ButtonRolesNames.BLACKLIST),
      },
      {
        id: 'MENU-TRANS-TO-STAGE',
        label: '',
        command: () => {
          this.showCommentDialogComponent(ButtonRolesNames.DELEGATE);
        },
        visible: this.checkActionButtonRole(ButtonRolesNames.DELEGATE),
      },
      {
        id: 'MENU-CREDIT-ENQUIRY',
        label: '',
        command: () => {
          this.showCommentDialogComponent(ButtonRolesNames.ISCORE);
        },
        visible: this.checkActionButtonRole(ButtonRolesNames.ISCORE),
      },
      {
        id: 'MENU-FRAUD',
        label: '',
        command: () => {
          this.showCommentDialogComponent(ButtonRolesNames.FRAUD);
        },
        visible: this.checkActionButtonRole(ButtonRolesNames.FRAUD),
      },
      {
        id: 'MENU-REFUSED_AMOUNT',
        label: '',
        command: () => {
          this.showCommentDialogComponent(ButtonRolesNames.REFUSED_AMOUNT);
        },
        visible: this.checkActionButtonRole(ButtonRolesNames.REFUSED_AMOUNT),
      },
      {
        id: 'MENU-FREEZE',
        label: '',
        command: () => {
          this.showCommentDialogComponent(ButtonRolesNames.FREEZED);
        },
        visible: this.checkActionButtonRole(ButtonRolesNames.FREEZED),
      },
    ];
  }

  /**
   * Translates menu items headers
   */
  private translateHeaderMenuItems(
    children: MenuItem[],
    outItem: any,
    translationPrefix = this.commonMessages
  ): void {
    for (const item of children) {
      if (item.separator) continue;
      item.label = this.getTranslation().instant(`${translationPrefix}${item.id}`);
      if (item.items) {
        this.translateHeaderMenuItems(item.items, outItem);
      }
    }
    outItem = [...children];
  }

  /**
   * Gets workflow template
   */
  private async getWfTemplate(): Promise<void> {
    const wfCode = this.fundUpdateObj.wfCode;
    const data = {
      stageId: this.fundPersonalForm.get('currentStageId')?.value,
      prodType: this.fundUpdateObj.prodType,
      loanType: this.fundUpdateObj.loanType,
      layerCode: this.fundUpdateObj.layerCode,
    };

    try {
      const compData = (await lastValueFrom(this.fundService.getWfTemplate(data, wfCode)))
        .result;
      if (compData) {
        this.buildReportsOrderMenu(compData);
      }
    } catch (error) {
      this.handleError(error);
    }
  }

  /**
   * Handles errors
   */
  private handleError(error: any): void {
    console.error('Error:', error);
    this.getAlertToaster().showToastError('', error?.message || 'An error occurred');
  }

  /**
   * Toggles the menu
   */
  toggleMenu(event: any): void {
    this.translateHeaderMenuItems(
      this.requestOrderMenu,
      this.requestOrderMenu,
      this.messageTranslationPrefix
    );
    this.orderMenu.toggle(event);
  }

  /**
   * Toggles the reports menu
   */
  toggleReportsMenu(event: any): void {
    this.reportMenu.toggle(event);
  }

  /**
   * Handles fund info data updates
   */
  getFundInfoData(data: any): void {
    this.fundInfoData = data;
  }

  /**
   * Handles active index change
   */
  onActiveIndexChangeRole(index: number): void {
    this.activeIndex = index;
    setTimeout(() => {
      this.checkTabEditRoles(this.fundTabsButtonsRoles.enabledTabs);
    }, 100);
  }

  /**
   * Checks if action button role is enabled
   */
  private checkActionButtonRole(roleName: string): boolean {
    return !!(
      this.fundTabsButtonsRoles?.buttons?.find((ele: any) => ele.btnId === roleName)
        ?.visibleProperty === 'Y'
    );
  }

  /**
   * Shows comment dialog component
   */
  private showCommentDialogComponent(id: string): void {
    console.log(id);
    if (id == ButtonRolesNames.ISCORE) {
      const result = {};
      result['currentCommand'] = id;
      this.handleDialogResult(result);
      return;
    }
    const data = {
      loanType: this.fundPersonalForm.get('fundInfo.loanType')?.value,
      layerCode: this.fundUpdateObj.layerCode,
      prodType: this.fundPersonalForm.get('fundInfo.prodType')?.value,
    };
    const ref = this.fundDialogService.showCommentsDialog(
      id,
      this.fundUpdateObj.serviceId,
      this.fundPersonalForm.get('fundInfo.ticketId')?.value,
      data,
      this.fundPersonalForm.getRawValue()
    );

    ref.pipe(untilDestroyed(this)).subscribe((result) => {
      if (result) {
        this.handleDialogResult(result);
      }
    });
  }

  /**
   * Handles dialog result
   */
  private handleDialogResult(result?: any): void {
    if (!result) return;
    const actions: { [key: string]: () => void } = {
      SAVE: () => this.saveOnly(result),
      APPROVED: () => this.save(result),
      REFUSED: () => this.btnActionRefuseRequest(result),
      REFUSED_AMOUNT: () => this.btnActionRefuseAmount(result),
      FRAUD: () => this.btnActionFraud(result),
      REJECTED: () => this.btnActionRejectRequest(result),
      CANCELLED: () => this.btnActionCancelRequest(result),
      DELEGATE: () => this.btnActionDelegate(result),
      BLACKLIST: () => this.btnActionBlcokBacdClientRequest(result),
      REPORTS: () => this.btnActionPrintTemplate(result),
      FREEZED: () => this.btnActionFreezeRequest(result),
      ISCORE: () => this.btnActionIscore(),
      // Add other actions...
    };

    const action = actions[result.currentCommand];
    if (action) {
      action();
    }
  }
  btnActionSaveTemplate(result: any) {
    const data: WfActionData = {
      ticketId: this.fundPersonalForm.get('fundInfo.ticketId')?.value,
      serviceId: this.fundUpdateObj?.serviceId ?? null,
      prodType: this.fundUpdateObj?.prodType ?? null,
      comment: result.comment,
      amount: result.amount,
      noOfksts: result.noOfKsts,
      stageId: this.fundPersonalForm.get('currentStageId')?.value,
    };
    this.fundService
      .wfActionSave(data)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.getRouter().navigate(['/funding-requests']);
        }
      });
  }

  btnActionPrintTemplate(result: any) {
    this.fundService
      .wfActionPrintTemplate(
        this.fundInfoData.loanType,
        this.fundInfoData.prodType,
        this.fundInfoData?.seq
      )
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.getRouter().navigate(['/funding-requests']);
        } else {
          this.getAlertToaster().showToastError('', 'An Error while print template');
        }
      });
  }
  btnActionApproveRequest(result: any, noOfKsts: any, amount: any) {
    console.log(this.fundUpdateObj);
    const data: WfActionData = {
      ticketId: this.fundPersonalForm.get('fundInfo.ticketId')?.value,
      serviceId: this.fundPersonalForm.get('fundInfo.serviceId')?.value ?? null,
      prodType: this.fundPersonalForm.get('fundInfo.prodType')?.value ?? null,
      comment: result.comment,
      amount: this.fundPersonalForm.get('finalApprove.approvedAmount')?.value,
      noOfksts: this.fundPersonalForm.get('finalApprove.approvedNoOfksts')?.value,
      stageId: this.fundPersonalForm.get('currentStageId')?.value,
    };
    this.fundService
      .wfActionApprove(data)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.getRouter().navigate(['/funding-requests']);
        }
      });
  }

  btnActionRefuseRequest(result: any) {
    const data: WfActionData = {
      ticketId: this.fundPersonalForm.get('fundInfo.ticketId')?.value,
      serviceId: this.fundUpdateObj?.serviceId ?? null,
      prodType: this.fundUpdateObj?.prodType ?? null,
      comment: result.comment,
      amount: result.amount,
      noOfksts: result.noOfKsts,
      stageId: this.fundPersonalForm.get('currentStageId')?.value,
    };

    this.fundService
      .wfActionRefuse(data)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.getRouter().navigate(['/funding-requests']);
        }
      });
  }

  btnActionRejectRequest(result: any) {
    const data: WfActionData = {
      ticketId: this.fundPersonalForm.get('fundInfo.ticketId')?.value,
      serviceId: this.fundUpdateObj?.serviceId ?? null,
      prodType: this.fundUpdateObj?.prodType ?? null,
      comment: result.comment,
      amount: result.amount,
      noOfksts: result.noOfKsts,
      stageId: this.fundPersonalForm.get('currentStageId')?.value,
    };
    this.fundService
      .wfActionReject(data)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.getAlertToaster().showToastSuccess('', 'Request Refused Succefully');
          this.getRouter().navigate(['/funding-requests']);
        } else {
          this.getAlertToaster().showToastError('', 'An Error while refuese request');
        }
      });
  }

  btnActionFraud(result: any) {
    const data: WfActionData = {
      ticketId: this.fundPersonalForm.get('fundInfo.ticketId')?.value,
      serviceId: this.fundUpdateObj?.serviceId ?? null,
      prodType: this.fundUpdateObj?.prodType ?? null,
      comment: result.comment,
      amount: result.amount,
      noOfksts: result.noOfKsts,
      stageId: this.fundPersonalForm.get('currentStageId')?.value,
    };
    this.fundService
      .wfActionFroad(data)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.getAlertToaster().showToastSuccess('', 'Request Refused Succefully');
          this.getRouter().navigate(['/funding-requests']);
        } else {
          this.getAlertToaster().showToastError('', 'An Error while refuese request');
        }
      });
  }
  btnActionRefuseAmount(result: any) {
    const data: WfActionData = {
      ticketId: this.fundPersonalForm.get('fundInfo.ticketId')?.value,
      serviceId: this.fundUpdateObj?.serviceId ?? null,
      prodType: this.fundUpdateObj?.prodType ?? null,
      comment: result.comment,
      amount: result.amount,
      noOfksts: result.noOfKsts,
      stageId: this.fundPersonalForm.get('currentStageId')?.value,
    };
    this.fundService
      .wfActionRefuseAmount(data)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.getAlertToaster().showToastSuccess('', 'Request Refused Succefully');
          this.getRouter().navigate(['/funding-requests']);
        } else {
          this.getAlertToaster().showToastError('', 'An Error while refuese request');
        }
      });
  }
  btnActionCancelRequest(result: any) {
    const data: WfActionData = {
      ticketId: this.fundPersonalForm.get('fundInfo.ticketId')?.value,
      serviceId: this.fundUpdateObj?.serviceId ?? null,
      prodType: this.fundUpdateObj?.prodType ?? null,
      comment: result.comment,
      amount: result.amount,
      noOfksts: result.noOfKsts,
      stageId: this.fundPersonalForm.get('currentStageId')?.value,
    };
    this.fundService
      .wfActionCancel(data)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.getRouter().navigate(['/funding-requests']);
        }
      });
  }

  btnActionBlcokBacdClientRequest(result: any) {
    const data: WfActionData = {
      ticketId: this.fundPersonalForm.get('fundInfo.ticketId')?.value,
      serviceId: this.fundUpdateObj?.serviceId ?? null,
      prodType: this.fundUpdateObj?.prodType ?? null,
      comment: result.comment,
      amount: result.amount,
      noOfksts: result.noOfKsts,
      stageId: this.fundPersonalForm.get('currentStageId')?.value,
    };
    this.fundService
      .wfActionBlock(data)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.getRouter().navigate(['/funding-requests']);
        }
      });
  }
  btnActionIscore() {
    const data = {
      serviceId: this.fundUpdateObj?.serviceId,
    };
    this.fundService
      .wfActionInquiryIscore(data)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {});
  }
  btnActionFreezeRequest(result: any) {
    const data: WfActionData = {
      ticketId: this.fundPersonalForm.get('fundInfo.ticketId')?.value,
      serviceId: this.fundUpdateObj?.serviceId ?? null,
      prodType: this.fundUpdateObj?.prodType ?? null,
      comment: result.comment,
      amount: result.amount,
      noOfksts: result.noOfKsts,
      stageId: this.fundPersonalForm.get('currentStageId')?.value,
    };
    this.fundService
      .wfActionFreezed(data)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.getRouter().navigate(['/funding-requests']);
        }
      });
  }

  btnActionDelegate(details: any) {
    let data = {
      serviceId: this.fundUpdateObj?.serviceId ?? null,
      prodType: this.fundUpdateObj?.prodType ?? null,
      ticketId: this.fundPersonalForm.get('fundInfo').get('ticketId').value,
      steps: details.steps,
    };
    this.fundService
      .wfRefusedSteps(data)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.getRouter().navigate(['/funding-requests']);
        }
      });
  }
  /**
   * Builds reports order menu
   */
  buildReportsOrderMenu(data?: any) {
    if (data) {
      this.reportsOrderMenu = [];
      data.forEach((report: any) => {
        this.reportsOrderMenu.push({
          id: report.repCode,
          label: report.nameAr,
          command: () => {
            this.printReport(report.repCode);
          },
        });
      });
    } else {
      this.reportsOrderMenu = [];
    }
  }

  /**
   * Prints report
   */
  printReport(repCode?: string) {
    if (repCode) {
      let rep = {
        custNo: this.fundUpdateObj.custno,
        idNo: this.fundUpdateObj.custId,
        layerCode: this.fundUpdateObj.layerCode,
        loanType: this.fundUpdateObj.loanType,
        prodType: this.fundUpdateObj.prodType,
        repCode: repCode,
        serviceId: this.fundUpdateObj.serviceId,
        stageId: this.fundPersonalForm.get('currentStageId')?.value,
        wfCode: this.fundUpdateObj.wfCode,
      };
      this.fundService
        .getWfStageDocs(rep)
        .pipe(untilDestroyed(this))
        .subscribe(
          (data) => {
            if (data.status == FusionHttpStatus.STATUS_EXCEPTION) {
              this.getAlertToaster().showToastError('', data.messages[0]);
            } else if (data.status == 'FAILURE') {
              this.getAlertToaster().showToastError('', 'failure');
            } else if (data.status == FusionHttpStatus.STATUS_SUCCESS) {
              this.viewOverviewReportFromMenu(data.reports[0]['base64']);
            }
          },
          (error) => {
            this.getAlertToaster().showToastError('', error.error?.messages[0]);
          }
        );
    }
  }

  /**
   * Checks tab edit roles
   */
  checkTabEditRoles(editRoles: any[]): void {
    // Apply form authority
    if (this.rejectionReasonsService.pervState === 'REFUSED') {
      this.rejectionReasonsService.enableControls();
    }
    this.formAuthorityService.applyFormAuthority(this.fundPersonalForm, editRoles);

    // Handle special case for refused state
  }

  /**
   * Checks tab edit permissions
   */
  checkTabEdit(roles: any[], roleName: string): boolean {
    if (!roles) return false;
    return this.formAuthorityService.hasTabRole(
      roles.map((role) => role.tabId),
      roleName
    );
  }

  /**
   * Handles approve action
   */
  async save(result: any) {
    if (this.isFormInvalid()) return;

    const payload = this.constructPayload();
    const data = await this.submitRequest(payload);

    if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
      this.handleApproveAction(result);
    }
  }

  async saveOnly(result: any) {
    if (this.isFormInvalid()) return;

    const payload = this.constructPayload();
    const data = await this.submitRequest(payload);

    if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
      this.getRouter().navigate(['/funding-requests']);
    }
  }

  // Utility Methods
  private isFormInvalid(): boolean {
    const fundInfo = this.fundPersonalForm.get('fundInfo');
    if (fundInfo.invalid) {
      fundInfo.markAllAsTouched();
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
      return true;
    }
    return false;
  }

  private constructPayload(): any {
    const formData: RequestDetails = this.fundPersonalForm.get('fundInfo').getRawValue();
    const payload = {
      approvedAmount: formData.approvedAmount,
      approvedNoOfksts: formData.approvedNoOfksts,
      idno: formData.idno,
      loanType: formData.loanType,
      orgId: formData.orgId,
      prodType: formData.prodType,
      reqAmount: formData.reqAmount,
      reqNoOfksts: formData.reqNoOfksts,
      serviceId: formData.serviceId,
      ticketId: formData.ticketId,
      wfCode: this.fundUpdateObj.wfCode,
      brCode: this.fundPersonalForm.get('fundInfo').get('brCode').value,
      stepId: this.fundPersonalForm.get('currentStepId').value || null,
      stageId: this.fundPersonalForm.get('currentStageId').value || null,
    };
    if (!payload.brCode) {
      payload.brCode = this.fundPersonalForm.get('fundInfo.brCode').value;
    }
    return payload;
  }

  private async submitRequest(payload: any): Promise<any> {
    return await lastValueFrom(this.fundService.createPersonalRequest(payload));
  }

  private handleApproveAction(result: any): void {
    const data: WfActionData = {
      ticketId: this.fundPersonalForm.get('fundInfo.ticketId')?.value,
      serviceId: this.fundUpdateObj?.serviceId ?? null,
      prodType: this.fundUpdateObj?.prodType ?? null,
      comment: result.comment,
      amount: result.amount,
      noOfksts: result.noOfKsts,
      stageId: this.fundPersonalForm.get('currentStageId')?.value,
    };

    this.fundService
      .wfActionApprove(data)
      .pipe(untilDestroyed(this))
      .subscribe((response) => {
        if (response.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.getRouter().navigate(['/funding-requests']);
        }
      });
  }

  /**
   * Views overview report from menu
   */
  async viewOverviewReportFromMenu(pdfFileUrl?: string) {
    if (pdfFileUrl) {
      this.fundDialogService.showPdfViewer(
        pdfFileUrl,
        this.messageTranslationPrefix,
        this.headerActionTemp,
        this.footerActionTemp,
        LocalStorageKeys.APP_LANG
      );
    }
  }
}
interface RequestDetails {
  approvedAmount: number | null; // Number, can accept null
  approvedNoOfksts: number | null; // Number, can accept null
  idno: string; // ID number, must not be null
  loanType: number; // Number, must not be null
  orgId: number | null; // Number, can accept null
  prodType: number; // Number, must not be null
  reqAmount: number; // Number, must not be null
  reqNoOfksts: number; // Number, must not be null
  serviceId: number | null; // Number, can accept null
  wfCode: number | null; // Number, can accept null
  ticketId: number | null; // Number, can accept null
  stepId: number | null; // Number, can accept null
  brCode: number; // Number, must not be null
}
