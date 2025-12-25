import { Component, Injector, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormArray, FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { FundProductsType } from '../models/FundProductsType.enum';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { lastValueFrom } from 'rxjs';
import {
  ButtonRolesNames,
  FundTabs,
  FundTabsButtonModel,
  TabRolesNames,
} from '../models/FundTabsButtons.interface';
import * as moment from 'moment';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { DialogService } from 'primeng/dynamicdialog';
import { ViewPdfFilesComponent } from '@microSharedLib/shared/UI-Components/view-pdf-files/view-pdf-files/view-pdf-files.component';
import { AuthService } from '@microSharedLib/services/auth.service';
import { DialogCommentsComponent } from '../shared-dialog-comments/dialog-comments.component';

@Component({
    selector: 'micro-finance-fund-power',
    templateUrl: './fund-power.component.html',
    styleUrls: ['./fund-power.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FundPowerComponent extends FusionBase implements OnInit {
  @ViewChild('orderMenu') orderMenu!: Menu;
  @ViewChild('reportMenu') reportMenu!: Menu;
  @ViewChild('headerActionTemp') headerActionTemp!: TemplateRef<any>;
  @ViewChild('footerActionTemp') footerActionTemp!: TemplateRef<any>;
  currentLanguage: string = '';
  fundPowerForm: FormGroup;
  isEditMode: 'INSERT' | 'UPDATE' = 'INSERT';
  activeIndex: number = 0;
  requestOrderMenu: MenuItem[] = [];
  reportsOrderMenu: MenuItem[] = [];

  fundInfoData!: any;
  saveRequestModal: boolean = false;
  saveRequestCommentModel: string = '';
  fundUpdateObj!: any;
  fundTabsButtonsRoles!: FundTabsButtonModel;
  fundTabsNames: TabRolesNames;
  constructor(
    injector: Injector,
    private fundService: FundingRequestService,
    private dialogService: DialogService,
    private authService: AuthService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUNDING-POWER-REQUEST.MESSAGES.';
  }

  ngOnInit() {
    this.buildRequestOrderMenu();
    this.getAppLanguage();
    this.translateHeaderMenuItems(
      this.requestOrderMenu,
      this.requestOrderMenu,
      this.messageTranslationPrefix
    );
    // this.translateHeaderMenuItems(
    //   this.reportsOrderMenu,
    //   this.reportsOrderMenu,
    //   this.messageTranslationPrefix
    // );
    this.getLookupOnStart();
    this.createfundPowerForm();
    this.getParamsOnStart();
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
        // this.translateHeaderMenuItems(
        //   this.reportsOrderMenu,
        //   this.reportsOrderMenu,
        //   this.messageTranslationPrefix
        // );
      });
  }

  getLookupOnStart() {}

  createfundPowerForm() {
    this.fundPowerForm = this.getFormBuilder.group({
      // بيانات التمويل
      fundInfo: this.formBuilder.group({
        prodType: [FundProductsType.FUND_POWER],
        loanType: [null, [Validators.required]],
        ticketId: [null],
        merchantCode: [null, [Validators.required]],
        projectCode: [null, [Validators.required]],
        idno: [null, [Validators.required]],
        customerName: [{ value: null, disabled: true }],
        merchantItemCode: [null, [Validators.required]],
        merchantItemPrice: [{ value: 0, disabled: true }, [Validators.required]],
        advancedAmount: [0, [Validators.required]],
        reqAmount: [{ value: 0, disabled: true }, [Validators.required]],
        reqNoOfksts: [null, [Validators.required]],
        kstAmt: [{ value: 0, disabled: true }, [Validators.required]],

        serviceId: [{ value: 0, disabled: true }],
        wfCode: [{ value: null, disabled: true }],
        stageId: [{ value: null, disabled: true }],
        stepId: [{ value: 1, disabled: true }],
      }),
      // الضمانات
      guarantors: this.getFormBuilder.array([
        this.getFormBuilder.group({
          grantCustNo: [null],
          grantIdno: [''],
          custName: [{ value: '', disabled: true }],
          orderby: [0],
        }),
      ]),
      // الضمانات العينية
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
      // المستندات
      clientDocs: this.getFormBuilder.array([]),
      companyDocs: this.getFormBuilder.array([]),
      fundingDocs: this.getFormBuilder.array([]),
      guarantorsDocs: this.getFormBuilder.array([]),
      // الزيارات الميدانية
      fieldVisits: this.getFormBuilder.group({
        activityDesc: ['', [Validators.required, CustomValidation.startWithSpace]],
        address: [''],
        fundReason: [''],
        visitDate: [moment(new Date()).toDate()],
        revenue: [0],
        otherRevenue: [0],
        capitalRound: [0],
        totalRevenue: [{ value: 0, disabled: true }],
        costExpenses: [0],
        marketExpenses: [0],
        workersExpenses: [0],
        rentExpenses: [0],
        taxExpenses: [0],
        otherExpenses: [0],
        totalExpenses: [{ value: 0, disabled: true }],
        netIncome: [{ value: 0, disabled: true }],
        actvRisk: ['2'],
        actvMng: ['2'], //
        actvReputation: ['2'], //
        actvCap: [0],
        actvWorkerM: [0],
        actvWorkerF: [0],
        actvClean: ['2'], //
        actvBasics: ['Y'],
        honestyResponse: ['2'],
        ctrctUnderstand: ['2'],
        latitude: [0], // for gps
        longitude: [0], // for gps
        approval: [''],
        visitNote: [''], //
        recommendAmt: [0],
        recommendNoOfkst: [0],
        custno: [0],
        notes: [''],
        serviceId: [0],
        otherCash: [0],
        inventory: [0],
        otherCredits: [0],
        transportExpenses: [0],
        electricityExpenses: [0],
        otherDebits: [0],
        otherDues: [0],
        monthlyNetIncome: [{ value: 0, disabled: true }],
        currentRatio: [{ value: 0, disabled: true }],
      }),
      // اسباب الرفض
      refuseReasons: this.getFormBuilder.array([
        this.getFormBuilder.group({
          createDate: [moment(new Date()).format('DD/MM/YYYY')],
          itemId: [null, [Validators.required]],
          rejectId: [null],
          rejectedComment: [null, [Validators.required]],
          solvedComment: [null],
        }),
      ]),
      // المتابعة
      followup: this.getFormBuilder.group({
        fsCode: [null, [Validators.required]], // مصدر التمويل
        issueSource: [null, [Validators.required]], // مصدر الصرف
        insDebtCoCode: [null, [Validators.required]],
        insLifeCoCode: [null, [Validators.required]],
        archiveCode: [null],
        archiveNote: [null],
        serviceId: [null],
        merchantCode: [null],
      }),
      // الموافقة النهائية
      finalApprove: this.getFormBuilder.group({
        serviceId: [null, [Validators.required]],
        approvedAmount: [null, [Validators.required]], // from user
        approvedNoOfksts: [null, [Validators.required]], // from user
        reqNoOfksts: [null, [Validators.required]],
        reqAmount: [null, [Validators.required]],
        idno: ['', [Validators.required]],
        customerName: [{ value: '', disabled: true }],
        loanType: [null, [Validators.required]],
        orgId: [null, [Validators.required]],
        prodType: [null, [Validators.required]],
        wfCode: [null, [Validators.required]],
        kstUploadManually: [null],
      }),
      //صرف الدفعة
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

  getParamsOnStart() {
    this.getActivatedRoute()
      .params.pipe(untilDestroyed(this))
      .subscribe(async (data) => {
        if (data && data['serviceId']) {
          this.fundPowerForm.get('currentStepId').setValue(data['stepId']);
          this.fundPowerForm.get('currentStageId').setValue(data['stageId']);
          this.fundPowerForm.get('fundInfo').get('ticketId').setValue(data['ticketId']);
          this.getOneFund(data['serviceId']);
          this.isEditMode = 'UPDATE';
        } else {
          this.isEditMode = 'INSERT';
        }
      });
  }

  async getOneFund(serviceId: any) {
    try {
      let res = (await lastValueFrom(this.fundService.getOneFundService(serviceId)))
        .result;

      if (res) {
        this.fundUpdateObj = res;
        this.fundPowerForm.get('custno').setValue(res.custno);
        this.fundPowerForm.get('fundInfo.brCode').setValue(res.brcode);
        this.fundPowerForm.get('fundInfo.promotionName').setValue(res.promotionName);
      }
    } catch (error) {}
  }

  async buildReportsOrderMenu(data?) {
    if (data) {
      data.forEach((report) => {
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

  printReport(repCode?) {
    if (repCode) {
      let rep = {
        custNo: this.fundUpdateObj.custno,
        idNo: this.fundUpdateObj.custId,
        layerCode: this.fundUpdateObj.layerCode,
        loanType: this.fundUpdateObj.loanType,
        prodType: this.fundUpdateObj.prodType,
        repCode: repCode,
        serviceId: this.fundUpdateObj.serviceId,
        stageId: this.fundInfoData.stageId,
        wfCode: this.fundInfoData.wfCode,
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
        command: () => {},
        visible: this.checkActionButtonRole(ButtonRolesNames.ISCORE),
      },
    ];
  }

  checkActionButtonRole(roleName: string) {
    if (
      this.fundTabsButtonsRoles &&
      this.fundTabsButtonsRoles.buttons &&
      this.fundTabsButtonsRoles.buttons.find((ele) => ele.btnId === roleName)
        ?.visibleProperty === 'Y'
    ) {
      return true;
    } else {
      return false;
    }
  }

  getFundInfoData(fundData: any) {
    this.fundInfoData = fundData;
    this.buildReportsOrderMenu(this.fundInfoData.templates);
  }

  getFundTabButtonsRoles(data: FundTabsButtonModel) {
    const enableEdit = data.enabledTabs?.map((ele) => ele.tabId);
    this.fundTabsButtonsRoles = data;
    this.buildRequestOrderMenu();
    if (enableEdit) {
      if (!enableEdit.includes(TabRolesNames.RT_LOAN)) {
        this.fundPowerForm.get('fundInfo').disable();
      }
    }
  }

  checkTabEditRoles(editRoles: FundTabs[]) {
    if (!this.checkTabEdit(editRoles, TabRolesNames.RT_GUARANTORS)) {
      (this.fundPowerForm.get('guarantors') as FormArray)
        .getRawValue()
        .forEach((_ele, _idx) => {
          (this.fundPowerForm.get('guarantors') as FormArray).controls.forEach((ele) =>
            ele.disable()
          );
        });
    }
    if (!this.checkTabEdit(editRoles, TabRolesNames.RT_GUARANTEES)) {
      (this.fundPowerForm.get('inkindGuarantees') as FormArray).controls.forEach((ele) =>
        ele.disable()
      );
    }
    if (!this.checkTabEdit(editRoles, TabRolesNames.RT_CUST_VISIT)) {
      this.fundPowerForm.get('fieldVisits').disable();
    }
    if (!this.checkTabEdit(editRoles, TabRolesNames.RT_REJECTS)) {
      (this.fundPowerForm.get('refuseReasons') as FormArray)
        .getRawValue()
        .forEach((_ele, _idx) => {
          (this.fundPowerForm.get('refuseReasons') as FormArray).controls.forEach((ele) =>
            ele.disable()
          );
        });
    }
    if (!this.checkTabEdit(editRoles, TabRolesNames.RT_FOLLOW_UP)) {
      this.fundPowerForm.get('followup').disable();
    }
    if (!this.checkTabEdit(editRoles, TabRolesNames.RT_FINAL)) {
      this.fundPowerForm.get('finalApprove').disable();
    }
  }

  checkTabEdit(roles: FundTabs[], roleName: string) {
    if (roles) {
      let tabId = roles && roles.find((ele) => ele.tabId === roleName);
      let tabRole = tabId ? true : false;
      return tabRole;
    } else {
      return false;
    }
  }

  onActiveIndexChangeRole(_e: any) {
    setTimeout(() => {
      this.checkTabEditRoles(this.fundTabsButtonsRoles.enabledTabs);
    }, 500);
  }

  showSaveTemprequestModal() {
    this.saveRequestModal = true;
  }

  showCommentDialogComponent(id: any) {
    console.log('this.fundInfoData', this.fundInfoData);

    const ref = this.dialogService.open(DialogCommentsComponent, {
      width: '75vw',
      height: '75vh',
      showHeader: false,
      modal: true,
      closable: true,
      closeOnEscape: true,
      data: {
        id: id,
        serviceId: this.fundUpdateObj.serviceId,
      },
    });

    ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {
      if (data.comment) {
        if (data.currentCommand == 'SAVE') this.btnActionSaveTemplate(data.comment);
        if (data.currentCommand == 'APPROVED')
          this.btnActionApproveRequest(data.comment, data.noOfKsts, data.amount);
        if (data.currentCommand == 'REFUSED') this.btnActionRefuseRequest(data.comment);
        if (data.currentCommand == 'REJECTED') this.btnActionRejectRequest(data.comment);
        if (data.currentCommand == 'CANCELLED') this.btnActionCancelRequest(data.comment);
        if (data.currentCommand == 'DELEGATE') this.btnActionDelegate(data.comment);
        if (data.currentCommand == 'BLACKLIST')
          this.btnActionBlcokBacdClientRequest(data.comment);
        if (data.currentCommand == 'REPORTS') this.btnActionPrintTemplate(data.comment);
        else {
          return;
        }
      }
      if (data.comment && data.stageId) {
        if (data.currentCommand == 'DELEGATE') this.btnActionDelegate(data.comment);
      }
    });
  }

  btnActionSaveTemplate(comment: any) {
    let data = {
      ticketId: this.fundPowerForm.get('fundInfo').get('ticketId').value,
      serviceId: this.fundInfoData?.serviceId ?? null,
      prodType: this.fundUpdateObj?.prodType ?? null,
      comment: comment,
      amount: null,
      noOfksts: null,
      stageId: this.fundInfoData?.stageId ?? null,
    };
    this.fundService
      .wfActionSave(data)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.getAlertToaster().showToastSuccess('', data.messages[0]);
          this.getRouter().navigate(['/funding-requests']);
        } else {
          this.getAlertToaster().showToastError('', data.messages[0]);
        }
      });
  }

  btnActionPrintTemplate(comment: any) {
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

  btnActionApproveRequest(comment: any, noOfKsts: any, amount: any) {
    let data = {
      ticketId: this.fundPowerForm.get('fundInfo').get('ticketId').value,
      serviceId: this.fundInfoData?.serviceId ?? null,
      prodType: this.fundUpdateObj?.prodType ?? null,
      comment: comment,
      amount: amount,
      noOfksts: noOfKsts,
      stageId: this.fundInfoData?.stageId ?? null,
    };
    this.fundService
      .wfActionApprove(data)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.getAlertToaster().showToastSuccess('', 'Request Approved');
          this.getRouter().navigate(['/funding-requests']);
        } else {
          this.getAlertToaster().showToastError('', 'An Error while approve request');
        }
      });
  }

  btnActionRefuseRequest(comment: any) {
    let data = {
      ticketId: this.fundPowerForm.get('fundInfo').get('ticketId').value,
      serviceId: this.fundInfoData?.serviceId ?? null,
      prodType: this.fundUpdateObj?.prodType ?? null,
      comment: comment,
      amount: null,
      noOfksts: null,
      stageId: this.fundInfoData?.stageId ?? null,
    };
    this.fundService
      .wfActionRefuse(data)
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

  btnActionRejectRequest(comment: any) {
    let data = {
      ticketId: this.fundPowerForm.get('fundInfo').get('ticketId').value,
      serviceId: this.fundInfoData?.serviceId ?? null,
      prodType: this.fundUpdateObj?.prodType ?? null,
      comment: comment,
      amount: null,
      noOfksts: null,
      stageId: this.fundInfoData?.stageId ?? null,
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

  btnActionCancelRequest(comment: any) {
    let data = {
      ticketId: this.fundPowerForm.get('fundInfo').get('ticketId').value,
      serviceId: this.fundInfoData?.serviceId ?? null,
      prodType: this.fundUpdateObj?.prodType ?? null,
      comment: comment,
      amount: null,
      noOfksts: null,
      stageId: this.fundInfoData?.stageId ?? null,
    };
    this.fundService
      .wfActionCancel(data)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.getAlertToaster().showToastSuccess('', 'Request Cancelled Succefully');
          this.getRouter().navigate(['/funding-requests']);
        } else {
          this.getAlertToaster().showToastError('', 'An Error while cancel request');
        }
      });
  }

  btnActionBlcokBacdClientRequest(comment: any) {
    let data = {
      ticketId: this.fundPowerForm.get('fundInfo').get('ticketId').value,
      serviceId: this.fundInfoData?.serviceId ?? null,
      prodType: this.fundUpdateObj?.prodType ?? null,
      comment: comment,
      amount: null,
      noOfksts: null,
      stageId: this.fundInfoData?.stageId ?? null,
    };
    this.fundService
      .wfActionBlock(data)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.getAlertToaster().showToastSuccess('', 'Request Blocked Succefully');
          this.getRouter().navigate(['/funding-requests']);
        } else {
          this.getAlertToaster().showToastError('', 'An Error while cancel request');
        }
      });
  }

  btnActionDelegate(comment: any) {
    let data = {
      ticketId: this.fundPowerForm.get('fundInfo').get('ticketId').value,
      serviceId: this.fundInfoData?.serviceId ?? null,
      prodType: this.fundUpdateObj?.prodType ?? null,
      comment: comment,
      amount: null,
      noOfksts: null,
      stageId: this.fundInfoData?.stageId ?? null,
    };
    this.fundService
      .wfActionDelegate(data)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.getAlertToaster().showToastSuccess('', 'Request Delegated Succefully');
          this.getRouter().navigate(['/funding-requests']);
        } else {
          this.getAlertToaster().showToastError('', 'An Error while delegate request');
        }
      });
  }

  toggleMenu(e: any) {
    this.translateHeaderMenuItems(
      this.requestOrderMenu,
      this.requestOrderMenu,
      this.messageTranslationPrefix
    );
    this.orderMenu.toggle(e);
  }

  toggleReportsMenu(e: any) {
    // this.translateHeaderMenuItems(
    //   this.reportsOrderMenu,
    //   this.reportsOrderMenu,
    //   this.messageTranslationPrefix
    // );
    this.reportMenu.toggle(e);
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

  onSaveRequestHide(_e: any) {
    this.saveRequestCommentModel = '';
    this.saveRequestModal = false;
  }

  async viewOverviewReport() {
    let sessionData = this.authService.getSession();
    let pdfFileUrl: any = null;
    try {
      pdfFileUrl = (
        await lastValueFrom(
          this.fundService
            .getOverviewReport({
              gBrCode: sessionData.brCode,
              gUsrNo: sessionData.usrno,
              lang: sessionData.langCode,
              oprNo: 0,
              pageId: 336, // personal
              groupId: 0,
              serviceId: this.fundUpdateObj.serviceId,
              usrNo: sessionData.usrno,
            })
            .pipe(untilDestroyed(this))
        )
      ).reports[0]['base64'];

      if (pdfFileUrl) {
        const ref = this.dialogService.open(ViewPdfFilesComponent, {
          width: '75vw',
          height: '75vh',
          showHeader: false,
          modal: true,
          rtl: true,
          closable: false,
          closeOnEscape: false,
          data: {
            pdfFileUrl: pdfFileUrl,
            messagePrefix: this.messageTranslationPrefix,
            footerActionTemp: this.footerActionTemp,
            headerActionTemp: this.headerActionTemp,
            localStorageLangKey: LocalStorageKeys.APP_LANG,
          },
        });
      }
    } catch (error) {
      this.getAlertToaster().showToastError('', 'Cannot preview pdf file');
    }
  }

  async viewOverviewReportFromMenu(pdfFileUrl?) {
    if (pdfFileUrl) {
      const ref = this.dialogService.open(ViewPdfFilesComponent, {
        width: '75vw',
        height: '75vh',
        showHeader: false,
        modal: true,
        rtl: true,
        closable: true,
        closeOnEscape: true,
        data: {
          pdfFileUrl: pdfFileUrl,
          messagePrefix: this.messageTranslationPrefix,
          footerActionTemp: this.footerActionTemp,
          headerActionTemp: this.headerActionTemp,
          localStorageLangKey: LocalStorageKeys.APP_LANG,
        },
      });
    }
  }
}
