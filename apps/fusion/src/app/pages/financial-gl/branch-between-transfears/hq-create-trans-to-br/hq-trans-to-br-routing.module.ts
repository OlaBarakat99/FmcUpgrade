import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HqCreateTransToBrComponent } from './hq-trans-to-br.component';

const routes: Routes = [{ path: '', component: HqCreateTransToBrComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class BranchCreateTransRoutingModule {}
