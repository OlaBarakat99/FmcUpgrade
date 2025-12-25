import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { UpdatePwComponent } from './update-pw.component';

const routes: Routes = [{ path: '', component: UpdatePwComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class UpdatePwRoutingModule {}
