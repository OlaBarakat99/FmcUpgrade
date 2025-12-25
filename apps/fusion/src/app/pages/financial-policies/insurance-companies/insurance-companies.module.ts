import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { InsuranceCompaniesRoutingModule } from './insurance-companies-routing.module';
import { AddEditInsuranceCompaniesComponent } from './add-edit-insurance-companies/add-edit-insurance-companies.component';
import { InsuranceCompaniesComponent } from './insurance-companies.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';

@NgModule({
  declarations: [AddEditInsuranceCompaniesComponent,InsuranceCompaniesComponent],
  imports: [
    CommonModule,
    InsuranceCompaniesRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
})
export class InsuranceCompaniesModule {}
