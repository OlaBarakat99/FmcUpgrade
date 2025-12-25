import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CreateRevRmRoutingModule } from './create-rev-rm-routing.module';
import { CreateRevComponent } from './create-rev.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';

@NgModule({
  declarations: [CreateRevComponent],
  imports: [
    CommonModule,
    CreateRevRmRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
})
export class CreateRevRmModule {}
