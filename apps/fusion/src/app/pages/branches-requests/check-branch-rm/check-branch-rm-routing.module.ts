import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FusionAppScreens } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { NgxPermissionsGuard } from 'ngx-permissions';
import { CheckBranchRmComponent } from './check-branch-rm.component';
import { TransactionOnFundingRequestComponent } from '../components/transaction-on-funding-request/transaction-on-funding-request.component';
import { CustomerDataEditComponent } from '../components/customer-data-edit/customer-data-edit.component';
import { DeadCustomerProofComponent } from '../components/dead-customer-proof/dead-customer-proof.component';
import { RmCancelPaymentComponent } from '../components/rm-cancel-payment/rm-cancel-payment.component';
import { ChangeFacilityDetailsComponent } from '../components/change-facility-details/change-facility-details.component';
import { IssuanceInsuranceCancelComponent } from '../components/issuance-insurance-cancel/issuance-insurance-cancel.component';

const routes: Routes = [
  { path: '', component: CheckBranchRmComponent },
  {
    path: 'transactionFunding/:mode',
    component: TransactionOnFundingRequestComponent,
    canLoad: [NgxPermissionsGuard],
  },
  {
    path: 'customer-data-edit/:mode',
    component: CustomerDataEditComponent,
    canLoad: [NgxPermissionsGuard],
  },
  {
    path: 'dead-customer-proof/:mode',
    component: DeadCustomerProofComponent,
    canLoad: [NgxPermissionsGuard],
  },
  {
    path: 'cancel-payment/:mode',
    component: RmCancelPaymentComponent,
    canLoad: [NgxPermissionsGuard],
  },
  {
    path: 'change-facility-details/:mode',
    component:ChangeFacilityDetailsComponent,
    canLoad: [NgxPermissionsGuard],
  },
  {
    path: 'issuance-insurance-cancel/:mode',
    component:IssuanceInsuranceCancelComponent,
    canLoad: [NgxPermissionsGuard],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CheckBranchRmRoutingModule {}
