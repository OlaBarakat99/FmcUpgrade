import { Component, Injector, OnInit, ViewChild } from '@angular/core';
import { FormGroup, UntypedFormArray, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { MenuItem } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { Menu } from 'primeng/menu';
import { forkJoin, lastValueFrom } from 'rxjs';
import { OffloadingService } from '@microSharedLib/services/offloading.service';
import { ReviewBtnsComponent } from '../modals/review-btns/review-btns.component';
import { ReviewDocsComponent } from '../modals/review-docs/review-docs.component';
import { ReviewLoanComponent } from '../modals/review-loan/review-loan.component';
import { LoanRolesComponent } from '../modals/loan-roles/loan-roles.component';

@Component({
    selector: 'micro-finance-approve-process-add-edit',
    templateUrl: './approve-process-add-edit.component.html',
    styleUrls: ['./approve-process-add-edit.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class ApproveProcessAddEditComponent extends FusionBase implements OnInit {
  currentLanguage = '';
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'INSERT';
  offloadingForm: FormGroup;
  tableMenuActions: any[] = [];
  selectedItem: any;
  tableData: unknown[] = [];
  @ViewChild('tableMenu') tableMenu!: Menu;
  selectedparentIndex: number;
  stagesList: [];
  approvedStagesList: [];

  constructor(
    injector: Injector,
    private offloadingService: OffloadingService,
    private dialogService: DialogService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.OFFLOADING-APPROVE-PROCESS.MESSAGES.';
  }

  ngOnInit(): void {
    this.populateTableMenu();
    this.getAppLanguage();
    this.createWorkFlowForm();
    this.getLookupOnStart();
    this.getParamsOnStart();
    this.getScreenPermissionOnStart();
    this.populateTableMenu();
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
    forkJoin([this.offloadingService.getAllStages()])
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        let dataResult = data[0].result.map((x) => {
          return {
            ...x,
            codeId: parseInt(x.codeId),
          };
        });
        this.stagesList = JSON.parse(JSON.stringify(dataResult));
        this.approvedStagesList = JSON.parse(JSON.stringify(dataResult));
      });
  }

  createWorkFlowForm() {
    this.offloadingForm = this.getFormBuilder.group({
      wfCode: [null],
      nameAr: ['', [Validators.required, CustomValidation.isArabicAlphaNumeric]],
      nameEn: ['', [Validators.required, CustomValidation.isEnglishAlphaNumeric]],
      data: this.getFormBuilder.array([
        this.getFormBuilder.group({
          approveStageId: [null],
          seq: [null],
          stageId: [null, [Validators.required]],
          tabIds: [[], []],
          roleIds: [[], []],
          docs: [[], []],
          btnIds: [[], []],
        }),
      ]),
    });
  }

  toggleMenu(e: any, item: any, i: any) {
    this.selectedItem = i;
    this.translateHeaderMenuItems(
      this.tableMenuActions,
      this.tableMenuActions,
      'PAGES.OFFLOADING-APPROVE-PROCESS.MESSAGES.'
    );
    this.tableMenu.toggle(e);
  }

  async populateTableMenu() {
    this.tableMenuActions = [
      {
        id: 'STAGE-REQUEST-ORDERS-TEXT',
        label: '',
        icon: 'pi pi-pencil mx-2',
        command: () => {
          this.openRequestOrdersModal();
        },
      },
      {
        id: 'LOAN-REVIEW-TEXT',
        label: '',
        icon: 'pi pi-pencil mx-2',
        command: () => {
          this.openLoanReviewModal();
        },
      },
      {
        id: 'LOAN-DOCUTMENTS-TEXT',
        label: '',
        icon: 'pi pi-pencil mx-2',
        command: () => {
          this.openDocumentsModal();
        },
      },
      {
        id: 'LOAN-ROLES-TEXT',
        label: '',
        icon: 'pi pi-pencil mx-2',
        command: () => {
          this.openRolesModal();
        },
      },
    ];

    this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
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

  openRequestOrdersModal() {
    let ref = this.dialogService.open(ReviewBtnsComponent, {
      width: '50vw',
      modal: true,
      rtl: true,
      showHeader: false,
      closeOnEscape: true,
      data: {
        formInstance: this.offloadingForm,
        parentIndex: this.selectedItem,
      },
    });
  }

  openDocumentsModal() {
    this.dialogService.open(ReviewDocsComponent, {
      width: '50vw',
      modal: true,
      rtl: true,
      showHeader: false,
      closeOnEscape: true,
      data: {
        formInstance: this.offloadingForm,
        parentIndex: this.selectedItem,
      },
    });
  }

  openLoanReviewModal() {
    this.dialogService.open(ReviewLoanComponent, {
      width: '50vw',
      modal: true,
      rtl: true,
      showHeader: false,
      closeOnEscape: true,
      data: {
        formInstance: this.offloadingForm,
        parentIndex: this.selectedItem,
      },
    });
  }

  openRolesModal() {
    this.dialogService.open(LoanRolesComponent, {
      width: '50vw',
      modal: true,
      rtl: true,
      showHeader: false,
      closeOnEscape: true,
      data: {
        formInstance: this.offloadingForm,
        parentIndex: this.selectedItem,
      },
    });
  }

  async getParamsOnStart() {
    this.getActivatedRoute()
      .params.pipe(untilDestroyed(this))
      .subscribe(async (data) => {
        if (data && data['wfcode']) {
          let allData = (
            await lastValueFrom(
              this.offloadingService.getOneOffloadingStage(data['wfcode'])
            )
          )?.result;
          let offloadingData = allData;
          this.populateBasicData(offloadingData);
          if (data['mode']) {
            this.isEditMode = 'VIEW';
          } else {
            this.isEditMode = 'UPDATE';
            // this.offloadingForm.get('nameAr').re();
            // this.offloadingForm.get('nameEn').disable();
          }
        } else {
          this.isEditMode = 'INSERT';
        }
      });
  }

  onSelectStage(event) {
    this.stagesList.splice(
      this.stagesList.findIndex((v: any) => v.codeId === event.value),
      1
    );
  }

  dataArrayItem(ele?: any) {
    if (ele) {
      return this.getFormBuilder.group({
        approveStageId: [ele.approveStageId],
        seq: [ele.seq],
        stageId: [ele.stageId],
        tabIds: [ele.tabIds],
        roleIds: [ele.roleIds],
        docs: [ele.docs],
        btnIds: [ele.btnIds],
      });
    } else {
      return this.getFormBuilder.group({
        approveStageId: [null],
        seq: [null],
        stageId: [null, [Validators.required]],
        tabIds: [[], []],
        roleIds: [[], []],
        docs: [[], []],
        btnIds: [[], []],
      });
    }
  }

  getDataArray() {
    return this.offloadingForm.get('data') as UntypedFormArray;
  }

  addDataArrayItem() {
    this.getDataArray().push(this.dataArrayItem());
  }

  removeDataArrayItem(idx: number) {
    this.getDataArray().removeAt(idx);
  }

  clearDataArrayItem() {
    this.getDataArray().removeAt(0);
    this.getDataArray().push(this.dataArrayItem());
  }

  populateBasicData(offloadingData: any) {
    if (offloadingData) {
      this.offloadingForm.patchValue(offloadingData);
      if (this.getDataArray().length > 0) {
        this.getDataArray().clear();
        if (offloadingData.data?.length == 0) {
          this.addDataArrayItem();
        } else {
          offloadingData.data?.forEach((ele: any) => {
            this.getDataArray().push(
              this.getFormBuilder.group({
                approveStageId: [ele.approveStageId],
                seq: [ele.seq],
                stageId: [ele.stageId],
                tabIds: [ele.tabIds],
                roleIds: [ele.roleIds],
                docs: [ele.docs],
                btnIds: [ele.btnIds],
              })
            );
          });
        }
      }
    }
  }

  save() {
    if (this.offloadingForm.invalid) {
      this.getAlertToaster().showToastWarn('', 'Please complete all data');
      this.offloadingForm.markAllAsTouched();
    } else {
      const formData = this.offloadingForm.getRawValue();
      formData.data?.map((ele: any, index: number) => {
        ele.seq = index + 1;
        ele.tabIds = ele.tabIds || [];
        ele.roleIds = ele.roleIds || [];
        ele.docs = ele.docs || [];
        ele.btnIds = ele.btnIds || [];
      });
      for (const ele of formData.data) {
        if (!ele.roleIds.length) {
          this.getAlertToaster().showToastWarn('', 'برجاء ملء بيانات صلاحيات المستخدم');
          return;
        }
        if (!ele.btnIds.length) {
          this.getAlertToaster().showToastWarn(
            '',
            'برجاء ملء بيانات أوامر التعامل مع التمويل'
          );
          return;
        }
      }
      this.offloadingService
        .saveApproveProcessData(formData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.closeDialog();
        });
    }
  }

  update() {
    if (this.offloadingForm.invalid) {
      this.getAlertToaster().showToastWarn('', 'Please complete all data');
      this.offloadingForm.markAllAsTouched();
    } else {
      const formData = this.offloadingForm.value;
      console.log(formData);
      formData.data?.map((ele: any, index: number) => {
        ele.seq = index + 1;
        ele.tabIds = ele.tabIds || [];
        ele.roleIds = ele.roleIds || [];
        ele.docs = ele.docs || [];
        ele.btnIds = ele.btnIds || [];
      });
      for (const ele of formData.data) {
        if (!ele.roleIds.length) {
          this.getAlertToaster().showToastWarn('', 'برجاء ملء بيانات صلاحيات المستخدم');
          return;
        }
        if (!ele.btnIds.length) {
          this.getAlertToaster().showToastWarn(
            '',
            'برجاء ملء بيانات أوامر التعامل مع التمويل'
          );
          return;
        }
      }
      this.offloadingService
        .updateApproveProcessData(formData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.closeDialog();
        });
    }
  }

  closeDialog() {
    this.getRouter().navigate(['/right-assignment/approve-process']);
  }
}
