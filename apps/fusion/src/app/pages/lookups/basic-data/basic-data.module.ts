import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { BasicDataRoutingModule } from './basic-data-routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { BasicDataComponent } from './basic-data.component';
import { AddEditBasicDataComponent } from './add-edit-basic-data/add-edit-basic-data.component';

@NgModule({
  declarations: [BasicDataComponent, AddEditBasicDataComponent],
  imports: [CommonModule, BasicDataRoutingModule, SharedFusionModule, UiComponentsModule],
})
export class BasicDataModule {}
