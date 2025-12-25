import { Component, Injector, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { ProductsService } from '@microSharedLib/services/products.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { lastValueFrom } from 'rxjs';

@Component({
    selector: 'micro-finance-user-permission-modal',
    templateUrl: './user-permission-modal.component.html',
    styleUrls: ['./user-permission-modal.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class UserPermissionModalComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  @Input('formInstance') formInstance: FormGroup;
  @Input('isEditMode') isEditMode: 'INSERT' | 'UPDATE';
  tableData: any[] = [];
  branchData: any = null;
  productBranchList: any[] = [];
  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private productService: ProductsService,
    private dialogConfig: DynamicDialogConfig,
    private dialogRef: DynamicDialogRef
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.PERMISSION-TAB.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.getDialogDataOnStart();
    this.formInstance = this.dialogConfig.data.formInstance;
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

  getDialogDataOnStart() {
    if (this.dialogConfig.data.isEditMode === 'INSERT') {
      this.isEditMode = this.dialogConfig.data.isEditMode;
      this.formInstance = this.dialogConfig.data.formInstance;
      this.branchData = this.dialogConfig.data.branchData;
      this.productBranchList = this.dialogConfig.data.productBranchList;
      this.getLookupOnStart();
    } else {
      this.isEditMode = this.dialogConfig.data.isEditMode;
      this.formInstance = this.dialogConfig.data.formInstance;
      this.branchData = this.dialogConfig.data.branchData;
      this.productBranchList = this.dialogConfig.data.productBranchList;
      this.getLookupOnStart();
    }
  }

  async getLookupOnStart() {
    // get user in current selected branch
    let brUsers = (
      await lastValueFrom(
        this.lookupService.getAllUserByBranchCode(this.branchData.brcode)
      )
    ).result;
    if (this.productBranchList) {
      let productBranchListMapped = this.productBranchList?.map((ele) => ele.usrno);
      let mappedbrUsers: any[] = brUsers?.map((ele) => ele.usrno);
      // start comparing
      this.tableData = brUsers?.map((user, idx) => {
        if (productBranchListMapped.includes(user.usrno)) {
          let prodItem = this.productBranchList.find((ele) => ele.usrno === user.usrno);
          console.log(prodItem);
          let userItem = {
            ...user,
            checked: 'Y',
            details: { ...prodItem },
          };
          return userItem;
        } else {
          let userItem = { ...user, checked: 'N', details: null };
          return userItem;
        }
      });
      this.rowTotalCount = this.tableData.length;
    } else {
      // start comparing
      this.tableData = brUsers?.map((user, idx) => {
        let userItem = { ...user, checked: 'N', details: null };
        return userItem;
      });
      this.rowTotalCount = this.tableData.length;
    }
  }

  closeDialog() {
    this.dialogRef.close({ cancel: true, confirm: false });
  }

  onRowChecked(e: any, user: any) {
    let val = e.checked;

    if (val === 'Y') {
      let newInstallmentObj = {
        requiredAmt: 9999999,
        requiredNoOfKst: 999,
        usrno: user.usrno,
      };
      user.details = newInstallmentObj;
    } else {
      user.details = null;
    }
  }

  save() {
    let finalData = {
      brcode: this.branchData.brcode,
      loanType: this.formInstance.get('prodBasicInfo.loanType').value,
      prodType: this.formInstance.get('prodBasicInfo.prodType').value,
      productUsers: this.tableData.map((ele) => ele.details).filter((it) => it !== null),
    };
    this.productService
      .updateProductRoles(finalData)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.dialogRef.close({ cancel: false, confirm: true });
        }
      });
  }
}
