import { DomSanitizer, SafeResourceUrl, SafeUrl } from '@angular/platform-browser';
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'sanitize',
    standalone: false
})
export class SanitizePipe implements PipeTransform {
  constructor(private _domSanitizer: DomSanitizer) {}
  transform(
    value: string,
    type: 'url' | 'html' | 'src' | 'string' = 'url'
  ): any {
    switch (type) {
      case 'src': {
        return this._domSanitizer.bypassSecurityTrustResourceUrl(value);
      }
      case 'url' : {
        return this._domSanitizer.bypassSecurityTrustUrl(value);
      }
      case 'string': {
        return this._domSanitizer.bypassSecurityTrustUrl(value);
      }
      case 'html': {
        return this._domSanitizer.bypassSecurityTrustHtml(value);
      }
    }
    return '';
  }
}
