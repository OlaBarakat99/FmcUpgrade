import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CollectionUserStateComponent } from './collection-user-state.component';

const routes: Routes = [{ path: '', component: CollectionUserStateComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CollectionUserStateRoutingModule {}
