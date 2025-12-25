import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RightExecutionComponent } from './right-execution.component';

const routes: Routes = [{ path: '', component: RightExecutionComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class RightExecutionRoutingModule {}
