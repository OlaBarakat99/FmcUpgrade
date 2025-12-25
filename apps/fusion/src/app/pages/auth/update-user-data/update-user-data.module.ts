import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { UpdateUserDataRoutingModule } from './update-user-data-routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { UpdateUserDataComponent } from './update-user-data.component';

@NgModule({
  declarations: [UpdateUserDataComponent],
  imports: [
    CommonModule,
    UpdateUserDataRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
})
export class UpdateUserDataModule {}
