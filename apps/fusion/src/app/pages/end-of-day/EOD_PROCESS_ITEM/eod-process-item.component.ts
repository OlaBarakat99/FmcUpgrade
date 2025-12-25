import { Component, Injector, OnInit } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { catchError, of, switchMap, takeWhile, tap, timer } from 'rxjs';
import { EndOfDayService } from '@microSharedLib/services/end-of-day.service';
import { AuthService } from '@microSharedLib/services/auth.service';

@Component({
    selector: 'micro-finance-EOD_PROCESS_ITEM',
    templateUrl: './eod-process-item.component.html',
    styleUrls: ['./eod-process-item.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class EodProcessItemComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  endOfDayDetails: any = null;
  statusRate: any = 0;
  statusCode: number = 0;
  disableRunBtn: boolean = false;
  proccessName: string = '';
  errorMessage: string = '';
  constructor(
    injector: Injector,
    private endOfDayService: EndOfDayService,
    private authService: AuthService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.END-OF-DAY-PROCESS-PAGE.MESSAGES.';
  }

  ngOnInit() {
    this.getAppLanguage();
    this.getEndOfDayData();
    this.getStatus();
  }

  getEndOfDayData() {
    this.endOfDayService
      .getInfo()
      .pipe(untilDestroyed(this))
      .subscribe((res: any) => {
        if (res?.result) this.endOfDayDetails = res.result;
      });
  }

  runProcess() {
    this.disableRunBtn = true;
    this.endOfDayService
      .runProcess()
      .pipe(untilDestroyed(this))
      .subscribe((res: any) => {
        this.disableRunBtn = false;
        this.statusCode = 0;
        this.getStatus();
      });
  }
  getStatus() {
    // Helper function to handle failure scenarios
    const handleFailure = () => {
      console.error('Request failed twice. Stopping further retries.');
      this.doSignout();
    };

    let retryAttempt = 0; // Track retry attempts

    // Helper function for handling the retry logic
    const handleRetry = (error) => {
      retryAttempt++;
      if (retryAttempt <= 1) {
        console.warn(`Retry attempt ${retryAttempt}. Retrying request...`);

        // Retry after a delay
        return timer(1000).pipe(
          switchMap(() => this.endOfDayService.getStatus()),
          tap(() => (retryAttempt = 0)), // Reset after successful retry
          catchError(() => {
            // Stop after second failure
            handleFailure();
            return of(null);
          })
        );
      } else {
        handleFailure();
        return of(null); // Return safe observable
      }
    };

    // Main subscription
    timer(0, 1000)
      .pipe(
        untilDestroyed(this),
        takeWhile(() => this.statusCode === 0),
        switchMap(() =>
          this.endOfDayService.getStatus().pipe(
            tap(() => (retryAttempt = 0)), // Reset retry attempt on success
            catchError(handleRetry) // Handle retry logic on error
          )
        )
      )
      .subscribe((res: any) => {
        if (res?.result) {
          this.statusCode = res.result.P_ERR_CODE;
          this.proccessName = res.result.P_CURRENT_STEP;
          this.errorMessage = res.result.P_ERR_MSG;

          const noOfFinishedProc = res.result.P_FINISHED_NO_OF_PROCESS;
          const noOfProc = res.result.P_NO_OF_PROCESS;
          const rate = (noOfFinishedProc / noOfProc) * 100;
          // Ensure the status rate is updated only if it's greater than the current one
          if(this.statusRate < Math.max(this.statusRate, rate)){
            this.statusRate = Math.max(this.statusRate, rate);
          }
          if(this.statusCode === -2){
            this.doSignout();
          }

          
          this.disableRunBtn = false;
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
  doSignout() {
    this.authService.setUserLoggedIn(false);
    this.getLocalStorage().removeLocal(LocalStorageKeys.APP_TOKEN_SESSION);
    this.getLocalStorage().removeSession(LocalStorageKeys.APP_TOKEN_SESSION);
    this.getLocalStorage().removeSession(LocalStorageKeys.APP_IS_LOGGED);
    this.getRouter().navigate(['/auth/login']);
  }
  back() {
    this.getRouter().navigate(['/dashboard']);
  }
}
