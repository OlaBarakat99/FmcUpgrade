export type GenericObject<T> = {
  [key: string]: T;
};
type ObjTypes<T> = {
  type: T;
  key: string;
};

export interface dynamicPopUpTabs<T> {
  createPageTabs(result: any): void;
  getInformationQueryData(result: any, objTypes: ObjTypes<T>, queryObjKey: string): void;
  getObjData(obj: any, data: any): any;
}
