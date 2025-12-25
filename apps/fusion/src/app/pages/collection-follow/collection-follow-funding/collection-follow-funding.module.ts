import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CollectionFollowFundingRoutingModule } from './collection-follow-funding-routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { CollectionFollowFundingComponent } from './collection-follow-funding.component';

@NgModule({
  declarations: [CollectionFollowFundingComponent],
  imports: [
    CommonModule,
    CollectionFollowFundingRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
})
export class CollectionFollowFundingModule {}
