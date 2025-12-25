import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { CifService } from '@microSharedLib/services/cif.service';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { Utils } from '@microSharedLib/shared/utils/Util';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as moment from 'moment';

export enum QueryByPersonOrCompany {
  PERSON = 1,
  COMPANY = 0,
}

@Component({
    selector: 'micro-finance-reschedule',
    templateUrl: './reschedule.component.html',
    styleUrls: ['./reschedule.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class RescheduleComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  rescheduleForm!: FormGroup;
  userSession!: LoginResponseModel;
  formatPercent = "### '%'";
  list = [];
  postFields = [
    'commAmt',
    'commPayFlag',
    'duePayFlag',
    'newNoOfKst',
    'newRate',
    'notes',
    'premiumDate',
    'refDate',
    'serviceId',
  ];
  stateOptions: any = [
    { value: 1, nameAr: 'رقم البطاقة', nameEn: 'ID Number' },
    { value: 0, nameAr: 'سجل تجاري', nameEn: 'Commerical Register' },
  ];

  constructor(
    injector: Injector,
    private fundingRequestService: FundingRequestService,
    private cifService: CifService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.RESCHEDULE-PAGE.MESSAGES.';
    this.validationTranslationPrefix = 'PAGES.RESCHEDULE-PAGE.VALIDATION.';
  }

  async ngOnInit() {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.createRescheduleForm();
    await this.getScreenPermissionOnStart();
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

  createRescheduleForm() {
    this.rescheduleForm = this.getFormBuilder.group({
      brCode: [this.userSession.brCode],
      serviceId: [null, [Validators.required]],
      notes: ['جدوله'],
      refDate: [moment(new Date()).toDate()],
      premiumDate: [moment(new Date()).toDate()],
      usrNo: [this.userSession.usrno, [Validators.required]],
      custId: [null],
      commAmt: [0],
      commPayFlag: ['N'],
      duePayFlag: ['Y'],
      newNoOfKst: ['12'],
      newRate: [{ value: null, disabled: false }],
      custName: [null],
      balValue: [{ value: null, disabled: true }],
      debtDues: [{ value: null, disabled: true }],
      nextPremiumDate: [moment(new Date()).add(30, 'days').toDate()],
      personOrCompany: [QueryByPersonOrCompany.PERSON],
    });
  }
  toPercent(newRate) {
    console.log(`${Math.round(newRate / 100)} %`);
    return `${Math.round(newRate / 100)} %`;
  }
  start(e) {
    if (e.target.value.indexOf('%') < 0) e.target.value = e.target.value + '%';
  }
  end(e) {
    e.target.value = e.target.value.replace('%', '');
  }
  async getCustomerId() {
    let queryType = this.rescheduleForm.get('personOrCompany').value;
    console.log('query type: ', queryType);
    if (queryType === QueryByPersonOrCompany.PERSON) {
      if (this.rescheduleForm.get('custId').value) {
        this.cifService
          .getOneCustomerNameById(this.rescheduleForm.get('custId').value)
          .pipe(untilDestroyed(this))
          .subscribe((data) => {
            if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
              const cusrName = data.result[0];
              if (cusrName) {
                this.rescheduleForm.get('custName').setValue(cusrName.fullname);
              } else {
                this.getAlertToaster().showToastError('', 'An error in customer id');
                this.rescheduleForm.get('custName').setValue(null);
              }
            }
          });

        this.list = [];
        this.fundingRequestService
          .getServiceByCustId(this.rescheduleForm.get('custId').value)
          .pipe(untilDestroyed(this))
          .subscribe((data) => {
            if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
              this.list = data.result;
            }
          });
      } else {
        this.getAlertToaster().showToastWarn(
          '',
          this.Locz(`${this.messageTranslationPrefix}ENTER-CUSTID-ERROR`)
        );
      }
    } else {
      if (this.rescheduleForm.get('custId').value) {
        this.cifService
          .getOneCompanyByRegno(this.rescheduleForm.get('custId').value)
          .pipe(untilDestroyed(this))
          .subscribe((data) => {
            const cusrName = data.result[0];
            if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
              console.log(data.result);
              this.rescheduleForm.get('custName').setValue(cusrName.nameAr);
            } else {
              this.getAlertToaster().showToastError('', 'An error in regno');
              this.rescheduleForm.get('custName').setValue(null);
            }
          });
      } else {
        this.getAlertToaster().showToastWarn(
          '',
          this.Locz(`${this.messageTranslationPrefix}ENTER-REGNO-ERROR`)
        );
      }
    }
  }

  selectservice(e: any) {
    this.list.forEach((element) => {
      if (element.serviceId == this.rescheduleForm.get('serviceId').value) {
        console.log(element.rate);
        this.rescheduleForm.get('newRate').setValue(parseFloat(element.rate).toFixed(2));
        this.rescheduleForm.get('balValue').setValue(element.balValue);
        this.rescheduleForm.get('debtDues').setValue(element.debtDues);
      }
    });
  }

  back() {
    this.getRouter().navigate(['/dashboard']);
  }

  save() {
    if (this.rescheduleForm.invalid) {
      this.rescheduleForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae Fill Required Fields');
    } else {
      const rescheduleData = this.rescheduleForm.getRawValue();

      const reschedule = Utils.filterData(this.postFields, rescheduleData);
      const finalData = {
        ...reschedule,
        refDate: rescheduleData.refDate
          ? moment(rescheduleData.refDate).format('DD/MM/YYYY')
          : null,
        premiumDate: rescheduleData.premiumDate
          ? moment(rescheduleData.premiumDate).format('DD/MM/YYYY')
          : null,
        nextPremiumDate: rescheduleData.nextPremiumDate
          ? moment(rescheduleData.nextPremiumDate).format('DD/MM/YYYY')
          : null,
      };
      console.log(finalData);
      this.fundingRequestService
        .createreschedule(finalData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.result.P_ERR_CODE > 0) {
            this.getAlertToaster().showToastError('', data.result.P_ERR_MSG);
          } else {
            this.getAlertToaster().showToastSuccess('', 'Created Successfully');
            this.getRouter().navigate(['/dashboard']);
          }
        });
    }
  }

  onQueryTypeChange(e: any) {
    let val = e.value;
    if (val === QueryByPersonOrCompany.PERSON) {
      this.rescheduleForm.get('custId').setValue('');
      this.rescheduleForm.get('custId').clearValidators();
      this.rescheduleForm.get('custId').setErrors(null);
      this.rescheduleForm.get('custId').setValidators([Validators.required]);
      this.rescheduleForm.get('custId').setErrors({ required: true });
      this.rescheduleForm.get('custName').setValue('');
      this.rescheduleForm.get('custId').updateValueAndValidity({ emitEvent: true });
    } else {
      this.rescheduleForm.get('custId').setValue('');
      this.rescheduleForm.get('custId').clearValidators();
      this.rescheduleForm.get('custId').setErrors(null);
      this.rescheduleForm.get('custId').setValidators([Validators.required]);
      this.rescheduleForm.get('custId').setErrors({ required: true });
      this.rescheduleForm.get('custName').setValue('');
      this.rescheduleForm.get('custId').updateValueAndValidity({ emitEvent: true });
    }
  }
}
