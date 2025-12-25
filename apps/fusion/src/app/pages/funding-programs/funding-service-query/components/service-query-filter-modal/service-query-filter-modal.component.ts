import { Component, Injector, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { AuthService } from '@microSharedLib/services/auth.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { forkJoin } from 'rxjs';

@Component({
    selector: 'micro-finance-service-query-filter-modal',
    templateUrl: './service-query-filter-modal.component.html',
    styleUrls: ['./service-query-filter-modal.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class ServiceQueryFilterModalComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  formInstance!: FormGroup;
  fundStatusList: any[] = [];
  fundPersonList: any[] = [];
  fundProductsList: any[] = [];
  fundLoanTypeList: any[] = [];
  stateList: any[] = [];
  branchList: any[] = [];
  offLoadingBatchList: any = [];
  legalList: any[] = [];

  yesNoList = [
    { value: 'Y', nameAr: 'نعم', nameEn: 'YES' },
    { value: 'N', nameAr: 'لا', nameEn: 'NO' },
  ];
  disableBranchesDropDown: boolean = false;

  constructor(
    injector: Injector,
    private dialogRef: DynamicDialogRef,
    private dialogConfig: DynamicDialogConfig,
    private lookupService: ApplicationLookupsService,
    private authService: AuthService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUND-SERVICE-QUERY.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.getLookupOnStart();
    if (this.dialogConfig.data) {
      this.formInstance = this.dialogConfig.data.formInstance;
      if (this.dialogConfig.data.disableBranchesDropDown == true) {
        this.formInstance.get('brcode').setValue(null);
        this.formInstance.get('brcode').disable();
      } else {
        this.formInstance.get('brcode').enable();
      }
    }
  }

  override getAppLanguage(): void {
    this.currentLanguage = this.getFusionHelper().getActiveLanguage(
      LocalStorageKeys.APP_LANG
    );
    this.getTranslation()
      .onLangChange.pipe(untilDestroyed(this))
      .subscribe((lang) => {
        this.currentLanguage = lang?.lang;
      });
  }

  getLookupOnStart() {
    let session = this.authService.getSession();
    forkJoin([
      this.lookupService.getFundStatus(),
      this.lookupService.getAllProductTypes(),
      this.lookupService.getAllbranches(),
      this.lookupService.getAllState(1, 1),
    ])
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.fundStatusList = data[0].result;
        this.fundProductsList = data[1].result;
        this.branchList = data[2].result;
        this.stateList = data[3].result;
      });
  }

  onProductChnage(e: any) {
    let prod = e.value;
    this.formInstance.get('loanType').enable();
    this.lookupService
      .getAllLoanTypeByProduct(prod)
      .pipe(untilDestroyed(this))
      .subscribe(
        (data) => {
          this.fundLoanTypeList = data.result;
        },
        (err) => {
          this.formInstance.get('loanType').setValue(null);
          this.formInstance.get('loanType').disable();
          this.fundLoanTypeList = [];
        }
      );
  }

  onBranchChange(e: any) {
    let brcode = e.value;
    this.formInstance.get('loCode').enable();
    this.lookupService
      .getAllUserByBranchCode(brcode)
      .pipe(untilDestroyed(this))
      .subscribe(
        (data) => {
          this.fundPersonList = data.result;
        },
        (err) => {
          this.formInstance.get('loCode').setValue(null);
          this.formInstance.get('loCode').disable();
          this.fundPersonList = [];
        }
      );
  }

  closeDialog() {
    this.dialogRef.close({ cancel: true, confirm: false });
  }

  confirmFilter() {
    this.dialogRef.close({ cancel: false, confirm: true });
  }
}
