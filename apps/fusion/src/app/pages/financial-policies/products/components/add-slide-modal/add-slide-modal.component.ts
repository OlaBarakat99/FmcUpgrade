import { Component, Injector, OnInit } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { ProductsService } from '@microSharedLib/services/products.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';

@Component({
    selector: 'micro-finance-add-slide-modal',
    templateUrl: './add-slide-modal.component.html',
    styleUrls: ['./add-slide-modal.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class AddSlideModalComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  formInstance: FormGroup;
  tableData: any[] = [];
  isEditMode: 'INSERT' | 'UPDATE' = 'INSERT';
  selectedRow: any = null;
  workProcedreList: any[] = [];
  riskList: any[] = [];
  iScoreQueryTypesList: any[] = [];

  constructor(
    injector: Injector,
    private dialogConfig: DynamicDialogConfig,
    private productService: ProductsService,
    private dialogRef: DynamicDialogRef
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.PROD-FINANCING-SLIDES.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.workProcedreList = this.dialogConfig.data.workProcedreList;
    this.riskList = this.dialogConfig.data.riskList.sort();
    this.iScoreQueryTypesList = this.dialogConfig.data.iScoreQueryTypesList.sort();
    this.formInstance = this.dialogConfig.data.formInstance;
    this.isEditMode = this.dialogConfig.data.isEditMode;
    if (this.dialogConfig.data.isEditMode === 'UPDATE') {
      // this.formInstance.patchValue(this.dialogConfig.data.data);
      // this.formInstance.disable();
    } else {
      this.formInstance.enable();
      this.formInstance.get('layerCode').disable();
      this.formInstance.setErrors(null);
      this.formInstance.reset({});
      this.formInstance.get('gpsRequired').setValue('N');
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

  closeDialog() {
    this.formInstance.setErrors(null);
    this.dialogRef.close({ cancel: true, confirm: false });
  }

  get getSlideArray() {
    return this.formInstance.get('addSlideGroup') as FormArray;
  }
  save() {
    if (this.formInstance.invalid) {
      this.formInstance.markAllAsTouched();
      this.getAlertToaster().showToastWarn(
        '',
        'please complete all layers required data'
      );
    } else {
      const prodType = this.dialogConfig.data.prodType;
      const loanType = this.dialogConfig.data.loanType;
      const data = {
        ...this.formInstance.getRawValue(),
        prodType: +prodType,
        loanType: +loanType,
      };
      this.productService
        .addProductLayers(data)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.dialogRef.close({ cancel: false, confirm: true, result: data.result });
          }
        });
    }
  }
  update(updateData: any) {
    if (this.formInstance.invalid) {
      this.formInstance.markAllAsTouched();
      this.getAlertToaster().showToastWarn(
        '',
        'please complete all layers required data'
      );
    } else {
      const prodType = this.dialogConfig.data.prodType;
      const loanType = this.dialogConfig.data.loanType;
      const data = {
        ...updateData,
        prodType: +prodType,
        loanType: +loanType,
      };
      data.productTmpReportsEntities.forEach((element) => {
        element.wfCode = Number(this.formInstance.get('wfCode').value);
      });

      this.productService
        .updateProductLayers(data)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.dialogRef.close({ cancel: false, confirm: true });
          }
        });
    }
  }
  addSlide() {
    if (this.isEditMode == 'INSERT') {
      this.save();
    } else if (this.isEditMode == 'UPDATE') {
      this.update(this.formInstance.getRawValue());
    }
  }
}
