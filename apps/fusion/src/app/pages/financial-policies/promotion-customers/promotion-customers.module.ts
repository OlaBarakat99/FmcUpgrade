import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PromotionCustomersRoutingModule } from './promotion-customers-routing.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { PromotionCustomersComponent } from './promotion-customers.component';
import { AddEditPRomotionCustomersComponent } from './add-edit-promotion-customers/add-edit-promotion-customers.component';

@NgModule({
  declarations: [PromotionCustomersComponent, AddEditPRomotionCustomersComponent],
  imports: [
    CommonModule,
    PromotionCustomersRoutingModule,
    UiComponentsModule,
    SharedFusionModule,
  ],
})
export class PromotionCustomersModule {}
