// Names every service agrees on. The defaults match thunderid/acme.yaml, which the local ThunderID
// imports. A hosted ThunderID generates its own IDs: set them in .env (see docs/hosted-thunderid.md).

export function env(name, fallback) {
  const value = process.env[name] || fallback; // an empty setting means "use the default"
  if (value === undefined || value === '') throw new Error(`${name} is not set`);
  return value;
}

// ThunderID as the browser sees it (the issuer of every token, and the base of its /oauth2 endpoints)
// and as the containers reach it.
const withoutSlash = (url) => url.replace(/\/+$/, '');
const publicUrl = withoutSlash(env('THUNDERID_PUBLIC_URL', 'http://localhost:8090'));
export const thunderid = {
  publicUrl,
  internalUrl: withoutSlash(env('THUNDERID_INTERNAL_URL', publicUrl)),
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

// Each agent's ID: the sub of its own token, and the act.sub of every token it acts with.
export const agents = {
  hr: env('HR_AGENT_ID', 'acme-hr-agent'),
  it: env('IT_AGENT_ID', 'acme-it-agent'),
};

// What each agent signs in to ThunderID with. The local import gives an agent one value for both; a
// hosted ThunderID generates a client ID of its own.
export const agentClientIds = {
  hr: env('HR_AGENT_CLIENT_ID', agents.hr),
  it: env('IT_AGENT_CLIENT_ID', agents.it),
};

export const agentNames = {
  [agents.hr]: 'HR Agent',
  [agents.it]: 'IT Agent',
};

// What the portal and the log console show for each agent ID.
export const agentDisplay = {
  [agents.hr]: { name: agentNames[agents.hr], cls: 'hr' },
  [agents.it]: { name: agentNames[agents.it], cls: 'it' },
};

export const portalClientId = env('PORTAL_CLIENT_ID', 'acme-portal');

// The people the HR and IT systems have records for, by their user ID in ThunderID.
export const people = {
  maya: env('MAYA_USER_ID', 'acme-maya'),
  arjun: env('ARJUN_USER_ID', 'acme-arjun'),
  leo: env('LEO_USER_ID', 'acme-leo'),
};
