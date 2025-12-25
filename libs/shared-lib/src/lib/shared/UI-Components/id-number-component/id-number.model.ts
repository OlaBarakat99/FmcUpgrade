
export interface basicUiControlsModel{
[x: string]: any;
    id:string,
    controlType:string,
    translationKey:string,
    dataType:string,
    formControlName:string,
    validationErrorList:any[],
    optionList?:string,
    optionValue?:string,
    styleWidth:string,
    functionName?:string,
}

export interface basicUiLookupModel{
    [key: string]: any[];
}
export interface basicUiFunctionModel{
    [key: string]: ()=>any;
}
