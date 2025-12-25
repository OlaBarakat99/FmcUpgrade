import { Component, Injector, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
declare var google: any;

@Component({
    selector: 'micro-finance-fund-maps-modal',
    imports: [CommonModule, SharedFusionModule],
    templateUrl: './fund-maps-modal.component.html',
    styleUrls: ['./fund-maps-modal.component.scss']
})
@UntilDestroy({ checkProperties: true })
export class FundMapsModalComponent extends FusionBase implements OnInit {
  options: any;
  overlays: any[];
  map: any;
  currentLanguage: string;

  constructor(
    injector: Injector,
    private dialogRef: DynamicDialogRef,
    private dialogConfig: DynamicDialogConfig
  ) {
    super(injector);
    this.messageTranslationPrefix = '';
  }

  ngOnInit() {
    this.getAppLanguage();
    this.messageTranslationPrefix = this.dialogConfig.data.translate
    this.options = {
      center: { lat: 36.890257, lng: 30.707417 },
      zoom: 12,
    };

    this.overlays = [
      new google.maps.Marker({
        position: { lat: 36.879466, lng: 30.667648 },
        title: 'Konyaalti',
      }),
      new google.maps.Marker({
        position: { lat: 36.883707, lng: 30.689216 },
        title: 'Ataturk Park',
      }),
      new google.maps.Marker({
        position: { lat: 36.885233, lng: 30.702323 },
        title: 'Oldtown',
      }),
      new google.maps.Polygon({
        paths: [
          { lat: 36.9177, lng: 30.7854 },
          { lat: 36.8851, lng: 30.7802 },
          { lat: 36.8829, lng: 30.8111 },
          { lat: 36.9177, lng: 30.8159 },
        ],
        strokeOpacity: 0.5,
        strokeWeight: 1,
        fillColor: '#1976D2',
        fillOpacity: 0.35,
      }),
      new google.maps.Circle({
        center: { lat: 36.90707, lng: 30.56533 },
        fillColor: '#1976D2',
        fillOpacity: 0.35,
        strokeWeight: 1,
        radius: 1500,
      }),
      new google.maps.Polyline({
        path: [
          { lat: 36.86149, lng: 30.63743 },
          { lat: 36.86341, lng: 30.72463 },
        ],
        geodesic: true,
        strokeColor: '#FF0000',
        strokeOpacity: 0.5,
        strokeWeight: 2,
      }),
    ];
  }

  override getAppLanguage(): void {
    this.currentLanguage = this.getFusionHelper().getActiveLanguage(
      LocalStorageKeys.APP_LANG
    );
    this.getTranslation()
      .onLangChange.pipe(untilDestroyed(this))
      .subscribe((lang) => {
        this.currentLanguage = lang?.lang;
      });
  }

  setMap(event: any) {
    this.map = event.map;
  }

  closeDialog() {
    this.dialogRef.close({ cancel: true, confirm: false });
  }
}
