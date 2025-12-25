import { Component, Injector, OnInit } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FundProductsType } from '@fusionPages/funding-request/models/FundProductsType.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';

@Component({
    selector: 'micro-finance-request-info-modal',
    templateUrl: './request-info-modal.component.html',
    styleUrls: ['./request-info-modal.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class RequestInfoModalComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  formInstance!: FormGroup;
  parentIndex!: number;
  visibalTabList: any[] = [];
  editableTabsList: any[] = [];
  constructor(
    injector: Injector,
    private dialogRef: DynamicDialogRef,
    private dialogConfig: DynamicDialogConfig,
    private lookupService: ApplicationLookupsService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.WORKFLOW-SETUP-ADD-EDIT.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.formInstance = this.dialogConfig.data.formInstance;
    this.parentIndex = this.dialogConfig.data.parentIndex;
    this.getLookupOnStart();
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
    let prodType = +this.formInstance.get('step1.prodType').value;
    console.log("prodType",FundProductsType.FUND_PERSONAL,prodType)
    if (prodType === FundProductsType.FUND_PERSONAL) {
      this.lookupService
        .getWorkflowTabsPersonal()
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.result) {
            this.visibalTabList = data.result ?? [];
            this.editableTabsList = data.result ?? [];
          }
        });
    } else  if (prodType === FundProductsType.FUND_SME) {
      this.lookupService
        .getWorkflowTabsSME()
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.result) {
            this.visibalTabList = data.result ?? [];
            this.editableTabsList = data.result ?? [];
          }
        });
    }else{
    
      this.lookupService
        .getWorkflowTabsGroup()
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.result) {
            this.visibalTabList = data.result ?? [];
            this.editableTabsList = data.result ?? [];
          }
        });
    }
  }

  get getWfStageRowsArray() {
    return this.formInstance.get('wfStagesRows') as FormArray;
  }

  closeDialog() {
    return this.dialogRef.close({ cancel: true, confirm: true });
  }

  save() {
    if (
      this.getWfStageRowsArray
        .at(this.parentIndex)
        .get('wfStagesEntity.wfStagesTabsEntities').invalid
    ) {
      this.getWfStageRowsArray
        .at(this.parentIndex)
        .get('wfStagesEntity.wfStagesTabsEntities')
        .markAllAsTouched();
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
    } else {
      this.dialogRef.close({ cancel: false, confirm: true });
    }
  }

  copyEnableTabs(idx: number) {
    let enableValue = (
      this.getWfStageRowsArray
        .at(this.parentIndex)
        .get('wfStagesEntity.wfStagesTabsEntities') as FormArray
    ).get('visibleTabs').value;
    console.log(enableValue);
    
    // set value here
    this.getWfStageRowsArray
      .at(this.parentIndex)
      .get('wfStagesEntity.wfStagesTabsEntities')
      .get('enabledTabs')
      .setValue(enableValue);
     
  }
}
