import {
  Component,
  Injector,
  OnInit,
  TemplateRef,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { CifService } from '@microSharedLib/services/cif.service';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as moment from 'moment';
import { DialogService } from 'primeng/dynamicdialog';
import { ServiceQueryService } from '@microSharedLib/services/service-query.service';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { FinanceService } from '@microSharedLib/services/finance.service';
import { ImageUtil } from '@microSharedLib/shared/utils/ImageUtil';
import { lastValueFrom } from 'rxjs';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';

@Component({
    selector: 'micro-finance-funding-branch-disbursment',
    templateUrl: './funding-branch-disbursment.component.html',
    styleUrls: ['./funding-branch-disbursment.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FundingBranchDisbursmentComponent extends FusionBase implements OnInit {
  @ViewChild('headerActionTemp') headerActionTemp!: TemplateRef<any>;
  @ViewChild('footerActionTemp') footerActionTemp!: TemplateRef<any>;
  currentLanguage: string = '';
  fundingBranchDisbursementForm!: FormGroup;
  userSession!: LoginResponseModel;
  list = [];
  issueSoruceList: any;
  activeIndex: number = 0;
  yesNoList: any;
  custno: any;
  customerTableData = [];
  grantorsTableData = [];
  prodType: any;
  netDeliverToCust: any;
  kstAmt: any;
  commAmount: any = 0;
  balanceAmount: any;

  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private fundingRequestService: FundingRequestService,
    private financeService: FinanceService,
    private serviceQueryService: ServiceQueryService,
    private cifService: CifService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUNDING-BRANCH-DISBURSEMENT-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.createfundingBranchDisbursementForm();
    await this.getScreenPermissionOnStart();
    this.getAllLookups();
    this.calcNetDeliveredToCustomer();
  }

  calcNetDeliveredToCustomer() {
    let y: any;
    this.fundingBranchDisbursementForm
      .get('issueSource')
      .valueChanges.pipe(untilDestroyed(this))
      .subscribe((x) => {
        setTimeout(() => {
          y = x;
          this.onCollectByChange(x);
        }, 500);
      });

    this.fundingBranchDisbursementForm
      .get('payKst')
      .valueChanges.pipe(untilDestroyed(this))
      .subscribe((x) => {
        if (x) {
          this.changeIssueSource(
            this.fundingBranchDisbursementForm.get('issueSource').value
          );
        }
      });

    this.fundingBranchDisbursementForm
      .get('totalAmountOfInsuranceDocs')
      .valueChanges.pipe(untilDestroyed(this))
      .subscribe((x) => {
        if (x) {
          this.changeIssueSource(
            this.fundingBranchDisbursementForm.get('issueSource').value
          );
          this.calculateNewBalance();
        }
      });
  }

  changeIssueSource(x) {
    const addedValue = this.fundingBranchDisbursementForm.get('addedValue').value;
    let commAmount = this.issueSoruceList.find((ele) => ele.sourceCode == x)?.commAmount;
    this.commAmount = commAmount;
    this.fundingBranchDisbursementForm
      .get('netDeliverToCust')
      .setValue(this.netDeliverToCust - this.commAmount - addedValue);
    this.changePayKst(this.fundingBranchDisbursementForm.get('payKst').value);
  }

  changePayKst(payKst: any) {
    const issueSource = this.fundingBranchDisbursementForm.get('issueSource').value;
    const addedValue = this.fundingBranchDisbursementForm.get('addedValue').value;
    const totalDocsAmt = this.fundingBranchDisbursementForm.get(
      'totalAmountOfInsuranceDocs'
    ).value
      ? this.fundingBranchDisbursementForm.get('totalAmountOfInsuranceDocs').value
      : 0;
    console.log(
      this.netDeliverToCust,
      this.kstAmt,
      this.commAmount,
      addedValue,
      totalDocsAmt
    );
    if (issueSource === 0) {
      if (payKst == 'Y') {
        this.fundingBranchDisbursementForm
          .get('netDeliverToCust')
          .setValue(
            this.netDeliverToCust -
              (this.commAmount + totalDocsAmt + this.kstAmt + addedValue)
          );
        this.calculateNewBalance();
      } else {
        this.fundingBranchDisbursementForm
          .get('netDeliverToCust')
          .setValue(
            this.netDeliverToCust - (this.commAmount + totalDocsAmt + addedValue)
          );
        this.calculateNewBalance();
      }
    } else {
      if (payKst == 'Y') {
        this.fundingBranchDisbursementForm
          .get('netDeliverToCust')
          .setValue(
            this.netDeliverToCust -
              (this.commAmount + totalDocsAmt + this.kstAmt + addedValue)
          );
      } else {
        this.fundingBranchDisbursementForm
          .get('netDeliverToCust')
          .setValue(
            this.netDeliverToCust - (this.commAmount + totalDocsAmt + addedValue)
          );
      }
    }
  }

  onCollectByChange(e: any) {
    if (e == 0) {
      this.financeService
        .getBoxBalance('S', this.userSession.brCode, this.userSession.usrno)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
            if (data.result && data.result.length > 0) {
              this.balanceAmount = data.result[0]?.balance;
              this.calculateNewBalance();
            }
          }
        });
    } else {
      this.fundingBranchDisbursementForm.get('customerCurrentBalance').setValue(0);
      this.fundingBranchDisbursementForm
        .get('customerNewBalance')
        .setValue(this.fundingBranchDisbursementForm.get('customerCurrentBalance').value);
    }
  }

  calculateNewBalance() {
    this.fundingBranchDisbursementForm
      .get('customerCurrentBalance')
      .setValue(this.balanceAmount);

    this.fundingBranchDisbursementForm
      .get('customerNewBalance')
      .setValue(
        this.fundingBranchDisbursementForm.get('customerCurrentBalance').value -
          this.fundingBranchDisbursementForm.get('netDeliverToCust').value
      );
  }

  getAllLookups() {
    this.lookupService
      .getYesOrNoLookup()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.yesNoList = data.result;
      });
  }

  getAllInsuranceFundData() {
    const serviceId = this.fundingBranchDisbursementForm.get('serviceId').value;
    if (this.custno && serviceId) {
      this.fundingRequestService
        .getInsurancePerService(this.custno, serviceId)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.customerTableData = [];
          this.customerTableData.push(data.result.customer);
          this.grantorsTableData = data.result.grantors;
        });
    }
  }

  getAppLanguage(): void {
    this.currentLanguage = this.getFusionHelper().getActiveLanguage(
      LocalStorageKeys.APP_LANG
    );
    this.getTranslation()
      .onLangChange.pipe(untilDestroyed(this))
      .subscribe((lang) => {
        this.currentLanguage = lang?.lang;
      });
  }

  createfundingBranchDisbursementForm() {
    this.fundingBranchDisbursementForm = this.getFormBuilder.group({
      custId: [null, [Validators.required, CustomValidation.isValidNationalId]],
      custName: [{ value: null, disabled: true }],
      serviceId: [null, [Validators.required]],
      issueSource: [{ value: null, disabled: true }, [Validators.required]],
      payKst: ['Y', [Validators.required]],
      netDeliverToCust: [{ value: null, disabled: true }],
      refDate: [{ value: this.userSession.appDate, disabled: true }],
      notes: ['Notes'],

      approveValue: [{ value: null, disabled: true }],
      addedValue: [{ value: null, disabled: true }],
      profitValue: [{ value: null, disabled: true }],
      totalAmount: [{ value: null, disabled: true }],
      kstAmt: [{ value: null, disabled: true }],
      fKstDate: [{ value: null, disabled: true }],
      lKstDate: [{ value: null, disabled: true }],
      noOfKsts: [{ value: null, disabled: true }],
      totalAmountOfInsuranceDocs: [{ value: 0, disabled: true }],
      customerCurrentBalance: [{ value: null, disabled: true }],
      customerNewBalance: [{ value: null, disabled: true }],
    });
  }

  async getCustomerId() {
    if (this.fundingBranchDisbursementForm.get('custId').valid) {
      this.cifService
        .getOneCutName(this.fundingBranchDisbursementForm.get('custId').value)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.fundingBranchDisbursementForm
              .get('custName')
              .setValue(data.result[0].custName);
            this.fundingBranchDisbursementForm.get('custName').disable();
            this.custno = data.result[0].custNo;
            this.list = data.result;
          } else {
            this.fundingBranchDisbursementForm.get('custName').setValue(null);
            this.fundingBranchDisbursementForm.get('custName').enable();

            this.custno = '';
            this.list = [];
          }
        });
    }
  }

  selectservice(e: any) {
    const ele = this.list.find((ele) => ele.serviceId == e.value);
    this.netDeliverToCust = ele?.netDeliverToCust;
    this.kstAmt = ele?.kstAmt;
    console.log(this.kstAmt, e);
    const loanType = ele.loanType;
    this.prodType = ele.prodType;
    this.fundingBranchDisbursementForm.patchValue(ele);
    this.getAllInsuranceFundData();
    this.fundingRequestService
      .getAdditionalData({
        loanType: loanType,
        prodType: this.prodType,
      })
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.issueSoruceList = data.result?.productsIssueSource;
        }
      });
    this.changePayKst(this.fundingBranchDisbursementForm.get('payKst').value);
  }

  findService(serviceId) {
    this.serviceQueryService
      .geteAllServiceQuery({ serviceId: serviceId })
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.fundingBranchDisbursementForm.patchValue(data.result);
        }
      });
  }

  back() {
    this.getRouter().navigate(['/dashboard']);
  }

  getAllNumberOfDocs() {
    let totalNumberOfDocs = 0;
    totalNumberOfDocs += this.customerTableData[0]?.bookingInsurance.reduce(
      (acc, curr) => acc + curr.noOfDocs,
      0
    );
    this.grantorsTableData.forEach((grantor) => {
      totalNumberOfDocs += grantor.bookingInsurance.reduce(
        (acc, curr) => acc + curr.noOfDocs,
        0
      );
    });

    return totalNumberOfDocs;
  }

  getAllAmountOfDocs() {
    let totalAmountOfDocs = 0;
    totalAmountOfDocs += this.customerTableData[0]?.bookingInsurance.reduce(
      (acc, curr) => acc + curr.noOfDocs * (curr.insRev + curr.insAmount),
      0
    );
    this.grantorsTableData.forEach((grantor) => {
      totalAmountOfDocs += grantor.bookingInsurance.reduce(
        (acc, curr) => acc + curr.noOfDocs * (curr.insRev + curr.insAmount),
        0
      );
    });
    this.fundingBranchDisbursementForm
      .get('totalAmountOfInsuranceDocs')
      .setValue(totalAmountOfDocs);
    return totalAmountOfDocs;
  }

  async printReport() {
    let pdfFileUrl: any = null;
    try {
      pdfFileUrl = (
        await lastValueFrom(
          this.fundingRequestService
            .getOverviewReport({
              gBrCode: this.userSession.brCode,
              gUsrNo: this.userSession.usrno,
              lang: this.userSession.langCode,
              oprNo: 0,
              pageId: 369, // personal
              groupId: 0,
              serviceId: this.fundingBranchDisbursementForm.getRawValue().serviceId,
              usrNo: this.userSession.usrno,
            })
            .pipe(untilDestroyed(this))
        )
      ).reports[0]['base64'];

      if (pdfFileUrl) {
        this.saveFileAs(
          ImageUtil.base64ToBlob(pdfFileUrl, 'application/pdf'),
          'file.pdf'
        );
        this.fundingBranchDisbursementForm.reset();
      }
    } catch (error) {
      this.getAlertToaster().showToastError('', 'Cannot preview pdf file');
    }
  }

  loanDisbursement() {
    let trans = Object.values(
      this.getTranslation().instant([
        `${this.commonMessages}CONFIRM-DISBURS-TEXT`,
        `${this.commonMessages}YES-TEXT`,
        `${this.commonMessages}NO-TEXT`,
      ])
    ) as string[];
    this.confirmationService.confirm({
      message: trans[0],
      acceptLabel: trans[1],
      accept: () => {
        this.createDebit();
      },
      rejectLabel: trans[2],
      rejectButtonStyleClass: 'p-button-danger',
    });
  }

  createDebit() {
    if (this.fundingBranchDisbursementForm.invalid) {
      this.fundingBranchDisbursementForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae Fill Required Fields');
    } else {
      const formData = {
        insuranceDocs: {
          customer: {
            bookingInsurance: this.customerTableData[0].bookingInsurance.map(
              ({ insCode, noOfDocs }) => ({ insCode, noOfDocs })
            ),
            idno: this.customerTableData[0].idNumber,
          },
          grantors: this.grantorsTableData.map((item) => {
            return {
              bookingInsurance: item.bookingInsurance.map((insurance) => {
                return {
                  insCode: insurance.insCode,
                  noOfDocs: insurance.noOfDocs,
                };
              }),
              idno: item.idNumber,
            };
          }),
        },
        notes: this.fundingBranchDisbursementForm.getRawValue().notes,
        payKst: this.fundingBranchDisbursementForm.getRawValue().payKst,
        prodType: this.prodType,
        refDate: this.fundingBranchDisbursementForm.getRawValue().refDate,
        refNo: 0,
        serviceId: this.fundingBranchDisbursementForm.getRawValue().serviceId,
        sourceIssue: this.fundingBranchDisbursementForm.getRawValue().issueSource,
      };
      for (const key in formData) {
        if (formData[key] instanceof Date) {
          formData[key] = moment(formData[key]).format('DD/MM/YYYY');
        }
      }
      this.fundingRequestService
        .createBranchFundingDisbursement(formData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.printReport();
          }
        });
    }
  }
}
