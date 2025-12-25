import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormArray, FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { ProductsService } from '@microSharedLib/services/products.service';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import {
  ProductModel,
  ProductsEntity,
  ProductsFundsEntities,
  ProductsGlsEntities,
  ProductsInsuranceCoEntities,
  ProductsIssueSourceEntities,
  ProductsPenaltyEntities,
  productsLayersEntity,
  productsRenewEntity,
} from '@microSharedLib/core/models/interfaace/Entity/ProductsEntity.interface';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as moment from 'moment';
import { timer } from 'rxjs';

@Component({
    selector: 'micro-finance-products-add-edit',
    templateUrl: './products-add-edit.component.html',
    styleUrls: ['./products-add-edit.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class ProductsAddEditComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  productsForm!: FormGroup;
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'INSERT';
  activeIndex = 0;
  isStepOneDone: boolean = false;
  financialData!: ProductsGlsEntities;
  renewTerms!: productsRenewEntity;
  layersData!: productsLayersEntity[];
  penaltyGroup!: ProductsPenaltyEntities;
  fundData!: ProductsFundsEntities[];
  issueSource!: ProductsIssueSourceEntities[];
  insuranceData!: ProductsInsuranceCoEntities[];

  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private productService: ProductsService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.PRODUCTS-ADD-EDIT.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.createProductsForm();
    timer(500)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.getParamsOnStart();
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

  createProductsForm() {
    this.productsForm = this.getFormBuilder.group({
      prodBasicInfo: this.getFormBuilder.group({
        prodType: [{ value: null, disabled: false }, [Validators.required]],
        prodCategory: [{ value: null, disabled: false }, [Validators.required]],
        loanType: [null],
        nameAr: [
          '',
          [
            Validators.required,
            CustomValidation.isArabicAlphaNumeric,
            CustomValidation.startWithSpace,
          ],
        ],
        nameEn: [
          '',
          [
            Validators.required,
            CustomValidation.isEnglishAlphaNumeric,
            CustomValidation.startWithSpace,
          ],
        ],
        currency: [1, [Validators.required]],
        startDate: [moment(new Date()).toDate(), [Validators.required]],
        endDate: [
          {
            value: moment(new Date()).add(1, 'year').toDate(),
            disabled: false,
          },
          [Validators.required],
        ],
        cifGender: [{ value: '', disabled: false }],
        custAgeFrom: [{ value: 21, disabled: false }, [Validators.required]],
        custAgeTo: [{ value: 60, disabled: true }, [Validators.required]],
      }),
      prodSlidesInfo: this.getFormBuilder.group({
        fromNoofkst: [0, [Validators.required]],
        toNoofkst: [12, [Validators.required]],
        kstPeriodType: ['M', [Validators.required]],
        kstPeriodValue: [1, [Validators.required]],
        kstDayStart: ['ANY', [Validators.required]],
        kstDdStart: [0],
        kstRoundUpto: [0, [Validators.required]],
        gracePeriodKstdate: [0, [Validators.required]],
        gracePeriodType: [{ value: null, disabled: true }],
        autoKstUpdatePayFlag: [{ value: 'DUES', disabled: true }],
        hangAfterDays: [{ value: 120, disabled: false }],
        legalAfterDays: [{ value: 9999, disabled: false }],
        kstUploadManually: ['N'],
      }),
      prodFinesInfo: this.getFormBuilder.group({
        penaltyFlag: ['N'],
        penaltyMaxMethod: [{ value: null, disabled: true }],
        penaltyMaxPerKst: [{ value: 0, disabled: true }],
      }),
      prodNatureInfo: this.getFormBuilder.group({
        topupActive: ['N'],
        custBeGrant: ['N'],
        changeLayers: ['N'],
        multiServicePerCust: ['N'],
        creditLimitFlag: ['N'],
        collectionDaysFrom: [1],
        collectionDaysTo: [9999],
        collectionDaysFromSep: [1],
        collectionDaysToSep: [9999],
        collectionReviewFlag: [2],
        segmentationFlag: ['N'],
        orgFlag: ['Y'],
      }),
      penaltyGroup: this.getFormBuilder.group({
        calcMethod: [null, [Validators.required]],
        calcPeriod: [null, [Validators.required]],
        details: this.getFormBuilder.array([
          this.getFormBuilder.group({
            penaltyCode: [null],
            fromDay: [1, [Validators.required]],
            toDay: [30, [Validators.required]],
            fromKstAmt: [0, [Validators.required]],
            toKstAmt: [999999, [Validators.required]],
            penaltyRate: [null],
            penaltyAmt: [null],
          }),
        ]),
      }),
      financialAccounts: this.getFormBuilder.group({
        srvReqCommGlno: [null, [Validators.required]],
        srvGlno: [null, [Validators.required]],
        valGlno: [null, [Validators.required]],
        custGlno: [null, [Validators.required]],
        latGlno: [null, [Validators.required]],
        penaltyRevGlno: [null, [Validators.required]],
        // penaltyRevSubgl: [null],
        intValGlno: [null, [Validators.required]],
        intAccuredGlNo: [null, [Validators.required]],
        // clearanceGlNo: [null, [Validators.required]],
        intUnderCollectGlNo: [null, [Validators.required]],
        intRevGlno: [null, [Validators.required]],
        // intRevGlsub: [null],
        earlyRevGlno: [null, [Validators.required]],
        // intHangCustGlno: [null, [Validators.required]],
        // intHangGlno: [null, [Validators.required]],
        // intHangGlsub: [null],
      }),
      additionalInfo: this.getFormBuilder.group({
        productsFund: this.getFormBuilder.array([
          this.getFormBuilder.group({
            defaultFund: ['N'],
            fsCode: [''],
          }),
        ]),
        productsIssueSource: this.getFormBuilder.array([
          this.getFormBuilder.group({
            defaultValue: ['N'],
            sourceCode: [''],
          }),
        ]),
        productsInsuranceCo: this.getFormBuilder.array([
          this.getFormBuilder.group({
            coCode: ['', [Validators.required]],
            insRate: [0, [Validators.required]],
            insType: ['', [Validators.required]],
          }),
        ]),
      }),
      renewalTerms: this.getFormBuilder.group({
        lastExpdateInMm: [0, [Validators.required]],
        riskRateFrom: [0, [Validators.required]],
        riskRateTo: [0, [Validators.required]],
        requiredAmtRate: [0, [Validators.required]],
        noofdaysLatePerKst: [0, [Validators.required]],
      }),
    });
  }

  copyDataRefresh(event) {
    if (event == true) this.getParamsOnStart();
  }

  getParamsOnStart() {
    this.getActivatedRoute()
      .params.pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data && data['loanType'] && data['prodType']) {
          if (data['mode']) {
            this.isEditMode = 'VIEW';
            this.getOneProduct(data['loanType'], data['prodType']);
            this.productsForm.disable({ emitEvent: true });
          } else {
            this.isEditMode = 'UPDATE';
            this.getOneProduct(data['loanType'], data['prodType']);
          }
          this.productsForm.get('prodBasicInfo.prodType').disable();
        } else {
          this.isEditMode = 'INSERT';
          this.productsForm.get('prodBasicInfo.prodType').enable();
        }
      });
  }

  getOneProduct(loanType: number, prodType: number) {
    this.productService
      .getOneProduct(prodType, loanType)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.result) {
          this.populateProductForm(data.result);
        }
      });
  }

  get getFundingArray() {
    return this.productsForm.get('additionalInfo.productsFund') as FormArray;
  }
  get getIssueSourceArray() {
    return this.productsForm.get('additionalInfo.productsIssueSource') as FormArray;
  }
  get getInsuranceCompanyArray() {
    return this.productsForm.get('additionalInfo.productsInsuranceCo') as FormArray;
  }

  populateProductForm(data: ProductsEntity) {
    const prod: ProductModel = data.product;
    console.log(prod);
    this.financialData = data.productsGlsEntities[0];
    this.renewTerms = data.productsRenewEntity;
    this.layersData = data.productsLayers;
    this.penaltyGroup = data.productsPenaltyEntities;
    this.fundData = data.productsFundEntities;
    this.issueSource = data.productsIssueSourceEntities;
    this.insuranceData = data.productsInsuranceCoEntities;

    this.productsForm.get('prodBasicInfo.prodType').setValue(String(prod.prodType));
    this.productsForm.get('prodBasicInfo.loanType').setValue(String(prod.loanType));
    this.productsForm
      .get('prodBasicInfo.prodCategory')
      .setValue(String(prod.prodCategory));
    this.productsForm.get('prodBasicInfo.nameAr').setValue(prod.nameAr);
    this.productsForm.get('prodBasicInfo.nameEn').setValue(prod.nameEn);
    this.productsForm.get('prodBasicInfo.currency').setValue(prod.currency);
    this.productsForm
      .get('prodBasicInfo.startDate')
      .setValue(prod.startDate ? moment(prod.startDate, 'DD/MM/YYYY').toDate() : null);
    this.productsForm
      .get('prodBasicInfo.endDate')
      .setValue(prod.endDate ? moment(prod.endDate, 'DD/MM/YYYY').toDate() : null);
    this.productsForm.get('prodBasicInfo.cifGender').setValue(prod.cifGender);
    this.productsForm.get('prodBasicInfo.custAgeFrom').setValue(prod.custAgeFrom);
    this.productsForm.get('prodBasicInfo.custAgeTo').setValue(prod.custAgeTo);
    // second tab
    this.productsForm.get('prodSlidesInfo.fromNoofkst').setValue(prod.fromNoofkst);
    this.productsForm.get('prodSlidesInfo.toNoofkst').setValue(prod.toNoofkst);
    this.productsForm.get('prodSlidesInfo.kstPeriodType').setValue(prod.kstPeriodType);
    this.productsForm.get('prodSlidesInfo.kstPeriodValue').setValue(prod.kstPeriodValue);
    this.productsForm.get('prodSlidesInfo.kstDayStart').setValue(prod.kstDayStart);
    this.productsForm.get('prodSlidesInfo.kstDdStart').setValue(prod.kstDdStart);
    this.productsForm.get('prodSlidesInfo.kstRoundUpto').setValue(prod.kstRoundUpto);
    this.productsForm
      .get('prodSlidesInfo.gracePeriodKstdate')
      .setValue(prod.gracePeriodKstdate);
    this.productsForm
      .get('prodSlidesInfo.gracePeriodType')
      .setValue(prod.gracePeriodType);
    this.productsForm
      .get('prodSlidesInfo.autoKstUpdatePayFlag')
      .setValue(prod.autoKstUpdatePayFlag);
    this.productsForm.get('prodSlidesInfo.hangAfterDays').setValue(prod.hangAfterDays);
    this.productsForm.get('prodSlidesInfo.legalAfterDays').setValue(prod.legalAfterDays);
    console.log('prod.kstUploadManually', prod.kstUploadManually);
    this.productsForm
      .get('prodSlidesInfo.kstUploadManually')
      .setValue(prod.kstUploadManually);

    // tab 3
    this.productsForm.get('prodFinesInfo.penaltyFlag').setValue(prod.penaltyFlag);
    if (prod.penaltyFlag === 'Y') {
      this.productsForm.get('prodFinesInfo.penaltyMaxMethod').enable();
      this.productsForm.get('prodFinesInfo.penaltyMaxPerKst').enable();
      this.productsForm
        .get('prodFinesInfo.penaltyMaxMethod')
        .setValue(prod.penaltyMaxMethod);
      this.productsForm
        .get('prodFinesInfo.penaltyMaxPerKst')
        .setValue(prod.penaltyMaxPerKst);
    }
    // tab 4
    this.productsForm
      .get('prodNatureInfo.collectionDaysFrom')
      .setValue(prod?.collectionDaysFrom);
    this.productsForm.get('prodNatureInfo.topupActive').setValue(prod?.topupActive);
    this.productsForm.get('prodNatureInfo.custBeGrant').setValue(prod?.custBeGrant);
    this.productsForm
      .get('prodNatureInfo.collectionDaysFrom')
      .setValue(prod?.collectionDaysFrom);
    this.productsForm
      .get('prodNatureInfo.collectionDaysTo')
      .setValue(prod?.collectionDaysTo);
    this.productsForm
      .get('prodNatureInfo.collectionDaysFromSep')
      .setValue(prod?.collectionDaysFromSep);
    this.productsForm
      .get('prodNatureInfo.collectionDaysToSep')
      .setValue(prod?.collectionDaysToSep);
    this.productsForm
      .get('prodNatureInfo.collectionReviewFlag')
      .setValue(prod?.collectionReviewFlag);
    this.productsForm
      .get('prodNatureInfo.multiServicePerCust')
      .setValue(prod?.multiServicePerCust);
    this.productsForm
      .get('prodNatureInfo.creditLimitFlag')
      .setValue(prod?.creditLimitFlag);
    this.productsForm
      .get('prodNatureInfo.segmentationFlag')
      .setValue(prod?.segmentationFlag);
    this.productsForm.get('prodNatureInfo.orgFlag').setValue(prod?.orgFlag);
    // late fines == penaltyGroup
    this.productsForm
      .get('penaltyGroup.calcMethod')
      .setValue(this.penaltyGroup.calcMethod);
    this.productsForm
      .get('penaltyGroup.calcPeriod')
      .setValue(this.penaltyGroup.calcPeriod);
    if (this.penaltyGroup.detailsl && this.penaltyGroup.detailsl.length > 0) {
      (this.productsForm.get('penaltyGroup.details') as FormArray).removeAt(0);
      this.penaltyGroup.detailsl.forEach((ele) => {
        (this.productsForm.get('penaltyGroup.details') as FormArray).push(
          this.getFormBuilder.group({
            penaltyCode: [ele.penaltyCode],
            fromDay: [ele.fromDay, [Validators.required]],
            toDay: [ele.toDay, [Validators.required]],
            fromKstAmt: [ele.fromKstAmt, [Validators.required]],
            toKstAmt: [ele.toKstAmt, [Validators.required]],
            penaltyRate: [ele.penaltyRate],
            penaltyAmt: [ele.penaltyAmt],
          })
        );
      });
    }

    // additional data goes here //
    // << fund data >> //
    if (data.productsFundEntities && data.productsFundEntities.length > 0) {
      this.getFundingArray.removeAt(0);
      data.productsFundEntities.forEach((ele, idx) => {
        this.getFundingArray.push(
          this.getFormBuilder.group({
            defaultFund: [ele.defaultFund],
            fsCode: [ele.fsCode, [Validators.required]],
          })
        );
      });
    }
    // issue source data
    if (data.productsIssueSourceEntities && data.productsIssueSourceEntities.length > 0) {
      console.log(data.productsIssueSourceEntities);
      this.getIssueSourceArray.removeAt(0);
      data.productsIssueSourceEntities.forEach((ele, idx) => {
        this.getIssueSourceArray.push(
          this.getFormBuilder.group({
            defaultValue: [ele.defaultValue ?? 'N'],
            sourceCode: [ele.sourceCode, [Validators.required]],
          })
        );
      });
    }
    // insurance data
    if (data.productsInsuranceCoEntities && data.productsInsuranceCoEntities.length > 0) {
      this.getInsuranceCompanyArray.removeAt(0);
      data.productsInsuranceCoEntities.forEach((ele, idx) => {
        this.getInsuranceCompanyArray.push(
          this.getFormBuilder.group({
            insType: [String(ele.insType).valueOf(), [Validators.required]],
            insRate: [ele.insRate, [Validators.required]],
            coCode: [ele.coCode, [Validators.required]],
          })
        );
      });
    }
  }
}
