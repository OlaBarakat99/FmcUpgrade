import { Component, Injector, OnInit } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { ProductsService } from '@microSharedLib/services/products.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { forkJoin } from 'rxjs';

@Component({
    selector: 'micro-finance-funding-disbursement-modal',
    templateUrl: './funding-disbursement-modal.component.html',
    styleUrls: ['./funding-disbursement-modal.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FundingDisbursementModalComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  formInstance: FormGroup;
  tableData: any[] = [];
  isEditMode: 'INSERT' | 'UPDATE' = 'INSERT';
  selectedRow: any = null;
  workProcedreList: any[] = [];
  riskList: any[] = [];
  superUserList: any[] = [];
  selectedList: any[] = [];
  listadditionalData: any[] = [];
  constructor(
    injector: Injector,
    private dialogConfig: DynamicDialogConfig,
    private fundingRequestService: FundingRequestService,
    private lookupService: ApplicationLookupsService,
    private dialogRef: DynamicDialogRef
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUNDING-DISBURSEMENT-PAGE.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.workProcedreList = this.dialogConfig.data.workProcedreList;
    this.riskList = this.dialogConfig.data.riskList.sort();
    this.formInstance = this.dialogConfig.data.formInstance;
    this.isEditMode = this.dialogConfig.data.isEditMode;
    this.selectedList = this.dialogConfig.data.selectedList;
    this.getAllLookups();
  }
  getAllLookups() {
    this.listadditionalData = [];
    this.superUserList = [];
    let date = {
      loanType: this.selectedList[0].loanType,
      prodType: this.selectedList[0].prodType,
    };
    this.fundingRequestService
      .getAdditionalData(date)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.listadditionalData = data.result.productsIssueSource;
        this.listadditionalData.forEach((element) => {
          if (element.defaultValue == 'Y') {
            this.formInstance.get('sourceIssue').setValue(element.sourceCode);
          }
        });
      });
    this.lookupService.getYesOrNoLookup().subscribe((data) => {
      this.superUserList = data.result;
    });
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

  closeDialog() {
    this.formInstance.setErrors(null);
    this.dialogRef.close({ cancel: true, confirm: false });
  }

  addSlide() {
    if (this.formInstance.invalid) {
      this.formInstance.markAllAsTouched();
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
    } else {
      this.dialogRef.close({ cancel: false, confirm: true });
    }
  }
}
