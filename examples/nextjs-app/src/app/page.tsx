import Link from 'next/link';

export default function Page() {
  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem' }}>
      <h1>Next.js + TextBy Documentation</h1>

      <section>
        <h2>Available Endpoints</h2>
        <ul>
          <li>
            <Link href="/llms.txt">/llms.txt</Link> - Documentation in LLM-friendly markdown format
          </li>
        </ul>
      </section>

      <section>
        <h2>About TextBy</h2>
        <p>
          TextBy is a library that converts structured JSON data into LLM-friendly markdown
          using LiquidJS templates.
        </p>
        <ul>
          <li>✅ Works in both browser (SPA) and server-side (Node.js)</li>
          <li>✅ Support for inline templates and file-based templates</li>
          <li>✅ Automatic JSON file loading in Node.js</li>
          <li>✅ TypeScript support</li>
        </ul>
      </section>

      <section>
        <h2>Usage</h2>
        <h3>Server-side (Next.js, Node.js)</h3>
        <pre style={{ background: '#1e1e1e', color: '#d4d4d4', padding: '1rem', borderRadius: '8px', overflow: 'auto' }}>
{`import { TextBy } from '@comneed/textby';

const textby = new TextBy();

const markdown = await textby.render({
  template: './templates/docs.md',
  data: './data/site-info.json'
});`}
        </pre>

        <h3>Browser (React, Vue)</h3>
        <pre style={{ background: '#1e1e1e', color: '#d4d4d4', padding: '1rem', borderRadius: '8px', overflow: 'auto' }}>
{`import { TextBy } from '@comneed/textby';

const textby = new TextBy();

const markdown = await textby.render({
  template: \`# {{ name }}
{{ description }}\`,
  data: { name: 'Project', description: 'Description' }
});`}
        </pre>
      </section>

      <section>
        <h2>Demo Apps</h2>
        <ul>
          <li><strong>Next.js (this app)</strong>: <a href="http://localhost:3002">http://localhost:3002</a></li>
          <li><strong>React SPA</strong>: <a href="http://localhost:3003">http://localhost:3003</a></li>
          <li><strong>Vue SPA</strong>: <a href="http://localhost:3004">http://localhost:3004</a></li>
          <li><strong>NestJS Server</strong>: <a href="http://localhost:3005">http://localhost:3005</a></li>
        </ul>
      </section>
    </div>
  );
}
