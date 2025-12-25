import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BranchRmRoutingModule } from './branches-requests-routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { TransactionOnFundingRequestComponent } from './components/transaction-on-funding-request/transaction-on-funding-request.component';
import { DocumentsModule } from '@fusionPages/financial-policies/documents/documents.module';
import { CustomerDataEditComponent } from './components/customer-data-edit/customer-data-edit.component';
import { DeadCustomerProofComponent } from './components/dead-customer-proof/dead-customer-proof.component';
import { RmCancelPaymentComponent } from './components/rm-cancel-payment/rm-cancel-payment.component';
import { ChangeFacilityDetailsComponent } from './components/change-facility-details/change-facility-details.component';
import { IssuanceInsuranceCancelComponent } from './components/issuance-insurance-cancel/issuance-insurance-cancel.component';

@NgModule({
  declarations: [
    TransactionOnFundingRequestComponent,
    CustomerDataEditComponent,
    DeadCustomerProofComponent,
    RmCancelPaymentComponent,
    ChangeFacilityDetailsComponent,
    IssuanceInsuranceCancelComponent,
  ],
  imports: [
    CommonModule,
    BranchRmRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
    DocumentsModule,
  ],
  exports: [
    TransactionOnFundingRequestComponent,
    CustomerDataEditComponent,
    DeadCustomerProofComponent,
    RmCancelPaymentComponent,
  ],
})
export class BranchRmModule {}
