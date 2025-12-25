import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { CifService } from '@microSharedLib/services/cif.service';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { UpdateUserDataService } from '@microSharedLib/services/update-user-data.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as moment from 'moment';

@Component({
    selector: 'micro-finance-clearance-payment',
    templateUrl: './clearance-payment.component.html',
    styleUrls: ['./clearance-payment.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class ClearancePaymentComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  clearanceCollectionForm!: FormGroup;
  userSession!: LoginResponseModel;
  list = [];
  listcollectedBy: any[];
  allServicesData: any[];

  constructor(injector: Injector, private fundingRequestService: FundingRequestService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.CLEARANCE-PAYMENT-PAGE.MESSAGES.';
    this.validationTranslationPrefix = 'PAGES.CLEARANCE-PAYMENT-PAGE.VALIDATION.';
  }

  async ngOnInit() {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.createclearanceCollectionForm();
    this.getAllLookups();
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

  createclearanceCollectionForm() {
    this.clearanceCollectionForm = this.getFormBuilder.group({
      serviceId: [null, [Validators.required]],
      clearanceAmount: [{ value: null, disabled: true }, [Validators.required]],
      collectedBy: [null, [Validators.required]],
      payName: [null],
      refNo: ['0', [Validators.required]],
      refDate: [moment(new Date()).toDate(), [Validators.required]],
      notes: ['سداد مخالصة', [Validators.required]],

      custId: [null],
      pageId: [354],
      payType: [1],
      custName: [null],
    });
  }
  getAllLookups() {
    this.listcollectedBy = [];
    this.fundingRequestService
      .getCollectedBy()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.listcollectedBy = data.result.map((x) => {
            return {
              ...x,
              codeId: Number(x.codeId),
            };
          });
        }
      });
  }

  async getCustomerId() {
    if (this.clearanceCollectionForm.get('custId').value) {
      this.fundingRequestService
        .getOneClearancePayment(this.clearanceCollectionForm.get('custId').value)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          const custName = data.result[0]?.custName;
          if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
            console.log(data.result);
            this.clearanceCollectionForm.get('payName').setValue(custName);
            this.allServicesData = data.result;
            this.list = data.result?.map((srv) => {
              return {
                serviceId: srv.serviceId,
              };
            });
          } else {
            this.getAlertToaster().showToastWarn(
              '',
              this.Locz(`${this.messageTranslationPrefix}ENTER-REGNO-ERROR`)
            );
          }
        });
    } else {
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.messageTranslationPrefix}ENTER-REGNO-ERROR`)
      );
    }
  }

  selectservice(e: any) {
    this.allServicesData.forEach((element) => {
      if (element.serviceId == this.clearanceCollectionForm.get('serviceId').value) {
        console.log('element', element);
        this.clearanceCollectionForm.patchValue(element);
      }
    });
  }

  back() {
    this.getRouter().navigate(['/dashboard']);
  }

  save() {
    if (this.clearanceCollectionForm.invalid) {
      this.clearanceCollectionForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae Fill Required Fields');
    } else {
      const premiumCollectionData = this.clearanceCollectionForm.getRawValue();
      for (const key in premiumCollectionData) {
        if (premiumCollectionData[key] instanceof Date) {
          premiumCollectionData[key] = moment(premiumCollectionData[key]).format(
            'DD/MM/YYYY'
          );
        }
      }
      delete premiumCollectionData.custId;
      delete premiumCollectionData.pageId;
      delete premiumCollectionData.payType;
      delete premiumCollectionData.custName;

      this.fundingRequestService
        .saveClearancePayment(premiumCollectionData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data?.result?.P_ERR_CODE > 0) {
            this.getAlertToaster().showToastError('', data.result.P_ERR_MSG);
          } else {
            this.getAlertToaster().showToastSuccess('', 'Created Successfully');
            this.back();
          }
        });
    }
  }
}
