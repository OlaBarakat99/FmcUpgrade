import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PrepareRightsRoutingModule } from './prepare-rights-routing.module';
import { PrepareRightsComponent } from './prepare-rights.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';

@NgModule({
  declarations: [PrepareRightsComponent],
  imports: [
    CommonModule,
    PrepareRightsRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
})
export class PrepareRightsModule {}
