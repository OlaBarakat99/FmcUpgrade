import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { GlEntriesRoutingModule } from './gl-entries-routing.module';
import { GlEntriesComponent } from './gl-entries.component';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';

@NgModule({
  declarations: [GlEntriesComponent],
  imports: [
    CommonModule,
    GlEntriesRoutingModule,
    UiComponentsModule,
    SharedFusionModule,
  ],
})
export class GlEntriesModule {}
