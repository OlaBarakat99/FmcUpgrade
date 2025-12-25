import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FusionAppScreens } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { NgxPermissionsGuard } from 'ngx-permissions';
import { MakeBranchRmComponent } from './make-branch-rm.component';
import { TransactionOnFundingRequestComponent } from '../components/transaction-on-funding-request/transaction-on-funding-request.component';
import { CustomerDataEditComponent } from '../components/customer-data-edit/customer-data-edit.component';
import { DeadCustomerProofComponent } from '../components/dead-customer-proof/dead-customer-proof.component';
import { RmCancelPaymentComponent } from '../components/rm-cancel-payment/rm-cancel-payment.component';
import { ChangeFacilityDetailsComponent } from '../components/change-facility-details/change-facility-details.component';
import { IssuanceInsuranceCancelComponent } from '../components/issuance-insurance-cancel/issuance-insurance-cancel.component';

const routes: Routes = [
  { path: '', component: MakeBranchRmComponent },
  {
    path: 'transactionFunding',
    component: TransactionOnFundingRequestComponent,
    canLoad: [NgxPermissionsGuard],
  },
  {
    path: 'customer-data-edit',
    component: CustomerDataEditComponent,
    canLoad: [NgxPermissionsGuard],
  },
  {
    path: 'dead-customer-proof',
    component: DeadCustomerProofComponent,
    canLoad: [NgxPermissionsGuard],
  },
  {
    path: 'cancel-payment',
    component: RmCancelPaymentComponent,
    canLoad: [NgxPermissionsGuard],
  },
  {
    path: 'change-facility-details',
    component: ChangeFacilityDetailsComponent,
    canLoad: [NgxPermissionsGuard],
  },
  {
    path: 'issuance-insurance-cancel',
    component: IssuanceInsuranceCancelComponent,
    canLoad: [NgxPermissionsGuard],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class MakeBranchRmRoutingModule {}
