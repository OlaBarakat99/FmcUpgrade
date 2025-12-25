import { Component, Injector, OnInit } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';

@Component({
    selector: 'micro-finance-view-financial-tree',
    templateUrl: './view-financial-tree.component.html',
    styleUrls: ['./view-financial-tree.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class ViewFinancialTreeComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  constructor(injector: Injector) {
    super(injector);
    this.messageTranslationPrefix = '';
  }

  ngOnInit(): void {
    this.getAppLanguage();
  }

  getAppLanguage(): void {
    this.currentLanguage = this.getFusionHelper().getActiveLanguage(
      LocalStorageKeys.APP_LANG
    );
    this.getTranslation()
      .onLangChange.pipe(untilDestroyed(this))
      .subscribe((lang) => {
        this.currentLanguage = lang?.lang;
      });
  }
}
