import { Component, Injector, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DialogService } from 'primeng/dynamicdialog';
import { UserPermissionModalComponent } from '../user-permission-modal/user-permission-modal.component';
import { ProductsService } from '@microSharedLib/services/products.service';
import { lastValueFrom } from 'rxjs';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { MenuItem } from 'primeng/api';

@Component({
    selector: 'micro-finance-permissions-tab',
    templateUrl: './permissions-tab.component.html',
    styleUrls: ['./permissions-tab.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class PermissionsTabComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  @Input('formInstance') formInstance: FormGroup;
  @Input('isEditMode') isEditMode: 'INSERT' | 'UPDATE' | 'VIEW';
  tableData: any[] = [];
  branchesData: any[] = [];
  productBranchList: any[] = [];
  uniqueBranchList: any[] = [];
  headerItems: any[] = [];
  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private productService: ProductsService,
    private dialogService: DialogService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.PERMISSION-TAB.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.getAllProductBranch();
    await this.populateHeaderItems();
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
        this.translateHeaderMenuItems(
          this.headerItems,
          this.headerItems,
          this.commonMessages
        );
      });
  }

  async getAllProductBranch() {
    this.productBranchList = (
      await lastValueFrom(
        this.productService.getProductsBranches(
          this.formInstance.get('prodBasicInfo.prodType').value,
          this.formInstance.get('prodBasicInfo.loanType').value
        )
      )
    ).result;
    let mapData = this.productBranchList.map((ele) => ele.brcode);

    this.branchesData = (await lastValueFrom(this.lookupService.getAllbranches())).result;
    this.tableData = this.branchesData.map((br) => {
      if (mapData.includes(br.brcode)) {
        return { ...br, checked: 'Y' };
      } else {
        return { ...br, checked: 'N' };
      }
    });
  }

  assignAllBranches() {
    const payload = {
      prodType: this.formInstance.get('prodBasicInfo.prodType').value,
      loanType: this.formInstance.get('prodBasicInfo.loanType').value,
    };
    this.productService
      .assignAllBranches(payload)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.ngOnInit();
      });
  }
  unAssignAllBranches() {
    const payload = {
      prodType:this.formInstance.get('prodBasicInfo.prodType').value,
      loanType:this.formInstance.get('prodBasicInfo.loanType').value,
    };
    this.productService
      .unassignAllBranches(payload)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.ngOnInit();
      });
  }
  async populateHeaderItems() {
    this.headerItems = [
      {
        id: 'ASSIGN-ALL-PROD-TO-BR',
        label: '',
        command: () => {
          this.assignAllBranches();
        },
      },
      {
        id: 'UN-ASSIGN-ALL-PROD-TO-BR',
        label: '',
        command: () => {
          this.unAssignAllBranches();
        },
      },
    ];
  }
  async populateTableMenu() {
    this.translateHeaderMenuItems(
      this.headerItems,
      this.headerItems,
      this.commonMessages
    );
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
  addPermission(data: any) {
    let ref = this.dialogService.open(UserPermissionModalComponent, {
      data: {
        isEditMode: this.isEditMode,
        formInstance: this.formInstance,
        branchData: data,
        productBranchList: this.productBranchList.find(
          (ele) => ele.brcode === data.brcode
        )?.productUsers,
      },
      modal: true,
      closable: false,
      closeOnEscape: false,
      showHeader: false,
      rtl: true,
      width: '75vw',
    });

    ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {
      if (!data.cancel && data.confirm) {
        this.getAllProductBranch();
      }
    });
  }

  onRowChecked(e: any, item: any) {
    let val = e.checked;
    if (val === 'N') {
      this.deleteUserForBranch(item.brcode);
    }
  }

  deleteUserForBranch(brcode: any) {
    const { loanType, prodType } = this.formInstance.get('prodBasicInfo').getRawValue();
    this.productService
      .deleteProductRoleUser(brcode, loanType, prodType)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.getAlertToaster().showToastSuccess('', 'Users for this branch deleted');
        } else {
          this.getAlertToaster().showToastError(
            '',
            'Cannot delete users for this branch'
          );
        }
      });
  }

  save() {}
}
