import {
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
import * as XLSX from 'xlsx';
@Component({
    selector: 'micro-finance-fund-power-final-approval',
    templateUrl: './fund-power-final-approval.component.html',
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FundPowerFinalApprovalComponent extends FusionBase implements OnInit {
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

  constructor(injector: Injector, private fundService: FundingRequestService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUNDING-SME-REQUEST.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAppLanguage();
  }

  async ngOnChanges(changes: SimpleChanges) {
    if (this.getFinalApproveForm.get('kstUploadManually').value == 'Y') {
      this.showUploadKstsManually = true;
    } else {
      this.showUploadKstsManually = false;
    }
    if (this.getFinalApproveForm.get('serviceId').value) {
      this.fundService
        .queryFindByServiceId(this.getFinalApproveForm.get('serviceId').value)
        .pipe(untilDestroyed(this))
        .subscribe((res) => {
          this.tableData = res.result?.wfReviews;
        });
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

  save() {
    if (this.getFinalApproveForm.invalid) {
      this.getFinalApproveForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
    } else {
      const formData = this.getFinalApproveForm.getRawValue();
      delete formData.customerName;
      delete formData.kstUploadManually;
      this.fundService
        .createPowerFinalApprove(formData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          const res = data.result;
          if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
            if (res && res.p_err_msg) {
              this.getAlertToaster().showToastError('', res?.p_err_msg);
            }
            this.getAlertToaster().showToastSuccess('', 'Data saved success');
            this.closeDialog();
          } else {
            this.getAlertToaster().showToastError(
              '',
              'Final approval has errors, please try again'
            );
          }
        });
    }
  }
}
