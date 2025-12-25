import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CreateFundPersonalComponent } from './create-fund-personal.component';

const routes: Routes = [{ path: '', component: CreateFundPersonalComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CreateFundPersonalRoutingModule {}
