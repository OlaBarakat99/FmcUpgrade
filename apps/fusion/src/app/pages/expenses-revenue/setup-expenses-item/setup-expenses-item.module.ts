import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SetupExpensesItemRoutingModule } from './setup-expenses-item-routing.module';
import { AddEditSetupExpensesItemComponent } from './add-edit-setup-expenses-item/add-edit-setup-expenses-item.component';
import { SetupExpensesItemComponent } from './setup-expenses-item.component';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';

@NgModule({
  declarations: [SetupExpensesItemComponent, AddEditSetupExpensesItemComponent],
  imports: [
    CommonModule,
    SetupExpensesItemRoutingModule,
    UiComponentsModule,
    SharedFusionModule,
  ],
})
export class SetupExpensesItemModule {}
