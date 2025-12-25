import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AddRevenueItemRoutingModule } from './add-revenue-item-routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { AddRevenueItemComponent } from './add-revenue-item.component';

@NgModule({
  declarations: [AddRevenueItemComponent],
  imports: [
    CommonModule,
    AddRevenueItemRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
})
export class AddRevenueItemModule {}
