// Names every service agrees on. The identifiers and IDs match thunderid/acme.yaml.

export function env(name, fallback) {
  const value = process.env[name] ?? fallback;
  if (value === undefined || value === '') throw new Error(`${name} is not set`);
  return value;
}

// ThunderID as the browser sees it (the issuer of every token) and as the containers reach it.
export const thunderid = {
  publicUrl: env('THUNDERID_PUBLIC_URL', 'http://localhost:8090'),
  internalUrl: env('THUNDERID_INTERNAL_URL', process.env.THUNDERID_PUBLIC_URL ?? 'http://localhost:8090'),
};

// Resource server identifiers: the aud of every token.
export const resources = {
  hrApi: 'https://hr.acme.example/api',
  hrMcp: 'https://hr.acme.example/mcp',
  itApi: 'https://it.acme.example/api',
  itMcp: 'https://it.acme.example/mcp',
  hrAgentChat: 'https://hr-agent.acme.example',
  itAgentTasks: 'https://it-agent.acme.example',
};

// Short names for the log lines.
export const resourceNames = {
  [resources.hrApi]: 'hr-api',
  [resources.hrMcp]: 'hr-mcp',
  [resources.itApi]: 'it-api',
  [resources.itMcp]: 'it-mcp',
  [resources.hrAgentChat]: 'hr-agent-chat',
  [resources.itAgentTasks]: 'it-agent-tasks',
};

// Agent entity IDs. They are also the agents' client IDs.
export const agents = {
  hr: 'acme-hr-agent',
  it: 'acme-it-agent',
};

export const agentNames = {
  [agents.hr]: 'HR Agent',
  [agents.it]: 'IT Agent',
};

export const portalClientId = 'acme-portal';
