import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SubstituteEmployeeComponent } from './substitute-employee.component';

const routes: Routes = [{ path: '', component: SubstituteEmployeeComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class SubstituteEmployeeRoutingModule {}
