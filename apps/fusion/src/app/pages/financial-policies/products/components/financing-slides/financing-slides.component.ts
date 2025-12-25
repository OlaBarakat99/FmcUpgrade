import {
  Component,
  EventEmitter,
  Injector,
  Input,
  OnInit,
  Output,
  ViewChild,
  SimpleChanges,
} from '@angular/core';
import { FormArray, FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { MenuItem } from 'primeng/api';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { Menu } from 'primeng/menu';
import { AddSlideModalComponent } from '../add-slide-modal/add-slide-modal.component';
import { FinancingExpensesModalComponent } from '../financing-expenses-modal/financing-expenses-modal.component';
import { SlideRequestDocsModalComponent } from '../slide-request-docs-modal/slide-request-docs-modal.component';
import { SlideShapesModalComponent } from '../slide-shapes-modal/slide-shapes-modal.component';
import { ProductsService } from '@microSharedLib/services/products.service';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { forkJoin, lastValueFrom } from 'rxjs';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { productsLayersEntity } from '@microSharedLib/core/models/interfaace/Entity/ProductsEntity.interface';
import * as moment from 'moment';

@Component({
    selector: 'micro-finance-financing-slides',
    templateUrl: './financing-slides.component.html',
    styleUrls: ['./financing-slides.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FinancingSlidesComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  @Input('formInstance') formInstance: FormGroup;
  slideForm!: FormGroup;
  tableData: productsLayersEntity[] = [];
  tableMenuActions: MenuItem[] = [];
  @ViewChild('tableMenu') tableMenu!: Menu;
  @Input('isEditMode') isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'INSERT';
  @Input('layersData') layersData: productsLayersEntity[];
  @Output('copyDataRefresh') copyDataRefresh: EventEmitter<any> = new EventEmitter<any>(
    true
  );
  selectedRow: any = null;
  selectedIndex!: number;
  riskList: any[] = [];
  workProcedreList: any[] = [];
  requestTypeList: any[] = [];
  expensesCodeList: any[] = [];
  docTypeList: any[] = [];
  workflowStage: any[] = [];
  docList: any[] = [];
  stepsList: any[] = [];
  iScoreQueryTypesList: any[] = [];
  constructor(
    injector: Injector,
    private dialogService: DialogService,
    private productService: ProductsService,
    private lookupService: ApplicationLookupsService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.PROD-FINANCING-SLIDES.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.createSlideForm();
    this.getLookupOnStart();
    this.translateHeaderMenuItems(
      this.tableMenuActions,
      this.tableMenuActions,
      this.messageTranslationPrefix
    );
    this.getScreenPermissionOnStart();
    this.populateTableMenu();
    this.tableData = this.layersData ?? [];
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.tableData = this.layersData ?? [];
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

  createSlideForm() {
    this.slideForm = this.getFormBuilder.group({
      layerCode: [{ value: null, disabled: true }],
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
      fromAmount: [0, [Validators.required]],
      toAmount: [0, [Validators.required]],
      wfCode: [null, [Validators.required]],
      wfCodeRenew: [null, [Validators.required]],
      lowRiskIntCode: [null, [Validators.required]],
      midRiskIntCode: [null, [Validators.required]],
      hiRiskIntCode: [null, [Validators.required]],
      maxOfGrantors: [1, [Validators.required]],
      iscoreQueryType: [null, [Validators.required]],
      gpsRequired: ['N'],
      productExpensesEntitieslist: this.getFormBuilder.array([]),
      productsDocsDatas: this.getFormBuilder.array([]),
      productTmpReportsEntities: this.getFormBuilder.array([]),
    });
  }

  get getProductExpensesArray() {
    return this.slideForm.get('productExpensesEntitieslist') as FormArray;
  }

  get getproductDocsArray() {
    return this.slideForm.get('productsDocsDatas') as FormArray;
  }

  get getproductTempReportArray() {
    return this.slideForm.get('productTmpReportsEntities') as FormArray;
  }

  async populateTableMenu() {
    this.tableMenuActions = [
      {
        id: 'SLIDE-TABLE-DATA',
        label: '',
        command: () => {
          this.viewEditSlideData();
        },
      },
      {
        id: 'SLIDE-TABLE-FINANCE-EXPENSE',
        label: '',
        command: () => {
          this.addFinanceExpenses();
        },
      },
      {
        id: 'SLIDE-TABLE-APP-DOCS',
        label: '',
        command: () => {
          this.addRequestDocs();
        },
      },
      {
        id: 'SLIDE-TABLE-MODELS',
        label: '',
        command: () => {
          this.addShapeReport();
        },
      },
      {
        id: 'SLIDE-TABLE-COPY',
        label: '',
        command: () => {
          this.copySlideData();
        },
      },
    ];
  }

  toggleMenu(e: any, item: any, idx: number) {
    this.selectedRow = item;
    this.selectedIndex = idx;
    this.translateHeaderMenuItems(
      this.tableMenuActions,
      this.tableMenuActions,
      this.messageTranslationPrefix
    );
    this.tableMenu.toggle(e);
  }

  translateHeaderMenuItems(
    childeren: MenuItem[],
    outItem: any,
    translationPrefix = this.commonMessages
  ) {
    for (let item of childeren) {
      if (item.separator) continue;
      item.label = this.getTranslation().instant(`${translationPrefix}${item.id}`);
      if (item.items) {
        this.translateHeaderMenuItems(item.items, outItem);
      }
    }
    outItem = [...childeren];
  }

  getLookupOnStart() {
    forkJoin([
      this.productService.getAllRisk(),
      this.lookupService.getWorkProcedure(),
      this.lookupService.getDomainSystemLoanStatus(),
      this.productService.getExpenses(),
      this.lookupService.getAllDocuments(),
      this.lookupService.getAllWorkflowStage(),
      this.lookupService.getAllIscoreQueryTypes(),
    ])
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.riskList = data[0].result;
        this.workProcedreList = data[1].result;
        this.requestTypeList = data[2].result;
        this.expensesCodeList = data[3].result;
        this.docTypeList = data[4].result;
        this.workflowStage = data[5].result;
        this.iScoreQueryTypesList = data[6].result.map((x) => {
          return {
            ...x,
            codeId: Number(x.codeId),
          };
        });
      });
  }

  addNewSlide() {
    let ref: DynamicDialogRef;
    (this.slideForm.get('productsDocsDatas') as FormArray).clear();
    (this.slideForm.get('productTmpReportsEntities') as FormArray).clear();
    (this.slideForm.get('productExpensesEntitieslist') as FormArray).clear();
    if (this.riskList && this.iScoreQueryTypesList && this.workProcedreList) {
      ref = this.dialogService.open(AddSlideModalComponent, {
        modal: true,
        rtl: true,
        closable: false,
        closeOnEscape: false,
        showHeader: false,
        width: '75vw',
        data: {
          formInstance: this.slideForm,
          isEditMode: 'INSERT',
          iScoreQueryTypesList: this.iScoreQueryTypesList,
          riskList: this.riskList,
          workProcedreList: this.workProcedreList,
          prodType: +this.formInstance.get('prodBasicInfo.prodType').value,
          loanType: +this.formInstance.get('prodBasicInfo.loanType').value,
        },
      });
    }

    ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {
      if (data.cancel && !data.confirm) {
        this.slideForm.setErrors(null);
        this.slideForm.reset({});
      }
      if (!data.cancel && data.confirm) {
        if (data.result) {
          this.tableData = [...this.tableData, data.result];
        }
      }
    });
  }

  viewEditSlideData() {
    this.populateSlideData(this.selectedRow);
    this.populateExpensesArrays();
    this.populateRequestDocsArrays();
    this.populateShapeReportArrays();
    const ref = this.dialogService.open(AddSlideModalComponent, {
      modal: true,
      rtl: true,
      closable: false,
      closeOnEscape: false,
      showHeader: false,
      width: '75vw',
      data: {
        formInstance: this.slideForm,
        isEditMode: 'UPDATE',
        data: this.selectedRow,
        riskList: this.riskList,
        iScoreQueryTypesList: this.iScoreQueryTypesList,
        workProcedreList: this.workProcedreList,
        prodType: +this.formInstance.get('prodBasicInfo.prodType').value,
        loanType: +this.formInstance.get('prodBasicInfo.loanType').value,
      },
    });

    ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {
      if (data.cancel && !data.confirm) {
        console.log('slide dialog close');
      }
      if (!data.cancel && data.confirm) {
        const data = this.slideForm.getRawValue();
        this.tableData.splice(this.selectedIndex, 1, data);
      }
    });
  }

  addFinanceExpenses() {
    // this.getProductExpensesArray
    //   .getRawValue()
    //   .forEach((ele, idx) => this.getProductExpensesArray.removeAt(idx));
    this.populateSlideData(this.selectedRow);
    this.populateExpensesArrays();
    // this.getProductExpensesArray.push(this.addExpensesItem());
    const ref = this.dialogService.open(FinancingExpensesModalComponent, {
      modal: true,
      rtl: true,
      closable: false,
      closeOnEscape: false,
      showHeader: false,
      width: '60vw',
      height: '75%',
      data: {
        formInstance: this.slideForm,
        isEditMode: 'INSERT',
        requestTypeList: this.requestTypeList,
        expensesCodeList: this.expensesCodeList,
        data: this.selectedRow,
      },
    });

    ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {
      if (data.cancel && !data.confirm) {
        // remove added item on close
        if (this.selectedRow.productExpensesEntitieslist) {
          // this.getProductExpensesArray.removeAt(0);
          this.selectedRow.productExpensesEntitieslist.forEach((ele, idx) => {
            this.getProductExpensesArray.removeAt(idx);
          });
        }
      }
      if (!data.cancel && data.confirm) {
        const data = {
          ...this.slideForm.getRawValue(),
          productsDocsDatas: this.selectedRow.productsDocsDatas,
          productTmpReportsEntities: this.selectedRow.productTmpReportsEntities,
        };
        this.update(data);
        this.tableData.splice(this.selectedIndex, 1, data);
      }
    });
  }

  /**
   * @description add expenses item ot array
   */
  addExpensesItem() {
    return this.getFormBuilder.group({
      expCode: [null, [Validators.required]],
      renew: ['ALL', [Validators.required]],
      startDate: [moment(new Date()).format('DD/MM/YYYY')],
      endDate: [null],
    });
  }

  // second selection
  addRequestDocs() {
    // this.getproductDocsArray
    //   .getRawValue()
    //   .forEach((ele, idx) => this.getproductDocsArray.removeAt(idx));
    this.populateSlideData(this.selectedRow);
    this.populateRequestDocsArrays();
    // this.getproductDocsArray.push(this.addRequestDocItem());
    const ref = this.dialogService.open(SlideRequestDocsModalComponent, {
      modal: true,
      rtl: true,
      closable: false,
      closeOnEscape: false,
      showHeader: false,
      width: '75vw',
      height: '75%',
      data: {
        formInstance: this.slideForm,
        isEditMode: 'INSERT',
        data: this.selectedRow,
        docTypeList: this.docTypeList,
        workflowStage: this.workflowStage,
      },
    });

    ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {
      if (data.cancel && !data.confirm) {
        // remove added item on close
        if (this.selectedRow.productsDocsDatas) {
          // this.getproductDocsArray.removeAt(0);
          this.selectedRow.productsDocsDatas.forEach((ele, idx) => {
            this.getproductDocsArray.removeAt(idx);
          });
        }

        if (this.getproductDocsArray.invalid) {
          this.getproductDocsArray.removeAt(
            this.getproductDocsArray.getRawValue().length - 1
          );
        }
      }
      if (!data.cancel && data.confirm) {
        const data = {
          ...this.slideForm.getRawValue(),
          productExpensesEntitieslist: this.selectedRow.productExpensesEntitieslist,
          productTmpReportsEntities: this.selectedRow.productTmpReportsEntities,
        };
        this.update(data);
        this.tableData.splice(this.selectedIndex, 1, data);
      }
    });
  }

  /**
   * @description add request docs
   */
  addRequestDocItem() {
    return this.getFormBuilder.group({
      docId: [null, [Validators.required]],
      docType: [null, [Validators.required]],
      fileExtension: ['pdf'],
      visibleStages: [null, [Validators.required]],
      enabledStages: [null, [Validators.required]],
      requiredFlag: ['Y'],
      docList: [[]],
    });
  }

  async addShapeReport() {
    // this.getproductTempReportArray
    //   .getRawValue()
    //   .forEach((ele, idx) => this.getproductTempReportArray.removeAt(idx));
    this.populateSlideData(this.selectedRow);
    this.populateShapeReportArrays();
    // this.getproductTempReportArray.push(this.addShapeReportItem());
    let [reviewStepList, reportsRolesList] = await forkJoin([
      this.lookupService.getAllReviewStageById(this.slideForm.get('wfCode').value),
      this.lookupService.getAllStageRoles(),
    ]).toPromise();

    const ref = this.dialogService.open(SlideShapesModalComponent, {
      modal: true,
      rtl: true,
      closable: false,
      closeOnEscape: false,
      showHeader: false,
      width: '75vw',
      height: '75%',
      data: {
        formInstance: this.slideForm,
        isEditMode: 'INSERT',
        reviewStepList: reviewStepList.result,
        reportsRolesList: reportsRolesList.result,
      },
    });

    ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {
      if (data.cancel && !data.confirm) {
        // remove added item on close
        if (this.selectedRow.productTmpReportsEntities) {
          // this.getProductExpensesArray.clear();
          this.selectedRow.productTmpReportsEntities.forEach((ele, idx) => {
            this.getProductExpensesArray.removeAt(idx);
          });
        }
      }
      if (!data.cancel && data.confirm) {
        const data = {
          ...this.slideForm.getRawValue(),
          productExpensesEntitieslist: this.selectedRow.productExpensesEntitieslist,
          productsDocsDatas: this.selectedRow.productsDocsDatas,
        };
        this.update(data);
        this.tableData.splice(this.selectedIndex, 1, data);
      }
    });
  }

  populateSlideData(selectedRow: any) {
    this.slideForm.patchValue({
      layerCode: selectedRow.layerCode,
      nameAr: selectedRow.nameAr,
      nameEn: selectedRow.nameEn,
      fromAmount: selectedRow.fromAmount,
      toAmount: selectedRow.toAmount,
      wfCode: String(selectedRow.wfCode).valueOf(),
      wfCodeRenew: String(selectedRow.wfCodeRenew).valueOf(),
      lowRiskIntCode: selectedRow.lowRiskIntCode,
      midRiskIntCode: selectedRow.midRiskIntCode,
      hiRiskIntCode: selectedRow.hiRiskIntCode,
      maxOfGrantors: selectedRow.maxOfGrantors,
      iscoreQueryType: selectedRow.iscoreQueryType,
      gpsRequired: selectedRow.gpsRequired,
    });
  }

  /**
   * @description add expenses
   */
  addShapeReportItem() {
    return this.getFormBuilder.group({
      repCodes: [null, [Validators.required]],
      stageId: [null, [Validators.required]],
      wfCode: [this.slideForm.get('wfCode').value, [Validators.required]],
    });
  }

  /**
   * @description copy data
   */
  copySlideData() {
    const data = {
      ...this.slideForm.getRawValue(),
      prodType: +this.formInstance.get('prodBasicInfo.prodType').value,
      loanType: +this.formInstance.get('prodBasicInfo.loanType').value,
      layerCode: this.selectedRow.layerCode,
    };

    this.productService
      .copySlideData(data)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.result) {
          this.getAlertToaster().showToastSuccess('', 'Data Updated');
          this.copyDataRefresh.emit(true);
          this.tableData = this.layersData ?? [];
        } else {
          this.getAlertToaster().showToastError('', 'An Erro while save list');
        }
      });
  }

  /**
   * @description post and create slide form */
  save() {
    if (this.slideForm.invalid) {
      this.slideForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn(
        '',
        'please complete all layers required data'
      );
    } else {
      const data = {
        ...this.slideForm.getRawValue(),
        prodType: +this.formInstance.get('prodBasicInfo.prodType').value,
        loanType: +this.formInstance.get('prodBasicInfo.loanType').value,
      };
      this.productService
        .addProductLayers(data)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.result) {
            this.tableData = [...this.tableData, data.result];
            this.getAlertToaster().showToastSuccess('', 'New slide/layer added');
          } else {
            this.getAlertToaster().showToastError('', 'An Erro while save list');
          }
        });
    }
  }

  /**
   * @description update slide form */
  update(updateData: any) {
    if (this.slideForm.invalid) {
      this.slideForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn(
        '',
        'please complete all layers required data'
      );
    } else {
      const data = {
        ...updateData,
        prodType: +this.formInstance.get('prodBasicInfo.prodType').value,
        loanType: +this.formInstance.get('prodBasicInfo.loanType').value,
      };
      data.productTmpReportsEntities.forEach((element) => {
        element.wfCode = Number(this.slideForm.get('wfCode').value);
      });

      this.productService
        .updateProductLayers(data)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.result) {
            this.getAlertToaster().showToastSuccess('', 'Data Updated');
          } else {
            this.getAlertToaster().showToastError('', 'An Erro while save list');
          }
        });
    }
  }

  /** step 1 */
  populateExpensesArrays() {
    if (this.selectedRow.productExpensesEntitieslist.length >= 0) {
      this.getProductExpensesArray
        .getRawValue()
        .forEach((ele, idx) => this.getProductExpensesArray.removeAt(idx));
      this.getProductExpensesArray.removeAt(0);
      this.selectedRow.productExpensesEntitieslist.forEach((ele) => {
        this.getProductExpensesArray.push(
          this.getFormBuilder.group({
            expCode: [ele.expCode, [Validators.required]],
            renew: [ele.renew, [Validators.required]],
            startDate: [ele.startDate],
          })
        );
      });
    }
  }

  /** step 2 docs */
  async populateRequestDocsArrays() {
    if (this.selectedRow.productsDocsDatas.length > 0) {
      this.getproductDocsArray
        .getRawValue()
        .forEach((ele, idx) => this.getproductDocsArray.removeAt(idx));
      this.getproductDocsArray.clear();
      this.selectedRow.productsDocsDatas.forEach(async (ele: any) => {
        let res = (
          await lastValueFrom(this.lookupService.getDocumentsSubtype(ele.docType))
        ).result;
        console.log(res);

        this.getproductDocsArray.push(
          this.getFormBuilder.group({
            docId: [ele.docId, [Validators.required]],
            docType: [String(ele.docType).valueOf(), [Validators.required]],
            fileExtension: [ele.fileExtension],
            visibleStages: [
              ele.visibleStages.map((ele) => String(ele).valueOf()),
              [Validators.required],
            ],
            enabledStages: [
              ele.enabledStages.map((ele) => String(ele).valueOf()),
              [Validators.required],
            ],
            requiredFlag: [ele.requiredFlag],
            docList: [res],
          })
        );
      });
    }
  }

  /** step 3 shape */
  populateShapeReportArrays() {
    if (this.selectedRow.productTmpReportsEntities.length > 0) {
      this.getproductTempReportArray.clear();
      this.selectedRow.productTmpReportsEntities.forEach((ele: any) => {
        this.getproductTempReportArray.push(
          this.getFormBuilder.group({
            repCodes: [ele.repCodes, [Validators.required]],
            stageId: [ele.stageId, [Validators.required]],
            wfCode: [ele.wfCode, [Validators.required]],
          })
        );
      });
    }
  }
}
