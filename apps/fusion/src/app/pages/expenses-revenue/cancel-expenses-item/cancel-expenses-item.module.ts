import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CancelExpensesItemRoutingModule } from './cancel-expenses-item-routing.module';
import { CancelExpensesItemComponent } from './cancel-expenses-item.component';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';

@NgModule({
  declarations: [CancelExpensesItemComponent],
  imports: [
    CommonModule,
    CancelExpensesItemRoutingModule,
    UiComponentsModule,
    SharedFusionModule,
  ],
})
export class CancelExpensesItemModule {}
