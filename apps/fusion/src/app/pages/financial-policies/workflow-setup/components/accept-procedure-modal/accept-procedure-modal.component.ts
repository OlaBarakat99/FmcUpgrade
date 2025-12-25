import { Component, Injector, OnInit } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';

@Component({
    selector: 'micro-finance-accept-procedure-modal',
    templateUrl: './accept-procedure-modal.component.html',
    styleUrls: ['./accept-procedure-modal.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class AcceptProcedureModalComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'INSERT';
  formInstance!: FormGroup;
  parentIndex!: number;
  btnNamesList = [
    { id: 'SAVE', nameAr: 'الحفظ المؤقت', nameEn: 'Save', visibleProperty: 'N' },
    {
      id: 'REFUSED_AMOUNT',
      nameAr: 'الرفض لتعديل مبلغ التمويل',
      nameEn: 'Refused Amount',
      visibleProperty: 'N',
    },
    {
      id: 'APPROVED',
      nameAr: 'موافقة على الطلب',
      nameEn: 'APPROVED',
      visibleProperty: 'N',
    },
    { id: 'REFUSED', nameAr: 'الرفض للتعديل', nameEn: 'REFUSED', visibleProperty: 'N' },
    {
      id: 'REJECTED',
      nameAr: 'الرفض النهائى للطلب',
      nameEn: 'REJECTED',
      visibleProperty: 'N',
    },
    { id: 'CANCELLED', nameAr: 'إلغاء الطلب', nameEn: 'CANCELLED', visibleProperty: 'N' },
    {
      id: 'DELEGATE',
      nameAr: 'تحويل الطلب لمرحلة معينة.',
      nameEn: 'DELEGATE',
      visibleProperty: 'N',
    },
    {
      id: 'BLACKLIST',
      nameAr: 'مرفوض وحظر العميل',
      nameEn: 'BLACKLIST',
      visibleProperty: 'N',
    },
    {
      id: 'ISCORE',
      nameAr: 'الاستعلام الائتماني',
      nameEn: 'ISCORE',
      visibleProperty: 'N',
    },
    {
      id: 'FRAUD',
      nameAr: 'احتيال',
      nameEn: 'FRAUD',
      visibleProperty: 'N',
    },
    {
      id: 'FREEZED',
      nameAr: 'تجميد الطلب',
      nameEn: 'Freeze',
      visibleProperty: 'N',
    },
  ];
  constructor(
    injector: Injector,
    private dialogRef: DynamicDialogRef,
    private dialogConfig: DynamicDialogConfig
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.WORKFLOW-SETUP-ADD-EDIT.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.formInstance = this.dialogConfig.data.formInstance;
    this.parentIndex = this.dialogConfig.data.parentIndex;
    this.isEditMode = this.dialogConfig.data.isEditMode;
    this.populateButtonArray();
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

  get getButtonsArray() {
    return (this.formInstance.get('wfStagesRows') as FormArray)
      .at(this.parentIndex)
      .get('wfStagesEntity.wfStagesBtnsEntities') as FormArray;
  }

  get getWfStageRowsArray() {
    return this.formInstance.get('wfStagesRows') as FormArray;
  }

  populateButtonArray() {
    console.log('get', this.getButtonsArray.getRawValue());
    if (!this.getButtonsArray.getRawValue().length) {
      this.btnNamesList.sort().forEach((ele) => {
        console.log(ele);

        this.getButtonsArray.push(
          this.getFormBuilder.group({
            btnId: [ele.id],
            visibleProperty: ['N'],
          })
        );
      });
    } else {
      this.addMissingButtons(this.btnNamesList, this.getButtonsArray.getRawValue());
    }
  }
  addMissingButtons(btnNamesList: any[], btnNamesList2: any[]): void {
    this.btnNamesList.forEach((btn) => {
      const isFound = btnNamesList2.some((existingBtn) => existingBtn.btnId == btn.id);
      console.log(isFound, btn.id, btnNamesList2);
      if (!isFound) {
        this.getButtonsArray.push(
          this.getFormBuilder.group({
            btnId: [btn.id],
            visibleProperty: ['N'],
          })
        );
      }
    });
  }

  closeDialog() {
    return this.dialogRef.close({ cancel: true, confirm: false });
  }

  save() {
    console.log(this.getButtonsArray.getRawValue());
    return this.dialogRef.close({ cancel: false, confirm: true });
  }
}
