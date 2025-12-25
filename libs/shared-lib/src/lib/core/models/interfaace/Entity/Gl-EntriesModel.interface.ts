export interface GlEntriesModel {
  applyRestrictionRequest: {
    narCode: number;
    refDate: Date;
    refNo: number;
    remarks: string;
  };
  restrictionRequestList: [
    {
      amt: number;
      amtLe: number;
      brCode: number;
      curCode: number;
      drCr: string;
      glNo: number;
      serviceId: number;
      subGl: number;
    }
  ];
}
