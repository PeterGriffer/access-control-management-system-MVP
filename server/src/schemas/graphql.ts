import { buildSchema } from 'graphql';

export const schema = buildSchema(`
  type User {
    id: ID!
    fullName: String!
    role: String!
    status: String!
  }

  type Pass {
    id: ID!
    type: String!
    validFrom: String!
    validTo: String!
    status: String!
    qrToken: String!
    userId: ID!
  }

  type AccessResult {
    granted: Boolean!
    reason: String
  }

  type AccessEvent {
    id: ID!
    passId: ID!
    timestamp: String!
    deviceId: String!
    direction: String!
    result: String!
  }

  type LoginResult {
  token: String!
  user: User!
  }

  input CreateGuestPassInput {
    userId: ID!
    validFrom: String!
    validTo: String!
  }

  input AccessEventInput {
    qrToken: String!
    deviceId: String!
    direction: String!
  }

  type Query {
    health: String!
    validatePass(qrToken: String!, deviceId: String!): AccessResult!
    myPasses(userId: ID!): [Pass!]!
    accessEvents(passId: ID!): [AccessEvent!]!
  }

  type Mutation {
    createGuestPass(input: CreateGuestPassInput!): Pass!
    registerAccessEvent(input: AccessEventInput!): AccessResult!
    registerUser(fullName: String!, role: String!, password: String!): User!
    login(fullName: String!, password: String!): LoginResult!
  }
`);