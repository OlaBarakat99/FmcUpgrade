import { Component, Inject, Injector, OnInit } from '@angular/core';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { LocalStorageKeysModel } from '@microSharedLib/core/models/interfaace/LocalStorageKeysModel.interface';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';

@Component({
    selector: 'app-table-not-data-found',
    templateUrl: './table-not-data-found.component.html',
    styleUrls: ['./table-not-data-found.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class TableNotDataFoundComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  constructor(
    injector: Injector,
    @Inject('localStorageKeys') public localStorage: LocalStorageKeysModel
  ) {
    super(injector);
  }

  ngOnInit(): void {}

  getAppLanguage(): void {
    this.currentLanguage = this.getFusionHelper().getActiveLanguage(
      this.localStorage.APP_LANG as string
    );
    this.getTranslation()
      .onLangChange.pipe(untilDestroyed(this))
      .subscribe((lang) => {
        this.currentLanguage = lang?.lang;
      });
  }
}
