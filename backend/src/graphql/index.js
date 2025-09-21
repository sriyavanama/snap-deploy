import { gql } from 'apollo-server-express';

export const typeDefs = gql`
  type Query {
    hello: String
    pipelines: [Pipeline]
    pipeline(id: ID!): Pipeline
    monitoring: MonitoringData
    costs: CostData
  }

  type Mutation {
    createPipeline(input: PipelineInput!): Pipeline
    runPipeline(id: ID!): Pipeline
  }

  type Pipeline {
    id: ID!
    name: String!
    description: String
    status: String!
    provider: String!
    environment: String!
    repository: String
    branch: String
    stages: [PipelineStage]
    lastRun: String
    nextRun: String
    createdAt: String!
    updatedAt: String!
  }

  type PipelineStage {
    name: String!
    status: String!
    duration: Int
  }

  input PipelineInput {
    name: String!
    description: String
    provider: String!
    environment: String!
    repository: String
    branch: String
  }

  type MonitoringData {
    system: SystemMetrics
    application: ApplicationMetrics
  }

  type SystemMetrics {
    cpuUsage: Float
    memoryUsage: Float
    diskUsage: Float
  }

  type ApplicationMetrics {
    uptime: Float
    requests: Int
    errors: Int
  }

  type CostData {
    total: Float
    currency: String
    period: String
    breakdown: CostBreakdown
  }

  type CostBreakdown {
    aws: Float
    azure: Float
    gcp: Float
  }
`;

export const resolvers = {
  Query: {
    hello: () => 'Hello from SnapDeploy GraphQL API!',
    
    pipelines: () => {
      // Mock data - in real app, fetch from database
      return [
        {
          id: '1',
          name: 'Frontend Pipeline',
          description: 'React app deployment',
          status: 'active',
          provider: 'aws',
          environment: 'production',
          repository: 'https://github.com/company/frontend',
          branch: 'main',
          stages: [
            { name: 'Build', status: 'success', duration: 120 },
            { name: 'Test', status: 'success', duration: 85 },
            { name: 'Deploy', status: 'success', duration: 45 }
          ],
          lastRun: new Date(Date.now() - 3600000).toISOString(),
          nextRun: new Date(Date.now() + 3600000).toISOString(),
          createdAt: new Date(Date.now() - 86400000).toISOString(),
          updatedAt: new Date(Date.now() - 1800000).toISOString()
        }
      ];
    },
    
    pipeline: (parent, { id }) => {
      // Mock single pipeline - in real app, fetch from database
      return {
        id,
        name: 'Sample Pipeline',
        description: 'A sample pipeline',
        status: 'active',
        provider: 'aws',
        environment: 'production',
        repository: 'https://github.com/company/repo',
        branch: 'main',
        stages: [
          { name: 'Build', status: 'success', duration: 120 }
        ],
        lastRun: new Date().toISOString(),
        nextRun: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
    },
    
    monitoring: () => ({
      system: {
        cpuUsage: Math.random() * 100,
        memoryUsage: Math.random() * 100,
        diskUsage: Math.random() * 100
      },
      application: {
        uptime: process.uptime(),
        requests: Math.floor(Math.random() * 10000),
        errors: Math.floor(Math.random() * 100)
      }
    }),
    
    costs: () => ({
      total: 1234.56,
      currency: 'USD',
      period: 'current_month',
      breakdown: {
        aws: 456.78,
        azure: 234.56,
        gcp: 543.22
      }
    })
  },

  Mutation: {
    createPipeline: (parent, { input }, context) => {
      // In real app, create pipeline in database
      return {
        id: Date.now().toString(),
        ...input,
        status: 'inactive',
        stages: [],
        lastRun: null,
        nextRun: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
    },
    
    runPipeline: (parent, { id }) => {
      // In real app, trigger pipeline run
      return {
        id,
        name: 'Sample Pipeline',
        description: 'Running pipeline',
        status: 'running',
        provider: 'aws',
        environment: 'production',
        repository: 'https://github.com/company/repo',
        branch: 'main',
        stages: [
          { name: 'Build', status: 'running', duration: null }
        ],
        lastRun: new Date().toISOString(),
        nextRun: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
    }
  }
};