import { describe, expect, it } from 'vitest';
import { buildOpenApiDocument } from '../../src/openapi/document.js';
import { createToolRegistry } from '../../src/tools/registry.js';
import { testConfig } from '../helpers/config.js';

describe('OpenAPI generation', () => {
  it('includes every registry tool and the MCP endpoint', () => {
    const registry = createToolRegistry();
    const document = buildOpenApiDocument(testConfig(), registry);
    const paths = document['paths'] as Record<string, Record<string, unknown>>;
    expect(paths['/mcp']).toBeDefined();
    expect(paths['/health']).toBeDefined();
    expect(paths['/version']).toBeDefined();
    expect(paths['/tools']).toBeDefined();
    expect(Object.keys(paths).filter((path) => path.startsWith('/tools/'))).toEqual([
      '/tools/offerup_integration_status',
    ]);
    for (const tool of registry.list()) {
      expect(paths[`/tools/${tool.name}`]).toBeDefined();
      const post = paths[`/tools/${tool.name}`]?.['post'] as {
        operationId: string;
        requestBody: { content: { 'application/json': { schema: unknown } } };
        responses: {
          '200': {
            content: { 'application/json': { schema: { properties: { result: unknown } } } };
          };
        };
        'x-openai-isConsequential': boolean;
      };
      expect(post.operationId).toBe(tool.name);
      expect(post['x-openai-isConsequential']).toBe(false);
      expect(post.requestBody.content['application/json'].schema).toEqual(tool.inputJsonSchema);
      expect(post.responses['200'].content['application/json'].schema.properties.result).toEqual(
        tool.outputJsonSchema,
      );
    }
    expect(JSON.stringify(document)).not.toContain('listing');
    expect(JSON.stringify(document)).not.toContain('"write"');
    expect((document['components'] as Record<string, unknown>)['securitySchemes']).toBeDefined();
  });
});
