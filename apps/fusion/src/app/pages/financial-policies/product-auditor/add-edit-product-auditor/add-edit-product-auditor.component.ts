import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { FinancialPoliciesService } from '@microSharedLib/services/financial-policies.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { lastValueFrom } from 'rxjs';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';

@Component({
    selector: 'micro-finance-add-edit-product-auditor',
    templateUrl: './add-edit-product-auditor.component.html',
    styleUrls: ['./add-edit-product-auditor.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class AddEditProductAuditorComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'INSERT';
  roles: any;
  activeProducts: any;
  auditorProductsForm: FormGroup;
  userName: string = '';
  lovUsers: any[];
  loanType: any;
  prodType: any;
  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private financialPoliciesService: FinancialPoliciesService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.PRODUCT-AUDITOR-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.createForm();
    await this.getAllRoles();
    this.getParamsOnStart();
  }

  createForm() {
    this.auditorProductsForm = this.getFormBuilder.group({
      roleId: [[], Validators.required],
      users : [[], Validators.required]
    });
  }

  getRoleId(e: any) {
    this.lookupService
      .getAllUserByRoleId(e.value)
      .pipe(untilDestroyed(this))
      .subscribe((res: any) => {
        this.lovUsers = res.result;
        this.lookupService
          .reviewRolesProductsSetup(this.loanType, e.value)
          .pipe(untilDestroyed(this))
          .subscribe((res: any) => {
              let selectedUser = res.result
              let updateSelectedUsers = selectedUser.users.map(user => user);
              this.auditorProductsForm.get('users').setValue(updateSelectedUsers)
          });
      });
  }
  getParamsOnStart() {
    this.getActivatedRoute()
      .params.pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data && data['loanType']) {
          this.loanType = data['loanType'];
           this.prodType = data['prodType'];
          if (data['mode'] === 'VIEW') {
            this.isEditMode = 'VIEW';
          } else {
            this.isEditMode = 'UPDATE';
          }
        } else {
          this.isEditMode = 'INSERT';
        }
      });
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

  async getAllRoles() {
    const data = await lastValueFrom(
      this.financialPoliciesService.getReviewRoles().pipe(untilDestroyed(this))
    );
    this.roles = data.result;
    //   this.allProducts = data.result.map((ele:any) => ({
    //     ...ele,
    //     selected: 'N',
    //   }));
    //  this.activeProducts =  this.allProducts.filter((ele:any) => ele.productStatusNameEn ===  "Active");
  }

  save() {
    const payload = {
      prodType : this.prodType,
      loanType : this.loanType,
      roleId: this.auditorProductsForm.get('roleId').value,
      users: this.auditorProductsForm.get('users').value,
      
    };
    console.log(payload)
    console.log(this.auditorProductsForm)
    if(this.auditorProductsForm.invalid){
      this.auditorProductsForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    }else {

      this.financialPoliciesService
        .editReviewRolesProductsSetup(payload)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.closeDialog();
          }
        });
    }
   
  }
  closeDialog() {
    this.getRouter().navigate(['/financial-policies/product-auditor']);
  }
}
