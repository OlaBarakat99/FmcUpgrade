import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { CifService } from '@microSharedLib/services/cif.service';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as moment from 'moment';

@Component({
    selector: 'micro-finance-disbursement-payments',
    templateUrl: './disbursement-payments.component.html',
    styleUrls: ['./disbursement-payments.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class DisbursementPaymentsComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  disbursmentPaymentsForm!: FormGroup;
  userSession!: LoginResponseModel;
  servicesList: any;
  issueSourceList: any;
  tableData = [];

  constructor(
    injector: Injector,
    private fundingRequestService: FundingRequestService,
    private cifService: CifService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.DISBURSEMENT-PAYMENTS-PAGE.MESSAGES.';
  }

  ngOnInit() {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.createEarlyPaymentForm();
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

  createEarlyPaymentForm() {
    this.disbursmentPaymentsForm = this.getFormBuilder.group({
      custId: [null, [Validators.required]],
      custName: [{ value: '', disabled: true }],
      serviceId: [null, [Validators.required]],
      issueSrcCode: [null, [Validators.required]],
      refDate: [moment(new Date()).format('DD/MM/YYYY'), [Validators.required]],
      notes: [null, [Validators.required]],
      lastSegment: ['N'],
    });
  }

  getAllServiceQueryByCustId() {
    let custId = this.disbursmentPaymentsForm.get('custId').value;
    this.fundingRequestService
      .getAllServiceQueryByCustId(custId)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.servicesList = data?.result;
          this.disbursmentPaymentsForm.get('custName').setValue(data.result[0]?.custName);
        }
      });
  }

  getIssueSource(event: any) {
    let data = this.servicesList.find((ele) => ele.serviceId == event.value);
    this.fundingRequestService
      .getIssueData(data)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.issueSourceList = data?.result?.productsIssueSource;
        }
      });

    this.getSegementData(event.value);
  }

  getSegementData(serviceId: number) {
    if (serviceId) {
      this.fundingRequestService
        .getSegementDataByServiceId(serviceId)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.tableData = data?.result?.segments;
          }
        });
    }
  }

  save() {
    if (this.disbursmentPaymentsForm.invalid) {
      this.disbursmentPaymentsForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      let disbursmentPaymentsData = this.disbursmentPaymentsForm.getRawValue();
      delete disbursmentPaymentsData.custName;
      delete disbursmentPaymentsData.custId;
      if (typeof disbursmentPaymentsData.refDate == 'object') {
        disbursmentPaymentsData.refDate = moment(disbursmentPaymentsData.refDate).format(
          'DD/MM/YYYY'
        );
      }
      this.fundingRequestService
        .releasedSegment(disbursmentPaymentsData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.result.P_ERR_CODE > 0) {
            this.getAlertToaster().showToastError('', data.result.P_ERR_MSG);
          } else {
            this.getAlertToaster().showToastSuccess('', 'Released Successfully');
            this.closeDialog();
          }
        });
    }
  }

  closeDialog() {
    this.getRouter().navigate(['/dashboard']);
  }
}
