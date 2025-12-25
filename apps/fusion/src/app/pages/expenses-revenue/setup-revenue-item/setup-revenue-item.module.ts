import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SetupRevenueItemRoutingModule } from './setup-revenue-item-routing.module';
import { SetupRevenueItemComponent } from './setup-revenue-item.component';
import { AddEditSetupRevenuItemComponent } from './add-edit-setup-revenu-item/add-edit-setup-revenu-item.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';

@NgModule({
  declarations: [SetupRevenueItemComponent, AddEditSetupRevenuItemComponent],
  imports: [
    CommonModule,
    SetupRevenueItemRoutingModule,
    UiComponentsModule,
    SharedFusionModule,
  ],
})
export class SetupRevenueItemModule {}
