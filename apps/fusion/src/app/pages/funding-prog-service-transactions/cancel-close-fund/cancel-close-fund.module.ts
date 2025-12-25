import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CancelCloseFundRoutingModule } from './cancel-close-fund-routing.module';
import { CancelCloseFundComponent } from './cancel-close-fund.component';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';

@NgModule({
  declarations: [CancelCloseFundComponent],
  imports: [
    CommonModule,
    CancelCloseFundRoutingModule,
    UiComponentsModule,
    SharedFusionModule,
  ],
})
export class CancelCloseFundModule {}
