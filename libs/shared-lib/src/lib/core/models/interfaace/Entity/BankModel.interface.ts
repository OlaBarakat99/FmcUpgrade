export interface BanksModel {
  domainsUserData: {
    catId: string;
    codeId: 1;
    nameAr: string;
    nameEn: string;
    notes: string;
    mcCode: 1;
  };
  glSubEntityList: [
    {
      brCode: number;
      glNo: number;
      subGl: number;
      curCode: number;
      bal: number;
      balle: number;
      openBal: number;
      openDate: Date;
      lastActionDate: Date;
    }
  ];
  glBankContactsEntityList: [
    {
      bankNo: number;
      seq: number;
      name: string;
      mobile: number;
      tele: number;
      ext: number;
      email: string;
      notes: string;
    }
  ];
}
