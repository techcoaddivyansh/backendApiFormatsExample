import Fastify from 'fastify';
import { ApolloServer } from '@apollo/server';
import fastifyApollo, { fastifyApolloDrainPlugin } from '@as-integrations/fastify';
import dotenv from 'dotenv';
import { typeDefs } from './schema/typeDefs.js';
import { resolvers } from './schema/resolvers.js';
import { getContext } from './middleware/auth.js';

dotenv.config();

const PORT = process.env.PORT || 4000;

// Create Fastify instance first
const fastify = Fastify({
  logger: true
});

// Create Apollo Server
const apollo = new ApolloServer({
  typeDefs,
  resolvers,
  plugins: [fastifyApolloDrainPlugin(fastify)],
  context: getContext,
  introspection: true, // Enable GraphQL Playground
  formatError: (error) => {
    console.error('GraphQL Error:', error);
    return {
      message: error.message,
      code: error.extensions?.code || 'INTERNAL_SERVER_ERROR',
      ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
    };
  }
});

// Health check
fastify.get('/health', async (request, reply) => {
  return { status: 'ok', timestamp: new Date().toISOString() };
});

// Start server
const start = async () => {
  try {
    // Start Apollo Server first
    await apollo.start();
    
    // Register Apollo Server with Fastify after it's started
    await fastify.register(fastifyApollo(apollo));
    
    // Start Fastify server
    await fastify.listen({ port: PORT, host: '0.0.0.0' });
    console.log(`🚀 GraphQL Server running on http://localhost:${PORT}/graphql`);
    console.log(`🎮 GraphQL Playground available at http://localhost:${PORT}/graphql`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();

