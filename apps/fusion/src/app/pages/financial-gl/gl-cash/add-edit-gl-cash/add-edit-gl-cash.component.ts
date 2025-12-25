import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { GlCashModel } from '@microSharedLib/core/models/interfaace/Entity/GlCashModel.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { AuthService } from '@microSharedLib/services/auth.service';
import { FinanceService } from '@microSharedLib/services/finance.service';
import { UpdateUserDataService } from '@microSharedLib/services/update-user-data.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { forkJoin, lastValueFrom } from 'rxjs';

@Component({
    selector: 'micro-finance-add-edit-gl-cash',
    templateUrl: './add-edit-gl-cash.component.html',
    styleUrls: ['./add-edit-gl-cash.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class AddEditGlCashComponent extends FusionBase implements OnInit {
  glCashLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'INSERT';
  editObject: any = {};
  glCashForm!: FormGroup;
  userSession!: LoginResponseModel;
  intCalcTypeList = [];
  intVarList = [];
  glNumberList = [];
  SubglList = [];
  usertransToList: any[] = [];
  parentList = [];
  glBoxTypesList = [];
  userRoles: string[];
  branchList: any[] = [];
  currencyList: any[] = [];
  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private updateUserDataService: UpdateUserDataService,
    private authService: AuthService,
    private financeService: FinanceService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.GL-CASH-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    const screenRoles = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TREE as string
    );
    this.userRoles = screenRoles.screenRoles[0].SYSTEM_FINANCIAL_CONFIG_GLCASH_ITEM;
    this.createInterestsForm();
    this.getAllLookups();
    this.getAppLanguage();
    this.getParamsOnStart();
    this.getScreenPermissionOnStart();

    this.glCashForm.get('glNo').valueChanges.subscribe((data) => {
      if (data)
        this.financeService.getSubGlNumber(data).subscribe((result) => {
          this.SubglList = result.result;
        });
    });
    this.glCashForm.get('brCode').valueChanges.subscribe((x) => {
      this.updateUserDataService
        .getAllUsers(this.glCashForm.get('brCode')?.value)
        .subscribe((data) => {
          this.parentList = data.result;
        });
    });
    this.getBoxTypeState();
  }
  getBoxTypeState() {
    let boxType = null;
    if (this.userRoles.includes(FusionScreenRoles.MAIN_CASH)) {
      this.glCashForm.controls['boxType'].patchValue('M');
      this.glCashForm.controls['boxType'].disable();
    } else if (this.userRoles.includes(FusionScreenRoles.TELLERS_CASH)) {
      this.glCashForm.controls['boxType'].patchValue('S');
      this.glCashForm.controls['boxType'].disable();
    } else {
      this.glCashForm.controls['boxType'].reset();
      this.glCashForm.controls['boxType'].enable();
    }
  }

  createInterestsForm() {
    this.glCashForm = this.getFormBuilder.group({
      brCode: [null, [Validators.required]],
      curCode: [null, [Validators.required]],
      glNo: [null, [Validators.required]],
      subGl: [null, []],
      balance: [null, []],
      boxName: [null, []],
      boxType: [null, [Validators.required]],
      usrNo: [null, [Validators.required]],
      disbursementRole: ['Y'],
      earlyPayRole: ['Y'],
      maxPayAmt: [500],
    });
  }
  // this.banksForm = this.getFormBuilder.group({
  //     domainsUserData: this.getFormBuilder.group({
  //       catId: ["BANK"],
  //       codeId: [null],
  //       nameAr: [null, [Validators.required]],
  //       nameEn: [null],
  //       notes: [null],
  //       mcCode: [null],
  //     }),

  getAllLookups() {
    forkJoin([
      this.lookupService.getAllbranches(),
      this.lookupService.getAllCurrency(),
      this.financeService.getGlBoxesTypes(),
      this.financeService.getGlNumber(),
      this.lookupService.getDomainSystemInterestCalculationTypes(),
      this.lookupService.getDomainSystemInterestVariable(),
    ])
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.branchList = data[0].result;
        this.currencyList = data[1].result;
        this.glBoxTypesList = data[2].result;
        this.glNumberList = data[3].result;
        this.intCalcTypeList = data[4].result;
        this.intVarList = data[5].result;
      });

    this.glCashForm.get('balance').disable();
  }

  closeDialog() {
    this.getRouter().navigate(['/financial/gl-cash']);
  }

  getAppLanguage(): void {
    this.glCashLanguage = this.getFusionHelper().getActiveLanguage(
      LocalStorageKeys.APP_LANG
    );
    this.getTranslation()
      .onLangChange.pipe(untilDestroyed(this))
      .subscribe((lang) => {
        this.glCashLanguage = lang?.lang;
      });
  }

  async getParamsOnStart() {
    this.getActivatedRoute()
      .params.pipe(untilDestroyed(this))
      .subscribe(async (data) => {
        if (data && data['id']) {
          let allData = (
            await lastValueFrom(this.financeService.getOneGlCash(data['id']))
          )?.result;
          let glCashData = allData;
          this.populateBasicData(glCashData[0]);
          if (data['mode']) {
            this.isEditMode = 'VIEW';
            this.glCashForm.disable({ emitEvent: true });
          } else {
            this.isEditMode = 'UPDATE';
          }
        } else {
          this.isEditMode = 'INSERT';
        }
      });
  }

  populateBasicData(userData: any) {
    let data: GlCashModel = userData;
    this.glCashForm.patchValue(data);
  }

  save() {
    if (this.glCashForm.invalid) {
      // const safeData: any = this.glCashForm.getRawValue();
      // delete safeData.brName;
      // delete safeData.transferUsrName;
      this.glCashForm.markAllAsTouched();

      this.getAlertToaster().showToastWarn('', 'Pleae Fill Required Fields');
    } else {
      const interestData = this.glCashForm.getRawValue();
      delete interestData.intCode;

      this.financeService
        .createGlCash(interestData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.status == FusionHttpStatus.STATUS_EXCEPTION) {
            this.getAlertToaster().showToastError('', data.messages[0]);
          } else if (data.result.P_ERR_CODE > 0) {
            this.getAlertToaster().showToastError('', data.result.P_ERR_MSG);
          } else if (data.status == FusionHttpStatus.STATUS_SUCCESS) {
            this.closeDialog();
          }
        });
    }
  }

  // update() {
  //   if (this.glCashForm.invalid) {
  //     this.glCashForm.markAllAsTouched();
  //     this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
  //   } else {
  //     // const safeData: any = this.glCashForm.getRawValue();
  //     // delete safeData.brName;
  //     // delete safeData.transferUsrName;
  //     const interestData = this.glCashForm.getRawValue();

  //     this.financeService
  //       .updateGlCash(interestData)
  //       .pipe(untilDestroyed(this))
  //       .subscribe((data) => {
  //         this.getAlertToaster().showToastSuccess('', 'GlCash Updated Succefully');
  //         this.closeDialog();
  //       });
  //   }
  // }
}
