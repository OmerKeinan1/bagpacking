export interface PackingItem {
  id: string;
  name: string;
  category: string;
  essential: boolean;
  quantity?: number;
}

export interface PreFlightTaskItem {
  id: string;
  name: string;
  description: string;
}

export interface PackingListResponse {
  preFlightTasks: PreFlightTaskItem[];
  packingItems: {
    category: string;
    items: PackingItem[];
  }[];
}
