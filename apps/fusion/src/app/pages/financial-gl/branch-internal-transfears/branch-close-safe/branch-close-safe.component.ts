import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { AuthService } from '@microSharedLib/services/auth.service';
import { BranchSafeBoxService } from '@microSharedLib/services/branch-safe-box.service';
import { FinanceService } from '@microSharedLib/services/finance.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as moment from 'moment';
import { tap } from 'rxjs/operators';

@Component({
    selector: 'micro-finance-branch-close-safe',
    templateUrl: './branch-close-safe.component.html',
    styleUrls: ['./branch-close-safe.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class BranchCloseSafeComponent extends FusionBase implements OnInit {
  currentLanguage = '';
  isEditMode: 'INSERT' | 'UPDATE' = 'INSERT';
  closeSafeForm!: FormGroup;
  usertransToList: any[] = [];
  currSafeBoxObj!: any;
  currentSession!: any;
  mainSafeUser!: any;
  constructor(
    injector: Injector,
    private authService: AuthService,
    private safeBoxService: BranchSafeBoxService,
    private financeService: FinanceService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FINANCIAL-BRANCH-CLOSE-SAFE.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.getLookupOnStart();
    this.createCloseSafeForm();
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

  createCloseSafeForm() {
    this.closeSafeForm = this.getFormBuilder.group({
      p_AMOUNT: [{ value: '', disabled: true }, [Validators.required]], //done
      p_balance: [{ value: 0, disabled: true }], //done - manual
      p_BRCODE: [0],
      p_FROM_BOX_TYPE: ['S'], //done
      p_FROM_BOX_NAME: [{ value: '', disabled: true }],
      p_FROM_USR_NO: [0], //done
      p_FROM_USR_NAME: [{ value: '', disabled: true }], //done
      p_LANG: [this.currentLanguage], //done
      p_REFDATE: [{ value: this.currentSession.appDate, disabled: true }], // done
      p_REFNO: ['0'], //done
      p_TO_BOX_TYPE: ['M'], //done
      p_TO_BOX_Name: [{ value: '', disabled: true }], //done
      P_TO_BOX_BALANCE: [{ value: 0, disabled: true }],
      p_TO_USR_NO: [null], //done
      p_TO_USR_NAME: [{ value: '', disabled: true }], //done
      p_TRANSACTION_TYPE: ['I'], //done
      p_NOTES: ['', [Validators.required]], // done
    });
  }

  save() {
    if (this.closeSafeForm.invalid) {
      this.closeSafeForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Please fill required fields');
    } else {
      const safeData = this.closeSafeForm.getRawValue();
      delete safeData.p_balance;
      delete safeData.p_TO_USR_NAME;
      delete safeData.p_FROM_BOX_NAME;
      delete safeData.p_TO_BOX_NAME;
      delete safeData.P_TO_BOX_BALANCE;

      this.financeService
        .createSafeOpenClose({
          ...safeData,
          p_REFDATE: safeData['p_REFDATE']
        })
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.getRouter().navigate(['/dashboard']);
          }
        });
    }
  }

  getLookupOnStart() {
    this.currentSession = this.authService.getSession();
    console.log(this.currentSession);
    /////
    this.financeService
      .getAllBoxUsers(this.currentSession.brCode)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.result) {
          this.usertransToList = data.result;
          this.currSafeBoxObj =
            data.result &&
            data.result.find((ele: any) => ele.usrNo === this.currentSession.usrno);
          this.closeSafeForm
            .get('p_FROM_USR_NAME')
            ?.setValue(
              this.currentLanguage === 'ar'
                ? this?.currSafeBoxObj?.usrNameAr
                : this?.currSafeBoxObj?.usrNameEn
            );
          this.closeSafeForm.get('p_balance')?.setValue(this?.currSafeBoxObj?.balance);
          this.closeSafeForm.get('p_AMOUNT')?.setValue(this?.currSafeBoxObj?.balance);
          this.closeSafeForm.get('p_FROM_USR_NO')?.setValue(this.currentSession?.usrno);
          this.closeSafeForm.get('p_BRCODE')?.setValue(this.currentSession?.brCode);
          this.closeSafeForm
            .get('p_FROM_BOX_NAME')
            ?.setValue(this.currSafeBoxObj?.boxName);

          ///// << main user data >> /////
          this.mainSafeUser =
            data.result && data.result.find((ele: any) => ele.boxType === 'M');
          this.closeSafeForm.get('p_TO_USR_NO')?.setValue(this.mainSafeUser.usrNo);
          this.closeSafeForm
            .get('p_TO_USR_NAME')
            ?.setValue(
              this.currentLanguage === 'ar'
                ? this.mainSafeUser.usrNameAr
                : this.mainSafeUser.usrNameEn
            );
          this.closeSafeForm.get('p_TO_BOX_Name')?.setValue(this.mainSafeUser.boxName);
          this.closeSafeForm.get('P_TO_BOX_BALANCE')?.setValue(this.mainSafeUser.balance);
        }
      });
  }
}
