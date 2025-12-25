import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ClearanceCustomerExceptionRoutingModule } from './clearance-customer-exception.routing';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { TreeTableModule } from 'primeng/treetable';
import { ClearanceCustomerExceptionComponent } from './clearance-customer-exception.component';

@NgModule({
  declarations: [ClearanceCustomerExceptionComponent],
  imports: [
    ClearanceCustomerExceptionRoutingModule,
    CommonModule,
    UiComponentsModule,
    SharedFusionModule,
    TreeTableModule,
  ],
})
export class ClearanceCustomerExceptionModule {}
