import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SubstituteEmployeeRoutingModule } from './substitute-employee-routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SubstituteEmployeeComponent } from './substitute-employee.component';

@NgModule({
  declarations: [SubstituteEmployeeComponent],
  imports: [
    CommonModule,
    SubstituteEmployeeRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
})
export class SubstituteEmployeeModule {}
