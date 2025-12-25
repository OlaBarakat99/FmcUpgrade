import { Component, Injector, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormGroup, UntypedFormArray, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { IncentiveService } from '@microSharedLib/services/incentive.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import {
  DialogService,
  DynamicDialogConfig,
  DynamicDialogRef,
} from 'primeng/dynamicdialog';
import { Menu } from 'primeng/menu';
import { forkJoin, lastValueFrom } from 'rxjs';

@Component({
    selector: 'micro-finance-generic-dialog',
    templateUrl: './generic-dialog.component.html',
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class GenericMangersDialogComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  formInstance: FormGroup;
  userSession!: LoginResponseModel;
  renewList: any;
  hireMonthList: any;
  experiencesMonthsList: any;
  selectedItem: any;
  riskRateList: any;
  portofolioPayRateList: any;
  portofolioNoActiveServicesList: any;

  constructor(
    injector: Injector,
    private incentiveService: IncentiveService,
    private dialogConfig: DynamicDialogConfig,
    private dialogRef: DynamicDialogRef,
    private lookupService: ApplicationLookupsService
  ) {
    super(injector);
    this.messageTranslationPrefix =
      'PAGES.INCENTIVE-WORKERS-AND-MANGERS-MODAL-PAGE.MESSAGES.';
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

  ngOnInit(): void {
    this.getAppLanguage();

    this.formInstance = this.dialogConfig.data.formInstance;
    console.log(this.currentLanguage);
    this.getAllLookups();
    this.getParamsOnStart(this.dialogConfig.data.values);
  }

  getAllLookups() {
    forkJoin([
      this.lookupService.getDomainSystemLoanStatus(),
      this.incentiveService.getLookupIncentiveByCatId('HIRE_MONTH'),
      this.incentiveService.getLookupIncentiveByCatId('EXPERIENCE_MONTHS'),
      this.incentiveService.getLookupIncentiveByCatId('RISK_RATE'),
      this.incentiveService.getLookupIncentiveByCatId('PAY_RATE'),
      this.incentiveService.getLookupIncentiveByCatId('COUNTS'),
    ])
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.renewList = data[0].result;
        this.hireMonthList = data[1].result;
        this.experiencesMonthsList = data[2].result;
        this.riskRateList = data[3].result;
        this.portofolioPayRateList = data[4].result;
        this.portofolioNoActiveServicesList = data[5].result;
      });
  }

  getParamsOnStart(data: any) {}

  closeDialog() {
    this.dialogRef.close({ cancel: true, confirm: false });
  }

  save() {
    this.dialogRef.close({ cancel: false, confirm: true });
  }
}
