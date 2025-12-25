import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { ProductsService } from '@microSharedLib/services/products.service';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { error } from 'console';

@Component({
  selector: 'micro-finance-tanm-funding-request',
  templateUrl: './tanm-funding-request.component.html',
  styleUrls: ['./tanm-funding-request.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
@UntilDestroy({ checkProperties: true })
export class TanmFundingRequestComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  fundingRequestForm: FormGroup;
  loanTypes: [] = [];
  issueSources: [] = [];
  constructor(
    injector: Injector,
    private fundingServices: FundingRequestService,
    private productService: ProductsService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.TANM-FUNDING-REQUESTS-PAGE.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.createFundingRequestForm();
    this.getAllProducts();
    this.getAllAdditionlData();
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

  createFundingRequestForm() {
    this.fundingRequestForm = this.getFormBuilder.group({
      idno: [null, [Validators.required, CustomValidation.isValidNationalId]],
      custName: [null, [Validators.required, CustomValidation.isArabicAlphaNumeric]],
      loanType: [null, [Validators.required]],
      issueSource: [null, [Validators.required]],
      seq:[null],
      serviceId: [null]
    });
  }
  getCustomerId(event: any) {
    if (this.fundingRequestForm.get('idno').valid) {
      this.fundingServices
        .getOneCustomer(event.target.value)
        .pipe(untilDestroyed(this))
        .subscribe((res: any) => {
          if (res.status === FusionHttpStatus.STATUS_SUCCESS) {
            const custName = res.result?.info?.fullname;
            this.fundingRequestForm.get('custName').setValue(custName);
            this.fundingRequestForm.get('custName').disable();;
          }
        }, (error:any) => {
          this.fundingRequestForm.get('custName').reset();
          this.fundingRequestForm.get('custName').enable();
        });
    }
  }
  getAllProducts() {
    this.productService
      .getAllProductsByType(1)
      .pipe(untilDestroyed(this))
      .subscribe((res: any) => {
        this.loanTypes = res.result;
      });
  }
  getAllAdditionlData() {
    this.productService
      .getAllAdditionlData(11, 1)
      .pipe(untilDestroyed(this))
      .subscribe((res: any) => {  
        this.issueSources = res.result.productsIssueSource;
        console.log(this.issueSources)
      });
  }
  save() {
    if(this.fundingRequestForm.invalid){
      this.fundingRequestForm.markAllAsTouched()
    }else{
      this.fundingServices.tanmRequestCheck(this.fundingRequestForm.value)
      .pipe(untilDestroyed(this))
      .subscribe((res:any) => {
        if(res.status === FusionHttpStatus.STATUS_SUCCESS){
          this.back()
        } 
      })
    }

  }
  back() {
    this.getRouter().navigate(['/dashboard']);
  }
}
