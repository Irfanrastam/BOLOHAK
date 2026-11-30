import * as rti from './rti.js';
import * as rtiAppeal from './rti_appeal.js';
import * as consumer from './consumer.js';
import * as police from './police.js';
import * as grievance from './grievance.js';

const REGISTRY = [rti, rtiAppeal, consumer, police, grievance];
const BY_ID = new Map(REGISTRY.map((doc) => [doc.id, doc]));

/**
 * List metadata for all supported document types.
 */
export function listDocuments() {
  return REGISTRY.map((doc) => ({
    id: doc.id,
    icon: doc.icon,
    names: doc.names,
    descriptions: doc.descriptions,
    stepCount: doc.steps.length
  }));
}

/**
 * Retrieve a document module by id, or null if unknown.
 */
export function getDocument(id) {
  return BY_ID.get(id) || null;
}

/**
 * Serialize a document's public definition (including steps) for GET /api/documents/:id.
 */
export function getDocumentDefinition(id) {
  const doc = getDocument(id);
  if (!doc) return null;
  return {
    id: doc.id,
    icon: doc.icon,
    names: doc.names,
    descriptions: doc.descriptions,
    steps: doc.steps
  };
}
