import { Component, Injector, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { EndOfDayService } from '@microSharedLib/services/end-of-day.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { Table } from 'primeng/table';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { FormGroup, Validators } from '@angular/forms';
import * as moment from 'moment';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';

@Component({
    selector: 'micro-finance-calendar',
    templateUrl: './calendar.component.html',
    styleUrls: ['./calendar.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class CalendarComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  tableData: [] = [];
  calendarForm!: FormGroup;
  userSession!: LoginResponseModel;

  constructor(injector: Injector, private endOfDayService: EndOfDayService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.CALENDAR-PAGE.MESSAGES.';
  }

  ngOnInit(): void {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.createCalendarForm();
  }

  createCalendarForm() {
    this.calendarForm = this.getFormBuilder.group({
      year: [moment(new Date()).toDate(), Validators.required],
      month: [moment(new Date()).toDate(), Validators.required],
      dayOff: [],
      endOfMonth: [],
    });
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

  search() {
    if (this.calendarForm.invalid) {
      this.calendarForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      let countryId = this.userSession.countryId;
      let formValue = this.calendarForm.getRawValue();
      for (const key in formValue) {
        if (formValue[key] instanceof Date) {
          formValue[key] = moment(formValue[key]).format('DD/MM/YYYY');
        }
      }
      formValue.year = formValue.year.split('/');
      let year = formValue.year[2];
      formValue.month = formValue.month.split('/');
      let month = formValue.month[1];
      this.endOfDayService
        .getAllCalendar(countryId, month, year)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.result && data.result.length > 0) {
            this.tableData = data?.result;
          } else {
            this.getAlertToaster().showToastWarn('', 'No Data found');
          }
        });
    }
  }

  closeDialog() {
    this.getRouter().navigate(['/dashboard']);
  }

  save() {
    let updateCalendar = this.tableData.map((x: any) => {
      return {
        appDate: x.appDate,
        countryCode: this.userSession.countryId,
        dayOff: x.dayOff,
        endOfMonth: x.endOfMonth,
        endOfYear: x.endOfYear,
      };
    });
    this.endOfDayService
      .updateCalendarData(updateCalendar)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status == FusionHttpStatus.STATUS_EXCEPTION) {
          this.getAlertToaster().showToastError('', data.messages[0]);
        } else if (data.result.P_ERR_CODE > 0) {
          this.getAlertToaster().showToastError('', data.result.P_ERR_MSG);
        } else if (data.status == 'FAILURE') {
          this.getAlertToaster().showToastError('', 'failure');
        } else if (data.status == FusionHttpStatus.STATUS_SUCCESS) {
          this.closeDialog();
        }
      });
  }
}
