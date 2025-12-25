import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AddExpensesItemRoutingModule } from './add-expenses-item-routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { AddExpensesItemComponent } from './add-expenses-item.component';

@NgModule({
  declarations: [AddExpensesItemComponent],
  imports: [
    CommonModule,
    AddExpensesItemRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
})
export class AddExpensesItemModule {}
