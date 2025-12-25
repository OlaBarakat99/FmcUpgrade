import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { lastValueFrom } from 'rxjs';

@Component({
    selector: 'micro-finance-fund-track-query-data',
    templateUrl: './fund-track-query-data.component.html',
    styleUrls: ['./fund-track-query-data.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FundTrackQueryDataComponent extends FusionBase implements OnInit {
  currentLanguage: any;
  serviceIdModel: any = null;
  timelineData: any = null;
  wfStepsList: any = [];
  constructor(injector: Injector, private fundService: FundingRequestService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUND-TRACK-QUERY-DATA-PAGE.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.getParamsOnStart();
  }

  getParamsOnStart() {
    this.getActivatedRoute()
      .params.pipe(untilDestroyed(this))
      .subscribe(async (data) => {
        if (data['serviceId']) {
          this.timelineData = (
            await lastValueFrom(this.fundService.queryFindByServiceId(data['serviceId']))
          )?.result;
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

  queryByServiceId(serviceId) {
    if (serviceId) {
      this.fundService
        .queryFindByServiceId(serviceId)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.timelineData = data.result;
          }
        });
    } else {
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.messageTranslationPrefix}ENTER-SERVICE-ID-ERROR`)
      );
    }
  }

  closeDialog() {
    window.history.back()
    // this.getRouter().navigate(['/funding-requests/fund-track']);
  }
}
