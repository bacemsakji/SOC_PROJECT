import React from 'react';
import { Server } from 'lucide-react';

const SERVICES = [
  { name: 'API Gateway', tech: 'Spring Cloud Gateway', protocol: 'HTTP / WS', port: '8080' },
  { name: 'soap-medical-service', tech: 'Java 21 + Spring-WS', protocol: 'SOAP 1.1 (XML/WSDL)', port: '8081' },
  { name: 'rest-patient-service', tech: 'Java 21 + Spring Boot', protocol: 'REST (JSON/OpenAPI)', port: '8082' },
  { name: 'graphql-medical-service', tech: 'Python + FastAPI + Strawberry', protocol: 'GraphQL (SDL)', port: '8083' },
  { name: 'grpc-telemetry-service', tech: 'Python + grpcio + Protobuf', protocol: 'gRPC + WS Bridge', port: '50051 / 8084' },
  { name: 'healthcare-orchestrator', tech: 'Python + FastAPI', protocol: 'REST + Multi-Protocoles', port: '8085' },
];

export const ArchitecturePage: React.FC = () => (
  <div className="space-y-6">
    <h2 className="text-2xl font-bold text-slate-900">Architecture & Microservices</h2>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {SERVICES.map((s) => (
        <div key={s.name} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="font-bold text-slate-900 flex items-center gap-2">
              <Server className="w-4 h-4 text-teal-600" /> {s.name}
            </span>
            <span className="px-2 py-0.5 text-xs rounded-full bg-emerald-100 text-emerald-700 font-semibold">UP</span>
          </div>
          <p className="text-sm text-slate-600">{s.tech}</p>
          <p className="text-xs text-slate-500 mt-1">Protocole : <strong>{s.protocol}</strong> • Port : {s.port}</p>
        </div>
      ))}
    </div>
  </div>
);
