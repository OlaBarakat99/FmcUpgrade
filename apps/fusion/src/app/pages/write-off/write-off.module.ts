import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { WriteOffRoutingModule } from './write-off-routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';

@NgModule({
  declarations: [],
  imports: [CommonModule, WriteOffRoutingModule, SharedFusionModule, UiComponentsModule],
})
export class WriteOffModule {}
