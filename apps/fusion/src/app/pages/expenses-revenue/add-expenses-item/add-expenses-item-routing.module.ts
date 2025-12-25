import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AddExpensesItemComponent } from './add-expenses-item.component';

const routes: Routes = [{ path: '', component: AddExpensesItemComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AddExpensesItemRoutingModule {}
