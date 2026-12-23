export interface LocalizedCyberModuleCopy {
  title: string;
  description: string;
  node?: string;
  technicalScope: string;
  deliverables: string[];
  actionPlan: {
    whatToDo: string;
    deadline: string;
    owner: string;
    evidence: string;
    riskIfSkipped?: string;
  };
}

export type CyberModuleTranslationMap = Record<number, LocalizedCyberModuleCopy>;
