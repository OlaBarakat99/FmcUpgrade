import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ExpensesExecuteItemComponent } from './expenses-execute-item.component';
import { ReviewExpensesExecuteItemComponent } from './review-expenses-execute-item/review-expenses-execute-item.component';

const routes: Routes = [
  { path: '', component: ExpensesExecuteItemComponent },
  { path: 'view/:seq', component: ReviewExpensesExecuteItemComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ExpensesExecuteItemRoutingModule {}
