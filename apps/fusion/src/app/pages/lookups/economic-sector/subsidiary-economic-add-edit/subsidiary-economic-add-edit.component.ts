import { Component, Injector, Input, OnInit } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';

@Component({
    selector: 'micro-finance-subsidiary-economic-add-edit',
    templateUrl: './subsidiary-economic-add-edit.component.html',
    styleUrls: ['./subsidiary-economic-add-edit.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class SubsidiaryEconomicAddEditComponent
  extends FusionBase
  implements OnInit
{
  currentLanguage: string = '';

  subsidiaryForm!: FormGroup;
  @Input('economicList') economicList: any = [];
  economicAnalyticList: any = [];
  isEditMode: 'INSERT' | 'UPDATE' = 'INSERT';

  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private dialogRef: DynamicDialogRef,
    private dialogConfig: DynamicDialogConfig
  ) {
    super(injector);
    this.messageTranslationPrefix =
      'PAGES.ECONOMIC-SUBSIDIRY-ADD-EDIT-PAGE.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.createSubsidiaryForm();
    if (this.dialogConfig.data) {
      if (this.dialogConfig.data.isEditMode === 'INSERT') {
        this.isEditMode = this.dialogConfig.data.isEditMode;
      } else {
        this.isEditMode = this.dialogConfig.data.isEditMode;
        this.populateForm(this.dialogConfig.data.data);
        this.getAllEconomicAnalysis();
      }

      if (this.dialogConfig.data.economicList) {
        this.economicList = this.dialogConfig.data.economicList;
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

  getAllEconomicAnalysis(codeId1?: number) {
    this.lookupService
      .getAllEconomySectorLevel2(codeId1 ? { codeId1 } : {})
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.economicAnalyticList = data.result.sort();
      });
  }

  onSubsidiaryChange(e: any) {
    this.subsidiaryForm.get('codeId_2')?.enable();
    this.getAllEconomicAnalysis(e.value);
  }

  createSubsidiaryForm() {
    this.subsidiaryForm = this.getFormBuilder.group({
      codeId_1: [null, [Validators.required]],
      codeId_2: [{ value: null, disabled: true }],
      codeId_3: [null],
      nameAr: [
        '',
        [
          Validators.required,
          CustomValidation.startWithSpace,
          CustomValidation.isArabicOnly,
        ],
      ],
      nameEn: [
        '',
        [
          Validators.required,
          CustomValidation.startWithSpace,
          CustomValidation.isEnglishOnly,
        ],
      ],
    });
  }

  save() {
    if (this.subsidiaryForm.invalid) {
      this.subsidiaryForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn(
        '',
        'please fill all required fields'
      );
    } else {
      const formVal = this.subsidiaryForm.getRawValue();
      this.lookupService
        .addEconomySubsidiary(formVal)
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
    if (this.subsidiaryForm.invalid) {
      this.subsidiaryForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn(
        '',
        'please fill all required fields'
      );
    } else {
      const formVal = this.subsidiaryForm.getRawValue();
      this.lookupService
        .editEconomySubsidiary(formVal)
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

  resetForm() {}

  populateForm(data: any) {
    this.subsidiaryForm.get('codeId_1')?.setValue(data.codeId_1);
    this.subsidiaryForm.get('codeId_2')?.setValue(data.codeId_2);
    this.subsidiaryForm.get('codeId_3')?.setValue(data.codeId_3);
    this.subsidiaryForm.get('nameAr')?.setValue(data.nameAr);
    this.subsidiaryForm.get('nameEn')?.setValue(data.nameEn);
  }
}
