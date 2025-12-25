import {
  Component,
  Injector,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
  ViewEncapsulation,
} from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { forkJoin } from 'rxjs';
import * as moment from 'moment';
import { ProductsService } from '@microSharedLib/services/products.service';
import { Location } from '@angular/common';

@Component({
    selector: 'micro-finance-financing-product',
    templateUrl: './financing-product.component.html',
    styleUrls: ['./financing-product.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FinancingProductComponent extends FusionBase implements OnInit, OnChanges {
  currentLanguage: string = '';
  activeIndex = 0;
  @Input('formInstance') formInstance: FormGroup;
  @Input('isEditMode') isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'INSERT';
  productTypeList: any[] = [];
  productNatureList: any[] = [];
  productCurrencyList: any[] = [];
  genderList: any[] = [];
  installmentPeriodicList: any[] = [];
  installmentPerWeekdaysList: any[] = [];
  distributionOfgraceList: any[] = [];
  directPaymentUpdate: any[] = [];
  installmentPenaltyList: any[] = [];
  maxEndDate: any = null;
  customeAgeToMinValue: any = 0;
  collectionReviewList: any[] = [];

  /** if percent value = 100 else 999999 */
  penaltyMaxPerKstVal = 999999;
  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private productService: ProductsService,
    private location: Location
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.PROD-FINANCING-PRODUCT.MESSAGES.';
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
      this.lookupService.getAllPoductTypes(),
      this.lookupService.getAllCurrency(),
      this.lookupService.getGenders(),
      this.lookupService.getInstallmentPeriod(),
      this.lookupService.getInstallmentAvailableDays(),
      this.lookupService.getDestributeOfBenifited(),
      this.lookupService.getPaymentDirectUpdate(),
      this.lookupService.getInstallmentPenalty(),
      this.lookupService.getCollectionReviewFlag(),
      this.lookupService.getProdCategory(),
    ])
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.productTypeList = data[0].result;
        this.productCurrencyList = data[1].result;
        this.genderList = data[2].result;
        this.installmentPeriodicList = data[3].result;
        this.installmentPerWeekdaysList = data[4].result;
        this.distributionOfgraceList = data[5].result;
        this.directPaymentUpdate = data[6].result;
        this.installmentPenaltyList = data[7].result;
        this.collectionReviewList = data[8].result.map((ele) => {
          return {
            ...ele,
            codeId: Number(ele.codeId),
          };
        });
        this.productNatureList = data[9].result;
      });
  }

  onStartDateChange(e: any) {
    this.maxEndDate = moment(this.formInstance.get('prodBasicInfo.startDate').value)
      .add(1, 'days')
      .toDate();
    this.formInstance.get('prodBasicInfo.endDate').setValue('');
    // this.formInstance.get('prodBasicInfo.endDate').enable();
  }

  onCustomAgeFromChange(e: any) {
    this.customeAgeToMinValue =
      (this.formInstance.get('prodBasicInfo.custAgeFrom').value as number) + 1;
    this.formInstance.get('prodBasicInfo.custAgeTo').setValue('');
    this.formInstance.get('prodBasicInfo.custAgeTo').enable();
  }

  onGracePeriodKstdate(e: any) {
    let val = e.value;
    if (val > 0) {
      this.formInstance
        .get('prodSlidesInfo.gracePeriodType')
        .setErrors({ required: true });
      this.formInstance
        .get('prodSlidesInfo.gracePeriodType')
        .setValidators([Validators.required]);
      this.formInstance.get('prodSlidesInfo.gracePeriodType').enable();
    } else {
      this.formInstance.get('prodSlidesInfo.gracePeriodType').setErrors(null);
      this.formInstance.get('prodSlidesInfo.gracePeriodType').clearValidators();
      this.formInstance.get('prodSlidesInfo.gracePeriodType').setValue('DUES');
      this.formInstance.get('prodSlidesInfo.gracePeriodType').disable();
    }
  }

  onPenaltyFlag(e: any) {
    let check = e.checked;
    let oldVal = {
      penaltyMaxMethod: this.formInstance.get('prodFinesInfo.penaltyMaxMethod').value,
      penaltyMaxPerKst: this.formInstance.get('prodFinesInfo.penaltyMaxPerKst').value,
    };
    if (check === 'Y') {
      this.formInstance.get('prodFinesInfo.penaltyMaxMethod').enable();
      this.formInstance
        .get('prodFinesInfo.penaltyMaxMethod')
        .setValidators([Validators.required]);
      this.formInstance
        .get('prodFinesInfo.penaltyMaxMethod')
        .setErrors({ required: true });
      this.formInstance
        .get('prodFinesInfo.penaltyMaxMethod')
        .setValue(oldVal.penaltyMaxMethod);
      this.formInstance.get('prodFinesInfo.penaltyMaxPerKst').enable();
      this.formInstance
        .get('prodFinesInfo.penaltyMaxPerKst')
        .setValidators([Validators.required]);
      this.formInstance
        .get('prodFinesInfo.penaltyMaxPerKst')
        .setErrors({ required: true });
      this.formInstance
        .get('prodFinesInfo.penaltyMaxPerKst')
        .setValue(oldVal.penaltyMaxPerKst);
    } else {
      if (this.isEditMode === 'INSERT') {
        this.formInstance.get('prodFinesInfo.penaltyMaxMethod').setValue('');
        this.formInstance.get('prodFinesInfo.penaltyMaxMethod').clearValidators();
        this.formInstance.get('prodFinesInfo.penaltyMaxMethod').setErrors(null);
        this.formInstance.get('prodFinesInfo.penaltyMaxMethod').disable();
        this.formInstance.get('prodFinesInfo.penaltyMaxPerKst').setValue('');
        this.formInstance.get('prodFinesInfo.penaltyMaxPerKst').clearValidators();
        this.formInstance.get('prodFinesInfo.penaltyMaxPerKst').setErrors(null);
        this.formInstance.get('prodFinesInfo.penaltyMaxPerKst').disable();
      } else {
        this.formInstance.get('prodFinesInfo.penaltyMaxMethod').clearValidators();
        this.formInstance.get('prodFinesInfo.penaltyMaxMethod').setErrors(null);
        this.formInstance.get('prodFinesInfo.penaltyMaxMethod').disable();
        this.formInstance.get('prodFinesInfo.penaltyMaxPerKst').clearValidators();
        this.formInstance.get('prodFinesInfo.penaltyMaxPerKst').setErrors(null);
        this.formInstance.get('prodFinesInfo.penaltyMaxPerKst').disable();
      }
    }
  }

  onkstDayStart(e: any) {
    let val = e.value;
    if (val !== 'ANY') {
      this.formInstance.get('prodSlidesInfo.kstDdStart').setValue(0);
      this.formInstance.get('prodSlidesInfo.kstDdStart').disable();
    } else {
      this.formInstance.get('prodSlidesInfo.kstDdStart').enable();
    }
  }

  onPenaltyMaxMethod(e: any) {
    let val = e.value;
    if (val !== 'FIXED_AMT') {
      this.penaltyMaxPerKstVal = 100;
      this.formInstance.get('prodFinesInfo.penaltyMaxPerKst').setValue(0);
    } else {
      this.penaltyMaxPerKstVal = 999999;
      this.formInstance.get('prodFinesInfo.penaltyMaxPerKst').setValue(0);
    }
  }

  onActiveIndexChange(e: any) {
    this.activeIndex = e;
  }

  save() {
    if (this.formInstance.get('prodBasicInfo').invalid) {
      this.activeIndex = 0;
      this.formInstance.get('prodBasicInfo').markAllAsTouched();
    } else if (this.formInstance.get('prodSlidesInfo').invalid) {
      this.activeIndex = 1;
      this.formInstance.get('prodSlidesInfo').markAllAsTouched();
    } else if (this.formInstance.get('prodFinesInfo').invalid) {
      this.activeIndex = 2;
      this.formInstance.get('prodFinesInfo').markAllAsTouched();
    } else if (this.formInstance.get('prodNatureInfo').invalid) {
      this.activeIndex = 3;
      this.formInstance.get('prodNatureInfo').markAllAsTouched();
    } else {
      const { prodBasicInfo, prodSlidesInfo, prodFinesInfo, prodNatureInfo } =
        this.formInstance.getRawValue();
      const finalForm = {
        ...prodBasicInfo,
        ...prodSlidesInfo,
        ...prodFinesInfo,
        ...prodNatureInfo,
      };
      let sendForm = {
        ...finalForm,
        startDate: moment(finalForm.startDate).format('DD/MM/yyyy'),
        endDate: moment(finalForm.endDate).format('DD/MM/yyyy'),
      };
      this.productService
        .createProduct(sendForm)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.result) {
            this.formInstance
              .get('prodBasicInfo.loanType')
              .setValue(data.result.loanType);
            this.formInstance.updateValueAndValidity({ emitEvent: true });
            this.isEditMode = 'UPDATE';
            this.updateUrl(data);
          }
        });
    }
  }
  updateUrl(data: any) {
    const newUrl = `/financial-policies/products/edit/${data.result.loanType}/${data.result.prodType}`;
    this.location.replaceState(newUrl); // Update the URL without navigating
  }
  update() {
    if (this.formInstance.get('prodBasicInfo').invalid) {
      this.activeIndex = 0;
      this.formInstance.get('prodBasicInfo').markAllAsTouched();
    } else if (this.formInstance.get('prodSlidesInfo').invalid) {
      this.activeIndex = 1;
      this.formInstance.get('prodSlidesInfo').markAllAsTouched();
    } else if (this.formInstance.get('prodFinesInfo').invalid) {
      this.activeIndex = 2;
      this.formInstance.get('prodFinesInfo').markAllAsTouched();
    } else if (this.formInstance.get('prodNatureInfo').invalid) {
      this.activeIndex = 3;
      this.formInstance.get('prodNatureInfo').markAllAsTouched();
    } else {
      const { prodBasicInfo, prodSlidesInfo, prodFinesInfo, prodNatureInfo } =
        this.formInstance.getRawValue();
      const finalForm = {
        ...prodBasicInfo,
        ...prodSlidesInfo,
        ...prodFinesInfo,
        ...prodNatureInfo,
      };
      let sendForm = {
        ...finalForm,
        startDate: moment(finalForm.startDate).format('DD/MM/yyyy'),
        endDate: moment(finalForm.endDate).format('DD/MM/yyyy'),
      };
      this.productService
        .updateProduct(sendForm)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.result) {
            this.formInstance
              .get('prodBasicInfo.loanType')
              .setValue(data.result.loanType);
            this.formInstance.updateValueAndValidity({ emitEvent: true });
          }
        });
    }
  }
}
