import {
  Component,
  EventEmitter,
  Inject,
  Injector,
  Input,
  OnInit,
  Output,
} from '@angular/core';

import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { LocalStorageKeysModel } from '@microSharedLib/core/models/interfaace/LocalStorageKeysModel.interface';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { Observable, Subject, timer } from 'rxjs';
import { repeatWhen, scan, takeWhile } from 'rxjs/operators';

@Component({
  selector: 'app-otp-counter',
  templateUrl: './otp-counter.component.html',
  styleUrls: ['./otp-counter.component.scss'],
})
@UntilDestroy({ checkProperties: true })
export class OtpCounterComponent extends FusionBase implements OnInit {
  @Input('resetAfterTime') resetAfterTime: number = 2;
  @Input('offerId') offerId = null;
  @Input('iqamaNumber') iqamaNumber = null;
  @Input('phoneNumber') mobileNumber = null;
  @Input('email') email = null;
  @Output('onResendCounter') onResendCounter = new EventEmitter<any>(true);
  /** calling step on of this values:
   * 'ACCOUNT-MOBILE-STEP' | 'REVIEW-APP-STEP'
   */
  @Input('callingStep') callingStep:
    | 'ACCOUNT-MOBILE-STEP'
    | 'REVIEW-APP-STEP'
    | 'APP-SIGN-CONTRACT-STEP' = 'ACCOUNT-MOBILE-STEP';
  rxjsTimer = timer(1000, 1000);
  reset$ = new Subject();
  sub!: Observable<number>;
  /** counter to count the times of reset, valid must be 3 times only */
  otpResetCount: number = 0;
  currentLanguage: any = '';
  constructor(
    injector: Injector,
    @Inject('localStorageKeys') public localStorage: LocalStorageKeysModel
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.CUSTOMER-LEASING-PAGE.MESSAGES.';
  }

  ngOnInit() {
    this.getAppLanguage();
    //this.refreshTimer();
    this.initialize();
    this.sub.subscribe((val) => (this.resetAfterTime = val));
  }

  getAppLanguage(): void {
    this.currentLanguage = this.getFusionHelper().getActiveLanguage(
      this.localStorage.APP_LANG as string
    );
    this.getTranslation()
      .onLangChange.pipe(untilDestroyed(this))
      .subscribe((lang) => {
        this.currentLanguage = lang?.lang;
      });
  }

  initialize(): void {
    this.sub = timer(0, 1000).pipe(
      scan((acc) => --acc, this.resetAfterTime * 60),
      takeWhile((x) => x >= 0),
      repeatWhen(() => this.reset$)
    );
  }

  refreshTimer(): void {
    this.reset$.next({});
  }

  onResendFire() {}
}
