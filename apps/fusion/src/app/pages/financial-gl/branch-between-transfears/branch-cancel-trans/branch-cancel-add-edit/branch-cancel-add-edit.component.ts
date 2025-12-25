import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { AuthService } from '@microSharedLib/services/auth.service';
import { FinanceService } from '@microSharedLib/services/finance.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { tap } from 'rxjs/operators';
import * as moment from 'moment';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { forkJoin } from 'rxjs';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';

enum TransTypes {
  BANK = 'B',
  BROKER = 'G',
}
@Component({
    selector: 'micro-finance-branch-cancel-add-edit',
    templateUrl: './branch-cancel-add-edit.component.html',
    styleUrls: ['./branch-cancel-add-edit.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class BranchCancelAddEditComponent extends FusionBase implements OnInit {
  currentLanguage = '';
  branchCancelForm!: FormGroup;
  usertransToList: any[] = [];
  branchList: any[] = [];
  currencyList: any[] = [];
  bankList: any[] = [];
  accountsGlList: any[] = [];
  transTypeList: any[] = [];
  currSafeBoxObj!: any;
  isEditMode: 'INSERT' | 'UPDATE' = 'INSERT';
  currentSession!: any;
  activeIndex: number = 0;
  updateObj!: any;
  userSession: LoginResponseModel
  constructor(
    injector: Injector,
    private authService: AuthService,
    private financeService: FinanceService,
    private lookupService: ApplicationLookupsService,
    private dialogref: DynamicDialogRef,
    private dialogConfig: DynamicDialogConfig
  ) {
    super(injector);
    this.messageTranslationPrefix =
      'PAGES.FINANCIAL-BRANCH-BETWEEN-TRANS-CANCEL.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    )
    this.createOpenSafeForm();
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

  createOpenSafeForm() {
    this.branchCancelForm = this.getFormBuilder.group({
      seq: [null],
      transferBrCode: [{ value: null, disabled: true }], // original done
      transferBrName: [{ value: null, disabled: true }], // dummy on screen
      transferUsrNo: [{ value: null, disabled: true }], // original , done
      transferUsrName: [{ value: null, disabled: true }], // dummy on screen
      pFromBoxName: [{ value: null, disabled: true }], // origina and done
      transferBy: [{ value: 'G', disabled: true }], // for bank , broker - done
      transType: ['D'],
      bankInfo: this.getFormBuilder.group({
        bankNo: [{ value: null, disabled: true }], // for bank - done
        brCode: [{ value: null, disabled: true }], // for bank - done
        glNo: [{ value: null, disabled: true }], // for bank - done
        curCode: [{ value: null, disabled: true }], // for bank - done
      }),
      transInfo: this.getFormBuilder.group({
        recievedBrCode: [{ value: null, disabled: true }],
        amount: [{ value: null, disabled: true }],
        refNo: [{ value: null, disabled: true }],
        refDate: [this.userSession.appDate],
        transferAppDate: [
          { value: moment(new Date()).toDate(), disabled: true },
        ],
        transferOprNo: [{ value: null, disabled: true }],
        notes: [{ value: '', disabled: true }],
      }),
    });
  }

  getLookupOnStart() {
    const { usrno, brCode, brName, nameAr, nameEn } =
      this.authService.getSession();

    this.branchCancelForm.get('transferBrCode').setValue(brCode);
    this.branchCancelForm.get('transferBrName').setValue(brName);
    this.branchCancelForm.get('transferUsrNo').setValue(usrno);
    this.branchCancelForm
      .get('transferUsrName')
      .setValue(this.currentLanguage === 'ar' ? nameAr : nameEn);
    // get cash type
    this.financeService
      .getAllBoxUsers(brCode, usrno)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data && data.result) {
          const safeType = data.result[0];
          this.branchCancelForm.get('pFromBoxName').setValue(safeType.boxName);
        }
      });

    // ######################
    // get all branches
    // ######################
    forkJoin([
      this.lookupService.getAllbranches(),
      this.lookupService.getAllCurrency(),
      this.lookupService.getAllBanks(),
    ])
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.branchList = data[0].result;
        this.currencyList = data[1].result;
        this.bankList = [...data[2].result];
      });
    if (this.dialogConfig.data) {
      this.updateObj = this.dialogConfig.data.data;
      this.populateForm(this.updateObj);
    }
  }

  onTransByChange(e: any) {
    const transType = e.value;
    this.activeIndex = 1;
    if (transType === TransTypes.BANK) {
      this.branchCancelForm
        .get('bankInfo.bankNo')
        .setErrors({ required: true }, { emitEvent: true });
      this.branchCancelForm
        .get('bankInfo.brCode')
        .setErrors({ required: true }, { emitEvent: true });
      this.branchCancelForm
        .get('bankInfo.glNo')
        .setErrors({ required: true }, { emitEvent: true });
      this.branchCancelForm
        .get('bankInfo.curCode')
        .setErrors({ required: true }, { emitEvent: true });
      this.branchCancelForm.updateValueAndValidity();
    } else {
      this.activeIndex = 2;
    }
  }

  save() {
    if (this.branchCancelForm.get('bankInfo').invalid) {
      this.branchCancelForm.get('bankInfo').markAllAsTouched();
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
    } else if (this.branchCancelForm.get('transInfo').invalid) {
      this.branchCancelForm.get('transInfo').markAllAsTouched();
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
    } else {
      const { bankInfo, transInfo, ...rest } =
        this.branchCancelForm.getRawValue();
      let finalData = { ...bankInfo, ...transInfo, ...rest };
      finalData = {
        ...finalData,
        // refDate: moment(finalData.refDate).format('DD/MM/YYYY'),
        // transferAppDate: moment(finalData.refDate).format('DD/MM/YYYY'),
      };
      delete finalData.transferBrName;
      delete finalData.transferUsrName;
      delete finalData.pFromBoxName;
      this.financeService
        .createTransfeatBetweenBranch(finalData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.dialogref.close({ cancel: false, confirm: true });
          }
        });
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

  onActiveIndexChange(e: any) {
    this.activeIndex = e;
  }

  populateForm(data: any) {
    this.getGlAccount(data.brCode, data.bankNo);
    this.branchCancelForm.get('transferBrCode').setValue(data.transferBrCode);
    this.branchCancelForm.get('seq').setValue(data.seq);
    this.branchCancelForm.get('transferUsrNo').setValue(data.transferUsrNo);
    this.branchCancelForm.get('transferBy').setValue(data.transferBy);
    // this.branchCancelForm.get('transType').setValue(data.transType);
    this.branchCancelForm.get('bankInfo.bankNo').setValue(data.bankNo);
    this.branchCancelForm.get('bankInfo.brCode').setValue(data.brCode);
    this.branchCancelForm.get('bankInfo.glNo').setValue(data.glNo);
    this.branchCancelForm.get('bankInfo.curCode').setValue(data.curCode);
    this.branchCancelForm
      .get('transInfo.recievedBrCode')
      .setValue(data.recievedBrCode);
    this.branchCancelForm.get('transInfo.amount').setValue(data.amount);
    this.branchCancelForm.get('transInfo.refNo').setValue(data.refNo);
    this.branchCancelForm
      .get('transInfo.refDate')
      .setValue(moment(data.refDate).format('DD/MM/YYYY'));
    this.branchCancelForm
      .get('transInfo.transferAppDate')
      .setValue(
        data.transferAppDate ? moment(data.transferAppDate).toDate() : ''
      );
    this.branchCancelForm
      .get('transInfo.transferOprNo')
      .setValue(data.transferOprNo);
    this.branchCancelForm.get('transInfo.notes').setValue(data.notes);
    this.branchCancelForm.updateValueAndValidity();
  }

  closeDialog() {
    this.dialogref.close({ cancel: true, confirm: false });
  }
}
