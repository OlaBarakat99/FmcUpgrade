import { Component, Injector, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as moment from 'moment';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { Table } from 'primeng/table';
import { CancelBookingInsuranceModalComponent } from './cancel-booking-insurance-modal/cancel-booking-insurance-modal.component';

@Component({
    selector: 'micro-finance-cancel-booking-insurance',
    templateUrl: './cancel-booking-insurance.component.html',
    styleUrls: ['./cancel-booking-insurance.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class CancelBookingInsuranceComponent extends FusionBase implements OnInit {
  tableData: any[] = [];
  currentLanguage: string = '';
  cancelBookingInsurnaceForm!: FormGroup;
  userSession!: LoginResponseModel;
  selectedFindService = [];
  @ViewChild('dt') dt!: Table;

  constructor(
    injector: Injector,
    private dialogService: DialogService,
    private fundingRequestService: FundingRequestService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.CANCEL-BOOKING-INSURANCE-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.createCancelBookingInsurnaceForm();
    this.getAllLookups();
    await this.getScreenPermissionOnStart();
  }

  getAppLanguage(): void {
    this.currentLanguage = this.getFusionHelper().getActiveLanguage(
      LocalStorageKeys.APP_LANG
    );
    this.getTranslation()
      .onDefaultLangChange.pipe(untilDestroyed(this))
      .subscribe((lang) => {
        this.currentLanguage = lang?.lang;
      });
  }

  getAllLookups() {
    let brCode = this.userSession.brCode;
    let hq = this.userSession.hq;
    if (brCode === hq) {
      this.fundingRequestService
        .getAllExpensesNotApprovedByBrCode()
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.tableData = data.result;
          this.rowTotalCount = data.result.length;
        });
    } else {
      this.fundingRequestService
        .getAllExpensesNotApprovedByBrCode(brCode)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.tableData = data.result;
          this.rowTotalCount = data.result.length;
        });
    }
  }

  createCancelBookingInsurnaceForm() {
    this.cancelBookingInsurnaceForm = this.getFormBuilder.group({
      refDate: [this.userSession?.appDate, [Validators.required]],
      notes: [null, [Validators.required]],
      services: [null],
    });
  }

  addNewSlide() {
    let ref: DynamicDialogRef;
    if (this.selectedFindService.length === 0) {
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}SELECT-ROW-ERROR`)
      );
    } else {
      if (this.selectedFindService.length > 0) {
        this.cancelBookingInsurnaceForm.get('notes').reset();

        ref = this.dialogService.open(CancelBookingInsuranceModalComponent, {
          modal: true,
          rtl: this.userSession.langCode == 'ar' ? true : false,
          closable: true,
          closeOnEscape: true,
          showHeader: false,
          width: '75vw',
          data: {
            formInstance: this.cancelBookingInsurnaceForm,
            selectedList: this.selectedFindService,
          },
        });
      }

      ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {
        if (data?.cancel && !data?.confirm) {
          this.cancelBookingInsurnaceForm.setErrors(null);
          this.cancelBookingInsurnaceForm.get('notes').reset();
        }
        if (!data?.cancel && data?.confirm) {
          this.save();
        }
      });
    }
  }

  save() {
    if (this.cancelBookingInsurnaceForm.invalid) {
      this.cancelBookingInsurnaceForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae Fill Required Fields');
    } else {
      const cancelInsuranceData = this.cancelBookingInsurnaceForm.getRawValue();
      cancelInsuranceData.services = this.selectedFindService.map((srv) => {
        return srv.serviceId;
      });
      for (const key in cancelInsuranceData) {
        if (cancelInsuranceData[key] instanceof Date) {
          cancelInsuranceData[key] = moment(cancelInsuranceData[key]).format(
            'DD/MM/YYYY'
          );
        }
      }
      this.fundingRequestService
        .cancelInsuranceBooking(cancelInsuranceData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.getAllLookups();
            this.selectedFindService = [];
          }
        });
    }
  }
}
