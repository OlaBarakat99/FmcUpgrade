import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { FinanceService } from '@microSharedLib/services/finance.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';

@Component({
    selector: 'micro-finance-teller-perms',
    templateUrl: './teller-perms.component.html',
    styleUrls: ['./teller-perms.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class TellerPermsComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'INSERT';
  editObject: any = {};
  tellerPermForm!: FormGroup;
  userSession!: LoginResponseModel;
  brName: string;
  usrName: string;
  boxName: string;
  yesNoLookup = [
    { nameAr: 'نعم', nameEn: 'Yes', code: 'Y' },
    { nameAr: 'لا', nameEn: 'No', code: 'N' },
  ];
  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private financeService: FinanceService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.TELLER-PERMISSIONS-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.createTellerPermForm();
    this.getAppLanguage();
    this.getParamsOnStart();
    this.getScreenPermissionOnStart();
  }

  createTellerPermForm() {
    this.tellerPermForm = this.getFormBuilder.group({
      brCode: [{ value: null, disabled: true }, []],
      usrNo: [{ value: null, disabled: true }, []],
      disbursementRole: [{ value: null, disabled: false }, []],
      earlyPayRole: [{ value: null, disabled: false }, []],
      maxPayAmt: [{ value: null, disabled: false }, []],
      allBranchesUpdate: [{ value: 'N', disabled: false }, []],
    });
  }

  closeDialog() {
    this.getRouter().navigate(['/financial/gl-cash']);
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
      .queryParams.pipe(untilDestroyed(this))
      .subscribe(async (data: any) => {
        this.tellerPermForm.patchValue(data);
        console.log(data);
        // this.tellerPermForm.controls['brCode'].patchValue(+data.brCode);
        // this.tellerPermForm.controls['usrNo'].patchValue(+data.usrNo);
        (this.boxName = data.boxName),
          (this.usrName =
            this.currentLanguage === 'ar' ? data.usrNameAr : data.usrNameEn);
        this.brName = this.currentLanguage === 'ar' ? data.brNameAr : data.brNameEn;
      });
  }

  save() {
    if (this.tellerPermForm.invalid) {
      this.tellerPermForm.markAllAsTouched();

      this.getAlertToaster().showToastWarn('', 'Pleae Fill Required Fields');
    } else {
      const transferUsrData = this.tellerPermForm.getRawValue();
      console.log(transferUsrData);
      this.financeService
        .updateTellersRoles(transferUsrData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.status == FusionHttpStatus.STATUS_EXCEPTION) {
            this.getAlertToaster().showToastError('', data.messages[0]);
          } else if (data.result.P_ERR_CODE > 0) {
            this.getAlertToaster().showToastError('', data.result.P_ERR_MSG);
          } else if (data.status == FusionHttpStatus.STATUS_SUCCESS) {
            this.getAlertToaster().showToastSuccess('', 'Created Successfully');
            this.closeDialog();
          }
        });
    }
  }
}
