import { create } from 'zustand'
import { WizardFormData } from '@/types/project'

interface WizardStore {
  step: number
  data: WizardFormData
  setStep: (step: number) => void
  setData: (data: Partial<WizardFormData>) => void
  reset: () => void
}

const initialData: WizardFormData = {
  name: '',
  description: '',
  sector: '',
  country: '',
  organisation_type: '',
  team_size: '',
  current_data_method: '',
  funder_reporting: '',
  scope: ['data_model', 'module_specs', 'dashboard_plan', 'sprint_plan'],
  detail_level: 'detailed',
}

export const useWizardStore = create<WizardStore>((set) => ({
  step: 1,
  data: initialData,
  setStep: (step) => set({ step }),
  setData: (data) => set((state) => ({ data: { ...state.data, ...data } })),
  reset: () => set({ step: 1, data: initialData }),
}))
