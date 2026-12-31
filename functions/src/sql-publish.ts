import type { DataConnect } from 'firebase-admin/data-connect';
export interface PublishVariables {
  sourceId: string; runKey: string; owner: string; observedAt: string; count: number;
  snapshots: { sourceId: string; runKey: string; studentId: string; observedAt: string; mappingVersion: number; recordJson: string }[];
}
// The local CLI validates Data inputs, but cannot generate their SDK wrappers.
// This privileged, transaction-bound mutation is available only through Admin.
const document = `mutation PublishSource($sourceId: String!, $runKey: String!, $owner: String!, $observedAt: Timestamp!, $snapshots: [DatedSnapshot_Data!]! @allow(fields: "sourceId runKey studentId observedAt mappingVersion recordJson", maxCount: 10000), $count: Int!) @auth(level: NO_ACCESS) @transaction {
  query @redact {
    source(key: {id: $sourceId}) @check(expr: "this.approved && this.lockOwner == vars.owner && this.lockExpiresAt > request.time", message: "Source lease is no longer valid") { approved lockOwner lockExpiresAt }
    syncRun(key: {sourceId: $sourceId, idempotencyKey: $runKey}) @check(expr: "this == null", message: "This source revision was already published") { status }
  }
  datedSnapshot_insertMany(data: $snapshots)
  syncRun_insert(data: {sourceId: $sourceId, idempotencyKey: $runKey, status: "Published", validCount: $count, invalidCount: 0, startedAt: $observedAt, finishedAt_expr: "request.time"})
  source_update(key: {id: $sourceId}, data: {currentRunKey: $runKey, lastSuccess_expr: "request.time", lockOwner: null, lockExpiresAt: null})
}`;
export function publishSource(client: DataConnect, variables: PublishVariables) {
  return client.executeGraphql<unknown, PublishVariables>(document, { variables });
}
