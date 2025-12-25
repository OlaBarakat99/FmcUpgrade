import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FundingServiceQueryRoutingModule } from './funding-service-query-routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { FundingServiceQueryComponent } from './funding-service-query.component';
import { ServiceQueryFilterModalComponent } from './components/service-query-filter-modal/service-query-filter-modal.component';
import { FundInquiryModalComponent } from './components/fund-inquiry-modal/fund-inquiry-modal.component';
import { FundInstallmentModalComponent } from './components/fund-installment-modal/fund-installment-modal.component';
import { FundCustAccountStatementModalComponent } from './components/fund-cust-account-statement-modal/fund-cust-account-statement-modal.component';
import { FundDocumentModalComponent } from './components/fund-document-modal/fund-document-modal.component';
import { FundPenaltyModalComponent } from './components/fund-penalty-modal/fund-penalty-modal.component';
import { FinStudyInquiryModalComponent } from './components/fin-study-inquiry-modal/fin-study-inquiry-modal.component';
import { FundGuarantorModalComponent } from './components/fund-guarantor-modal/fund-guarantor-modal.component';
import { FundDocumentReviewModalComponent } from './components/fund-document-review-modal/fund-document-review-modal.component';

@NgModule({
  declarations: [
    FundingServiceQueryComponent,
    ServiceQueryFilterModalComponent,
    FundInquiryModalComponent,
    FinStudyInquiryModalComponent,
    FundInstallmentModalComponent,
    FundGuarantorModalComponent,
    FundCustAccountStatementModalComponent,
    FundDocumentModalComponent,
    FundDocumentReviewModalComponent,
    FundPenaltyModalComponent,
  ],
  imports: [
    CommonModule,
    FundingServiceQueryRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
})
export class FundingServiceQueryModule {}
