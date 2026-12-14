import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { graphqlHTTP } from 'express-graphql';
import { schema } from './schemas/graphql';
import { root } from './resolvers';
import { authMiddleware } from './middleware/authMiddleware';

export const app = express();

app.use(cors());
app.use(express.json());

app.use(
  '/graphql/auth',
  graphqlHTTP({
    schema,
    rootValue: {
      login: root.login,
      registerUser: root.registerUser,
    },
    graphiql: true,
  })
);
app.use(
  '/graphql/access',
  graphqlHTTP({
    schema,
    rootValue: {
      registerAccessEvent: root.registerAccessEvent,
    },
    graphiql: false,
  })
);

app.use(
  '/graphql',
  authMiddleware,
  graphqlHTTP({
    schema,
    rootValue: root,
    graphiql: true,
    customFormatErrorFn: (error) => { 
      console.error('GraphQL Error:', error.message, error.stack);
      return { message: error.message };
    },
  })
);
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use(helmet());

app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('GLOBAL ERROR:', err);
  res.status(500).json({ error: err.message });
});