import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { IncentiveIssueRequestComponent } from './incentive-issue-request.component';
import { TargetIssueComponent } from './components/target-issue/target-issue.component';
import { WorkersIncentiveComponent } from './components/workers-incentive/workers-incentive.component';
import { MangersIncentiveComponent } from './components/mangers-incentive/mangers-incentive.component';

const routes: Routes = [
  { path: '', component: IncentiveIssueRequestComponent },
  { path: 'target-issue/:loanType/:prodType', component: TargetIssueComponent },
  { path: 'workers/:loanType/:prodType', component: WorkersIncentiveComponent },
  { path: 'mangers/:loanType/:prodType', component: MangersIncentiveComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class IncentiveIssueRequestRoutingModule {}
