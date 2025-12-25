import { CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import {
  Component,
  Injector,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
} from '@angular/core';
import { FormArray, FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { ProductsService } from '@microSharedLib/services/products.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { forkJoin } from 'rxjs';

@Component({
    selector: 'micro-finance-late-fines',
    templateUrl: './late-fines.component.html',
    styleUrls: ['./late-fines.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class LateFinesComponent extends FusionBase implements OnInit, OnChanges {
  currentLanguage: string = '';
  @Input('formInstance') formInstance: FormGroup;
  @Input('isEditMode') isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'INSERT';
  penaltyCalcMethodList: any[] = [];
  penaltyCalcDaysList: any[] = [];
  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private productService: ProductsService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.PROD-LATE-FINES.MESSAGES.';
  }

  ngOnChanges(changes: SimpleChanges): void {}

  ngOnInit(): void {
    this.getAppLanguage();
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
    forkJoin([
      this.lookupService.getPenaltyCalcMethod(),
      this.lookupService.getPenaltyCalcTypes(),
    ])
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.penaltyCalcMethodList = data[0].result;
        this.penaltyCalcDaysList = data[1].result;
      });
  }

  get getLateFinesArray() {
    return this.formInstance.get('penaltyGroup.details') as FormArray;
  }

  addLateFineItem() {
    let len = this.getLateFinesArray.getRawValue().length;
    if (this.getLateFinesArray.at(len - 1).invalid) {
      this.getLateFinesArray.at(len - 1).markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Please complete required field');
    } else {
      this.getLateFinesArray.push(this.lateFineItem());
    }
  }

  lateFineItem() {
    return this.getFormBuilder.group({
      penaltyCode: [null],
      fromDay: [0, [Validators.required]],
      toDay: [31, [Validators.required]],
      fromKstAmt: [0, [Validators.required]],
      toKstAmt: [999999, [Validators.required]],
      penaltyRate: [null],
      penaltyAmt: [null],
    });
  }

  removeLateFineItem(idx: number) {
    this.getLateFinesArray.removeAt(idx);
  }

  onPenaltyRateChange(e: any, idx: number) {
    let rateVal = this.getLateFinesArray.at(idx).get('penaltyRate').value;
    let amtVal = this.getLateFinesArray.at(idx).get('penaltyAmt').value;
    if (rateVal) {
      this.getLateFinesArray.at(idx).get('penaltyAmt').setValue(null);
    }
  }

  onPenaltyAmtChange(e: any, idx: number) {
    let rateVal = this.getLateFinesArray.at(idx).get('penaltyRate').value;
    let amtVal = this.getLateFinesArray.at(idx).get('penaltyAmt').value;
    if (amtVal) {
      this.getLateFinesArray.at(idx).get('penaltyRate').setValue(null);
    }
  }

  saveLateFine() {
    if ((this.formInstance.get('penaltyGroup') as FormArray).invalid) {
      this.getAlertToaster().showToastWarn('', 'Please fill required fields');
      this.formInstance.get('penaltyGroup').markAllAsTouched();
    } else {
      const finalData = this.formInstance.get('penaltyGroup').getRawValue();
      this.productService
        .updatePenalty({
          loanType: this.formInstance.get('prodBasicInfo.loanType').value,
          prodType: this.formInstance.get('prodBasicInfo.prodType').value,
          ...finalData,
        })
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.result) {
            this.getAlertToaster().showToastSuccess('', 'New Row Created');
          }
        });
    }
  }
}
