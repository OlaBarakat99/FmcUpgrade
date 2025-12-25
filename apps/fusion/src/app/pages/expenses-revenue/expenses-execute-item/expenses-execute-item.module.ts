import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { ExpensesExecuteItemComponent } from './expenses-execute-item.component';
import { ReviewExpensesExecuteItemComponent } from './review-expenses-execute-item/review-expenses-execute-item.component';
import { ExpensesExecuteItemRoutingModule } from './expenses-execute-item-routing.module';

@NgModule({
  declarations: [ExpensesExecuteItemComponent, ReviewExpensesExecuteItemComponent],
  imports: [
    CommonModule,
    ExpensesExecuteItemRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
})
export class ExpensesExecuteItemModule {}
