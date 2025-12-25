import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { IncentiveNewRequestComponent } from './incentive-new-request.component';
import { NewRequestsComponent } from './components/new-requests/new-requests.component';
import { ReviewRequestsComponent } from './components/review-requests/review-requests.component';
import { TransportationComponent } from './components/transportation/transportation.component';

const routes: Routes = [
  { path: '', component: IncentiveNewRequestComponent },
  { path: 'new-request/:loanType/:prodType', component: NewRequestsComponent },
  { path: 'review-request/:loanType/:prodType', component: ReviewRequestsComponent },
  { path: 'transportation/:loanType/:prodType', component: TransportationComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class IncentiveNewRequestRoutingModule {}
