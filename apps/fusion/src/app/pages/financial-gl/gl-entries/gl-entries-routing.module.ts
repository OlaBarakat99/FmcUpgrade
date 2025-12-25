import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { GlEntriesComponent } from './gl-entries.component';

const routes: Routes = [{ path: '', component: GlEntriesComponent }];
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class GlEntriesRoutingModule {}
