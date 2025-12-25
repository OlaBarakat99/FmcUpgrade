import { DOCUMENT } from '@angular/common';
import { Inject, Injectable } from '@angular/core';
import { MenuService } from '@fusionLayout/app.menu.service';
import { TranslateService } from '@ngx-translate/core';
import { LocalStorageService } from './LocalStorage.service';

@Injectable({
  providedIn: 'root',
})
export class FusionbHelperService {
  constructor(
    private localStorage: LocalStorageService,
    private translation: TranslateService,
    private menuService: MenuService,
    @Inject(DOCUMENT) private document: Document
  ) {}

  /** this method used to get current used language in local storage */
  getActiveLanguageAsync(key: string): Promise<string | any> {
    const currentLang: string = this.localStorage.getLocal(key);
    if (currentLang) {
      return new Promise((res, rej) => {
        res(currentLang);
      });
    } else {
      return new Promise((res, rej) => {
        rej(null);
      });
    }
  }
  /** this method used to get current used language in local storage */
  getActiveLanguage(key: string): string {
    const currentLang: string = this.localStorage.getLocal(key);
    if (currentLang) {
      return currentLang;
    } else {
      return 'en';
    }
  }

  /** make window in full screen */
  fullScreenMode() {
    let fullscreen: boolean = false;

    if (!fullscreen) {
      fullscreen = true;
      this.document.documentElement.requestFullscreen();
      // fsEnter.innerHTML = 'Exit Fullscreen';
    } else {
      fullscreen = false;
      this.document.exitFullscreen();
      // fsEnter.innerHTML = 'Go Fullscreen';
    }
  }
  /** change app default language and change it in the localstorage also */
  changeAppDefaultLanguage(key: string, lang: string) {
    this.translation.setDefaultLang(lang);
    this.translation.use(lang);
    this.localStorage.setLocal(key, lang);
  }

  /** set theme dark Mode theme */
  applyDarkMode() {}

  /** Get Max length from regular Expression File */
  getMaxLengthFromRegularExpression(IDNumberPattern: string) {
    var maxLength = 0;
    var regex = /\{([^\][]*)}/g;
    var matched;
    while ((matched = regex.exec(IDNumberPattern))) {
      maxLength += parseInt(matched[1]);
    }
    return maxLength == 0 ? null : maxLength;
  }
}
