import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { WorkflowSetupComponent } from './workflow-setup.component';
import { WorkflowSetupAddEditComponent } from './workflow-setup-add-edit/workflow-setup-add-edit.component';

const routes: Routes = [
  { path: '', component: WorkflowSetupComponent },
  { path: 'add', component: WorkflowSetupAddEditComponent },
  { path: 'edit/:wfcode', component: WorkflowSetupAddEditComponent },
  { path: 'view/:wfcode/:mode', component: WorkflowSetupAddEditComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class WorkflowSetupRoutingModule {}
