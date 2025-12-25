import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PromotionsRoutingModule } from './promotions-routing.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { PromotionsComponent } from './promotions.component';
import { AddEditPromotionsComponent } from './add-edit-promotions/add-edit-promotions.component';

@NgModule({
  declarations: [PromotionsComponent, AddEditPromotionsComponent],
  imports: [
    CommonModule,
    PromotionsRoutingModule,
    UiComponentsModule,
    SharedFusionModule,
  ],
})
export class PromotionsModule {}
