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

export enum QueryByPersonOrCompany {
  PERSON = 1,
  COMPANY = 0,
}
@Component({
    selector: 'micro-finance-merge-services',
    templateUrl: './merge-services.component.html',
    styleUrls: ['./merge-services.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class MergeServicesComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  mergeServicesForm!: FormGroup;
  userSession!: LoginResponseModel;
  list = [];
  listcollectedBy = [];
  listcollectedUserNo = [];
  listFindService: any[] = [];
  selectedService: any[] = [];

  constructor(
    injector: Injector,
    private fundingRequestService: FundingRequestService,
    private cifService: CifService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.MERGE-SERVICES-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.createMergeServicesForm();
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

  createMergeServicesForm() {
    this.mergeServicesForm = this.getFormBuilder.group({
      custId: [null],
      custName: [{ value: null, disabled: true }],
      refDate: [moment(new Date()).toDate(), [Validators.required]],
      notes: ['دمج التمويل'],
    });
  }

  getCustomerId() {
    this.cifService
      .getOneCustomerNameById(this.mergeServicesForm.get('custId').value)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
          const custName = data.result[0];
          this.mergeServicesForm.get('custName').setValue(custName.fullname);
          this.getAllServicesByIdno(this.mergeServicesForm.get('custId').value);
        }
      });
  }

  getAllServicesByIdno(idNo) {
    this.selectedService = [];
    this.fundingRequestService
      .getServiceByCustId(idNo)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.listFindService = data.result;
        }
      });
  }

  back() {
    this.getRouter().navigate(['/dashboard']);
  }

  save() {
    if (this.mergeServicesForm.invalid) {
      this.mergeServicesForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae Fill Required Fields');
    } else {
      const list = [];
      this.selectedService.forEach((element) => {
        list.push(element.serviceId);
      });
      const mergeServices = {
        refDate: moment(this.mergeServicesForm.getRawValue().refDate).format(
          'DD/MM/YYYY'
        ),
        mergedServiceIds: list,
      };
      if (mergeServices.mergedServiceIds.length > 0) {
        this.fundingRequestService
          .mergeLoanServices(mergeServices)
          .pipe(untilDestroyed(this))
          .subscribe(
            (data) => {
              if (data.status === FusionHttpStatus.STATUS_EXCEPTION) {
                this.getAlertToaster().showToastError('', data.result.P_ERR_MSG);
              }
              if (data.status === FusionHttpStatus.STATUS_FAILURE) {
                this.getAlertToaster().showToastError('', data.result.P_ERR_MSG);
              } else if (data.result && data.result?.P_ERR_CODE > 0) {
                this.getAlertToaster().showToastError('', data.result.P_ERR_MSG);
              } else if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
                this.getAlertToaster().showToastSuccess('', 'Created Successfully');
                this.getRouter().navigate([`/dashboard`]);
              }
            },
            (err) => {
              console.log(err);
              this.getAlertToaster().showToastError('', err.error.result.P_ERR_MSG);
            }
          );
      } else {
        this.getAlertToaster().showToastError('', 'لا يوجد تمويل قائم لهذا العميل');
      }
    }
  }
}
