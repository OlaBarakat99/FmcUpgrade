import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PayOrderCommissionsRoutingModule } from './pay-order-commissions-routing.module';
import { PayOrderCommissionsComponent } from './pay-order-commissions.component';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';

@NgModule({
  declarations: [PayOrderCommissionsComponent],
  imports: [
    CommonModule,
    PayOrderCommissionsRoutingModule,
    UiComponentsModule,
    SharedFusionModule,
  ],
})
export class PayOrderCommissionsModule {}
