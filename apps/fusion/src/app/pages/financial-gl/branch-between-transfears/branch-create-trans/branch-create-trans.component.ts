import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { AuthService } from '@microSharedLib/services/auth.service';
import { FinanceService } from '@microSharedLib/services/finance.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as moment from 'moment';
import { forkJoin } from 'rxjs';

enum TransTypes {
  BANK = 'B',
  BROKER = 'G',
}
@Component({
    selector: 'micro-finance-branch-create-trans',
    templateUrl: './branch-create-trans.component.html',
    styleUrls: ['./branch-create-trans.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class BranchCreateTransComponent extends FusionBase implements OnInit {
  currentLanguage = '';
  isEditMode: 'INSERT' | 'UPDATE' = 'INSERT';
  branchCreateForm!: FormGroup;
  usertransToList: any[] = [];
  branchList: any[] = [];
  currencyList: any[] = [];
  bankList: any[] = [];
  accountsGlList: any[] = [];
  transTypeList: any[] = [];
  currSafeBoxObj!: any;
  currentSession!: any;
  mainSafeUser!: any;
  activeIndex: number = 0;
  userSession!: LoginResponseModel;
  constructor(
    injector: Injector,
    private authService: AuthService,
    private financeService: FinanceService,
    private lookupService: ApplicationLookupsService
  ) {
    super(injector);
    this.messageTranslationPrefix =
      'PAGES.FINANCIAL-BRANCH-BETWEEN-TRANS-CREATE.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.createCloseSafeForm();
    this.getLookupOnStart();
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
    this.branchCreateForm = this.getFormBuilder.group({
      transferBrCode: [{ value: null, disabled: true }], // original done
      transferBrName: [{ value: null, disabled: true }], // dummy on screen
      transferUsrNo: [{ value: null, disabled: true }], // original , done
      transferUsrName: [{ value: null, disabled: true }], // dummy on screen
      pFromBoxName: [{ value: null, disabled: true }], // origina and done
      transferBy: ['G'], // for bank , broker - done
      transType: ['I'],
      balance: [{ value: null, disabled: true }],
      bankInfo: this.getFormBuilder.group({
        bankNo: [{ value: null, disabled: false }], // for bank - done
        brCode: [{ value: null, disabled: true }], // for bank - done
        glNo: [{ value: null, disabled: true }], // for bank - done
        curCode: [1], // for bank - done
      }),
      transInfo: this.getFormBuilder.group({
        recievedBrCode: [null, [Validators.required]],
        amount: [null, [Validators.required]],
        refNo: [{ value: 0, disabled: true }],
        seq: [null],
        refDate: [this.userSession.appDate],
        transferAppDate: [{ value: this.userSession.appDate, disabled: false }],
        transferOprNo: [null],
        notes: ['تحويل نقدي بين الفروع', [Validators.required]],
      }),
    });
  }

  getLookupOnStart() {
    const { usrno, brCode, brName, nameAr, nameEn } = this.authService.getSession();

    this.branchCreateForm.get('transferBrCode').setValue(brCode);
    this.branchCreateForm.get('transferBrName').setValue(brName);
    this.branchCreateForm.get('transferUsrNo').setValue(usrno);
    this.branchCreateForm
      .get('transferUsrName')
      .setValue(this.currentLanguage === 'ar' ? nameAr : nameEn);
    // get cash type
    this.financeService
      .getAllBoxUsers(brCode, usrno)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data && data.result) {
          const safeType = data.result[0];
          this.branchCreateForm.get('pFromBoxName').setValue(safeType?.boxName ?? '');
          this.branchCreateForm.get('balance').setValue(safeType?.balance ?? 0);
        }
      });

    // ######################
    // get all branches
    // ######################
    forkJoin([
      this.lookupService.getAllbranches(),
      this.lookupService.getAllCurrency(),
      this.lookupService.getAllBanks(),
      this.lookupService.getAllTransfearType(),
    ])
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.branchList = data[0].result;
        this.currencyList = data[1].result;
        this.bankList = data[2].result;
        this.transTypeList = data[3].result;
      });
  }

  onActiveIndexChange(e: any) {
    this.activeIndex = e;
  }

  onTransByChange(e: any) {
    const transType = e.value;
    this.activeIndex = 1;
    if (transType === TransTypes.BANK) {
      this.branchCreateForm
        .get('bankInfo.bankNo')
        .setErrors({ required: true }, { emitEvent: true });
      this.branchCreateForm
        .get('bankInfo.brCode')
        .setErrors({ required: true }, { emitEvent: true });
      this.branchCreateForm
        .get('bankInfo.glNo')
        .setErrors({ required: true }, { emitEvent: true });
      this.branchCreateForm.updateValueAndValidity();
    } else {
      this.branchCreateForm.get('bankInfo').reset({});
      this.branchCreateForm.get('bankInfo.brCode').disable();
      this.branchCreateForm.get('bankInfo.glNo').disable();
      this.activeIndex = 2;
    }
  }

  save() {
    if (this.branchCreateForm.get('bankInfo').invalid) {
      this.branchCreateForm.get('bankInfo').markAllAsTouched();
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
    } else if (this.branchCreateForm.get('transInfo').invalid) {
      this.branchCreateForm.get('transInfo').markAllAsTouched();
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
    } else {
      const { bankInfo, transInfo, ...rest } = this.branchCreateForm.getRawValue();
      let finalData = { ...bankInfo, ...transInfo, ...rest };
      finalData = {
        ...finalData,
      };
      delete finalData.transferBrName;
      delete finalData.transferUsrName;
      delete finalData.pFromBoxName;
      this.financeService
        .createTransfeatBetweenBranch(finalData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.getRouter().navigate(['/dashboard']);
          }
        });
    }
  }

  onBankChange(e: any) {
    if (e.value) {
      this.branchCreateForm.get('bankInfo.brCode').enable();
    }
  }

  onBranchChange(e: any) {
    if (e.value) {
      this.branchCreateForm.get('bankInfo.glNo').enable();
      this.getGlAccount(e.value, this.branchCreateForm.get('bankInfo.bankNo').value);
    }
  }

  getGlAccount(brcode: any, bankcode: any) {
    return this.financeService
      .getGlSubById(brcode, bankcode)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.accountsGlList = data.result;
      });
  }
}
