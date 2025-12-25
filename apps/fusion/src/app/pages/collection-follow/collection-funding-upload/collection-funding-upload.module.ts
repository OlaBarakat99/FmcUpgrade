import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CollectionFundingUploadRoutingModule } from './collection-funding-upload-routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    CollectionFundingUploadRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
})
export class CollectionFundingUploadModule {}
