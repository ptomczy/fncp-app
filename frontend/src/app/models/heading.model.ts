export interface PredefinedHeading {
  id: number;
  user_id: number;
  heading: string;
  display_order: number;
  created_at?: Date;
}

export interface PredefinedHeadingCreate {
  heading: string;
  display_order?: number;
}
