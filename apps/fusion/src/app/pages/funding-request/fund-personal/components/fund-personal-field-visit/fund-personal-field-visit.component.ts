import { Component, Injector, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FundMapsModalComponent } from '@fusionPages/funding-request/components/fund-maps-modal/fund-maps-modal.component';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as moment from 'moment';
import { DialogService } from 'primeng/dynamicdialog';
import { debounceTime, forkJoin } from 'rxjs';
import { LookupService } from '@microSharedLib/services/lookups.service';

@Component({
    selector: 'micro-finance-fund-personal-field-visit',
    templateUrl: './fund-personal-field-visit.component.html',
    styleUrls: ['./fund-personal-field-visit.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FundPersonalFieldVisitComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  activeIndex: number = 0;
  @Input('formInstance') formInstance: FormGroup;
  @Input('isEditMode') isEditMode: 'INSERT' | 'UPDATE';
  @Input('buttonTabRoles') buttonTabRoles!: any;

  riskList: any[] = [];
  skillsList: any[] = [];
  visitRecommendList: any[] = [];
  transPerasnserateList: any[] = [];
  sysDate: any;
  yesNoList = [
    { key: 'Y', nameAr: 'نعم', nameEn: 'Yes' },
    { key: 'N', nameAr: 'لا', nameEn: 'No' },
  ];

  constructor(
    injector: Injector,
    private dialogService: DialogService,
    private lookupService: ApplicationLookupsService,
    private fundService: FundingRequestService,
    private lookupMangementService: LookupService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUNDING-PERSONAL-REQUEST.MESSAGES.';
  }

  ngOnInit(): void {
    this.sysDate = new Date();
    this.getAppLanguage();
    this.getLookupOnStart();
    this.getFieldVisitData();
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

  // calcTotalExpenses() {
  //   this.formInstance
  //     .get('fieldVisits')
  //     .valueChanges.pipe(debounceTime(400))
  //     .subscribe((data) => {
  //       if (data) {
  //         this.formInstance
  //           .get('fieldVisits.totalExpenses')
  //           .setValue(
  //             data.costExpenses +
  //               data.marketExpenses +
  //               data.workersExpenses +
  //               data.rentExpenses +
  //               data.taxExpenses +
  //               data.otherExpenses
  //           );
  //         this.calcNetIncome();
  //       }
  //     });
  // }

  getLookupOnStart() {
    this.lookupMangementService
      .getLookup('getRatingtransperance', this.lookupService.getRatingtransperance())
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.riskList = data;
      });

    this.lookupMangementService
      .getLookup('getAllWorkRisk', this.lookupService.getAllWorkRisk())
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.transPerasnserateList = data;
      });
  }

  getFieldVisitData() {
    const custno = this.formInstance.get('custno')?.value;
    const serviceId = this.formInstance.get('fundInfo.serviceId')?.value;

    if (custno && serviceId) {
      this.fundService
        .getAllPersonalVisits(custno, serviceId)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data?.result) {
            const patchData: any = {};

            // Only add `visitDate` if it exists
            if (data.result.visitDate) {
              patchData.visitDate = data.result.visitDate;
            }

            // Add other fields conditionally if needed
            Object.keys(data.result).forEach((key) => {
              if (data.result[key]) {
                patchData[key] = String(data.result[key]);
              }
            });
            this.formInstance.get('fieldVisits')?.patchValue(patchData);
            this.formInstance.get('fieldVisits.gps')?.patchValue(data.result.gps);
            this.changeTotalExpenses();
            this.changeTotalRevenues();
          }
        });
    } else {
      console.error('custno or serviceId is missing.');
    }
  }
  showMapDialog() {
    const ref = this.dialogService.open(FundMapsModalComponent, {
      modal: true,
      rtl: true,
      closeOnEscape: false,
      closable: false,
      showHeader: false,
      width: '75vw',
      data: {
        translate: this.messageTranslationPrefix,
      },
    });

    ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {
      if (data.cancel && !data.confirm) {
      }
      if (!data.cancel && data.confirm) {
      }
    });
  }

  save() {
    if (this.formInstance.get('fieldVisits').invalid) {
      this.formInstance.get('fieldVisits').markAllAsTouched();
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
    } else {
      if (this.formInstance.get('fieldVisits.netIncome').value < 0) {
        this.getAlertToaster().showToastWarn(
          '',
          'صافى الدخل يجب ان يكون اكبر من او يساوى صفر'
        );
        return;
      }
      const formData = this.formInstance.get('fieldVisits').getRawValue();
      delete formData.monthlyNetIncome;
      let finalFormData = {
        ...formData,

        serviceId: this.formInstance.get('fundInfo.serviceId').value,
        custno: this.formInstance.get('custno').value,
      };
      finalFormData.actvCap = finalFormData.actvCap || 0;
      finalFormData.actvWorkerM = finalFormData.actvCap || 0;
      finalFormData.actvWorkerF = finalFormData.actvCap || 0;
      finalFormData.temporaryEmployment = finalFormData.actvCap || 0;
      if (finalFormData.visitDate instanceof Date) {
        finalFormData.visitDate = moment(formData.visitDate).format('DD/MM/YYYY');
      }
      if (finalFormData.gps.visitDate instanceof Date) {
        finalFormData.gps.visitDate = moment(formData.gps.visitDate).format('DD/MM/YYYY');
      }

      this.fundService
        .updatePersonalVisits(finalFormData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.getAlertToaster().showToastSuccess('', 'Visit Data Saved Succeefully');
          } else {
            this.getAlertToaster().showToastError(
              '',
              'Error when save visit data, please try again'
            );
          }
        });
    }
  }

  // onRevenueChange(e: any) {
  //   // let rev = +this.formInstance.get('fieldVisits.revenue').value;
  //   let otherRev = +this.formInstance.get('fieldVisits.otherRevenue').value;
  //   this.formInstance.get('fieldVisits.totalRevenue').setValue(e.value + otherRev);
  //   this.calcNetIncome();
  // }

  changeTotalRevenues() {
    let revenue = +this.formInstance.get('fieldVisits.revenue').value;
    let otherRevenue = +this.formInstance.get('fieldVisits.otherRevenue').value;
    let otherCash = +this.formInstance.get('fieldVisits.otherCash').value;
    let inventory = +this.formInstance.get('fieldVisits.inventory').value;
    let otherCredits = +this.formInstance.get('fieldVisits.otherCredits').value;
    this.formInstance
      .get('fieldVisits.totalRevenue')
      .patchValue(revenue + otherRevenue + otherCash + inventory + otherCredits);
    this.formInstance.get('fieldVisits.totalRevenue').markAllAsTouched();
    this.formInstance.get('fieldVisits.totalRevenue').markAsDirty();
    this.formInstance.get('fieldVisits.totalRevenue').updateValueAndValidity();
    this.calcNetIncome();
    this.calcMonthlyNetIncome();
    this.calcCurrentRatio();
  }

  changeTotalExpenses() {
    let costExpenses = +this.formInstance.get('fieldVisits.costExpenses').value;
    let marketExpenses = +this.formInstance.get('fieldVisits.marketExpenses').value;
    let transportExpenses = +this.formInstance.get('fieldVisits.transportExpenses').value;
    let workersExpenses = +this.formInstance.get('fieldVisits.workersExpenses').value;
    let electricityExpenses = +this.formInstance.get('fieldVisits.electricityExpenses')
      .value;
    let rentExpenses = +this.formInstance.get('fieldVisits.rentExpenses').value;
    let otherExpenses = +this.formInstance.get('fieldVisits.otherExpenses').value;
    let taxExpenses = +this.formInstance.get('fieldVisits.taxExpenses').value;
    let otherDebits = +this.formInstance.get('fieldVisits.otherDebits').value;
    let otherDues = +this.formInstance.get('fieldVisits.otherDues').value;
    let equipmentValue = +this.formInstance.get('fieldVisits.equipmentValue').value;
    let informalDebtValue = +this.formInstance.get('fieldVisits.informalDebtValue').value;
    let propertyValue = +this.formInstance.get('fieldVisits.propertyValue').value;

    this.formInstance
      .get('fieldVisits.totalExpenses')
      .setValue(
        costExpenses +
          marketExpenses +
          transportExpenses +
          workersExpenses +
          electricityExpenses +
          rentExpenses +
          otherExpenses +
          taxExpenses +
          otherDebits +
          otherDues +
          equipmentValue +
          informalDebtValue +
          propertyValue
      );
    this.calcNetIncome();
    this.calcMonthlyNetIncome();
    this.calcCurrentRatio();
  }

  calcNetIncome() {
    let capitalRound = +this.formInstance.get('fieldVisits.capitalRound').value;
    let totalRevenue = +this.formInstance.get('fieldVisits.totalRevenue').value;
    let totalExpenses = +this.formInstance.get('fieldVisits.totalExpenses').value;
    this.formInstance
      .get('fieldVisits.netIncome')
      .setValue(capitalRound ? totalRevenue - totalExpenses : 0);
  }

  calcMonthlyNetIncome() {
    let totalRevenue = +this.formInstance.get('fieldVisits.totalRevenue').value;
    let totalExpenses = +this.formInstance.get('fieldVisits.totalExpenses').value;
    const total = totalRevenue - totalExpenses;
    this.formInstance.get('fieldVisits.monthlyNetIncome').setValue(total);
  }

  calcCurrentRatio() {
    let totalRevenue = +this.formInstance.get('fieldVisits.totalRevenue').value;
    let totalExpenses = +this.formInstance.get('fieldVisits.totalExpenses').value;
    const currentRatio = totalRevenue / totalExpenses;
    this.formInstance.get('fieldVisits.currentRatio').setValue(currentRatio || 0);
  }
}
