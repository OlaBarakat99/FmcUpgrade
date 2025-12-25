import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PremiumCollectionFromFileRoutingModule } from './premium-collection-from-file-routing.module';
import { PremiumCollectionFromFileComponent } from './premium-collection-from-file.component';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';

@NgModule({
  declarations: [PremiumCollectionFromFileComponent],
  imports: [
    CommonModule,
    PremiumCollectionFromFileRoutingModule,
    UiComponentsModule,
    SharedFusionModule,
  ],
})
export class PremiumCollectionFromFileModule {}
