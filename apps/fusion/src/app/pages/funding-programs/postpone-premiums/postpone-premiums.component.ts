import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { CifService } from '@microSharedLib/services/cif.service';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { UpdateUserDataService } from '@microSharedLib/services/update-user-data.service';
import { Utils } from '@microSharedLib/shared/utils/Util';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as moment from 'moment';

export enum QueryByPersonOrCompany {
  PERSON = 1,
  COMPANY = 0,
}

@Component({
    selector: 'micro-finance-postpone-premiums',
    templateUrl: './postpone-premiums.component.html',
    styleUrls: ['./postpone-premiums.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class PostponePremiumComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  premiumPostponeForm!: FormGroup;
  userSession!: LoginResponseModel;
  list = [];
  postFields = [
    'brCode',
    'noOfPeriod',
    'notes',
    'premiumDate',
    'refDate',
    'serviceId',
    'usrNo',
  ];

  listcollectedBy = [];
  listcollectedUserNo = [];

  constructor(
    injector: Injector,
    private updateUserDataService: UpdateUserDataService,
    private fundingRequestService: FundingRequestService,
    private cifService: CifService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.PREMIUM-POSTPONE-PAGE.MESSAGES.';
    this.validationTranslationPrefix = 'PAGES.PREMIUM-POSTPONE-PAGE.VALIDATION.';
  }

  async ngOnInit() {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.createPremiumPostponenForm();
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

  createPremiumPostponenForm() {
    this.premiumPostponeForm = this.getFormBuilder.group({
      brCode: [this.userSession.brCode],
      noOfPeriod: ['12', [Validators.required]],
      serviceId: [null, [Validators.required]],
      notes: ['ترحيل الاقساط', [Validators.required]],
      refDate: [moment(new Date()).toDate()],
      premiumDate: [moment(new Date()).toDate()],
      usrNo: [this.userSession.usrno, [Validators.required]],
      custId: [null],
      custName: [null],
      balValue: [{ value: null, disabled: true }],
      debtDues: [{ value: null, disabled: true }],
      nextPremiumDate: [{ value: moment(new Date()).toDate(), disabled: true }],
      personOrCompany: [QueryByPersonOrCompany.PERSON],
    });
  }

  async getCustomerId() {
    if (this.premiumPostponeForm.get('custId').value) {
      this.cifService
        .getOneCustomerNameById(this.premiumPostponeForm.get('custId').value)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
            const cusrName = data.result[0];
            if (cusrName) {
              this.premiumPostponeForm.get('custName').setValue(cusrName.fullname);
            } else {
              this.getAlertToaster().showToastError('', 'An error in customer id');
              this.premiumPostponeForm.get('custName').setValue(null);
            }
          }
        });

      this.list = [];
      this.fundingRequestService
        .getServiceByCustId(this.premiumPostponeForm.get('custId').value)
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
  }

  selectservice(e: any) {
    this.list.forEach((element) => {
      if (element.serviceId == this.premiumPostponeForm.get('serviceId').value) {
        this.premiumPostponeForm.get('nextPremiumDate').setValue(element.nextPremiumDate);
        this.premiumPostponeForm.get('balValue').setValue(element.balValue);
        this.premiumPostponeForm.get('debtDues').setValue(element.debtDues);
      }
    });
  }

  back() {
    this.getRouter().navigate(['/dashboard']);
  }
  filter(demo, users) {
    Object.keys(demo)
      .filter((key) => users.includes(key))
      .reduce((obj, key) => {
        obj[key] = demo[key];
        return obj;
      }, {});
  }

  save() {
    if (this.premiumPostponeForm.invalid) {
      this.premiumPostponeForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae Fill Required Fields');
    } else {
      const premiumPostponeData = this.premiumPostponeForm.getRawValue();

      const premiumPostpone = Utils.filterData(this.postFields, premiumPostponeData);
      const finalData = {
        ...premiumPostpone,
        refDate: premiumPostponeData.refDate
          ? moment(premiumPostponeData.refDate).format('DD/MM/YYYY')
          : null,
        premiumDate: premiumPostponeData.premiumDate
          ? moment(premiumPostponeData.premiumDate).format('DD/MM/YYYY')
          : null,
      };
      this.fundingRequestService
        .createPremiumPostpone(finalData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          console.log(data);
          if (data.result.P_ERR_CODE > 0) {
            this.getAlertToaster().showToastError('', data.result.P_ERR_MSG);
          } else {
            this.getAlertToaster().showToastSuccess('', 'Created Successfully');
            this.getRouter().navigate(['/dashboard']);
          }
        });
    }
  }
}
