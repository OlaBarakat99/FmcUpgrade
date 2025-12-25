import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormGroup, UntypedFormArray, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
@Component({
    selector: 'micro-finance-client-inquiry',
    templateUrl: './client-inquiry.component.html',
    styleUrls: ['./client-inquiry.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class ClientInquiryComponent extends FusionBase implements OnInit {
  clientInquiryLanguage = '';
  clientInquiry!: FormGroup;
  profileSummary!: FormGroup;
  creditProfileForm!: FormGroup;
  usertransToList: any[] = [];
  isEditMode: 'INSERT' | 'UPDATE' = 'INSERT';
  currentSession!: any;
  getQ: boolean = false;
  constructor(injector: Injector, private fundingRequestService: FundingRequestService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.CLIENT-INQUIRY-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.infoClientInquiry();
    await this.getScreenPermissionOnStart();
  }

  getAppLanguage(): void {
    this.clientInquiryLanguage = this.getFusionHelper().getActiveLanguage(
      LocalStorageKeys.APP_LANG
    );
    this.getTranslation()
      .onLangChange.pipe(untilDestroyed(this))
      .subscribe((lang) => {
        this.clientInquiryLanguage = lang?.lang;
      });
  }

  infoClientInquiry() {
    (this.clientInquiry = this.getFormBuilder.group({
      nationalID: [null, [Validators.required, CustomValidation.isValidNationalId]],
    })),
      (this.creditProfileForm = this.getFormBuilder.group({
        creditProfileSummaryEntityList: this.getFormBuilder.array([
          this.getFormBuilder.group({
            chequeLastDishonoredDate: [{ value: null, difabled: true }],
            chequeNoOfCheques: [{ value: null, difabled: true }],
            chequeTotalDisohonorAmt: [{ value: null, difabled: true }],
            cirReferenceNo: [{ value: null, difabled: true }],
            currency: [{ value: null, difabled: true }],
            idno: [{ value: null, difabled: true }],
            noOfAccounts: [{ value: null, difabled: true }],
            reportGenerationDate: [{ value: null, difabled: true }],
            totalApprovalAmt: [{ value: null, difabled: true }],
            totalBalanceAmount: [{ value: null, difabled: true }],
            totalMonthlyInstallmentAmt: [{ value: null, difabled: true }],
            wffNoOfAccounts: [{ value: null, difabled: true }],
            wffTotalApprovalAmt: [{ value: null, difabled: true }],
            wffTotalWrittenOffAmt: [{ value: null, difabled: true }],
          }),
        ]),
      }));
    this.profileSummary = this.getFormBuilder.group({
      fullname: [{ value: null, disabled: true }],
      genderDesc: [{ value: null, disabled: true }],
      maritalstatusDesc: [{ value: null, disabled: true }],
      dob: [{ value: null, disabled: true }],
      citizenshipDesc: [{ value: null, disabled: true }],
      contactvalue: [{ value: null, disabled: true }],
      occupationDesc: [{ value: null, disabled: true }],
      fulladdress: [{ value: null, disabled: true }],
      reasoncode1: [{ value: null, disabled: true }],
      reasoncode2: [{ value: null, disabled: true }],
      reasoncode1Desc: [{ value: null, disabled: true }],
      reasoncode2Desc: [{ value: null, disabled: true }],
      worstLa: [{ value: null, disabled: true }],
      worstLaDesc: [{ value: null, disabled: true }],
      evaluationResults: [{ value: null, disabled: true }],
      maxNumDays: [{ value: null, disabled: true }],
      userno: [{ value: null, disabled: true }],
      brcode: [{ value: null, disabled: true }],
      idno: [{ value: null, disabled: true }],
      appdate: [{ value: null, disabled: true }],
      serviceNo: [{ value: null, disabled: true }],

      cirReferenceNo: [{ value: null, disabled: true }],
      idvalue: [{ value: null, disabled: true }],
      oprno: [{ value: null, disabled: true }],
      pdfFileName: [{ value: null, disabled: true }],
      reportGenerationDate: [{ value: null, disabled: true }],
      score: [{ value: null, disabled: true }],
      sysDate: [{ value: null, disabled: true }],
      xmlFileName: [{ value: null, disabled: true }],
    });
  }

  getContactsArray() {
    return this.creditProfileForm.get(
      'creditProfileSummaryEntityList'
    ) as UntypedFormArray;
  }

  getClientInquiry() {
    if (this.clientInquiry.invalid) {
      this.clientInquiry.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Please fill required fields');
    } else {
      this.fundingRequestService
        .getClientInquiry(this.clientInquiry.get('nationalID').value)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
            // this.infoClientInquiry();

            this.getAlertToaster().showToastSuccess('', 'Customer Data');
            this.profileSummary.patchValue(data.result.profileSummary);
            this.getQ = true;
            this.getContactsArray().removeAt(0);
            // data.result.creditProfileSummaryEntityList.forEach((ele: any) => {
            //   this.getContactsArray().push(
            //     this.getFormBuilder.group({
            //       cirReferenceNo: [{ value: ele.cirReferenceNo, disabled: true }],
            //       reportGenerationDate: [{ value: ele.reportGenerationDate, disabled: true }],
            //       noOfAccounts: [{ value: ele.noOfAccounts, disabled: true }],
            //       totalApprovalAmt: [{ value: ele.totalApprovalAmt, disabled: true }],
            //       totalBalanceAmount: [{ value: ele.totalBalanceAmount, disabled: true }],
            //       totalMonthlyInstallmentAmt: [{ value: ele.totalMonthlyInstallmentAmt, disabled: true }],
            //       wffNoOfAccounts: [{ value: ele.wffNoOfAccounts, disabled: true }],
            //       wffTotalApprovalAmt: [{ value: ele.wffTotalApprovalAmt, disabled: true }],
            //       wffTotalWrittenOffAmt: [{ value: ele.wffTotalWrittenOffAmt, disabled: true }],

            //       chequeLastDishonoredDate: [{ value: ele.chequeLastDishonoredDate, disabled: true }],
            //       chequeNoOfCheques: [{ value: ele.chequeNoOfCheques, disabled: true }],
            //       chequeTotalDisohonorAmt: [{ value: ele.chequeTotalDisohonorAmt, disabled: true }],
            //       currency: [{ value: ele.currency, disabled: true }],
            //       idno: [{ value: ele.idno, disabled: true }],
            //     })
            //     );
            //   });
            this.getContactsArray().push(
              this.getFormBuilder.group({
                cirReferenceNo: [
                  {
                    value: data.result.creditProfileSummaryEntityList[0].cirReferenceNo,
                    disabled: true,
                  },
                ],
                reportGenerationDate: [
                  {
                    value:
                      data.result.creditProfileSummaryEntityList[0].reportGenerationDate,
                    disabled: true,
                  },
                ],
                noOfAccounts: [
                  {
                    value: data.result.creditProfileSummaryEntityList[0].noOfAccounts,
                    disabled: true,
                  },
                ],
                totalApprovalAmt: [
                  {
                    value: data.result.creditProfileSummaryEntityList[0].totalApprovalAmt,
                    disabled: true,
                  },
                ],
                totalBalanceAmount: [
                  {
                    value:
                      data.result.creditProfileSummaryEntityList[0].totalBalanceAmount,
                    disabled: true,
                  },
                ],
                totalMonthlyInstallmentAmt: [
                  {
                    value:
                      data.result.creditProfileSummaryEntityList[0]
                        .totalMonthlyInstallmentAmt,
                    disabled: true,
                  },
                ],
                wffNoOfAccounts: [
                  {
                    value: data.result.creditProfileSummaryEntityList[0].wffNoOfAccounts,
                    disabled: true,
                  },
                ],
                wffTotalApprovalAmt: [
                  {
                    value:
                      data.result.creditProfileSummaryEntityList[0].wffTotalApprovalAmt,
                    disabled: true,
                  },
                ],
                wffTotalWrittenOffAmt: [
                  {
                    value:
                      data.result.creditProfileSummaryEntityList[0].wffTotalWrittenOffAmt,
                    disabled: true,
                  },
                ],

                chequeLastDishonoredDate: [
                  {
                    value:
                      data.result.creditProfileSummaryEntityList[0]
                        .chequeLastDishonoredDate,
                    disabled: true,
                  },
                ],
                chequeNoOfCheques: [
                  {
                    value:
                      data.result.creditProfileSummaryEntityList[0].chequeNoOfCheques,
                    disabled: true,
                  },
                ],
                chequeTotalDisohonorAmt: [
                  {
                    value:
                      data.result.creditProfileSummaryEntityList[0]
                        .chequeTotalDisohonorAmt,
                    disabled: true,
                  },
                ],
                currency: [
                  {
                    value: data.result.creditProfileSummaryEntityList[0].currency,
                    disabled: true,
                  },
                ],
                idno: [
                  {
                    value: data.result.creditProfileSummaryEntityList[0].idno,
                    disabled: true,
                  },
                ],
              })
            );
          } else {
            this.getAlertToaster().showToastError('', 'Error whenget item');
          }
        });
    }
  }
}
