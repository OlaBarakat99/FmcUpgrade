import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ApproveProcessComponent } from './approve-process.component';
import { ApproveProcessAddEditComponent } from './approve-process-add-edit/approve-process-add-edit.component';

const routes: Routes = [
  { path: '', component: ApproveProcessComponent },
  { path: 'add', component: ApproveProcessAddEditComponent },
  { path: 'edit/:wfcode', component: ApproveProcessAddEditComponent },
  { path: 'view/:wfcode/:mode', component: ApproveProcessAddEditComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ApproveProcessRoutingModule {}
