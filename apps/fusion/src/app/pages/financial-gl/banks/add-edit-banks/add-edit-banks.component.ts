import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import {
  FormArray,
  FormControl,
  FormGroup,
  UntypedFormArray,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { BanksModel } from '@microSharedLib/core/models/interfaace/Entity/BankModel.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { BanksService } from '@microSharedLib/services/banks.service';
import { FinanceService } from '@microSharedLib/services/finance.service';
import {
  basicUiControlsModel,
  basicUiLookupModel,
  basicUiFunctionModel,
  controlTypeEnum,
} from '@microSharedLib/shared/UI-Components/basic-ui-component/basic-ui.model';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { lastValueFrom } from 'rxjs';

@Component({
    selector: 'micro-finance-add-edit-banks',
    templateUrl: './add-edit-banks.component.html',
    styleUrls: ['./add-edit-banks.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class AddEditBanksComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'INSERT';
  editObject: any = {};
  banksForm!: FormGroup;
  userSession!: LoginResponseModel;
  branchesList = [];
  glNumberList = [];
  currenciesList = [];
  activeIndex: number = 0;
  controlsForTab1: basicUiControlsModel[];
  lookuparraylist: basicUiLookupModel = {};
  functionsObj: basicUiFunctionModel = {};
  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private financeService: FinanceService,
    private banksService: BanksService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.BANKS-PAGE.MESSAGES.';
  }

  ngOnInit() {
    this.getAllLookups();
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.createBankForm();
    this.getParamsOnStart();
    this.populateSecuritizationAccountsTab();
  }

  onActiveIndexChange(e: any) {
    this.activeIndex = e;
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

  async getParamsOnStart() {
    this.getActivatedRoute()
      .params.pipe(untilDestroyed(this))
      .subscribe(async (data) => {
        if (data && data['id']) {
          let bankData = (await lastValueFrom(this.banksService.getOneBank(data['id'])))
            ?.result;
          let accountsData = (
            await lastValueFrom(this.banksService.getOneAccount(data['id']))
          )?.result;
          this.populateBasicData(bankData);
          this.populateAccountsData(accountsData);
          if (data['mode']) {
            this.isEditMode = 'VIEW';
            this.banksForm.disable({ emitEvent: true });
          } else {
            this.isEditMode = 'UPDATE';
          }
        } else {
          this.isEditMode = 'INSERT';
        }
      });
  }

  populateBasicData(bankData: any) {
    if (bankData) {
      this.banksForm.patchValue(bankData);

      this.getContactsArray().removeAt(0);
      bankData.glBankContactsEntityList.forEach((ele: any) => {
        this.getContactsArray().push(
          this.getFormBuilder.group({
            bankNo: [ele.bankNo],
            seq: [{ value: ele.seq, disabled: true }],
            name: [
              ele.name,
              [Validators.required, CustomValidation.isEnglishArabicAlpha],
            ],
            mobile: [
              ele.mobile,
              [Validators.required,CustomValidation.isnumeric, CustomValidation.startWith01Validator],
            ],
            tele: [ele.tele],
            ext: [ele.ext],
            email: [ele.email, [CustomValidation.isEmail]],
            notes: [ele.notes],
          })
        );
      });
    }
  }

  populateAccountsData(accountsData: any) {
    if (accountsData) {
      this.getSubEntityArray().removeAt(0);
      accountsData.accounts.forEach((ele: any) => {
        this.getSubEntityArray().push(
          this.getFormBuilder.group({
            brCode: [ele.brCode],
            glNo: [ele.glNo],
            subGl: [ele.subGl],
            curCode: [ele.curCode],
            bal: [{ value: ele.bal, disabled: true }],
            balle: [ele.balle],
            openBal: [ele.openBal],
            openDate: [ele.openDate],
            lastActionDate: [ele.lastActionDate],
          })
        );
      });
    }

    this.banksForm.get('glSubEntityList').patchValue(accountsData);
  }

  getAllLookups() {
    //branches
    this.getBankGlNumberListWithZero();
    this.getBankGlNumberListWithSeven();
    this.lookupService
      .getAllbranches()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.branchesList = data.result;
      });
    //branches

    //gl number list
    this.banksService
      .getBankGlNumberList()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.glNumberList = data.result;
      });
    //gl number list

    //currency
    this.lookupService
      .getAllCurrency()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.currenciesList = data.result;
      });
    //currency
  }

  createBankForm() {
    this.banksForm = this.getFormBuilder.group({
      domainsUserData: this.getFormBuilder.group({
        catId: ['BANK'],
        codeId: [{ value: null, disabled: true }],
        nameAr: [
          null,
          [
            Validators.required,
            CustomValidation.isArabicOnly,
            CustomValidation.startWithSpace,
          ],
        ],
        nameEn: [
          null,
          [
            Validators.required,
            CustomValidation.isEnglishOnly,
            CustomValidation.startWithSpace,
          ],
        ],
        notes: [null],
        mcCode: [null],
      }),
      glBankParameters: this.getFormBuilder.group({
        outstadingGlno: [null],
        duesGlno: [null],
        intDuesGlno: [null],
        revGlno: [null],
      }),
      glBankContactsEntityList: this.getFormBuilder.array([
        this.getFormBuilder.group({
          bankNo: [null],
          seq: [{ value: null, disabled: true }],
          name: [null, [Validators.required, CustomValidation.isEnglishArabicAlpha]],
          mobile: [
            '',
            [Validators.required,CustomValidation.isnumeric, CustomValidation.startWith01Validator],
          ],
          tele: [null],
          ext: [null],
          email: [null, [CustomValidation.isEmail]],
          notes: [null],
        }),
      ]),
      glSubEntityList: this.getFormBuilder.group({
        bankNo: [null],
        accounts: this.getFormBuilder.array([
          this.getFormBuilder.group({
            brCode: [null, [Validators.required]],
            glNo: [null],
            subGl: [null],
            curCode: [null, [Validators.required]],
            bal: [{ value: null, disabled: true }],
            balle: [null],
            openBal: [null],
            openDate: [null],
            lastActionDate: [null],
          }),
        ]),
      }),
    });
  }

  getDomainsUserDataFormGroup() {
    return this.banksForm.get('domainsUserData') as UntypedFormGroup;
  }

  closeDialog() {
    this.getRouter().navigate(['/financial/banks']);
  }

  bankContactArrayItem(data?: any) {
    if (data) {
      return this.getFormBuilder.group({
        bankNo: [data.bankNo],
        seq: [data.seq],
        name: [data.name],
        mobile: [
          data.mobile,
          [Validators.required,CustomValidation.isnumeric, CustomValidation.startWith01Validator],
        ],
        tele: [data.tele],
        ext: [data.ext],
        email: [data.email, [CustomValidation.isEmail]],
        notes: [data.notes],
      });
    } else {
      return this.getFormBuilder.group({
        bankNo: [null],
        seq: [null],
        name: [null],
        mobile: [
          null,
          [Validators.required,CustomValidation.isnumeric, CustomValidation.startWith01Validator],
        ],
        tele: [null],
        ext: [null],
        email: [null, [CustomValidation.isEmail]],
        notes: [null],
      });
    }
  }

  getContactsArray() {
    return this.banksForm.get('glBankContactsEntityList') as UntypedFormArray;
  }

  addBankContactDataArrayItem() {
    this.getContactsArray().push(this.bankContactArrayItem());
  }

  removeContactDataArrayItem(idx: number) {
    this.getContactsArray().removeAt(idx);
  }

  subEntityArrayItem(data?: any) {
    if (data) {
      return this.getFormBuilder.group({
        brCode: [data.brCode],
        glNo: [data.glNo],
        subGl: [data.subGl],
        curCode: [data.curCode],
        bal: [data.bal],
        balle: [data.balle],
        openBal: [data.openBal],
        openDate: [data.openDate],
        lastActionDate: [data.lastActionDate],
      });
    } else {
      return this.getFormBuilder.group({
        brCode: [null],
        glNo: [null],
        subGl: [null],
        curCode: [null],
        bal: [{ value: null, disabled: true }],
        balle: [null],
        openBal: [null],
        openDate: [null],
        lastActionDate: [null],
      });
    }
  }

  getSubEntityFormGroup() {
    return this.banksForm.get('glSubEntityList') as UntypedFormGroup;
  }

  getSubEntityArray() {
    return this.banksForm.get('glSubEntityList').get('accounts') as UntypedFormArray;
  }

  addSubEntityArrayItem() {
    this.getSubEntityArray().push(this.subEntityArrayItem());
  }

  removeSubEntityArrayItem(idx: number) {
    this.getSubEntityArray().removeAt(idx);
  }

  save() {
    console.log(this.banksForm.value);
    console.log(this.banksForm.get('glBankContactsEntityList').status);
    if (
      this.banksForm.get('domainsUserData').invalid ||
      this.banksForm.get('glBankContactsEntityList').invalid
    ) {
      this.banksForm.get('domainsUserData').markAllAsTouched();
      this.banksForm.get('glBankContactsEntityList').markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae Fill Required Fields');
    } else {
      if (this.activeIndex == 0) {
        const bankData = this.banksForm.getRawValue();
        delete bankData.glSubEntityList;

        this.banksService
          .createBank(bankData)
          .pipe(untilDestroyed(this))
          .subscribe((data) => {
            this.getAlertToaster().showToastSuccess('', 'New Bank Created Successfully');
            this.closeDialog();
          });
      } else if (this.activeIndex == 1) {
        const accountData = this.banksForm.get('glSubEntityList').value;

        this.banksService
          .createBankAccount(accountData)
          .pipe(untilDestroyed(this))
          .subscribe((data) => {
            this.getAlertToaster().showToastSuccess(
              '',
              'New Account Created Successfully'
            );
            this.closeDialog();
          });
      }
    }
  }
  getBankGlNumberListWithSeven() {
    this.banksService
      .getBankGlNumberListWithGlKind(7)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.lookuparraylist['glKinds'] = data.result;
      });
  }
  getBankGlNumberListWithZero() {
    this.banksService
      .getBankGlNumberListWithGlKind(0)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.lookuparraylist['glKindsRev'] = data.result;
      });
  }
  update() {
    if (this.banksForm.invalid) {
      this.banksForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      if (this.activeIndex == 0) {
        const bankData = this.banksForm.getRawValue();
        delete bankData.glSubEntityList;
        bankData.glBankParameters.bankno = Number(bankData.domainsUserData.codeId);
        this.banksService
          .updateBank(bankData)
          .pipe(untilDestroyed(this))
          .subscribe((data) => {
            this.getAlertToaster().showToastSuccess('', 'Bank Updated Successfully');
            this.closeDialog();
          });
      } else if (this.activeIndex == 1) {
        const accountData = this.banksForm.get('glSubEntityList').getRawValue();
        this.banksService
          .updateBankAccount(accountData)
          .pipe(untilDestroyed(this))
          .subscribe((data) => {
            this.getAlertToaster().showToastSuccess('', 'Account Updated Successfully');
            this.closeDialog();
          });
      }
    }
  }

  populateSecuritizationAccountsTab() {
    this.controlsForTab1 = [
      {
        id: 'outstadingGlno',
        translationKey: 'OUTSTANDING-GLNO-ITEM',
        formControlName: 'outstadingGlno',
        dataType: 'text',
        controlType: controlTypeEnum.DropDown,
        validationErrorList: ['required'],
        styleWidth: '4',
        optionList: 'glKinds',
        optionValue: 'glNo',
      },
      {
        id: 'duesGlno',
        translationKey: 'DUES-GLNO-ITEM',
        formControlName: 'duesGlno',
        dataType: 'text',
        controlType: controlTypeEnum.DropDown,
        validationErrorList: ['required'],
        styleWidth: '4',
        optionList: 'glKinds',
        optionValue: 'glNo',
      },
      {
        id: 'intDuesGlno',
        translationKey: 'INTDUES-GLNO-ITEM',
        formControlName: 'intDuesGlno',
        dataType: 'number',
        controlType: controlTypeEnum.DropDown,
        validationErrorList: ['required'],
        styleWidth: '4',
        optionList: 'glKinds',
        optionValue: 'glNo',
      },
      {
        id: 'revGlno',
        translationKey: 'REV-GLNO-ITEM',
        formControlName: 'revGlno',
        dataType: 'number',
        controlType: controlTypeEnum.DropDown,
        validationErrorList: ['required'],
        styleWidth: '4',
        optionList: 'glKindsRev',
        optionValue: 'glNo',
      },
    ];
  }
}
