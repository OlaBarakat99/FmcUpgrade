import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FundFreezedTrackComponent } from './fund-freezed-tracking.component';
import { FundTrackQueryDataComponent } from './components/fund-track-query-data/fund-track-query-data/fund-track-query-data.component';

const routes: Routes = [
  { path: '', component: FundFreezedTrackComponent },
  { path: 'fund-track-query-data/:serviceId', component: FundTrackQueryDataComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class FundFreezedTrackRoutingModule {}
