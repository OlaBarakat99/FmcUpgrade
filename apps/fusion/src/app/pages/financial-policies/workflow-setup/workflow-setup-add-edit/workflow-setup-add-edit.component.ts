import { Component, Injector, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormArray, FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { WorkflowSetupService } from '@microSharedLib/services/workflow-setup.service';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { MenuItem } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { Menu } from 'primeng/menu';
import { forkJoin, lastValueFrom } from 'rxjs';
import { ReviewModalComponent } from '../components/review-modal/review-modal.component';
import { PermissionModalComponent } from '../components/permission-modal/permission-modal.component';
import { AcceptProcedureModalComponent } from '../components/accept-procedure-modal/accept-procedure-modal.component';
import { RequestInfoModalComponent } from '../components/request-info-modal/request-info-modal.component';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { WorkflowModel } from '@microSharedLib/core/models/interfaace/Entity/WorkflowModel.interface';

@Component({
    selector: 'micro-finance-workflow-setup-add-edit',
    templateUrl: './workflow-setup-add-edit.component.html',
    styleUrls: ['./workflow-setup-add-edit.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class WorkflowSetupAddEditComponent extends FusionBase implements OnInit {
  currentLanguage = '';
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'INSERT';
  stepperItems: MenuItem[] = [
    { id: 'WORKFLOW-PROC-TEXT', label: '', icon: 'pi pi-home' },
    { id: 'WORKFLOW-REQ-FLOW-TEXT', label: '', icon: 'pi pi-wallet' },
  ];
  @ViewChild('stepsMenu') stepsMenu!: Menu;
  stepperActiveIndex = 0;
  workflowForm: FormGroup;
  stepList: any = [];
  selectedStepsArray: any[] = [];
  tableMenuActions: any[] = [];
  selectedItem: any;
  selectedparentIndex!: number;
  tableData: unknown[] = [];
  prodTypeList: any[] = [];
  constructor(
    injector: Injector,
    private workflowService: WorkflowSetupService,
    private dialogService: DialogService,
    private lookupService: ApplicationLookupsService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.WORKFLOW-SETUP-ADD-EDIT.MESSAGES.';
  }

  ngOnInit(): void {
    this.translateHeaderMenuItems(
      this.stepperItems,
      this.stepperItems,
      this.messageTranslationPrefix
    );
    this.translateHeaderMenuItems(
      this.tableMenuActions,
      this.tableMenuActions,
      this.messageTranslationPrefix
    );
    this.populateTableMenu();
    this.getAppLanguage();
    this.createWorkFlowForm();
    this.getLookupOnStart();
    this.getParamsOnStart();
    this.getScreenPermissionOnStart();
  }

  override getAppLanguage(): void {
    this.currentLanguage = this.getFusionHelper().getActiveLanguage(
      LocalStorageKeys.APP_LANG
    );
    this.getTranslation()
      .onLangChange.pipe(untilDestroyed(this))
      .subscribe((lang) => {
        this.currentLanguage = lang?.lang;
        this.translateHeaderMenuItems(
          this.tableMenuActions,
          this.tableMenuActions,
          this.messageTranslationPrefix
        );
        this.translateHeaderMenuItems(
          this.stepperItems,
          this.stepperItems,
          this.messageTranslationPrefix
        );
      });
  }

  getLookupOnStart() {
    forkJoin([
      this.workflowService.getWorkflowStages(),
      this.lookupService.getAllPoductTypes(),
    ])
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.stepList = data[0].result;
        this.prodTypeList = data[1].result;
      });
  }

  createWorkFlowForm() {
    this.workflowForm = this.getFormBuilder.group({
      step1: this.getFormBuilder.group({
        nameAr: ['', [Validators.required, CustomValidation.isArabicAlphaNumeric]],
        nameEn: ['', [Validators.required, CustomValidation.isEnglishAlphaNumeric]],
        prodType: [null, [Validators.required]],
        wfCode: [null],
        selectedItems: [{ value: [], disabled: true }, [Validators.required]],
      }),
      wfStagesRows: this.getFormBuilder.array([this.stageRowItem()]),
    });
  }

  stageRowItem(rowIdx = 1) {
    return this.getFormBuilder.group({
      wfStagesEntity: this.getFormBuilder.group({
        stageId: [null, [Validators.required]], // المرحلة الحالية
        approveStageId: [null], // الموافقة إلي
        rejectStageId: [null], // الرفض إلي
        noOfApprove: [1],
        noOfReview: [1],
        seq: [rowIdx], // row index
        wfCode: [null],
        wfStagesRolesEntities: this.getFormBuilder.array([this.roleItem()]),
        wfStagesBtnsEntities: this.getFormBuilder.array([]),
        wfStagesTabsEntities: this.getFormBuilder.group({
          enabledTabs: [null, [Validators.required]],
          visibleTabs: [null, [Validators.required]],
        }),
      }),
    });
  }

  addWfStageRowItem() {
    if (this.getWfStageRowsArray.at(this.getWfStageRowsArray.length - 1).invalid) {
      this.getAlertToaster().showToastWarn('', 'Pleae complete current row');
      this.getWfStageRowsArray.at(this.getWfStageRowsArray.length - 1).markAllAsTouched();
    } else {
      this.getWfStageRowsArray.push(
        this.stageRowItem(this.getWfStageRowsArray.length + 1)
      );
    }
  }

  deleteWfStageRowItem(idx) {
    console.log(idx);
    this.getWfStageRowsArray.removeAt(idx);
  }

  getWfBtnEntityArray() {
    return (this.workflowForm.get('wfStagesRows') as FormArray)
      .at(this.selectedparentIndex)
      .get('wfStagesEntity.wfStagesBtnsEntities') as FormArray;
  }

  getWfRolesEntityArray() {
    return (this.workflowForm.get('wfStagesRows') as FormArray)
      .at(this.selectedparentIndex)
      .get('wfStagesEntity.wfStagesRolesEntities') as FormArray;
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

  toggleMenu(e: any, parentIdx: number) {
    this.selectedparentIndex = parentIdx;
    this.translateHeaderMenuItems(
      this.tableMenuActions,
      this.tableMenuActions,
      this.messageTranslationPrefix
    );
    this.stepsMenu.toggle(e);
  }

  async populateTableMenu() {
    this.tableMenuActions = [
      {
        id: 'STAGE-REVIEW-TEXT',
        label: '',
        icon: 'pi pi-pencil mx-2',
        command: () => {
          this.openReviewModal();
        },
      },
      {
        id: 'STAGE-ROLES-TEXT',
        label: '',
        icon: 'pi pi-trash mx-2',
        command: () => {
          this.openPermissionModal();
        },
      },
      {
        id: 'STAGE-ACCEPT-PROC-TEXT',
        label: '',
        icon: 'pi pi-eye mx-2',
        command: () => {
          this.openAcceptProcedureModal();
        },
      },
      {
        id: 'STAGE-REQUEST-INFO-TEXT',
        label: '',
        icon: 'pi pi-eye mx-2',
        command: () => {
          this.openRequestInfoModal();
        },
      },
    ];
  }

  openReviewModal() {
    let ref = this.dialogService.open(ReviewModalComponent, {
      width: '75vw',
      modal: true,
      rtl: true,
      showHeader: false,
      closeOnEscape: false,
      closable: false,
      data: {
        formInstance: this.workflowForm,
        parentIndex: this.selectedparentIndex,
        isEditMode: this.isEditMode,
        approveCount: this.getWfStageEntity(this.selectedparentIndex).get('noOfApprove')
          .value,
        reviewCount: this.getWfStageEntity(this.selectedparentIndex).get('noOfReview')
          .value,
      },
    });

    ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {
      if (data.cancel && !data.confirm) {
        console.log('cancel state');
      }

      if (!data.cancel && data.confirm) {
        let rowData = data.data;
        this.getWfStageEntity(this.selectedparentIndex)
          .get('noOfApprove')
          .setValue(rowData.approveCount);
        this.getWfStageEntity(this.selectedparentIndex)
          .get('noOfReview')
          .setValue(rowData.reviewCount);
      }
    });
  }

  openPermissionModal() {
    let ref = this.dialogService.open(PermissionModalComponent, {
      width: '75vw',
      height: '75%',
      modal: true,
      rtl: true,
      showHeader: false,
      closeOnEscape: false,
      closable: false,
      data: {
        formInstance: this.workflowForm,
        parentIndex: this.selectedparentIndex,
        isEditMode: this.isEditMode,
      },
    });

    ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {
      if (data.cancel && !data.confirm) {
        console.log('cancel state');
      }

      if (!data.cancel && data.confirm) {
      }
    });
  }

  openAcceptProcedureModal() {
    let ref = this.dialogService.open(AcceptProcedureModalComponent, {
      width: '75vw',
      modal: true,
      rtl: true,
      showHeader: false,
      closeOnEscape: false,
      closable: false,
      data: {
        formInstance: this.workflowForm,
        parentIndex: this.selectedparentIndex,
        isEditMode: this.isEditMode,
      },
    });

    ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {
      if (data.cancel && !data.confirm) {
        console.log('cancel state');
      }

      if (!data.cancel && data.confirm) {
      }
    });
  }
  openRequestInfoModal() {
    let ref = this.dialogService.open(RequestInfoModalComponent, {
      width: '75vw',
      modal: true,
      rtl: true,
      showHeader: false,
      closeOnEscape: false,
      closable: false,
      data: {
        formInstance: this.workflowForm,
        parentIndex: this.selectedparentIndex,
      },
    });

    ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {
      if (data.cancel && !data.confirm) {
        console.log('cancel state');
      }

      if (!data.cancel && data.confirm) {
      }
    });
  }

  roleItem() {
    return this.getFormBuilder.group({
      roleId: [null, [Validators.required]],
      maxNoOfTkts: [999, [Validators.required]],
      maxTimePinding: [999, [Validators.required]],
      reviewRegion: [null, [Validators.required]],
    });
  }

  buttonItem() {
    return this.getFormBuilder.group({
      btnId: [''],
      stageId: [null],
      visibleProperty: [null],
      wfCode: [null],
    });
  }

  getWfStageEntity(parentIdx: number) {
    return (this.workflowForm.get('wfStagesRows') as FormArray)
      .at(parentIdx)
      .get('wfStagesEntity') as FormGroup;
  }

  get getWfStageRowsArray() {
    return this.workflowForm.get('wfStagesRows') as FormArray;
  }

  onNamesChanges() {
    const { nameAr, nameEn } = this.workflowForm.get('step1').getRawValue();
    if (nameAr && nameEn) {
      this.workflowForm.get('step1.selectedItems').enable();
    } else {
      this.workflowForm.get('step1.selectedItems').disable();
    }
  }

  onApproveStageChanges(event, rowIdx) {
    let stageId = this.getWfStageEntity(rowIdx).get('stageId').value;
    if (event === stageId) {
      this.getWfStageEntity(rowIdx).get('approveStageId').markAllAsTouched();

      this.getAlertToaster().showToastWarn(
        '',
        'Please Select Stage Diffrent From Current Stage'
      );
      this.getWfStageEntity(rowIdx)
        .get('approveStageId')
        .setErrors({ required: true }, { emitEvent: true });
    }
  }

  onRejectStageChanges(event, rowIdx) {
    console.log(this.getWfStageEntity(rowIdx));
    let stageId = this.getWfStageEntity(rowIdx).get('stageId').value;
    if (event === stageId) {
      this.getWfStageEntity(rowIdx).get('rejectStageId').markAllAsTouched();
      this.getAlertToaster().showToastWarn(
        '',
        'Please Select Stage Different From Current Stage'
      );
      this.getWfStageEntity(rowIdx)
        .get('rejectStageId')
        .setErrors({ required: true }, { emitEvent: true });
    }
  }

  nextStep() {
    if (this.workflowForm.get('step1').invalid) {
      this.getAlertToaster().showToastWarn('', 'Please complete first step');
      this.workflowForm.get('step1').markAllAsTouched();
    } else {
      this.populateNextStep();
      this.stepperActiveIndex = 1;
    }
  }

  populateNextStep() {
    let steps: any[] = this.workflowForm.get('step1.selectedItems').value;
    this.selectedStepsArray = [
      ...this.stepList.filter(
        (ele) => steps.indexOf(String(ele.codeId).valueOf()) !== -1
      ),
    ];
  }

  backToFirstStep() {
    this.stepperActiveIndex = 0;
  }

  save() {
    if (this.workflowForm.invalid) {
      this.getAlertToaster().showToastWarn('', 'Pleae complete all workflow steps');
      this.workflowForm.markAllAsTouched();
    } else {
      const formData = this.workflowForm.getRawValue();
      const { step1, ...rest } = this.workflowForm.getRawValue();
      delete step1.selectedItems;
      rest.wfStagesRows.wfStagesEntity = rest.wfStagesRows.map((ele, i) => {
        return (ele.wfStagesEntity = { ...ele.wfStagesEntity, seq: i + 1 });
      });
      this.workflowService
        .createWorkflow({ ...step1, ...rest, prodType: +step1.prodType })
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.getAlertToaster().showToastSuccess(
              '',
              this.Locz(`${this.commonMessages}CREATED-TEXT`)
            );
            this.getRouter().navigate(['/financial-policies/workflow-setup']);
          }
        });
    }
  }

  update() {
    if (this.workflowForm.invalid) {
      this.getAlertToaster().showToastWarn('', 'Pleae complete all workflow steps');
      this.workflowForm.markAllAsTouched();
    } else {
      const formData = this.workflowForm.getRawValue();
      const { step1, ...rest } = this.workflowForm.getRawValue();
      rest.wfStagesRows.wfStagesEntity = rest.wfStagesRows.map((ele, i) => {
        return (ele.wfStagesEntity = { ...ele.wfStagesEntity, seq: i + 1 });
      });
      delete step1.selectedItems;
      this.workflowService
        .updateWorkflow({ ...step1, ...rest, prodType: +step1.prodType })
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.getAlertToaster().showToastSuccess(
              '',
              this.Locz(`${this.commonMessages}UPDATED-TEXT`)
            );
            this.getRouter().navigate(['/financial-policies/workflow-setup']);
          }
        });
    }
  }

  async getParamsOnStart() {
    this.getActivatedRoute()
      .params.pipe(untilDestroyed(this))
      .subscribe(async (data) => {
        if (data && data['wfcode']) {
          await this.getOneWfStage(data['wfcode']);

          this.workflowForm.get('step1.prodType').disable();
          if (data['mode']) {
            this.isEditMode = 'VIEW';
            this.workflowForm.disable();
            this.workflowForm.get('step1').disable();
            this.workflowForm.get('wfStagesRows').disable();
          } else {
            this.isEditMode = 'UPDATE';
            this.workflowForm.get('step1.prodType').disable();
          }
        }
      });
  }

  async getOneWfStage(wfcode: any) {
    try {
      let res = await (
        await lastValueFrom(
          this.workflowService.getOneWorkflow(wfcode).pipe(untilDestroyed(this))
        )
      ).result;
      res.wfStagesRows.forEach((ele) => {
        const buttons = ele.wfStagesEntity.wfStagesBtnsEntities;

        // Check if the button with btnId 'FRAUD' already exists
        const fraudButtonExists = buttons.some((button) => button.btnId === 'FRAUD');

        // If the button does not exist, push the new button
        if (!fraudButtonExists) {
          buttons.push({
            btnId: 'FRAUD',
            visibleProperty: 'N',
          });
        }
      });

      console.log(res.wfStagesRows);
      this.populateWfForm(res);
    } catch (error) {}
  }

  populateWfForm(data: WorkflowModel) {
    let selectedItems: any[] = [];

    this.workflowForm.get('step1.nameAr').setValue(data.nameAr);
    this.workflowForm.get('step1.nameEn').setValue(data.nameEn);
    this.workflowForm
      .get('step1.prodType')
      .setValue(String(data.prodType).valueOf() ?? '1');
    this.workflowForm.get('step1.wfCode').setValue(data.wfCode);
    if (data.nameAr && data.nameEn) {
      this.workflowForm.get('step1.selectedItems').enable();
    }

    // populate arrays

    if (data.wfStagesRows.length > 0) {
      // remove first item
      this.getWfStageRowsArray.removeAt(0);
      data.wfStagesRows.forEach((st, idx: number) => {
        let stage = st.wfStagesEntity;
        this.getWfStageRowsArray.push(
          this.getFormBuilder.group({
            wfStagesEntity: this.getFormBuilder.group({
              stageId: [String(stage.stageId).valueOf(), [Validators.required]], // المرحلة الحالية
              rejectStageId: [String(stage.rejectStageId).valueOf()], // الرفض إلي
              approveStageId: [String(stage.approveStageId).valueOf()], // الموافقة إلي
              noOfApprove: [stage.noOfApprove],
              noOfReview: [stage.noOfReview],
              seq: [stage.seq], // row index
              wfCode: [stage.wfCode],
              wfStagesRolesEntities: this.getFormBuilder.array([]),
              wfStagesBtnsEntities: this.getFormBuilder.array([]),
              wfStagesTabsEntities: this.getFormBuilder.group({
                enabledTabs: [
                  stage.wfStagesTabsEntities.enabledTabs,
                  [Validators.required],
                ],
                visibleTabs: [
                  stage.wfStagesTabsEntities.visibleTabs,
                  [Validators.required],
                ],
              }),
            }),
          })
        );
        // populate roles array
        if (st.wfStagesEntity.wfStagesRolesEntities.length > 0) {
          // this.getWfRolesEntityArray().removeAt(0);
          st.wfStagesEntity.wfStagesRolesEntities.forEach((ele) => {
            (
              this.getWfStageRowsArray
                .at(idx)
                .get('wfStagesEntity.wfStagesRolesEntities') as FormArray
            ).push(
              this.getFormBuilder.group({
                maxNoOfTkts: [ele.maxNoOfTkts, [Validators.required]],
                maxTimePinding: [ele.maxTimePinding, [Validators.required]],
                reviewRegion: [ele.reviewRegion, [Validators.required]],
                roleId: [ele.roleId, [Validators.required]],
              })
            );
          });
        }
        // populate button array
        if (st.wfStagesEntity.wfStagesBtnsEntities.length > 0) {
          // this.getWfRolesEntityArray().removeAt(0);
          st.wfStagesEntity.wfStagesBtnsEntities.sort().forEach((ele) => {
            (
              this.getWfStageRowsArray
                .at(idx)
                .get('wfStagesEntity.wfStagesBtnsEntities') as FormArray
            ).push(
              this.getFormBuilder.group({
                btnId: [ele.btnId],
                visibleProperty: [ele.visibleProperty ?? 'N'],
              })
            );
          });
        }
        stage.stageId ? selectedItems.push(String(stage.stageId).valueOf()) : '';
        stage.rejectStageId
          ? selectedItems.push(String(stage.rejectStageId).valueOf())
          : '';
        stage.approveStageId
          ? selectedItems.push(String(stage.approveStageId).valueOf())
          : '';
      });
      // add selcted items
      this.workflowForm.get('step1.selectedItems').setValue([...new Set(selectedItems)]);
    }
  }
}
