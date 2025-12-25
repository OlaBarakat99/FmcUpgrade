import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { ReconcileService } from '@microSharedLib/services/reconcile.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';

@Component({
    selector: 'micro-finance-reconcile-settlement',
    templateUrl: './reconcile-settlement.component.html',
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class ReconcileSettlementComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  tableData: any[] = [];
  activeIndex: number = 0;

  constructor(injector: Injector) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.RECONCILE-SETTLEMENT-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.getScreenPermissionOnStart();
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

  onActiveIndexChange(e) {
    this.activeIndex = e;
  }

  closeDialog() {
    this.getRouter().navigate(['/dashboard']);
  }
}
