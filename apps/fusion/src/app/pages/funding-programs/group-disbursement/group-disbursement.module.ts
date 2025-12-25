import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { GroupDisbursementRoutingModule } from './group-disbursement-routing.module';
import { GroupDisbursementComponent } from './group-disbursement.component';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { TreeTableModule } from 'primeng/treetable';
import { GroupDisbursementModalComponent } from './group-disbursement-modal/group-disbursement-modal.component';

@NgModule({
  declarations: [GroupDisbursementComponent, GroupDisbursementModalComponent],
  imports: [
    CommonModule,
    GroupDisbursementRoutingModule,
    UiComponentsModule,
    SharedFusionModule,
    TreeTableModule,
  ],
})
export class GroupDisbursementModule {}
