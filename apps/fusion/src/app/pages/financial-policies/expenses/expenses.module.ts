import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ExpensesRoutingModule } from './expenses-routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { AddEditExpensesComponent } from './add-edit-expenses/add-edit-expenses.component';
import { ExpensesComponent } from './expenses.component';

@NgModule({
  declarations: [ExpensesComponent, AddEditExpensesComponent],
  imports: [
    CommonModule,
    ExpensesRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
  exports: [ExpensesComponent, AddEditExpensesComponent],
})
export class ExpensesModule {}
