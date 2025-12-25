import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { UpdateFundSegmentationRoutingModule } from './update-fund-segmentation-routing.module';
import { AddEditUpdateFundSegmentationComponent } from './add-edit-update-fund-segmentation/add-edit-update-fund-segmentation.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { UpdateFundSegmentationComponent } from './update-fund-segmentation.component';

@NgModule({
  declarations: [UpdateFundSegmentationComponent, AddEditUpdateFundSegmentationComponent],
  imports: [
    CommonModule,
    UpdateFundSegmentationRoutingModule,
    UiComponentsModule,
    SharedFusionModule,
  ],
})
export class UpdateFundSegmentationModule {}
