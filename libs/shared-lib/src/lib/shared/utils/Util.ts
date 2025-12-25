import * as _lodash from 'lodash';
export class Utils {
  /** replace null value by empty string */
  static replaceNullValuesToEmpty(data: any) {
    if (data) {
      //replace null values to string empty
      const fixedData = JSON.parse(
        JSON.stringify(data, function (key, value) {
          return value === null ? '' : value;
        })
      );
      return fixedData;
    } else {
      return {};
    }
  }

  /** get property from object that have values only */
  static getObjectPropertyWithvalue(obj: any) {
    return _lodash.omitBy(obj, (v) => !v);
  }

  static getFileExtension(fileName: string) {
    const fileExtension = fileName.substring(fileName.lastIndexOf('.') + 1);
    return fileExtension;
  }
  static filterData(postFiels: Array<string>, allfields: object) {
    return Object.keys(allfields)
      .filter((key) => postFiels.includes(key))
      .reduce((obj, key) => {
        obj[key] = allfields[key];
        return obj;
      }, {});
  }
  static getFileSize(fileSize: number) {
    return fileSize * 1024 * 1024;
  }
}
