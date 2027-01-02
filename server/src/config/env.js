const DEFAULT_PORT = 4000;
const MONGODB_URI_PATTERN = /^mongodb(?:\+srv)?:\/\/[^/?#\s]+(?:[/?#]|$)/i;

export function getServerConfig(env = process.env) {
  const mongodbUri = env.MONGODB_URI?.trim();
  const clientUri = env.CLIENT_URI?.trim();
  const missingVariables = [!mongodbUri && 'MONGODB_URI', !clientUri && 'CLIENT_URI'].filter(
    Boolean
  );

  if (missingVariables.length > 0) {
    throw new Error(`Missing required environment variable(s): ${missingVariables.join(', ')}`);
  }

  if (!MONGODB_URI_PATTERN.test(mongodbUri)) {
    throw new Error('MONGODB_URI must use mongodb:// or mongodb+srv:// with a host');
  }

  let clientOrigin;
  try {
    const parsedClientUri = new URL(clientUri);
    if (
      !['http:', 'https:'].includes(parsedClientUri.protocol) ||
      !parsedClientUri.hostname ||
      parsedClientUri.username ||
      parsedClientUri.password ||
      parsedClientUri.pathname !== '/' ||
      parsedClientUri.search ||
      parsedClientUri.hash
    ) {
      throw new Error();
    }
    clientOrigin = parsedClientUri.origin;
  } catch {
    throw new Error('CLIENT_URI must be an HTTP(S) origin without a path');
  }

  const portValue = env.PORT?.trim() || String(DEFAULT_PORT);
  const port = Number(portValue);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535');
  }

  return { mongodbUri, clientUri: clientOrigin, port };
}
