import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { BlackListSetupRoutingModule } from './black-list-setup.routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { BlackListSetupComponent } from './black-list-setup.component';
import { AddEditBlakcListSetupComponent } from './add-edit-blakc-list-setup/add-edit-blakc-list-setup.component';

@NgModule({
  declarations: [BlackListSetupComponent, AddEditBlakcListSetupComponent],
  imports: [
    CommonModule,
    BlackListSetupRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
})
export class BlackListSetupModule { }
