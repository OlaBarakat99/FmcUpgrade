import { Component, Injector, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { PortfolioService } from '@microSharedLib/services/portfolio.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { forkJoin } from 'rxjs';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { Table } from 'primeng/table';
@Component({
    selector: 'micro-finance-risk-branch',
    templateUrl: './risk-branch.component.html',
    styleUrls: ['./risk-branch.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class RiskBranchComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'UPDATE';
  ref: DynamicDialogRef;
  riskBranchesForm!: FormGroup;
  userSession!: LoginResponseModel;
  tableData: [] = [];
  tableMenuActions: MenuItem[] = [];
  @ViewChild('tableMenu') tableMenu!: Menu;
  @ViewChild('dt') dt!: Table;
  isModal: boolean = false;
  branchesList: any;
  productTypeList: any;
  loanTypeList: any;
  selectedItem: any;
  ShowTable: boolean = false;
  ShowEditDialog: boolean = false;
  closedFlagList: any;
  reasonFlagList: any;
  editObject: any;

  constructor(
    injector: Injector,
    private portfolioService: PortfolioService,
    public dialogService: DialogService,
    private lookupService: ApplicationLookupsService,
    private dialogRef: DynamicDialogRef
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.RISK-USERS-AND-BRANCHES-PAGE.MESSAGES.';
  }

  ngOnInit(): void {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.createRiskBranchesForm();
    this.getAllLookups();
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

  getAllLookups() {
    forkJoin([this.lookupService.getAllbranches(), this.lookupService.getAllProduct()])
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.branchesList = data[0].result;
        this.productTypeList = data[1].result.map((x) => {
          return {
            ...x,
            codeId: parseInt(x.codeId),
          };
        });
      });
  }

  onProductChange(e: any) {
    let prodType = e.value;
    this.lookupService
      .getAllLoanTypeByProduct(prodType)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.loanTypeList = data.result.map((x) => {
          return {
            ...x,
            codeId: parseInt(x.codeId),
          };
        });
      });
  }

  onSearchClicked() {
    if (this.riskBranchesForm.invalid) {
      this.riskBranchesForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const riskBranchesData = this.riskBranchesForm.getRawValue();
      this.portfolioService
        .getBranchRisk(riskBranchesData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.editObject = data.result[0];
          this.tableData = data.result;
          this.rowTotalCount = data.result.length;
          this.ShowTable = true;
        });
    }
  }

  openEditDialog(item: any) {
    this.lookupService.getDomainSystemBranchRisk().subscribe((data) => {
      this.closedFlagList = data?.result;
    });
    this.lookupService.getDomainSystemBranchReason().subscribe((data) => {
      this.reasonFlagList = data?.result.map((x) => {
        return {
          ...x,
          codeId: parseInt(x.codeId),
        };
      });
    });
    this.riskBranchesForm.patchValue(this.editObject);
    this.ShowEditDialog = true;
    console.log(item);
  }

  createRiskBranchesForm() {
    this.riskBranchesForm = this.getFormBuilder.group({
      brCode: [null, Validators.required],
      prodType: [null, Validators.required],
      loanType: [null, Validators.required],
      closedFlag: [null],
      notes: [null],
      reasonFlag: [null],
      seq: [null],
    });
  }

  closeModal() {
    this.dialogRef.close({ cancel: true, confirm: false });
  }

  hideEditDialog() {
    this.ShowEditDialog = false;
  }

  update() {
    const riskUsersData = this.riskBranchesForm.getRawValue();
    let dateRiskUserData = {
      closedFlag: riskUsersData.closedFlag,
      reasonFlag: riskUsersData.reasonFlag,
      notes: riskUsersData.notes,
      seq: riskUsersData.seq,
    };
    this.portfolioService
      .updateBranchesRisk(dateRiskUserData)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data?.status == 'SUCCESS') {
          this.hideEditDialog();
          this.onSearchClicked();
        }
      });
  }
}
