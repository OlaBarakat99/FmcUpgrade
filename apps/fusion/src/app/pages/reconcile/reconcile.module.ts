import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ReconcileRoutingModule } from './reconcile-routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';

@NgModule({
  declarations: [],
  imports: [CommonModule, ReconcileRoutingModule, SharedFusionModule, UiComponentsModule],
})
export class ReconcileModule {}
