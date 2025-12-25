import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ExpensesRevenueRoutingModule } from './expenses-revenue-routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    ExpensesRevenueRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
})
export class ExpensesRevenueModule {}
