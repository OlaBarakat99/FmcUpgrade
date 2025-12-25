import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CancelRevenueItemRoutingModule } from './cancel-revenue-item-routing.module';
import { CancelRevenueItemComponent } from './cancel-revenue-item.component';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';

@NgModule({
  declarations: [CancelRevenueItemComponent],
  imports: [
    CommonModule,
    CancelRevenueItemRoutingModule,
    UiComponentsModule,
    SharedFusionModule,
  ],
})
export class CancelRevenueItemModule {}
