import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import {
  FormGroup,
  Validators,
} from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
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
    this.createInterestsForm();
    this.getAppLanguage();
    this.getParamsOnStart();
    this.getScreenPermissionOnStart();
    this.getAllLookups();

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
  }

  createInterestsForm() {
    this.glCashForm = this.getFormBuilder.group({
     
      brCode: [null, [Validators.required]],
      curCode: [null, [Validators.required]],
      glNo: [null, []],
      subGl: [null, []],
      balance: [null, []],
      boxName: [null, []],
      boxType: [null, [Validators.required]],
      usrNo: [null, [Validators.required]], 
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
    this.lookupService.getDomainSystemInterestCalculationTypes().subscribe((data) => {
      this.intCalcTypeList = data.result;
    });

    this.lookupService.getDomainSystemInterestVariable().subscribe((data) => {
      this.intVarList = data.result;
    });
    this.financeService.getGlBoxesTypes().subscribe((data) => {
      this.glBoxTypesList = data.result;
    });
    this.financeService.getGlNumber().subscribe((data: any) => {
      this.glNumberList = data.result;
    });
    forkJoin([this.lookupService.getAllbranches(), this.lookupService.getAllCurrency()])
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.branchList = data[0].result;
        this.currencyList = data[1].result;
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
          console.log(data['mode'])

          let glCashData = allData;
          this.populateBasicData(glCashData[0]);
          if (data['mode']) {
            console.log(data['mode'])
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
          } else if(data.status == FusionHttpStatus.STATUS_SUCCESS) {
            this.getAlertToaster().showToastSuccess('', 'Created Successfully');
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
