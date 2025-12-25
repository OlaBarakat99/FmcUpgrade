import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CompanyRoutingModule } from './company-routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { CompanyComponent } from './company.component';
import { AddEditCompanyComponent } from './add-edit-company/add-edit-company.component';

@NgModule({
  declarations: [CompanyComponent, AddEditCompanyComponent],
  imports: [CommonModule, CompanyRoutingModule, SharedFusionModule, UiComponentsModule],
})
export class CompanyModule {}
