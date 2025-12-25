import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CollectionAssignFundingRoutingModule } from './collection-assign-funding-routing.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { CollectionAssignFundingComponent } from './collection-assign-funding.component';

@NgModule({
  declarations: [CollectionAssignFundingComponent],
  imports: [
    CommonModule,
    CollectionAssignFundingRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
})
export class CollectionAssignFundingModule {}
