import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { IncentiveExtraRoutingModule } from './incentive-extra-routing.module';
import { AddEditIncentiveExtraComponent } from './add-edit-incentive-extra/add-edit-incentive-extra.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { IncentiveExtraComponent } from './incentive-extra.component';

@NgModule({
  declarations: [IncentiveExtraComponent, AddEditIncentiveExtraComponent],
  imports: [CommonModule, IncentiveExtraRoutingModule, UiComponentsModule, SharedFusionModule],
})
export class IncentiveExtraModule { }
