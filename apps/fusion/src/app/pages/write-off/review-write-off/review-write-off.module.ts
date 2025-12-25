import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ReviewWriteOffRoutingModule } from './review-write-off-routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { ReviewWriteOffComponent } from './review-write-off.component';

@NgModule({
  declarations: [ReviewWriteOffComponent],
  imports: [
    CommonModule,
    ReviewWriteOffRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
})
export class ReviewWriteOffModule {}
