import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ExpensesApproveItemComponent } from './expenses-approve-item.component';
import { ReviewExpensesApproveItemComponent } from './review-expenses-approve-item/review-expenses-approve-item.component';

const routes: Routes = [
  { path: '', component: ExpensesApproveItemComponent },
  { path: 'view/:seq', component: ReviewExpensesApproveItemComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ExpensesApproveItemRoutingModule {}
