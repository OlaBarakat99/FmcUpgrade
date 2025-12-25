import { Component, Injector, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { GlCashModel } from '@microSharedLib/core/models/interfaace/Entity/GlCashModel.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { AuthService } from '@microSharedLib/services/auth.service';
import { FinanceService } from '@microSharedLib/services/finance.service';
import { UpdateUserDataService } from '@microSharedLib/services/update-user-data.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { Table } from 'jspdf-autotable';
import { Menu } from 'primeng/menu';

@Component({
    selector: 'micro-finance-allocate-branch-entries',
    templateUrl: './allocate-branch-entries.component.html',
    styleUrls: ['./allocate-branch-entries.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class AllocateBranchEntriesComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  allocateForm!: FormGroup;
  glNumberList = [];
  offloadingTypeList = [
    { id: 1, typeId: 2, nameAr: 'عملاء تنمية' },
    { id: 2, typeId: 1, nameAr: 'عملاء احالة' },
  ];
  narCodeList = [];
  @ViewChild('tableMenu') tableMenu!: Menu;
  @ViewChild('dt') dt!: Table;
  tableData = [];
  userSession!: LoginResponseModel;
  constructor(injector: Injector, private financeService: FinanceService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.ALLOCATE_BRANCHES_ENTRIES.MESSAGES.';
  }

  ngOnInit(): void {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.getAllLookUps();
    this.createAllocateForm();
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

  getAllLookUps() {
    this.financeService
      .getAllFinancialChart()
      .pipe(untilDestroyed(this))
      .subscribe((res: any) => {
        this.glNumberList = res.result;
        console.log(this.offloadingTypeList);
      });
    this.financeService
      .getNarrativeByCatId('NARRATIVE')
      .pipe(untilDestroyed(this))
      .subscribe((res: any) => {
        this.narCodeList = res.result;
        console.log(this.narCodeList);
      });
  }

  createAllocateForm() {
    this.allocateForm = this.getFormBuilder.group({
      drGlno: [null, [Validators.required]],
      crGlno: [null, [Validators.required]],
      refDate: [this.userSession.appDate, [Validators.required]],
      offloadingType: [null, [Validators.required]],
      totalAmount: [null, [Validators.required]],
      roundTo: [0, [Validators.required]],
      narCode: [null, [Validators.required]],
      remarks: [null, [Validators.required]],
    });
  }

  show() {
    if (this.allocateForm.invalid) {
      this.allocateForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Please fill required fields');
    } else {
      const payload = {
        totalAmount: this.allocateForm.get('totalAmount').value,
        roundTo: this.allocateForm.get('roundTo').value,
        offloadingType: this.allocateForm.get('offloadingType').value === 1 ? 1 : null,
      };
      this.financeService
        .getCostAllocatedBranches({
          ...payload,
        })
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.tableData = data.result;
          }
        });
    }
  }
  save() {
    if (this.allocateForm.invalid) {
      this.allocateForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Please fill required fields');
    } else {
      const tableData = this.tableData.map((ele: any) => {
        return {
          brcode: ele.brcode,
          brAllocatedAmt: ele.brAllocatedAmt,
        };
      });
      const payload = {
        totalAmount: this.allocateForm.get('totalAmount').value,
        drGlno: this.allocateForm.get('drGlno').value,
        crGlno: this.allocateForm.get('crGlno').value,
        narCode: this.allocateForm.get('narCode').value,
        refDate: this.allocateForm.get('refDate').value,
        remarks: this.allocateForm.get('remarks').value,
        data: tableData.filter((obj) => obj.brAllocatedAmt > 0),
      };
      this.financeService
        .costAllocatedBranchesTrans({
          ...payload,
        })
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.tableData = data.result;
            this.allocateForm.get('narCode').setValidators([Validators.required]);
            this.getRouter().navigate(['/dashboard']);
          }
        });
    }
  }
}
