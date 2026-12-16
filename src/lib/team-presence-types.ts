export type StaffPresenceRow = {
  id: string;
  name: string;
  role: string;
  online: boolean;
  lastSeenAt: string | null;
};

export type RiderPresenceRow = {
  id: string;
  name: string;
  type: string;
  presence: string;
  online: boolean;
  dispatchReady: boolean;
  lastSeenAt: string | null;
};

export type TeamPresenceSnapshot = {
  staffStaleMinutes: number;
  riderStaleMinutes: number;
  updatedAt: string;
  staff: StaffPresenceRow[];
  riders: RiderPresenceRow[];
  summary: {
    staffOnline: number;
    staffTotal: number;
    ridersOnline: number;
    ridersTotal: number;
  };
};