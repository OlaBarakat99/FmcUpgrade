import { Component, Injector, OnInit } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';

@Component({
    selector: 'micro-finance-analytic-economic-add-edit',
    templateUrl: './analytic-economic-add-edit.component.html',
    styleUrls: ['./analytic-economic-add-edit.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class AnalyticEconomicAddEditComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  analyticForm!: FormGroup;
  isEditMode: 'INSERT' | 'UPDATE' = 'INSERT';
  economicList: any = [];
  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private dialogRef: DynamicDialogRef,
    private dialogConfig: DynamicDialogConfig
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.ECONOMIC-ANALYTIC-ADD-EDIT-PAGE.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.createAnalyticForm();
    if (this.dialogConfig.data) {
      if (this.dialogConfig.data.economicList) {
        this.economicList = this.dialogConfig.data.economicList;
      }
      if (this.dialogConfig.data.isEditMode === 'INSERT') {
        this.isEditMode = this.dialogConfig.data.isEditMode;
      } else {
        this.isEditMode = this.dialogConfig.data.isEditMode;
        this.populateForm(this.dialogConfig.data.data);
      }

    }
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

  closeDialog() {
    this.dialogRef.close({ cancel: true, confirm: false, data: null });
  }

  createAnalyticForm() {
    this.analyticForm = this.getFormBuilder.group({
      codeId_1: [null, [Validators.required]],
      codeId_2: [null],
      nameAr: [
        '',
        [
          Validators.required,
          CustomValidation.startWithSpace,
          CustomValidation.isArabicOnly,
        ],
      ],
      nameEn: ['', [CustomValidation.startWithSpace, CustomValidation.isEnglishOnly]],
    });
  }

  save() {
    if (this.analyticForm.invalid) {
      this.analyticForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'please fill all required fields');
    } else {
      const formVal = this.analyticForm.getRawValue();

      this.lookupService
        .addEconomyAnalytic(formVal)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data) {
            this.getAlertToaster().showToastSuccess('', 'new item added');
            this.dialogRef.close({
              cancel: false,
              confirm: true,
              data: data.result,
            });
          }
        });
    }
  }

  update() {
    if (this.analyticForm.invalid) {
      this.analyticForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'please fill all required fields');
    } else {
      const formVal = this.analyticForm.getRawValue();
      this.lookupService
        .editEconomyAnalytic(formVal)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data) {
            this.getAlertToaster().showToastSuccess('', 'item updated well');
            this.dialogRef.close({
              cancel: false,
              confirm: true,
              data: data.result,
            });
          }
        });
    }
  }

  populateForm(data: any) {
    this.analyticForm.get('codeId_1')?.setValue(data.codeId_1);
    this.analyticForm.get('codeId_2')?.setValue(data.codeId_2);
    this.analyticForm.get('nameAr')?.setValue(data.nameAr);
    this.analyticForm.get('nameEn')?.setValue(data.nameEn);
    this.analyticForm.updateValueAndValidity();
  }

  resetForm() {}
}
