import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { GroupLendingComponent } from './group-lending.component';
import { GroupLendingRoutingModule } from './group-lending-routing.module';
import { GroupLendingModalComponent } from './group-lending-modal/group-lending-modal.component';

@NgModule({
  declarations: [GroupLendingComponent, GroupLendingModalComponent],
  imports: [
    CommonModule,
    GroupLendingRoutingModule,
    UiComponentsModule,
    SharedFusionModule,
  ],
})
export class GroupLendingModule {}
