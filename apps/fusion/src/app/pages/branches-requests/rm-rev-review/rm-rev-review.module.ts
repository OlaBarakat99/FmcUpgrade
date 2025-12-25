import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { RmRevReviewRoutingModule } from './rm-rev-review-routing.module';
import { RmRevCreateComponent } from './rm-rev-create.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';

@NgModule({
  declarations: [RmRevCreateComponent],
  imports: [CommonModule, RmRevReviewRoutingModule,   SharedFusionModule,
    UiComponentsModule,],
})
export class RmRevReviewModule {}
