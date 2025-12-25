import { Component, Injector, OnInit } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { interval, takeWhile } from 'rxjs';
import { EndOfDayService } from '@microSharedLib/services/end-of-day.service';
import { AuthService } from '@microSharedLib/services/auth.service';
import { FormGroup, Validators, UntypedFormArray, FormControl } from '@angular/forms';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { FinanceService } from '@microSharedLib/services/finance.service';

@Component({
    selector: 'micro-finance-tellers-cash-count-item',
    templateUrl: './tellers-cash-count-item.component.html',
    styleUrls: ['./tellers-cash-count-item.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class TellersCashCountItemComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' = 'INSERT';
  editObject: any = {};
  tellersCashCountForm!: FormGroup;
  userSession!: LoginResponseModel;
  expensesList: any[];
  balance: number;
  newBalance: number;
  controlsForTab1: any;
  controlsForTab2: any;
  controlsForTab3: any;
  cashCountItems: any;
  lookupsList = {
    branchsList: ([] = []),
    glBoxTypesList: ([] = []),
  };
  cashCountObj = {
    pounds200value: 0,
    pounds100value: 0,
    pounds50value: 0,
    pounds20value: 0,
    pounds10value: 0,
    pounds5value: 0,
    poundsCoins: 0,
  };
  constructor(
    injector: Injector,
    private endOfDayService: EndOfDayService,
    private lookupService: ApplicationLookupsService,
    private financeService: FinanceService
  ) {
    super(injector);

    this.messageTranslationPrefix = 'PAGES.TELLERS-CASH-COUNT-ITEM-PAGE.MESSAGES.';
  }

  ngOnInit(): void {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.createTellersCashCountForm();
    this.controlsPopulate();
    this.getAppLanguage();
    // this.getParamsOnStart();
    this.getAllCashBoxById();
    this.valueChangeSubs();
    this.getAllLookups();
  }
  valueChangeSubs() {
    this.tellersCashCountForm.controls['pounds200'].valueChanges
      .pipe(untilDestroyed(this))
      .subscribe((res) => this.getNewBalance('pounds200value', 'pounds200', 200));
    this.tellersCashCountForm.controls['pounds100'].valueChanges
      .pipe(untilDestroyed(this))
      .subscribe((res) => this.getNewBalance('pounds100value', 'pounds100', 100));
    this.tellersCashCountForm.controls['pounds50'].valueChanges
      .pipe(untilDestroyed(this))
      .subscribe((res) => this.getNewBalance('pounds50value', 'pounds50', 50));
    this.tellersCashCountForm.controls['pounds20'].valueChanges
      .pipe(untilDestroyed(this))
      .subscribe((res) => this.getNewBalance('pounds20value', 'pounds20', 20));
    this.tellersCashCountForm.controls['pounds10'].valueChanges
      .pipe(untilDestroyed(this))
      .subscribe((res) => this.getNewBalance('pounds10value', 'pounds10', 10));
    this.tellersCashCountForm.controls['pounds5'].valueChanges
      .pipe(untilDestroyed(this))
      .subscribe((res) => this.getNewBalance('pounds5value', 'pounds5', 5));
    this.tellersCashCountForm.controls['poundsCoins'].valueChanges
      .pipe(untilDestroyed(this))
      .subscribe((res) => {
        this.cashCountObj.poundsCoins = res;
        this.calcTotalCash();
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
  getAllCashBoxById() {
    this.endOfDayService
      .getAllCashBoxByusernoAndBrcode(this.userSession.usrno, this.userSession.brCode)
      .pipe(untilDestroyed(this))
      .subscribe((res) => {
        console.log(res.result[0]);
        const name =
          this.currentLanguage === 'ar'
            ? String(res.result[0].usrNameAr)
            : res.result[0].usrNameEn;
        console.log(this.tellersCashCountForm.getRawValue(), name);

        this.tellersCashCountForm.patchValue(res.result[0]);
        this.tellersCashCountForm.controls['usrName'].patchValue(name);
        console.log(this.tellersCashCountForm.getRawValue(), name);
      });
  }
  calcTotalCash() {
    const total = Object.values(this.cashCountObj).reduce((sum, value) => sum + value, 0);
    this.tellersCashCountForm.controls['totalAmount'].patchValue(total);
    this.calcDifferentAmount();
  }
  calcDifferentAmount() {
    const total =
      this.tellersCashCountForm.controls['balance'].value -
      this.tellersCashCountForm.controls['totalAmount'].value;
    this.tellersCashCountForm.controls['differentAmount'].patchValue(total);
  }
  getNewBalance(att: string, formControl: string, value: number) {
    const total = this.tellersCashCountForm.controls[formControl].value * value;
    this.cashCountObj[att] = total;
    this.calcTotalCash();
  }

  createTellersCashCountForm() {
    this.tellersCashCountForm = this.getFormBuilder.group({
      brCode: [{ value: null, disabled: true }, [Validators.required]],
      boxType: [{ value: null, disabled: true }, [Validators.required]],
      usrNo: [{ value: null, disabled: true }, [Validators.required]],
      usrName: [{ value: null, disabled: true }, []],
      balance: [{ value: null, disabled: true }, []],
      glNo: [null, [Validators.required]],
      subGl: [null, []],
      curCode: [null, [Validators.required]],
      countDate: [this.userSession.appDate, [Validators.required]],
      pounds200: [null, []],
      pounds100: [null, []],
      pounds50: [null, []],
      pounds20: [null, []],
      pounds10: [null, []],
      pounds5: [null, []],
      pounds1: [null, []],
      piastres50: [null, []],
      piastres25: [null, []],
      poundsCoins: [null, []],
      totalAmount: [{ value: null, disabled: true }, [Validators.required]],
      differentAmount: [{ value: null, disabled: true }, [Validators.required]],
    });
  }

  closeDialog() {
    this.getRouter().navigate(['/dashboard']);
  }

  save() {
    if (this.tellersCashCountForm.invalid) {
      this.tellersCashCountForm.markAllAsTouched();
      console.log(this.tellersCashCountForm.value);
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const { balance, usrName, glNo, subGl, curCode, ...form } =
        this.tellersCashCountForm.getRawValue();
      form.glno = glNo;
      form.subgl = subGl;
      form.curcode = curCode;
      this.endOfDayService
        .saveBranchCashCount(form)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.getAlertToaster().showToastSuccess(
            '',
            'Cash Count Saved Created Successfully'
          );
          this.closeDialog();
        });
    }
  }
  getAllLookups() {
    this.lookupService.getAllbranches().subscribe((data) => {
      this.lookupsList.branchsList = data.result;
    });
    this.financeService.getGlBoxesTypes().subscribe((data) => {
      this.lookupsList.glBoxTypesList = data.result;
    });
  }
  controlsPopulate() {
    this.controlsForTab1 = [
      {
        id: 'boxType',
        translationKey: 'BRCODE-ITEM',
        formControlName: 'brCode',
        dataType: 'number',
        controlType: 'dropDown',
        optionList: 'branchsList',
        optionValue: 'brcode',
      },
      {
        id: 'boxType',
        translationKey: 'BOX-TYPE-ITEM',
        formControlName: 'boxType',
        dataType: 'text',
        controlType: 'dropDown',
        optionList: 'glBoxTypesList',
        optionValue: 'codeId',
      },
      {
        id: 'usrName',
        translationKey: 'USER-NAME-TEXT',
        formControlName: 'usrName',
        dataType: 'text',
        controlType: 'input',
      },
      {
        id: 'balance',
        translationKey: 'BALANCE-ITEM',
        formControlName: 'balance',
        dataType: 'number',
        controlType: 'input',
      },
    ];

    this.controlsForTab2 = [
      {
        id: 'pounds200',
        translationKey: 'POUNDS-200-ITEM',
        formControlName: 'pounds200',
        dataType: 'number',
      },
      {
        id: 'pounds100',
        translationKey: 'POUNDS-100-ITEM',
        formControlName: 'pounds100',
        dataType: 'number',
      },
      {
        id: 'pounds50',
        translationKey: 'POUNDS-50-ITEM',
        formControlName: 'pounds50',
        dataType: 'number',
      },
      {
        id: 'pounds20',
        translationKey: 'POUNDS-20-ITEM',
        formControlName: 'pounds20',
        dataType: 'number',
      },
      {
        id: 'pounds10',
        translationKey: 'POUNDS-10-ITEM',
        formControlName: 'pounds10',
        dataType: 'number',
      },
      {
        id: 'pounds5',
        translationKey: 'POUNDS-5-ITEM',
        formControlName: 'pounds5',
        dataType: 'number',
      },
      {
        id: 'poundsCoins',
        translationKey: 'POUNDS-COINS-ITEM',
        formControlName: 'poundsCoins',
        dataType: 'number',
      },
    ];
    this.controlsForTab3 = [
      {
        id: 'totalAmount',
        translationKey: 'TOTAL-AMOUNT-ITEM',
        formControlName: 'totalAmount',
        dataType: 'number',
        function: null,
      },
      {
        id: 'differentAmount',
        translationKey: 'DIFFERENT-AMOUNT-ITEM',
        formControlName: 'differentAmount',
        dataType: 'number',
        function: null,
      },
    ];
    this.cashCountItems = [
      {
        id: 'pounds200value',
        translationKey: 'POUNDS-200-VALUE-ITEM',
        formControlName: 'pounds200value',
        dataType: 'number',
      },
      {
        id: 'pounds100value',
        translationKey: 'POUNDS-100-VALUE-ITEM',
        formControlName: 'pounds100value',
        dataType: 'number',
      },
      {
        id: 'pounds50value',
        translationKey: 'POUNDS-50-VALUE-ITEM',
        formControlName: 'pounds50value',
        dataType: 'number',
      },
      {
        id: 'pounds20value',
        translationKey: 'POUNDS-20-VALUE-ITEM',
        formControlName: 'pounds20value',
        dataType: 'number',
      },
      {
        id: 'pounds10value',
        translationKey: 'POUNDS-10-VALUE-ITEM',
        formControlName: 'pounds10value',
        dataType: 'number',
      },
      {
        id: 'pounds5value',
        translationKey: 'POUNDS-5-VALUE-ITEM',
        formControlName: 'pounds5value',
        dataType: 'number',
      },
    ];
  }
}
