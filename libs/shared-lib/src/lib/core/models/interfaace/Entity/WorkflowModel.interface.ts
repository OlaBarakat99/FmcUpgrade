export interface WorkflowModel {
  nameAr: string;
  nameEn: string;
  prodType: number;
  wfCode?: any;
  wfStagesRows: WorkflowRows[];
}

export interface WorkflowRows {
  wfStagesEntity: WorkflowStagesEntity;
}

export interface WorkflowStagesEntity {
  approveStageId: number;
  noOfApprove: number;
  noOfReview: number;
  rejectStageId: number;
  seq: number;
  stageId: number;
  wfCode: number;
  wfStagesBtnsEntities: WorkflowStagesBtnEntity[];
  wfStagesRolesEntities: WorkflowRolesEntity[];
  wfStagesTabsEntities: WorkflowStagesTabsEntity;
}

export interface WorkflowStagesBtnEntity {
  btnId: string;
  visibleProperty: string;
}

export interface WorkflowRolesEntity {
  maxNoOfTkts: number;
  maxTimePinding: number;
  reviewRegion: string;
  roleId: string;
}

export interface WorkflowStagesTabsEntity {
  enabledTabs: string[];
  visibleTabs: string[];
}
