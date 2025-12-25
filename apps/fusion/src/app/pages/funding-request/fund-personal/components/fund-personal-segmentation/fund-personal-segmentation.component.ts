import { Component, Injector, Input, OnInit, SimpleChanges } from '@angular/core';
import {
  FormGroup,
  UntypedFormArray,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FundTabsButtonModel } from '@fusionPages/funding-request/models/FundTabsButtons.interface';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as moment from 'moment';

@Component({
    selector: 'micro-finance-fund-personal-segmentation',
    templateUrl: './fund-personal-segmentation.component.html',
    styleUrls: ['./fund-personal-segmentation.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FundPersonalSegmentationComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  @Input('formInstance') formInstance: FormGroup;
  @Input('isEditMode') isEditMode: 'INSERT' | 'UPDATE';
  @Input('buttonTabRoles') buttonTabRoles!: FundTabsButtonModel;
  tableData: any;
  totalAmount = 0;

  constructor(injector: Injector, private fundService: FundingRequestService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUNDING-PERSONAL-REQUEST.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.getSegmentationData();
    this.formInstance
      .get('segmentation')
      .valueChanges.pipe(untilDestroyed(this))
      .subscribe((x) => {
        this.getTotalAmountCalculation();
      });
  }

  getSegmentationData() {
    this.getActivatedRoute()
      .params.pipe(untilDestroyed(this))
      .subscribe(async (data) => {
        if (data && data['serviceId']) {
          this.fundService
            .getSegementPersonalDataByServiceId(data['serviceId'])
            .pipe(untilDestroyed(this))
            .subscribe((res) => {
              this.getSegmentationForm().patchValue(res?.result);
              if (res.result?.segments) {
                this.getDataArray().clear();
                if (res.result?.segments?.length == 0) {
                  this.addDataArrayItem();
                } else {
                  this.getDataArray().clear();
                  res.result?.segments?.forEach((data: any) => {
                    this.getDataArray().push(
                      this.getFormBuilder.group({
                        dueDate: [data.dueDate],
                        amount: [data.amount],
                        releaseDate: [null],
                        releaseUsrno: [null],
                        releaseOprno: [null],
                        releaseNotes: [null],
                        lastSegment: [null],
                        seq: [null],
                      })
                    );
                  });
                }
              }
            });
        }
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

  dataArrayItem() {
    return this.getFormBuilder.group({
      dueDate: [null, [Validators.required]],
      amount: [null, [Validators.required]],
      releaseDate: [null],
      releaseUsrno: [null],
      releaseOprno: [null],
      releaseNotes: [null],
      lastSegment: [null],
      seq: [null],
    });
  }

  getSegmentationForm() {
    return this.formInstance.get('segmentation') as UntypedFormGroup;
  }

  getDataArray() {
    return this.formInstance.get('segmentation').get('segments') as UntypedFormArray;
  }

  addDataArrayItem() {
    this.getDataArray().push(this.dataArrayItem());
  }

  removeDataArrayItem(idx: number) {
    this.getDataArray().removeAt(idx);
  }

  clearDataArrayItem() {
    this.getDataArray().clear();
    this.getDataArray().push(this.dataArrayItem());
  }

  getTotalAmountCalculation() {
    this.totalAmount = this.formInstance
      .get('segmentation')
      .getRawValue()
      .segments?.map((item: any) => item.amount)
      .reduce((prev, curr) => prev + curr, 0);
  }

  closeDialog() {
    this.getRouter().navigate(['/funding-requests']);
  }

  save() {
    if (this.formInstance.get('segmentation').invalid) {
      this.formInstance.get('segmentation').markAllAsTouched();
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
    } else if (
      this.totalAmount > this.formInstance.get('fundInfo').get('approvedAmount').value
    ) {
      this.getAlertToaster().showToastWarn(
        '',
        'اجمالي مبلغ الدفعات يجب ان لا يتعدى اجمالي مبلغ الموافقة'
      );
    } else {
      this.getSegmentationForm().value.segments.forEach((ele) => {
        for (const key in ele) {
          if (ele[key] instanceof Date) {
            ele[key] = moment(ele[key]).format('DD/MM/YYYY');
          }
        }
      });
      this.fundService
        .updatePersonalSegment(this.getSegmentationForm().value)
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
