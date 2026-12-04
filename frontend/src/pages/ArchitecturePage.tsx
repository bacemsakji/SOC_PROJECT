import React from 'react';
import { SectionPanel, StatusBadge } from '../components/ui';

const SERVICES = [
  { name: 'api-gateway', tech: 'Java 21 • Spring Cloud Gateway', protocol: 'HTTP / WebSocket', port: '8080 (hôte 8090)' },
  { name: 'soap-medical-service', tech: 'Java 21 • Spring-WS • PostgreSQL', protocol: 'SOAP 1.1 (XML/WSDL)', port: '8081' },
  { name: 'rest-patient-service', tech: 'Java 21 • Spring Data JPA • PostgreSQL', protocol: 'REST (JSON/OpenAPI)', port: '8082' },
  { name: 'graphql-medical-service', tech: 'Python 3.12 • FastAPI • Strawberry', protocol: 'GraphQL (SDL)', port: '8083' },
  { name: 'grpc-telemetry-service', tech: 'Python 3.12 • grpcio • Redis', protocol: 'gRPC + WS Bridge', port: '50051 / 8084' },
  { name: 'healthcare-orchestrator', tech: 'Python 3.12 • FastAPI • PostgreSQL', protocol: 'REST + Multi-Protocoles', port: '8085 (hôte 8095)' },
];

export const ArchitecturePage: React.FC = () => (
  <SectionPanel title="Inventaire des Microservices & Protocoles" subtitle="Architecture Orientée Services (SOA)" noPadding>
    <div className="overflow-hidden">
      <table className="w-full text-xs text-left">
        <thead className="border-b border-[var(--border-hairline)]">
          <tr>
            <th className="px-4 py-3 font-label text-[var(--text-muted)]">Service</th>
            <th className="px-4 py-3 font-label text-[var(--text-muted)]">Stack Technique</th>
            <th className="px-4 py-3 font-label text-[var(--text-muted)]">Protocole</th>
            <th className="px-4 py-3 font-label text-[var(--text-muted)] tabular-nums">Port</th>
            <th className="px-4 py-3 font-label text-[var(--text-muted)]">État</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--border-hairline)]">
          {SERVICES.map((s) => (
            <tr key={s.name} className="hover:bg-[var(--bg-subtle)]">
              <td className="px-4 py-2.5 font-mono font-semibold text-[var(--text-primary)]">{s.name}</td>
              <td className="px-4 py-2.5 text-[#52525B]">{s.tech}</td>
              <td className="px-4 py-2.5 font-medium text-[var(--text-primary)]">{s.protocol}</td>
              <td className="px-4 py-2.5 tabular-nums text-[#52525B]">{s.port}</td>
              <td className="px-4 py-2.5"><StatusBadge status="normal" label="UP" /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </SectionPanel>
);
