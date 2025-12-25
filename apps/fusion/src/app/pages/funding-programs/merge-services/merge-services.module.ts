import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MergeServicesRoutingModule } from './merge-services-routing.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { MergeServicesComponent } from './merge-services.component';

@NgModule({
  declarations: [MergeServicesComponent],
  imports: [
    CommonModule,
    MergeServicesRoutingModule,
    UiComponentsModule,
    SharedFusionModule,
  ],
})
export class MergeServicesModule {}
