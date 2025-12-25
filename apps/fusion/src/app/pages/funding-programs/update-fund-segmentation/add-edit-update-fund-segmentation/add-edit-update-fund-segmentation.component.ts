import { Component, Injector, OnInit } from '@angular/core';
import {
  FormGroup,
  UntypedFormArray,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as moment from 'moment';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';

@Component({
    selector: 'micro-finance-add-edit-update-fund-segmentation',
    templateUrl: './add-edit-update-fund-segmentation.component.html',
    styleUrls: ['./add-edit-update-fund-segmentation.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class AddEditUpdateFundSegmentationComponent extends FusionBase implements OnInit {
  updateFundingSegmetationForm!: FormGroup;
  currentLanguage: string = '';
  tableData: any[] = [];
  updatedSegmentationData!: any;
  totalAmount = 0;
  isReleasedDate: boolean = false;

  constructor(
    injector: Injector,
    private fundingRequestService: FundingRequestService,
    private dialogRef: DynamicDialogRef,
    private dialogConfig: DynamicDialogConfig
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.UPDATE-FUND-SEGMENTATION.MESSAGES.';
    if (this.dialogConfig.data) {
      this.updatedSegmentationData = this.dialogConfig.data?.data;
    }
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.createUpdateSegmentForm();
    this.getSegmentDataByServiceId();
    this.updateFundingSegmetationForm.valueChanges
      .pipe(untilDestroyed(this))
      .subscribe((x) => {
        this.getTotalAmountCalculation();
      });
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

  createUpdateSegmentForm() {
    this.updateFundingSegmetationForm = this.getFormBuilder.group({
      serviceId: [null],
      segments: this.getFormBuilder.array([
        this.getFormBuilder.group({
          dueDate: [null],
          amount: [null],
          releaseDate: [{ value: null, disabled: true }],
          releaseUsrno: [null],
          releaseOprno: [null],
          releaseNotes: [null],
          lastSegment: [null],
          seq: [null],
        }),
      ]),
    });
  }

  getSegmentDataByServiceId() {
    this.fundingRequestService
      .getSegementDataByServiceId(this.updatedSegmentationData?.serviceId)
      .pipe(untilDestroyed(this))
      .subscribe((res) => {
        this.updateFundingSegmetationForm.patchValue(res?.result);
        this.tableData = res.result?.segments;
        if (res.result?.segments?.length == 0) {
          this.getDataArray().clear();
          this.addDataArrayItem();
        } else {
          this.getDataArray().clear();
          res.result?.segments?.forEach((data: any) => {
            if (data.releaseDate) {
              this.getDataArray().push(
                this.getFormBuilder.group({
                  dueDate: [{ value: data.dueDate, disabled: true }],
                  amount: [{ value: data.amount, disabled: true }],
                  releaseDate: [{ value: data.releaseDate, disabled: true }],
                  releaseUsrno: [null],
                  releaseOprno: [null],
                  releaseNotes: [null],
                  lastSegment: [null],
                  seq: [data.seq],
                  isReleasedDate: [true],
                })
              );
            } else {
              this.getDataArray().push(
                this.getFormBuilder.group({
                  dueDate: [data.dueDate],
                  amount: [data.amount],
                  releaseDate: [{ value: data.releaseDate, disabled: true }],
                  releaseUsrno: [null],
                  releaseOprno: [null],
                  releaseNotes: [null],
                  lastSegment: [null],
                  seq: [data.seq],
                  isReleasedDate: [false],
                })
              );
            }
          });
        }
      });
  }

  getTotalAmountCalculation() {
    this.totalAmount = this.updateFundingSegmetationForm
      .getRawValue()
      .segments?.map((item: any) => item.amount)
      .reduce((prev, curr) => prev + curr, 0);
  }

  dataArrayItem() {
    return this.getFormBuilder.group({
      dueDate: [null],
      amount: [null],
      releaseDate: [{ value: null, disabled: true }],
      releaseUsrno: [null],
      releaseOprno: [null],
      releaseNotes: [null],
      lastSegment: [null],
      seq: [null],
    });
  }

  getDataArray() {
    return this.updateFundingSegmetationForm.get('segments') as UntypedFormArray;
  }

  addDataArrayItem() {
    this.getDataArray().push(this.dataArrayItem());
  }

  removeDataArrayItem(idx: number) {
    this.getDataArray().removeAt(idx);
  }

  clearDataArrayItem() {
    this.getDataArray().removeAt(0);
    this.getDataArray().push(this.dataArrayItem());
  }

  closeDialog() {
    this.dialogRef.close({
      cancel: true,
      confirm: false,
    });
  }

  addSlide() {
    this.dialogRef.close({
      cancel: false,
      confirm: true,
      data: this.updatedSegmentationData,
    });
  }

  save() {
    let updateFundingSegmetation = this.updateFundingSegmetationForm.getRawValue();
    updateFundingSegmetation.segments.forEach((ele) => {
      for (const key in ele) {
        if (ele[key] instanceof Date) {
          ele[key] = moment(ele[key]).format('DD/MM/YYYY');
        }
      }
    });
    updateFundingSegmetation.segments = updateFundingSegmetation.segments.map(
      ({ isReleasedDate, ...rest }) => {
        return rest;
      }
    );
    if (this.totalAmount > this.dialogConfig.data.data.approveValue) {
      this.getAlertToaster().showToastWarn(
        '',
        'اجمالي مبلغ الدفعات يجب ان لا يتعدى اجمالي مبلغ الموافقة'
      );
    } else {
      this.fundingRequestService
        .updatePersonalSegment(updateFundingSegmetation)
        .pipe(untilDestroyed(this))
        .subscribe(
          (data) => {
            if (data.status == FusionHttpStatus.STATUS_EXCEPTION) {
              this.getAlertToaster().showToastError('', data.messages[0]);
            } else if (data.result.P_ERR_CODE > 0) {
              this.getAlertToaster().showToastError('', data.result.P_ERR_MSG);
            } else if (data.status == 'FAILURE') {
              this.getAlertToaster().showToastError('', 'failure');
            } else if (data.errors && data.errors.length > 0) {
              console.log(data.errors[0]);
            } else if (data.status == FusionHttpStatus.STATUS_SUCCESS) {
              this.getAlertToaster().showToastSuccess(
                '',
                'Funding Segmentation Updated Successfully'
              );
            }
          },
          (err) => {
            console.log(err);
            if (err.error.status == FusionHttpStatus.STATUS_EXCEPTION) {
              this.getAlertToaster().showToastError('', err.error.messages[0]);
            } else if (err.error.errors && err.error.errors.length > 0) {
              this.getAlertToaster().showToastError('', err.error.errors[0].msg);
            }
          }
        );
    }
  }
}
