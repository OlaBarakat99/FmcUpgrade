import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { UpdatePwRoutingModule } from './update-pw-routing.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UpdatePwComponent } from './update-pw.component';

@NgModule({
  declarations: [UpdatePwComponent],
  imports: [
    CommonModule,
    UpdatePwRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
})
export class UpdatePwModule {}
