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
    selector: 'micro-finance-group-disbursement-modal',
    templateUrl: './group-disbursement-modal.component.html',
    styleUrls: ['./group-disbursement-modal.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class GroupDisbursementModalComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  formInstance: FormGroup;
  tableData: any[] = [];
  isEditMode: 'INSERT' | 'UPDATE' = 'INSERT';
  selectedRow: any = null;
  selectedList: any;
  prodTypeList: any;
  yesORnoList: any;
  issueSoruceList: any[];
  totalAmount: any;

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
    this.formInstance = this.dialogConfig.data.formInstance;
    this.isEditMode = this.dialogConfig.data.isEditMode;
    this.selectedList = this.dialogConfig.data.selectedList;
    this.totalAmount = this.dialogConfig.data.totalAmount;
    this.getAllLookups();
  }
  getAllLookups() {
    let groupIds = this.selectedList.map((x) => {
      return x.groupId;
    });
    this.formInstance.get('groupIds').setValue(groupIds);

    this.issueSoruceList = [];
    this.yesORnoList = [];
    let date = {
      loanType: this.selectedList[0].loanType,
      prodType: this.selectedList[0].prodType,
    };
    this.fundingRequestService
      .getAdditionalData(date)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.issueSoruceList = data.result.productsIssueSource;
        this.issueSoruceList.forEach((element) => {
          if (element.defaultValue == 'Y') {
            this.formInstance.get('issueSourceCode').setValue(element.sourceCode);
          }
        });
      });
    this.lookupService.getYesOrNoLookup().subscribe((data) => {
      this.yesORnoList = data.result;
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
