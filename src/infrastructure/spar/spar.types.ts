/**
 * Maps to the JSON response the client receives.
 */
export interface SparPersonInfo {
  personnummer: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  deceased: boolean;
  protected: boolean;
  address?: {
    careOf?: string;
    street?: string;
    postalCode?: string;
    city?: string;
  };
}

export type SparResult =
  | { found: true; person: SparPersonInfo }
  | { found: false };
