import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { VillageRoutingModule } from './village-routing.module';
import { VillageComponent } from './village.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { VillageAddEditComponent } from './village-add-edit/village-add-edit.component';

@NgModule({
  declarations: [VillageComponent, VillageAddEditComponent],
  imports: [
    CommonModule,
    VillageRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
})
export class VillageModule {}
