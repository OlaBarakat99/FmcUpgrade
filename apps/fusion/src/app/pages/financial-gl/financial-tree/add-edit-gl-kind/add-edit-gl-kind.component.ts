import { Component, Injector, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormArray, FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { FinanceService } from '@microSharedLib/services/finance.service';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { Accordion } from 'primeng/accordion';
import { forkJoin, lastValueFrom } from 'rxjs';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import * as moment from 'moment';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { DialogService } from 'primeng/dynamicdialog';
import { AddEditGlBranchComponent } from '../add-edit-gl-branch/add-edit-gl-branch.component';

@Component({
    selector: 'micro-finance-add-edit-gl-kind',
    templateUrl: './add-edit-gl-kind.component.html',
    styleUrls: ['./add-edit-gl-kind.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class AddEditGlKindComponent extends FusionBase implements OnInit {
  @ViewChild('financAccordion') financAccordion!: Accordion;
  @ViewChild('tableMenu') tableMenu!: Menu;
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'INSERT';
  currentLanguage: string = '';
  financeTreeForm!: FormGroup;
  tableMenuActions: MenuItem[] = [];
  selectedRow!: any;
  headerItems: any[] = [];
  glNo: any;
  constructor(
    injector: Injector,
    private financeService: FinanceService,
    private dialogService: DialogService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FINANCIAL-GL-TREE-ADD-EDIT.MESSAGES.';
    this.validationTranslationPrefix = 'PAGES.FINANCIAL-GL-TREE-ADD-EDIT.VALIDATION.';
  }
  accordionAxtiveIdx = 0;
  ngOnInit(): void {
    this.getAppLanguage();
    this.createGlTreeForm();
    this.getParamsOnStart();
    this.getScreenPermissionOnStart();
    this.populateTableMenu();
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

  async populateTableMenu() {
    this.tableMenuActions = [
      {
        id: 'EDIT-TEXT',
        label: '',
        icon: 'pi pi-pencil mx-2',
        command: () => {
          this.editBranches();
        },
      },
    ];

    this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
  }
  editBranches() {
    if (this.selectedRow.invalid) {
      this.selectedRow.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae Fill Required Fields');
      return;
    }
    const data = {
      glNo: this.glNo,
      subgl: this.selectedRow.value.subgl,
      nameAr: this.selectedRow.value.nameAr,
      nameEn: this.selectedRow.value.nameEn,
    };
    const ref = this.dialogService.open(AddEditGlBranchComponent, {
      width: '75vw',
      height: '80vh',
      modal: true,
      rtl: true,
      showHeader: false,
      closeOnEscape: true,
      closable: true,
      data: {
        ...data,
      },
      styleClass: 'p-2',
    });
  }
  toggleMenu(e: any, item: any) {
    this.selectedRow = item;
    this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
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
  getParamsOnStart() {
    this.getActivatedRoute()
      .params.pipe(untilDestroyed(this))
      .subscribe(async (data) => {
        if (data && data['id']) {
          this.glNo = data['id'];
          this.getOneGlChart(data['id']);
        }
      });
  }

  createGlTreeForm() {
    this.financeTreeForm = this.getFormBuilder.group({
      glSubName: this.getFormBuilder.array([
        this.getFormBuilder.group({
          subgl: [null, [Validators.required]],
          nameEn: [
            null,
            [
              Validators.required,
              CustomValidation.isEnglishAlphaNumeric,
              CustomValidation.startWithSpace,
            ],
          ],
          nameAr: [
            null,
            [
              Validators.required,
              CustomValidation.isArabicAlphaNumeric,
              CustomValidation.startWithSpace,
            ],
          ],
          glno: [0],
        }),
      ]),
    });
  }

  get getSubglArray() {
    return this.financeTreeForm.get('glSubName') as FormArray;
  }

  addSubglName(data?: any) {
    if (data) {
      this.getSubglArray.push(
        this.getFormBuilder.group({
          subgl: [data?.subgl, [Validators.required]],
          glno: [data?.glno],
          nameAr: [
            data?.nameAr,
            [
              Validators.required,
              CustomValidation.isArabicAlphaNumeric,
              CustomValidation.startWithSpace,
            ],
          ],
          nameEn: [
            data?.nameEn,
            [
              Validators.required,
              CustomValidation.isEnglishAlphaNumeric,
              CustomValidation.startWithSpace,
            ],
          ],
        })
      );
    } else {
      this.getSubglArray.push(
        this.getFormBuilder.group({
          subgl: [null, [Validators.required]],
          glno: [0],
          nameAr: [
            null,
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
        })
      );
    }
  }

  removeGlSubItem(idx: number) {
    this.getSubglArray.removeAt(idx);
  }
  deleteGlSubBranchs(data: any, idx: any) {
    this.financeService
      .deleteGlSubBranchs(data.glno, data.subgl)
      .pipe(untilDestroyed(this))
      .subscribe((res) => {
        if (res.status == FusionHttpStatus.STATUS_SUCCESS) {
          this.removeGlSubItem(idx);
        }
      });
  }
  deleteFunction(idx: number, control: any) {
    const data = control.value;
    console.log(data);
    if (data.glno == 0) {
      this.removeGlSubItem(idx);
    } else if (data.glno) {
      this.deleteGlSubBranchs(data, idx);
    }
  }

  async getOneGlChart(glno: any) {
    try {
      let charTitem = await lastValueFrom(this.financeService.getOneFinancialglSub(glno));
      let data: any[] = charTitem.result;
      this.getSubglArray.clear();
      data.forEach((item) => this.addSubglName(item));
    } catch (error) {}
  }
}
