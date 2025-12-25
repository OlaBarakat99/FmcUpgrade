import { Component, Injector, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormArray, FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { FinanceService } from '@microSharedLib/services/finance.service';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { Accordion } from 'primeng/accordion';
import { forkJoin, lastValueFrom } from 'rxjs';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import * as moment from 'moment';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';

@Component({
    selector: 'micro-finance-add-edit-gl-branch',
    templateUrl: './add-edit-gl-branch.component.html',
    styleUrls: ['./add-edit-gl-branch.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class AddEditGlBranchComponent extends FusionBase implements OnInit {
  @ViewChild('financAccordion') financAccordion!: Accordion;
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'UPDATE';
  branchList: any[] = [];
  currencyList: any[] = [];
  selectedBranches = [];
  glData: any;
  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private financeService: FinanceService,
    private dialogConfig: DynamicDialogConfig,
    private dialogref: DynamicDialogRef
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FINANCIAL-GL-TREE-ADD-EDIT.MESSAGES.';
    this.validationTranslationPrefix = 'PAGES.FINANCIAL-GL-TREE-ADD-EDIT.VALIDATION.';
  }
  accordionAxtiveIdx = 0;
  ngOnInit(): void {
    this.getAppLanguage();
    this.getDialogInfo();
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
  async getDialogInfo() {
    if (this.dialogConfig.data) {
      this.glData = this.dialogConfig.data;
      await this.getLookupDataOnStart();
    }
  }

  async getLookupDataOnStart() {
    const payload = {
      glNo: this.glData.glNo,
      subgl: this.glData.subgl,
    };
    let item = await lastValueFrom(this.financeService.getGlSubBranchs(payload));
    this.branchList = item.result.data;
    this.branchList?.forEach((branch) => {
      if (!branch.curcodes[0]) {
        branch.curcodes = [1];
      }
    });
    this.selectedBranches = this.branchList.filter(
      (branch) => branch.selectedFlag === 'Y'
    );
    let curritem = await lastValueFrom(this.lookupService.getAllCurrency());
    this.currencyList = curritem.result;
  }
  update() {
    this.selectedBranches = this.branchList.filter(
      (branch) => branch.selectedFlag === 'Y'
    );
    const data = this.selectedBranches.map((branch) => ({
      brcode: branch.brcode,
      curcodes: branch.curcodes,
    }));
    const payload = {
      glNo: this.glData.glNo,
      subgl: this.glData.subgl,
      nameAr: this.glData.nameAr,
      nameEn: this.glData.nameEn,
      data: [...data],
    };
    this.financeService
      .updateGlSubBranchs(payload)
      .pipe(untilDestroyed(this))
      .subscribe((res) => {
        if (res.status == FusionHttpStatus.STATUS_SUCCESS) {
          this.closeDialogOnConfirm();
        }
      });
  }
  closeDialog() {
    this.dialogref.close({ cancel: true, confirm: false });
  }
  closeDialogOnConfirm() {
    this.dialogref.close({ cancel: false, confirm: true });
  }
}
