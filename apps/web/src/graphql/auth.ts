import { gql } from "@apollo/client";

export const LOGIN_MUTATION = gql`
  mutation Login($email: String!, $password: String!) {
    login(email: $email, password: $password) {
      accessToken
      user {
        id
        email
        role
      }
    }
  }
`;

export const REGISTER_MUTATION = gql`
  mutation Register($email: String!, $password: String!) {
    register(email: $email, password: $password) {
      accessToken
      user {
        id
        email
        role
      }
    }
  }
`;

export type AuthPayloadFields = {
  accessToken: string;
  user: {
    id: string;
    email: string;
    role: string;
  };
};

export type LoginMutation = {
  login: AuthPayloadFields;
};

export type RegisterMutation = {
  register: AuthPayloadFields;
};

export const ME_QUERY = gql`
  query Me {
    me {
      id
      email
      role
    }
  }
`;

export type MeQuery = {
  me: {
    id: string;
    email: string;
    role: string;
  };
};