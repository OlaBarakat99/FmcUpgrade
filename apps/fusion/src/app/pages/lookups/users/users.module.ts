import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { UsersRoutingModule } from './users-routing.module';
import { UsersComponent } from './users.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { UsersAddEditComponent } from './users-add-edit/users-add-edit.component';

@NgModule({
  declarations: [UsersComponent, UsersAddEditComponent],
  imports: [CommonModule, UsersRoutingModule, SharedFusionModule, UiComponentsModule],
  exports: [UsersComponent],
})
export class UsersModule {}
