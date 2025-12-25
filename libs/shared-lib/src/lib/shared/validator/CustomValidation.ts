import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import validator from 'validator';

export class CustomValidation {
  static notEnglishAlpha: any;
  /**
   * @description `haveSpaces` check if the value have spaces
   * @param `control` string
   * @returns `boolean`
   */
  static haveSpaces(control: AbstractControl): ValidationErrors | null {
    const val = control.value as string;
    const spaceRegex = /\s/;
    if (val && spaceRegex.test(val)) {
      return { haveSpace: true, message: 'this field cannot contain spaces' };
    }
    return null;
  }
  /**
  /**
   * @description `haveSpaces` check if the value have spaces
   * @param `control` string
   * @returns `boolean`
   */
  static startWithSpace(control: AbstractControl): ValidationErrors | null {
    const val = control.value as string;
    const spaceRegex = /^\s/;
    if (val && spaceRegex.test(val)) {
      return {
        startWithSpace: true,
        message: 'this field cannot start with spaces',
      };
    }
    return null;
  }

  static startWithSpecialCharacter(control: AbstractControl): ValidationErrors | null {
    const val = control.value as string;

    if (!val) return null; // Allow empty values (handled by required validator if needed)

    const specialCharReg = /^[^a-zA-Z0-9\u0600-\u06FF]/; // Allows Arabic characters

    if (specialCharReg.test(val)) {
      return { notStartWithSpecialCharacter: true };
    }

    return null;
  }

  static isPassword(control: AbstractControl): ValidationErrors | null {
    const val = control.value as string;
  
    if (!val) return null; // Allow empty values
  
    const arabicOnlyRegex = /^[\u0600-\u06FF]+$/; // Matches only Arabic characters
  
    if (arabicOnlyRegex.test(val)) {
      return { notPassword: true };
    }
  
    return null;
  }
  

  /**
   * @description `isValidPassport` check if value is a valid passport number
   * @param `control` string
   * @returns `boolean`
   */
  static isValidPassport(control: AbstractControl): ValidationErrors | null {
    const val = control.value as string;
    // const spaceRegex = /^[A-PR-WY][1-9]\d\s?\d{4}[1-9]$/gi;
    // const spaceRegex = /^[A-PR-WYa-pr-wy][1-9]\d\s?\d{4}[1-9]$/;
    const spaceRegex = /^[A-PR-WY][1-9]\d\s?\d{4}[1-9]$/gim;
    if (val && !spaceRegex.test(val)) {
      return { notPassport: true, message: 'not a valid passport number' };
    }
    return null;
  }

  static mustBeBiggerThanAppDate(
    appDate: Date
  ): (control: AbstractControl) => ValidationErrors | null {
    return (control: AbstractControl): ValidationErrors | null => {
      const val = control.value;

      if (!val) {
        return null; // Skip validation if value is not provided
      }
      let newDate;
      if (val instanceof Date) {
        newDate = val;
      } else {
        const d = val.split('/');
        newDate = new Date(d[2] + '/' + d[1] + '/' + d[0]);
      }
      // Compare the dates
      if (newDate <= appDate) {
        return { lessThanAppDate: true }; // Validation error: date is not greater
      }

      return null; // Valid
    };
  }

  static mustBeSmallerThanAppDate(
    appDate: Date
  ): (control: AbstractControl) => ValidationErrors | null {
    return (control: AbstractControl): ValidationErrors | null => {
      const val = control.value;

      if (!val) {
        return null; // Skip validation if value is not provided
      }
      let newDate;
      if (val instanceof Date) {
        newDate = val;
      } else {
        const d = val.split('/');
        newDate = new Date(d[2] + '/' + d[1] + '/' + d[0]);
      }
      // Compare the dates
      if (newDate >= appDate) {
        return { greaterThanAppDate: true }; // Validation error: date is not greater
      }

      return null; // Valid
    };
  }
  /**
   * @description `isarabiconly` check if the value is valid arabic letter only [أ - ي]
   * @param `control` string
   * @returns `boolean`
   */
  static isArabicOnly(control: AbstractControl): ValidationErrors | null {
    const val: string = control.value as string;
    const arabicRegex = /^[\u0600-\u06FF ]+$/;
    if (val && !arabicRegex.test(val)) {
      return { notArabic: true };
    }

    // if (!validator.isAlpha(val === null ? '' : val, 'ar-EG')) {
    //   return { alpha: true };
    // }
    return null;
  }
  static totalRevenueValidation(control: AbstractControl): ValidationErrors | null {
    const val: number = control.value as number;
    if (val > 83000) {
      return { totalRevenueOver: true };
    }
    return null;
  }
  static googleMapsLinkValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value as string;
    // Regex for validating Google Maps app links
    const googleMapsRegex = /^https:\/\/maps\.app\.goo\.gl\/[A-Za-z0-9]+$/;
    if (value && !googleMapsRegex.test(value)) {
      return { invalidGoogleMapsLink: true }; // Validation error
    }
    return null; // Validation passes
  }
  /**
   * @description check field length
   * @param `control` string
   * @returns `boolean`
   */
  static checkLength(len: number): ValidationErrors | null {
    return (control: AbstractControl): { [key: string]: any } | null => {
      const val = control.value as number;
      if (!(val !== len)) {
        return { invalidLength: true };
      }
      return null;
    };
  }

  static isArabicAlphaNumeric(control: AbstractControl): ValidationErrors | null {
    const val: string = control.value as string;
    // Allow Arabic letters, numbers, spaces, hyphen (-), and percentage sign (%)
    const arabicRegex = /^[\u0600-\u06FF0-9\s\-%]+$/;

    if (val && !arabicRegex.test(val)) {
      return { notArabicAlpha: true };
    }
    return null;
  }

  static isEnglishArabicAlphaNumeric(control: AbstractControl): ValidationErrors | null {
    const val: string = control.value as string;
    const englishArabicNumericRegex = /^[\u0600-\u06FFa-zA-Z0-9\s]+$/; // Allow Arabic, English, numbers, and spaces only

    if (val && !englishArabicNumericRegex.test(val)) {
      return { notEnglishArabicAlphaNumeric: true };
    }
    return null;
  }
  static isFirstLetterEnglishArabicAlphaNumeric(
    control: AbstractControl
  ): ValidationErrors | null {
    const val: string = control.value as string;
    if (!val || val.trim() === '') {
      return null;
    }

    const englishArabicNumericRegex = /^[\u0600-\u06FFa-zA-Z0-9].*$/;

    if (val && !englishArabicNumericRegex.test(val)) {
      return { firstLetterNotEnglishArabicAlphaNumeric: true };
    }
    return null;
  }
  static isEnglishArabicAlpha(control: AbstractControl): ValidationErrors | null {
    const val: string = control.value as string;
    const englishArabicRegex = /^[\u0600-\u06FFA-Za-z\s]+$/; // Allow Arabic and English characters and spaces only
    if (val && !englishArabicRegex.test(val)) {
      return { notEnglishArabicAlpha: true };
    }
    return null;
  }
  /**
   * @description `isalpha` check if the value is valid arabic letter only [أ - ي]
   * @param `control` string
   * @returns `boolean`
   */
  static isAlpha(control: AbstractControl): ValidationErrors | null {
    const val: string = control.value as string;
    // const arabicRegex = /[\u0600-\u06FF]/;
    // if (!arabicRegex.test(val)) {
    //   return { notArabic: true };
    // }

    if (val && !validator.isAlpha(val === null ? '' : val)) {
      return { alpha: true };
    }
    return null;
  }
  /**
   * @description `isenglishonly` check if the value is valid english letter only [A-Z]
   * then pass and return `notEnglish` error is fails
   * @param `control` string
   * @returns `boolean`
   */
  static isEnglishOnly(control: AbstractControl): ValidationErrors | null {
    const val: string = control.value as string;
    const englishRegex = new RegExp('^[a-zA-Z ]+$');
    if (val && !englishRegex.test(val)) {
      return { notEnglish: true };
    }
    return null;
  }

  static isEnglishOnlyPattern(control: AbstractControl): ValidationErrors | null {
    const val: string = control.value as string;
    const englishRegex = new RegExp('^[a-zA-Z0-9]+$');
    if (val && !englishRegex.test(val)) {
      return { notEnglishAlpha: true };
    }
    // if (!validator.isAlpha(val === null ? '' : val, 'en-US')) {
    //   return { notEnglish: true };
    // }
    return null;
  }

  static isEnglishOnlyNoSpaces(control: AbstractControl): ValidationErrors | null {
    const val: string = control.value as string;
    const englishRegex = new RegExp('^[a-zA-Z]+$');
    if (val && !englishRegex.test(val)) {
      return { notEnglish: true };
    }
    // if (!validator.isAlpha(val === null ? '' : val, 'en-US')) {
    //   return { notEnglish: true };
    // }
    return null;
  }

  /** check if item has english alphanum
   * @returns `notEnglishAlpha` error
   */
  static isEnglishAlphaNumeric(control: AbstractControl): ValidationErrors | null {
    const val: string = control.value as string;
    // Allow English letters, numbers, spaces, hyphen (-), and percentage sign (%)
    const englishRegex = /^[a-zA-Z0-9\s\-%]+$/;

    if (val && !englishRegex.test(val)) {
      return { notEnglishAlpha: true };
    }
    return null;
  }

  static isAlphaOnly(control: AbstractControl): ValidationErrors | null {
    const val: string = control.value as string;
    // Updated regex to include \s for any whitespace and added hyphen (-) if needed
    const englishRegex = /^[a-zA-Z\u0621-\u064A\s]*$/;
    if (val && !englishRegex.test(val)) {
      return { notAlphaOnly: true };
    }
    return null;
  }

  /**
   * @description `isurl` check if the value is valid url on using protocol [http | https]
   * @param `control` string
   * @returns `boolean`
   */
  static isUrl(control: AbstractControl): ValidationErrors | null {
    const val: string = control.value as string;
    if (
      val &&
      !validator.isURL(val === null ? '' : val, {
        protocols: ['http', 'https', 'ftp'],
        allow_underscores: true,
      })
    ) {
      return { notUrl: true, message: 'please insert a valid URL here' };
    }
    return null;
  }
  /**
   * @description `contains` check if the value contains any of the specified parameter
   * @param `control` string
   * @returns `boolean`
   */
  // static contains(searchText: string): ValidationErrors | null {
  //   return (control: AbstractControl): { [key: string]: any } => {
  //     const val: string = control.value as string;
  //     if (validator.contains(val === null ? '' : val, searchText)) {
  //       return { contain: true, message: { searchText } };
  //     }
  //     else {
  //       return null;
  //     }
  //   };
  // }

  /**
   * @description `ismobilephone` check if the value is a valid mobile used locale is `en-AU` for AUstralia
   * @param `control` string
   * @returns `boolean`
   */
  static ismobilephone(control: AbstractControl): ValidationErrors | null {
    const val: string = control.value as string;
    if (
      !validator.isMobilePhone(val === null ? '' : val, 'ar-EG', {
        strictMode: false,
      })
    ) {
      return {
        notMobile: true,
        message: 'please add a valid egyptian phone code that starts with [+20]',
      };
    }
    return null;
  }
  static ismobilepattern(control: AbstractControl): ValidationErrors | null {
    const val: string = control.value as string;
    const patt = /^\+[0-9]?()[0-9](\s|\S)(\d[0-9]{9})$/gm;
    if (!patt.test(val)) {
      return {
        notMobile: true,
        message: 'please add a valid mobile number',
      };
    }
    return null;
  }
  static startWith0Validator(
    control: AbstractControl
  ): { [key: string]: boolean } | null {
    const value = control.value;
    const patt = /^0\d{9}$/;
    if (value && !patt.test(value)) {
      return { invalidTelePhoneNumberFormat: true };
    }
    return null;
  }
  static startWith01Validator(
    control: AbstractControl
  ): { [key: string]: boolean } | null {
    const value = control.value;
    const patt = /^(010|011|012|015)\d{8}$/;
    if (value && !patt.test(value)) {
      return { invalidPhoneNumberFormat: true };
    }
    return null;
  }

  static isValidNationalId(control: AbstractControl): { [key: string]: boolean } | null {
    const value = control.value;
    const patt = /^(2|3)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12][0-9]|3[01])\d{7}$/;
    if (value == 0) return { notValidNationalId: true };

    if (value && !patt.test(value)) {
      return { notValidNationalId: true };
    }
    return null;
  }
  static minLengthRegexValidator(
    control: AbstractControl
  ): { [key: string]: boolean } | null {
    const value = control.value;
    const patt = /^.{2,}$/;
    if (value && !patt.test(value)) {
      return { minLengthRegexValidator: true };
    }
    return null;
  }

  /**
   * @description `iscurrency` check if the value is a valid currency max number for decimal digit 2
   * and the decimal number is not required if it not wrriten by the user
   * @param `control` string
   * @returns `boolean`
   */
  static iscurrency(control: AbstractControl): ValidationErrors | null {
    const val: string = String(control.value);
    if (
      !validator.isCurrency(val === null ? '' : val, {
        thousands_separator: ',',
        decimal_separator: '.',
        allow_decimal: true,
        require_decimal: false,
        digits_after_decimal: [1, 2],
      })
    ) {
      return { notCurrency: true, message: { decimal: '1:2' } };
    }
    return null;
  }

  /**
   * @description `isnumeric` method checks if the field value is number only [0-9]
   * @param `control` string
   * @returns `boolean`
   */
  static isnumeric(control: AbstractControl): ValidationErrors | null {
    const val = control.value as string;
    if (val == null || val === '') {
      return null;
    }
    const numberReg = new RegExp('^[0-9]+$');
    if (!validator.isNumeric(val === null ? '' : val.toString(), { no_symbols: true })) {
      return { notNumber: true };
    }
    return null;
  }
  static isnumericAndBiggerThanZero(control: AbstractControl): ValidationErrors | null {
    const val = control.value as number;
    if (!validator.isNumeric(val === null ? '' : val.toString(), { no_symbols: true })) {
      return null;
    }
    if (val <= 0) return { smallerThanZero: true };
    return null;
  }
  /** check if the input is number */
  static isnumericpattern(control: AbstractControl): ValidationErrors | null {
    const val = control.value as number;
    const numberReg = new RegExp('^[0-9]+$');
    if (isNaN(val)) {
      return { notNumber: true };
    }
    return null;
  }
  /**
   * @description `isdecima` method checks if the field value is number only [0-9]
   * @param `control` string
   * @returns `boolean`
   */
  static isdecimal(control: AbstractControl): ValidationErrors | null {
    const val = control.value as string;
    if (!validator.isDecimal(val, { locale: 'ar-EG', decimal_digits: '1,2' })) {
      return { notDecimal: true };
    }
    return null;
  }
  static integerValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value;
      if (value == null || value === '') {
        return null;
      }
      return Number.isInteger(+value) ? null : { notInteger: true };
    };
  }
  /**
   * @description `isAlphaNumericEnglish` method checks if the field have an alpha numberic value digit and chars
   * @param `control` string
   * @returns `boolean`
   */
  static isAlphaNumericEnglish(control: AbstractControl): ValidationErrors | null {
    const val: string = control.value as string;
    if (!validator.isAlphanumeric(val === null ? '' : val, 'en-US')) {
      return { notAlphaEnglish: true };
    }
    return null;
  }
  /**
   * @description `isEmail` check emails
   * @param `control` string
   * @returns `boolean`
   */
  static isEmail(control: AbstractControl): ValidationErrors | null {
    const val: string = control.value as string;
    if (!val) return null;

    // Improved email regex
    const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
    const consecutiveDotsRegex = /\.{2,}/; // Detects consecutive dots anywhere in the email
    const nonEnglishRegex = /[^\x00-\x7F]/; // Detects non-ASCII characters

    if (
      !emailRegex.test(val) ||
      consecutiveDotsRegex.test(val) ||
      nonEnglishRegex.test(val)
    ) {
      return { notEmail: true };
    }

    return null;
  }

  /**
   * @description `isCreditCard` method checks if the field value is a valid credit card
   * @param `control` string
   * @returns `boolean`
   */
  static isCreditCard(control: AbstractControl): ValidationErrors | null {
    const val: string = control.value as string;
    if (!validator.isCreditCard(val)) {
      return { notCreditard: true };
    }
    return null;
  }
  /**
   * @description `isIpV4` method checks if the field value is a valid ipV4
   * @param `control` string
   * @returns `boolean`
   */
  static isIpV4(control: AbstractControl): ValidationErrors | null {
    const val: string = control.value as string;
    if (!validator.isIP(val, '4')) {
      return { notIpV4: true };
    }
    return null;
  }
  /**
   * @description `isIpV6` method checks if the field value is a valid ipV6
   * @param `control` string
   * @returns `boolean`
   */
  static isIpV6(control: AbstractControl): ValidationErrors | null {
    const val: string = control.value as string;
    if (!validator.isIP(val, '6')) {
      return { notIpV6: true };
    }
    return null;
  }
  /**
   * @description `isbase64` method checks if the field value is a valid base64 value
   * @param `base64String` string
   * @returns `boolean`
   */
  static isBase64(control: AbstractControl): ValidationErrors | null {
    if (!validator.isBase64(control.value as string)) {
      return { notBase64: true };
    }
    return null;
  }

  /**
   * @description `CheckRange` method checks if the field value between min and max
   * @param `min` number, `max` number
   * @returns `boolean`
   */
  static isRange(min: number, max: number): ValidationErrors | null {
    return (control: AbstractControl): { [key: string]: any } | null => {
      const val = control.value as number;
      if (!(val >= min && val <= max)) {
        return { notRange: true, message: { min, max } };
      }
      return null;
    };
  }
}
