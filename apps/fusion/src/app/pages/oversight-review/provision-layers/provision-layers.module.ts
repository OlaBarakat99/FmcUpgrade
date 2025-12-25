import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ProvisionLayersRoutingModule } from './provision-layers-routing.module';
import { ProvisionLayersComponent } from './provision-layers.component';
import { AddEditProvisionLayersComponent } from './add-edit-provision-layers/add-edit-provision-layers.component';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';

@NgModule({
  declarations: [ProvisionLayersComponent, AddEditProvisionLayersComponent],
  imports: [
    CommonModule,
    ProvisionLayersRoutingModule,
    UiComponentsModule,
    SharedFusionModule,
  ],
})
export class ProvisionLayersModule {}
