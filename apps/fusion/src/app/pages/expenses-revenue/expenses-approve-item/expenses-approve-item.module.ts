import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ExpensesApproveItemRoutingModule } from './expenses-approve-item-routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { ExpensesApproveItemComponent } from './expenses-approve-item.component';
import { ReviewExpensesApproveItemComponent } from './review-expenses-approve-item/review-expenses-approve-item.component';

@NgModule({
  declarations: [ExpensesApproveItemComponent, ReviewExpensesApproveItemComponent],
  imports: [
    CommonModule,
    ExpensesApproveItemRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
})
export class ExpensesApproveItemModule {}
