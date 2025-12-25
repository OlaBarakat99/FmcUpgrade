import { Component, Injector, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FundMapsModalComponent } from '@fusionPages/funding-request/components/fund-maps-modal/fund-maps-modal.component';
import { FundTabsButtonModel } from '@fusionPages/funding-request/models/FundTabsButtons.interface';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as moment from 'moment';
import { DialogService } from 'primeng/dynamicdialog';
import { debounceTime, forkJoin } from 'rxjs';

@Component({
    selector: 'micro-finance-fund-sme-field-visits',
    templateUrl: './fund-sme-field-visits.component.html',
    styleUrls: ['./fund-sme-field-visits.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FundSmeFieldVisitsComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  activeIndex: number = 0;
  @Input('formInstance') formInstance: FormGroup;
  @Input('isEditMode') isEditMode: 'INSERT' | 'UPDATE';
  @Input('buttonTabRoles') buttonTabRoles!: FundTabsButtonModel;

  riskList: any[] = [];
  skillsList: any[] = [];
  yesNoList = [
    { key: 'Y', nameAr: 'نعم', nameEn: 'Yes' },
    { key: 'N', nameAr: 'لا', nameEn: 'No' },
  ];
  visitRecommendList: any[] = [];
  transPerasnserateList: any[] = [];
  constructor(
    injector: Injector,
    private dialogService: DialogService,
    private lookupService: ApplicationLookupsService,
    private fundService: FundingRequestService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUNDING-SME-REQUEST.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.getLookupOnStart();
    this.getFieldVisitData();
    this.calcTotalExpenses();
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

  calcTotalExpenses() {
    this.formInstance
      .get('fieldVisits')
      .valueChanges.pipe(debounceTime(400))
      .subscribe((data) => {
        if (data) {
          this.formInstance
            .get('fieldVisits.totalExpenses')
            .setValue(
              data.costExpenses +
                data.marketExpenses +
                data.workersExpenses +
                data.rentExpenses +
                data.taxExpenses +
                data.otherExpenses
            );
          this.calcNetIncome();
        }
      });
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
        console.log('no data ');
      }
      if (!data.cancel && data.confirm) {
        console.log('some map info');
      }
    });
  }

  getFieldVisitData() {
    this.fundService
      .getAllSMEVisits(this.formInstance.get('fundInfo.serviceId').value)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.formInstance.get('fieldVisits').patchValue({
          ...data.result[0],
          visitDate: data.result[0]
            ? moment(data.result[0].visitDate, 'DD/MM/YYYY').toDate()
            : moment(new Date()).toDate(),
        });
      });
  }

  getLookupOnStart() {
    forkJoin([
      this.lookupService.getRatingtransperance(),
      this.lookupService.getAllWorkRisk(),
    ])
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.riskList = data[0].result;
        this.transPerasnserateList = data[1].result;
      });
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
          otherDues
      );
    this.calcNetIncome();
    this.calcMonthlyNetIncome();
    this.calcCurrentRatio();
  }

  save() {
    if (this.formInstance.get('fieldVisits').invalid) {
      this.formInstance.get('fieldVisits').markAllAsTouched();
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
    } else {
      const formData = this.formInstance.get('fieldVisits').getRawValue();
      let finalFormData = {
        ...formData,
        serviceId: this.formInstance.get('fundInfo.serviceId').value,
        visitDate: moment(formData.visitDate).format('DD/MM/YYYY'),
      };
      this.fundService
        .updateSMEVisits(finalFormData)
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

  changeTotalRevenues() {
    let revenue = +this.formInstance.get('fieldVisits.revenue').value;
    let otherRevenue = +this.formInstance.get('fieldVisits.otherRevenue').value;
    let capitalRound = +this.formInstance.get('fieldVisits.capitalRound').value;
    let otherCash = +this.formInstance.get('fieldVisits.otherCash').value;
    let inventory = +this.formInstance.get('fieldVisits.inventory').value;
    let otherCredits = +this.formInstance.get('fieldVisits.otherCredits').value;
    this.formInstance
      .get('fieldVisits.totalRevenue')
      .setValue(
        revenue + otherRevenue + capitalRound + otherCash + inventory + otherCredits
      );
    this.calcNetIncome();
    this.calcMonthlyNetIncome();
    this.calcCurrentRatio();
  }

  calcNetIncome() {
    let totalRev = +this.formInstance.get('fieldVisits.totalRevenue').value;
    let totalExp = +this.formInstance.get('fieldVisits.totalExpenses').value;
    this.formInstance.get('fieldVisits.netIncome').setValue(totalRev - totalExp);
  }

  calcMonthlyNetIncome() {
    let netIncome = +this.formInstance.get('fieldVisits.netIncome').value;
    let capitalRound = +this.formInstance.get('fieldVisits.capitalRound').value;
    this.formInstance
      .get('fieldVisits.monthlyNetIncome')
      .setValue(netIncome / capitalRound);
  }

  calcCurrentRatio() {
    let totalRevenue = +this.formInstance.get('fieldVisits.totalRevenue').value;
    let totalExpenses = +this.formInstance.get('fieldVisits.totalExpenses').value;
    console.log(this.formInstance.getRawValue());
    this.formInstance
      .get('fieldVisits.currentRatio')
      .setValue(totalRevenue / totalExpenses);
  }
}
