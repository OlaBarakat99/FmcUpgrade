import { Component, Injector, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormArray, FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as moment from 'moment';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';

@Component({
    selector: 'micro-finance-financing-expenses-modal',
    templateUrl: './financing-expenses-modal.component.html',
    styleUrls: ['./financing-expenses-modal.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FinancingExpensesModalComponent
  extends FusionBase
  implements OnInit, OnChanges
{
  currentLanguage: string = '';
  formInstance: FormGroup;
  isEditMode: 'INSERT' | 'UPDATE' = 'INSERT';

  expensesCodeList: any[] = [];
  requestTypeList: any[] = [];
  productExpensesEntitieslist: any = [];
  constructor(
    injector: Injector,
    private dialogRef: DynamicDialogRef,
    private dialogConfig: DynamicDialogConfig
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.PROD-FINANCING-SLIDES.MESSAGES.';
  }

  ngOnChanges(changes: SimpleChanges): void {}

  ngOnInit(): void {
    this.getAppLanguage();
    if (this.dialogConfig.data) {
      this.productExpensesEntitieslist =
        this.dialogConfig.data.data.productExpensesEntitieslist;
      this.formInstance = this.dialogConfig.data.formInstance;
      this.requestTypeList = this.dialogConfig.data.requestTypeList;
      this.expensesCodeList = this.dialogConfig.data.expensesCodeList;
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
    this.dialogRef.close({ cancel: true, confirm: false });
  }

  get getExpensesArray() {
    return this.formInstance.get('productExpensesEntitieslist') as FormArray;
  }

  addExpensesItem() {
    if (this.getExpensesArray.length > 0) {
      if (this.getExpensesArray.at(this.getExpensesArray.value.length - 1).invalid) {
        this.getAlertToaster().showToastWarn('', 'Please fill required fields');
        this.getExpensesArray.markAllAsTouched();
      } else {
        this.getExpensesArray.push(this.expenseGroupItem());
      }
    } else {
      this.getExpensesArray.push(this.expenseGroupItem());
    }
  }

  removeExpensesItem(idx: number) {
    this.getExpensesArray.removeAt(idx);
  }

  expenseGroupItem() {
    return this.getFormBuilder.group({
      expCode: [null, [Validators.required]],
      renew: ['ALL', [Validators.required]],
      startDate: [moment(new Date()).format('DD/MM/YYYY')],
      endDate: [null],
    });
  }

  save() {
    if (this.getExpensesArray.valid) {
      this.dialogRef.close({ cancel: false, confirm: true });
    }
  }
}
