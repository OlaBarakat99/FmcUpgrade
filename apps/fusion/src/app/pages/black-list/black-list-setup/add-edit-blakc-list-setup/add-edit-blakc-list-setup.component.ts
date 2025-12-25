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
import { PortfolioService } from '@microSharedLib/services/portfolio.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { lastValueFrom } from 'rxjs';

@Component({
    selector: 'micro-finance-add-edit-blakc-list-setup',
    templateUrl: './add-edit-blakc-list-setup.component.html',
    styleUrls: ['./add-edit-blakc-list-setup.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class AddEditBlakcListSetupComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'INSERT';
  editObject: any = {};
  blackListSetupForm!: FormGroup;
  userSession!: LoginResponseModel;
  prodType: any;
  loanType: any;

  constructor(injector: Injector, private portfolioService: PortfolioService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.BLACK-LIST-SETUP-PAGE.MESSAGES.';
  }

  ngOnInit(): void {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.getParamsOnStart();
    this.createBlackListSetupForm();
    this.fromToValidationFunctions();
  }
  fromToValidationFunctions() {
    this.rejectedSrvValidation();
    this.lateSepValidation();
    this.dayValidation();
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
        if (data && data['prodType'] && data['loanType']) {
          this.prodType = data['prodType'];
          this.loanType = data['loanType'];
          let allData = (
            await lastValueFrom(
              this.portfolioService.getAllProducts(data['prodType'], data['loanType'])
            )
          )?.result;
          let blackListSetupData = allData;
          this.populateBasicData(blackListSetupData);
          if (data['mode']) {
            this.isEditMode = 'VIEW';
            this.blackListSetupForm.disable();
          } else {
            this.isEditMode = 'UPDATE';
          }
        } else {
          this.isEditMode = 'INSERT';
        }
      });
  }

  populateBasicData(blackListSetupData: any) {
    if (blackListSetupData) {
      this.blackListSetupForm.patchValue(blackListSetupData);
    }
  }

  createBlackListSetupForm() {
    this.blackListSetupForm = this.getFormBuilder.group({
      fromDay: [null, [Validators.required]],
      toDay: [null, [Validators.required]],
      lateSepFromDay: [null, [Validators.required]],
      lateSepToDay: [null, [Validators.required]],
      loanType: [this.loanType, [Validators.required]],
      prodType: [this.prodType, [Validators.required]],
      rejectedSrvFrom: [null, [Validators.required]],
      rejectedSrvTo: [null, [Validators.required]],
    });
  }
  dayValidation() {
    const controlFrom = this.blackListSetupForm.get('fromDay') as FormControl;
    const controlTo = this.blackListSetupForm.get('toDay') as FormControl;
    controlTo.valueChanges
      .pipe(untilDestroyed(this))
      .subscribe((res) => this.fromToValueValidation(controlFrom, controlTo));
    controlFrom.valueChanges
      .pipe(untilDestroyed(this))
      .subscribe((res) => this.fromToValueValidation(controlFrom, controlTo));
  }
  lateSepValidation() {
    const controlFrom = this.blackListSetupForm.get('lateSepFromDay') as FormControl;
    const controlTo = this.blackListSetupForm.get('lateSepToDay') as FormControl;
    controlTo.valueChanges
      .pipe(untilDestroyed(this))
      .subscribe((res) => this.fromToValueValidation(controlFrom, controlTo));
    controlFrom.valueChanges
      .pipe(untilDestroyed(this))
      .subscribe((res) => this.fromToValueValidation(controlFrom, controlTo));
  }
  rejectedSrvValidation() {
    const controlFrom = this.blackListSetupForm.get('rejectedSrvFrom') as FormControl;
    const controlTo = this.blackListSetupForm.get('rejectedSrvTo') as FormControl;
    controlTo.valueChanges
      .pipe(untilDestroyed(this))
      .subscribe((res) => this.fromToValueValidation(controlFrom, controlTo));
    controlFrom.valueChanges
      .pipe(untilDestroyed(this))
      .subscribe((res) => this.fromToValueValidation(controlFrom, controlTo));
  }
  closeDialog() {
    this.getRouter().navigate(['/black-list/black-list-setup']);
  }

  update() {
    if (this.blackListSetupForm.invalid) {
      this.blackListSetupForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const blackListData = this.blackListSetupForm.getRawValue();
      this.portfolioService
        .updateBlackListSetup(blackListData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.closeDialog();
        });
    }
  }
}
