import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PremiumCollectionRoutingModule } from './premium-collection-routing.module';
import { PremiumCollectionComponent } from './premium-collection.component';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';

@NgModule({
  declarations: [PremiumCollectionComponent],
  imports: [
    CommonModule,
    PremiumCollectionRoutingModule,
    UiComponentsModule,
    SharedFusionModule,
  ],
})
export class PremiumCollectionModule {}
