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
    selector: 'micro-finance-risk-users',
    templateUrl: './risk-users.component.html',
    styleUrls: ['./risk-users.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class RiskUsersComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'UPDATE';
  ref: DynamicDialogRef;
  riskUsersForm!: FormGroup;
  userSession!: LoginResponseModel;
  tableData: [] = [];
  tableMenuActions: MenuItem[] = [];
  @ViewChild('tableMenu') tableMenu!: Menu;
  @ViewChild('dt') dt!: Table;
  isModal: boolean = false;
  branchesList: any;
  usersList: any;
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
    this.createRiskUsersForm();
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
    forkJoin([
      this.lookupService.getAllbranches(),
      this.lookupService.getAllProduct(),
    ])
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
  getBrCode(e: any){
    this.usersList = [];
    let brCode = e.value;
    this.lookupService
    .getAllUserByBranchCode(brCode)
    .pipe(untilDestroyed(this))
    .subscribe((data) => {
      console.log(data.result)
      this.usersList = data.result
    });
  }
  onSearchClicked() {
    if (this.riskUsersForm.invalid) {
      this.riskUsersForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const riskUsersData = this.riskUsersForm.getRawValue();
      this.portfolioService
        .getUserRisk(riskUsersData)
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
    this.riskUsersForm.patchValue(this.editObject);
    this.ShowEditDialog = true;
    console.log(item);
  }

  createRiskUsersForm() {
    this.riskUsersForm = this.getFormBuilder.group({
      brCode: [null, Validators.required],
      usrNo: [null, Validators.required],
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

  closeDialog() {
    this.getRouter().navigate(['/oversight-review/risks-users']);
  }

  hideEditDialog() {
    this.ShowEditDialog = false;
  }

  update() {
    const riskUsersData = this.riskUsersForm.getRawValue();
    let dateRiskUserData = {
      closedFlag: riskUsersData.closedFlag,
      reasonFlag: riskUsersData.reasonFlag,
      notes: riskUsersData.notes,
      seq: riskUsersData.seq,
    };
    this.portfolioService
      .updateUsersRisk(dateRiskUserData)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data?.status == 'SUCCESS') {
          this.hideEditDialog();
          this.onSearchClicked();
        }
      });
  }
}
