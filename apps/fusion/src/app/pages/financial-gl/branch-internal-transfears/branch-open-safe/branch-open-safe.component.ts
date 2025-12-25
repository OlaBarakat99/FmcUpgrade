import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { AuthService } from '@microSharedLib/services/auth.service';
import { BranchSafeBoxService } from '@microSharedLib/services/branch-safe-box.service';
import { FinanceService } from '@microSharedLib/services/finance.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { tap } from 'rxjs/operators';
import * as moment from 'moment';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
@Component({
    selector: 'micro-finance-branch-open-safe',
    templateUrl: './branch-open-safe.component.html',
    styleUrls: ['./branch-open-safe.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class BranchOpenSafeComponent extends FusionBase implements OnInit {
  currentLanguage = '';
  openSafeForm!: FormGroup;
  usertransToList: any[] = [];
  currSafeBoxObj!: any;
  isEditMode: 'INSERT' | 'UPDATE' = 'INSERT';
  userSession!: LoginResponseModel;
  currentSession!: any;
  constructor(
    injector: Injector,
    private authService: AuthService,
    private safeBoxService: BranchSafeBoxService,
    private financeService: FinanceService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FINANCIAL-BRANCH-OPEN-SAFE.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.createOpenSafeForm();
    this.getLookupOnStart();
  }

  getAppLanguage(): void {
    this.currentLanguage = this.getFusionHelper().getActiveLanguage(
      LocalStorageKeys.APP_LANG
    );
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getTranslation()
      .onLangChange.pipe(untilDestroyed(this))
      .subscribe((lang) => {
        this.currentLanguage = lang?.lang;
      });
  }

  createOpenSafeForm() {
    this.openSafeForm = this.getFormBuilder.group({
      p_AMOUNT: [null, [Validators.required]], //done
      p_balance: [{ value: 0, disabled: true }], //done - manual
      p_FROM_USR_NAME: [{ value: '', disabled: true }], //done
      p_BRCODE: [0],
      p_FROM_BOX_TYPE: ['M'],
      p_FROM_BOX_NAME: [{ value: '', disabled: true }],
      p_FROM_USR_NO: [0],
      p_LANG: [this.currentLanguage],
      p_REFDATE: [{ value: this.userSession.appDate, disabled: true }], // done
      p_REFNO: ['0', [CustomValidation.isEnglishAlphaNumeric]], //done
      p_TO_BOX_TYPE: ['S'],
      p_TO_BOX_NAME: [{ value: '', disabled: true }], //done
      P_TO_BOX_BALANCE: [{ value: 0, disabled: true }],
      p_TO_USR_NO: [null, [Validators.required]], //done
      p_TRANSACTION_TYPE: ['I'], //done
      p_NOTES: ['تحويل داخل الفرع', [Validators.required]], // done
    });
  }

  save() {
    const safeData: any = this.openSafeForm.getRawValue();
    delete safeData.p_balance;
    delete safeData.p_FROM_USR_NAME;
    delete safeData.p_FROM_BOX_NAME;
    delete safeData.p_TO_BOX_NAME;
    delete safeData.P_TO_BOX_BALANCE;

    this.financeService
      .createSafeOpenClose({
        ...safeData,
      })
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.getRouter().navigate(['/dashboard']);
        }
      });
  }

  getLookupOnStart() {
    this.currentSession = this.authService.getSession();
    this.openSafeForm.get('p_FROM_USR_NO')?.setValue(this.currentSession.usrno);
    this.openSafeForm.get('p_BRCODE')?.setValue(this.currentSession.brCode);

    this.financeService
      .getUserBoxSafe('M', this.currentSession.brCode)
      .pipe(
        tap((data) => {
          const safeData = data.result[0];
          this.currSafeBoxObj = data.result[0];
        }),
        untilDestroyed(this)
      )
      .subscribe((data) => {});

    /////
    this.financeService
      .getAllBoxUsers(this.currentSession.brCode)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.usertransToList =
          data.result && data.result.filter((ele: any) => ele.boxType !== 'M');
        let loggedInUser =
          data.result &&
          data.result.filter(
            (ele: any) => ele.boxType === 'M' && ele.usrNo === this.currentSession.usrno
          );
        if (loggedInUser != '') {
          console.log(loggedInUser);
          this.openSafeForm.get('p_FROM_USR_NAME')?.setValue(loggedInUser[0].usrNameAr);
          this.openSafeForm.get('p_FROM_BOX_NAME')?.setValue(loggedInUser[0].boxName);
          this.openSafeForm.get('p_balance')?.setValue(loggedInUser[0].balance);
        } else {
          this.toasterService.showToastWarn('', 'لاتوجد خزينة رئيسية مخصصه لك');
        }
      });
  }

  onBoxChange(e: any) {
    let userNo = e.value;

    let userItem = this.usertransToList.find((ele) => ele.usrNo === userNo);
    if (userNo) {
      this.openSafeForm.get('p_TO_BOX_NAME')?.setValue(userItem.boxName);
      this.openSafeForm.get('P_TO_BOX_BALANCE')?.setValue(userItem.balance);
    }
  }
}
