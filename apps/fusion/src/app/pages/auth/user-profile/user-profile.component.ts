import { Component, Injector, OnInit } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { AuthService } from '@microSharedLib/services/auth.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { lastValueFrom } from 'rxjs';

@Component({
    selector: 'micro-finance-user-profile',
    templateUrl: './user-profile.component.html',
    styleUrls: ['./user-profile.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class UserProfileComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  userDetails: any = null;
  constructor(injector: Injector, private authService: AuthService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.USER-PROFILE.MESSAGES.';
  }

  ngOnInit() {
    this.getAppLanguage();
    this.getUserData();
  }

  async getUserData() {
    let user = this.authService.getSession();
    console.log(user);
    try {
      let res = (await lastValueFrom(this.authService.getProfileData(user.usrno))).result;
      this.userDetails = res;
      console.log(res);
    } catch (error) {}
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
  back() {
    this.getRouter().navigate(['/dashboard']);
  }
}
