import { gql } from "@apollo/client";

export const HEALTH_QUERY = gql`
  query Health {
    health {
      status
      timestamp
    }
  }
`;

export type HealthQuery = {
  health: {
    status: string;
    timestamp: string;
  };
};