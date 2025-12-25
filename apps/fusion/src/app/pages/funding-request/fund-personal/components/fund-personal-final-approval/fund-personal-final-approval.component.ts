import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  Injector,
  Input,
  OnInit,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { FormGroup } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FundTabsButtonModel } from '@fusionPages/funding-request/models/FundTabsButtons.interface';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { restrictionRequestModel } from '@microSharedLib/core/models/interfaace/Entity/restrictionRequest.interface';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { lastValueFrom } from 'rxjs';
import * as XLSX from 'xlsx';

@Component({
    selector: 'micro-finance-fund-personal-final-approval',
    templateUrl: './fund-personal-final-approval.component.html',
    styleUrls: ['./fund-personal-final-approval.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FundPersonalFinalApprovalComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  @Input('formInstance') formInstance: FormGroup;
  @Input('isEditMode') isEditMode: 'INSERT' | 'UPDATE';
  @Input('buttonTabRoles') buttonTabRoles!: FundTabsButtonModel;
  excelRecords: Array<restrictionRequestModel | any> = [];
  recordProps = [];
  selectedUploadFile: any = null;
  @ViewChild('uploadFileItem') uploadFileItem: ElementRef<HTMLInputElement>;
  showUploadKstsManually: boolean = false;
  tableData: any;
  constructor(
    injector: Injector,
    private fundService: FundingRequestService,
    private cdr: ChangeDetectorRef
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUNDING-SME-REQUEST.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.formInstance.get('finalApprove').get('kstAmt').disable();
    this.fundService
      .queryFindByServiceId(this.formInstance.get('fundInfo.serviceId').value)
      .pipe(untilDestroyed(this))
      .subscribe((res) => {
        this.tableData = res.result?.wfReviews;
        this.cdr.detectChanges();
      });
  }

  async ngOnChanges(changes: SimpleChanges) {
    if (this.getFinalApproveForm.get('kstUploadManually').value == 'Y') {
      this.showUploadKstsManually = true;
    } else {
      this.showUploadKstsManually = false;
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

  get getFinalApproveForm() {
    return this.formInstance.get('finalApprove');
  }

  closeDialog() {
    this.getRouter().navigate(['/funding-requests']);
  }
  getReqAmount(event: any) {
    const reqamt = this.formInstance.get('fundInfo.reqAmount').value;
    let ceilingValue = Math.ceil(event / 500) * 500;

    if (ceilingValue != Number(event)) {
      this.formInstance
        .get('finalApprove.approvedAmount')
        .setErrors({ invalidCeilingAmt: true }, { emitEvent: true });
    }
    if (event == 0 || event > reqamt) {
      this.formInstance
        .get('finalApprove.approvedAmount')
        .setErrors({ invalidrequiredAmt: true }, { emitEvent: true });
    }
  }

  onUploadFile(event: any) {
    this.recordProps = [];
    if (event.target.files.length !== 0) {
      let file = (event.currentTarget as HTMLInputElement).files[0];
      const reader: FileReader = new FileReader();
      reader.readAsBinaryString(file);
      reader.onload = (e: any) => {
        const binarystr: string = e.target.result;
        const wb: XLSX.WorkBook = XLSX.read(binarystr, { type: 'binary' });
        const wsname: string = wb.SheetNames[0];
        const ws: XLSX.WorkSheet = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws, { header: 1 });
        data.forEach((val, i) => {
          if (i >= 1) {
            this.recordProps.push({
              kstNo: val[0],
              kstDate: val[1],
              kstAmt: val[2],
              kstBal: val[3],
              kstInt: val[4],
            });
          }
        });

        let uploadData = {
          prodType: this.formInstance.get('finalApprove').get('prodType').value,
          premiums: this.recordProps,
          serviceId: this.formInstance.get('finalApprove').get('serviceId').value,
        };
        this.fundService
          .uploadPremiumsFile(uploadData)
          .pipe(untilDestroyed(this))
          .subscribe((res) => {
            console.log(res);
          });
      };
    } else {
      this.toasterService.showToastWarn('', 'Please Select File');
    }
  }
  async getOneFund(serviceId: any) {
    try {
      let res = (await lastValueFrom(this.fundService.getOneFundService(serviceId)))
        .result;

      if (res) {
        this.formInstance.patchValue(res);
        this.formInstance.get('custno').setValue(res.custno);
        this.formInstance.get('fundInfo.brCode').setValue(res.brcode);
        this.formInstance.get('fundInfo.promotionName').setValue(res.promotionName);
      }
    } catch (error) {}
  }
  validateControls() {
    this.getReqAmount(this.formInstance.get('finalApprove').get('approvedAmount').value);
  }
  async save() {
    this.validateControls();
    if (this.getFinalApproveForm.invalid) {
      this.getFinalApproveForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
      return;
    } else {
      this.getAlertToaster().closeToaster();
      const formData = this.getFinalApproveForm.getRawValue();
      const payload = {
        ...formData,
        stepId: this.formInstance.get('currentStepId').value
          ? this.formInstance.get('currentStepId').value
          : null,
        stageId: this.formInstance.get('currentStageId').value
          ? this.formInstance.get('currentStageId').value
          : null,
        ticketId: this.formInstance.get('fundInfo.ticketId')?.value,
      };
      if (!payload.brCode)
        payload.brCode = this.formInstance.get('fundInfo.brCode').value;
      delete payload.kstUploadManually;
      delete payload.kstAmt;
      delete payload.customerName;
      let data = await lastValueFrom(this.fundService.createPersonalRequest(payload));

      const res = data.result;
      if (res) {
        this.formInstance.get('fundInfo').patchValue(res);
        this.formInstance
          .get('fundInfo.approvedNoOfksts')
          .patchValue(payload.approvedNoOfksts);
        this.formInstance.get('fundInfo.approvedAmount').patchValue(res.approveValue);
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
            .get('fundInfo.pTotalAmount')
            .setValue(res?.ptotalAmount ?? null);
          this.formInstance
            .get('fundInfo.pAddedValue')
            .setValue(res?.paddedValue ?? null);
          this.formInstance
            .get('fundInfo.pNetDeliveredToCust')
            .setValue(res.pnetDeliveredToCust ?? null);
          this.formInstance.get('finalApprove.kstAmt').setValue(res?.kstAmount);
        }
      }
    }
  }
}
