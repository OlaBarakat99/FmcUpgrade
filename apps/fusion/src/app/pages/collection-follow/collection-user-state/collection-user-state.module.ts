import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CollectionUserStateRoutingModule } from './collection-user-state-routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    CollectionUserStateRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
})
export class CollectionUserStateModule {}
