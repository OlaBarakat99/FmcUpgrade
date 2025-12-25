import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import {
  FormArray,
  FormControl,
  FormGroup,
  UntypedFormArray,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as moment from 'moment';
import { forkJoin } from 'rxjs';

@Component({
    selector: 'micro-finance-merchant-products-add-edit',
    templateUrl: './merchant-products-add-edit.component.html',
    styleUrls: ['./merchant-products-add-edit.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class MerchantProductsAddEditComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'INSERT';
  merchantProductsForm!: FormGroup;
  userSession!: LoginResponseModel;
  merchantProjectsList: any[] = [];

  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private fundingRequestService: FundingRequestService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.MERCHANT-PRODUCTS-ADD-EDIT-PAGE.MESSAGES.';
    this.validationTranslationPrefix =
      'PAGES.MERCHANT-PRODUCTS-ADD-EDIT-PAGE.VALIDATION.';
  }
  ngOnInit() {
    this.getAllLookups();
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.createmerchantProductsForm();
    this.getParamsOnStart();
    this.getScreenPermissionOnStart();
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

  async getParamsOnStart() {
    this.getActivatedRoute()
      .params.pipe(untilDestroyed(this))
      .subscribe(async (data) => {
        if (data && data['id']) {
          let allData = (
            await this.fundingRequestService.getOneMerchantProduct(data['id']).toPromise()
          )?.result;
          let merchantData = allData;
          if (data['mode']) {
            this.isEditMode = 'VIEW';
            this.merchantProductsForm.disable({ emitEvent: true });
            this.populateBasicData(merchantData);
          } else {
            this.isEditMode = 'UPDATE';
            this.populateBasicData(merchantData);
          }
        } else {
          this.isEditMode = 'INSERT';
        }
      });
  }

  populateBasicData(merchantData: any) {
    if (merchantData) {
      this.merchantProductsForm.patchValue(merchantData);
      this.onAdvanceAmountChange();
    }
  }

  createmerchantProductsForm() {
    this.merchantProductsForm = this.getFormBuilder.group({
      advancedAmount: [null, [Validators.required]],
      itemCode: [{ value: null, disabled: true }, [Validators.required]],
      itemPrice: [null, [Validators.required]],
      nameAr: [null, [Validators.required]],
      nameEn: [null, [Validators.required]],
      projectCode: [null, [Validators.required]],
      serviceId: [{ value: null, disabled: true }, [Validators.required]],
    });
  }

  getAllLookups() {
    forkJoin([this.fundingRequestService.getMerchantProjects()])
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.merchantProjectsList = data[0].result.map((x) => {
          return {
            ...x,
            codeId: Number(x.codeId),
          };
        });
      });
  }

  onAdvanceAmountChange() {
    let itemPrice = this.merchantProductsForm.get('itemPrice').value;
    let advanceAmout = this.merchantProductsForm.get('advancedAmount').value;
    if (advanceAmout > itemPrice) {
      this.merchantProductsForm
        .get('advancedAmount')
        .setErrors({ advanceMaxThanPrice: true });
    }
  }

  closeDialog() {
    this.getRouter().navigate(['/funding-requests/merchant-products']);
  }

  save() {
    if (this.merchantProductsForm.invalid) {
      this.merchantProductsForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const merchantData = this.merchantProductsForm.getRawValue();

      this.fundingRequestService
        .addMerchantProduct(merchantData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.getAlertToaster().showToastSuccess(
            '',
            'Merchant Products Saved Successfully'
          );
          this.closeDialog();
        });
    }
  }

  update() {
    if (this.merchantProductsForm.invalid) {
      this.merchantProductsForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const merchantData = this.merchantProductsForm.getRawValue();

      this.fundingRequestService
        .updateMerchantProducts(merchantData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.getAlertToaster().showToastSuccess('', 'Merchant Products Updated well');
          this.closeDialog();
        });
    }
  }
}
