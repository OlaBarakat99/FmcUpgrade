import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import {
  FormGroup,
  Validators,
} from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { FinanceService } from '@microSharedLib/services/finance.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';

@Component({
    selector: 'micro-finance-transfer-usr-to-br',
    templateUrl: './transfer-usr-to-br.component.html',
    styleUrls: ['./transfer-usr-to-br.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class transferUsrToBrComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'INSERT';
  editObject: any = {};
  transferUsrForm!: FormGroup;
  userSession!: LoginResponseModel;
  branchList: any[] = [];
  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private financeService: FinanceService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.TRANSFER-USR-TO-BR-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.createTransferUsrForm();
    this.getAppLanguage();
    this.getParamsOnStart();
    this.getScreenPermissionOnStart();
    this.getAllLookups();    
  }

  createTransferUsrForm() {
    this.transferUsrForm = this.getFormBuilder.group({
      oldBrCode:[{value:null,disabled:true}],
      brCode: [null, [Validators.required]],
      usrNo:[null,[Validators.required]],
      usrName:[{value:null,disabled:true},[]],
    });
  } 

  getAllLookups() {
    this.lookupService.getAllbranches().pipe(untilDestroyed(this))
    .subscribe((data) => {
      this.branchList = data.result;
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
    this.getActivatedRoute().queryParams.pipe(untilDestroyed(this)).subscribe(async (data:any)=>{
    this.transferUsrForm.controls['usrName'].patchValue(this.currentLanguage ==='ar'?data.usrNameAr:data.usrNameEn);
    this.transferUsrForm.controls['usrNo'].patchValue(+data.usrNo);
    this.transferUsrForm.controls['oldBrCode'].patchValue(+data.oldBrCode);
    })
  }

  save() {
    if (this.transferUsrForm.invalid) {
      this.transferUsrForm.markAllAsTouched();

      this.getAlertToaster().showToastWarn('', 'Pleae Fill Required Fields');
    } else {
      const transferUsrData = this.transferUsrForm.getRawValue();
      delete transferUsrData.oldBrCode;
      delete transferUsrData.usrName;

      this.financeService
        .tellerChangeBranch(transferUsrData)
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
}
