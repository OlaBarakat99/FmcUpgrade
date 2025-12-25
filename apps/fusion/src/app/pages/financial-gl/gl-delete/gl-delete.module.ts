import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { GlDeleteRoutingModule } from './gl-delete-routing.module';
import { GlDeleteComponent } from './gl-delete.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';

@NgModule({
  declarations: [GlDeleteComponent],
  imports: [CommonModule, GlDeleteRoutingModule, SharedFusionModule, UiComponentsModule],
})
export class GlDeleteModule {}
