'use client';

import React from 'react';
import { 
  Shield, Lock, Database, Server, Key, EyeOff, Cpu, Network, Clock, FileText, 
  Users, BarChart3, CreditCard, Settings, Zap, Globe, ShieldCheck, Bell, Archive, Trash2, BrainCircuit
} from 'lucide-react';

export default function DataEncryptionPage() {
  return (
    <div className="text-white">
      {/* Hero Section */}
      <div className="bg-slate-900/30 backdrop-blur-sm border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <Lock className="w-16 h-16 text-blue-400" />
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
              Data Encryption
            </h1>
            <p className="text-xl md:text-2xl text-slate-300 mb-8 max-w-4xl mx-auto">
              We employ industry-leading encryption standards to ensure your data remains secure at all times.
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          
          {/* Data Collection Section */}
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">Comprehensive Data Protection</h2>
            <p className="text-xl text-slate-300 max-w-4xl mx-auto">
              We collect and protect a wide range of trading data to provide you with powerful AI-driven insights while maintaining the highest security standards.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-12">
            
            {/* Encryption Standards */}
            <div className="bg-gray-900/60 rounded-2xl border border-gray-700 p-8">
              <div className="flex items-center gap-4 mb-6">
                <div className="p-3 bg-blue-500/20 rounded-lg">
                  <Shield className="w-8 h-8 text-blue-400" />
                </div>
                <h2 className="text-2xl font-bold text-white">Military-Grade Encryption</h2>
              </div>
              <p className="text-gray-300 leading-relaxed mb-6">
                All sensitive user data is protected using AES-256 encryption, the same standard used by governments and financial institutions worldwide. This ensures that your information remains completely unreadable to unauthorized parties, both when stored in our databases (at rest) and during transmission between your device and our servers (in transit).
              </p>
              <ul className="space-y-3 text-gray-300">
                <li className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                  AES-256 encryption for data at rest
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                  TLS 1.3 with perfect forward secrecy for data in transit
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                  Hardware Security Modules (HSM) for key management
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                  End-to-end encryption for sensitive trading data
                </li>
              </ul>
            </div>

            {/* Database Security */}
            <div className="bg-gray-900/60 rounded-2xl border border-gray-700 p-8">
              <div className="flex items-center gap-4 mb-6">
                <div className="p-3 bg-purple-500/20 rounded-lg">
                  <Database className="w-8 h-8 text-purple-400" />
                </div>
                <h2 className="text-2xl font-bold text-white">Enterprise Database Security</h2>
              </div>
              <p className="text-gray-300 leading-relaxed mb-6">
                Our infrastructure leverages secure, third-party database solutions that exceed industry security standards. These platforms provide built-in encryption, automated security patches, and comprehensive monitoring systems that ensure your data remains protected 24/7.
              </p>
              <ul className="space-y-3 text-gray-300">
                <li className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                  Fully isolated database environments with network segmentation
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                  Real-time security monitoring and threat detection
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                  Automated encrypted backups with geographic redundancy
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                  SOC 2 Type II and ISO 27001 compliant infrastructure
                </li>
              </ul>
            </div>

          </div>

          {/* Data Collection Types */}
          <div className="bg-gray-900/60 rounded-2xl border border-gray-700 p-8">
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3 bg-green-500/20 rounded-lg">
                <BarChart3 className="w-8 h-8 text-green-400" />
              </div>
              <h2 className="text-2xl font-bold text-white">Data We Collect From Your Trading APIs</h2>
            </div>
            <p className="text-gray-300 leading-relaxed mb-8">
              To provide you with comprehensive trading insights and AI-powered analysis, we securely access and process the following data from your connected trading accounts:
            </p>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              
              {/* Trading Data */}
              <div className="bg-black/40 border border-white/10 p-6 rounded-xl">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-blue-500/20 rounded">
                    <Cpu className="w-5 h-5 text-blue-400" />
                  </div>
                  <h3 className="font-semibold text-white">Trade Execution Data</h3>
                </div>
                <ul className="space-y-2 text-sm text-gray-300">
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                    Order history and execution details
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                    Position sizing and entry/exit points
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                    Trade timing and duration analysis
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                    Slippage and execution quality metrics
                  </li>
                </ul>
              </div>

              {/* Account Data */}
              <div className="bg-black/40 border border-white/10 p-6 rounded-xl">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-purple-500/20 rounded">
                    <CreditCard className="w-5 h-5 text-purple-400" />
                  </div>
                  <h3 className="font-semibold text-white">Account Information</h3>
                </div>
                <ul className="space-y-2 text-sm text-gray-300">
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                    Portfolio balance and equity curves
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                    Margin utilization and risk exposure
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                    Profit/loss statements and performance metrics
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                    Account configuration and trading permissions
                  </li>
                </ul>
              </div>

              {/* Market Data */}
              <div className="bg-black/40 border border-white/10 p-6 rounded-xl">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-green-500/20 rounded">
                    <Globe className="w-5 h-5 text-green-400" />
                  </div>
                  <h3 className="font-semibold text-white">Market Analysis</h3>
                </div>
                <ul className="space-y-2 text-sm text-gray-300">
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
                    Real-time price data and market depth
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
                    Historical chart patterns and technical indicators
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
                    Volatility metrics and market sentiment
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
                    Economic calendar events and news impact
                  </li>
                </ul>
              </div>

              {/* Risk Management */}
              <div className="bg-black/40 border border-white/10 p-6 rounded-xl">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-red-500/20 rounded">
                    <ShieldCheck className="w-5 h-5 text-red-400" />
                  </div>
                  <h3 className="font-semibold text-white">Risk Management</h3>
                </div>
                <ul className="space-y-2 text-sm text-gray-300">
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-red-400" />
                    Stop-loss and take-profit levels
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-red-400" />
                    Position risk calculations and exposure limits
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-red-400" />
                    Drawdown analysis and risk-adjusted returns
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-red-400" />
                    Correlation analysis between positions
                  </li>
                </ul>
              </div>

              {/* Behavioral Analytics */}
              <div className="bg-black/40 border border-white/10 p-6 rounded-xl">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-yellow-500/20 rounded">
                    <BrainCircuit className="w-5 h-5 text-yellow-400" />
                  </div>
                  <h3 className="font-semibold text-white">Trading Behavior</h3>
                </div>
                <ul className="space-y-2 text-sm text-gray-300">
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-yellow-400" />
                    Trading frequency and session patterns
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-yellow-400" />
                    Emotional trading indicators and bias detection
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-yellow-400" />
                    Strategy adherence and discipline metrics
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-yellow-400" />
                    Performance under different market conditions
                  </li>
                </ul>
              </div>

              {/* System Configuration */}
              <div className="bg-black/40 border border-white/10 p-6 rounded-xl">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-cyan-500/20 rounded">
                    <Settings className="w-5 h-5 text-cyan-400" />
                  </div>
                  <h3 className="font-semibold text-white">System Configuration</h3>
                </div>
                <ul className="space-y-2 text-sm text-gray-300">
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                    API connection settings and permissions
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                    Custom indicator configurations
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                    Alert system preferences and notification settings
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                    Automated trading rule configurations
                  </li>
                </ul>
              </div>

            </div>
          </div>

          {/* Advanced Security Features */}
          <div className="grid md:grid-cols-2 gap-12">
            
            {/* Access Controls */}
            <div className="bg-gray-900/60 rounded-2xl border border-gray-700 p-8">
              <div className="flex items-center gap-4 mb-6">
                <div className="p-3 bg-orange-500/20 rounded-lg">
                  <Key className="w-8 h-8 text-orange-400" />
                </div>
                <h2 className="text-2xl font-bold text-white">Granular Access Controls</h2>
              </div>
              <p className="text-gray-300 leading-relaxed mb-6">
                We implement strict role-based access control (RBAC) systems that ensure only authorized personnel can access specific types of data. Multi-factor authentication and biometric verification are required for all administrative access.
              </p>
              <ul className="space-y-3 text-gray-300">
                <li className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-orange-400" />
                  Role-based access control with least privilege principles
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-orange-400" />
                  Multi-factor authentication for all system access
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-orange-400" />
                  Session timeouts and automatic logoff mechanisms
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-orange-400" />
                  Comprehensive audit logging of all data access
                </li>
              </ul>
            </div>

            {/* Network Security */}
            <div className="bg-gray-900/60 rounded-2xl border border-gray-700 p-8">
              <div className="flex items-center gap-4 mb-6">
                <div className="p-3 bg-pink-500/20 rounded-lg">
                  <Network className="w-8 h-8 text-pink-400" />
                </div>
                <h2 className="text-2xl font-bold text-white">Network & Infrastructure</h2>
              </div>
              <p className="text-gray-300 leading-relaxed mb-6">
                Our infrastructure is built on secure cloud platforms with built-in DDoS protection, web application firewalls, and continuous security monitoring. All data centers are compliant with industry security standards and undergo regular penetration testing.
              </p>
              <ul className="space-y-3 text-gray-300">
                <li className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-pink-400" />
                  DDoS protection and mitigation services
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-pink-400" />
                  Web application firewalls and intrusion detection
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-pink-400" />
                  Regular security audits and penetration testing
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-pink-400" />
                  Geographic redundancy and disaster recovery
                </li>
              </ul>
            </div>

          </div>

          {/* Data Retention & Compliance */}
          <div className="grid md:grid-cols-2 gap-12">
            
            {/* Data Retention */}
            <div className="bg-gray-900/60 rounded-2xl border border-gray-700 p-8">
              <div className="flex items-center gap-4 mb-6">
                <div className="p-3 bg-indigo-500/20 rounded-lg">
                  <Archive className="w-8 h-8 text-indigo-400" />
                </div>
                <h2 className="text-2xl font-bold text-white">Data Retention Policies</h2>
              </div>
              <p className="text-gray-300 leading-relaxed mb-6">
                We follow strict data retention policies that balance the need for historical analysis with your right to privacy. All data is automatically purged according to our retention schedule, and you can request immediate deletion at any time.
              </p>
              <ul className="space-y-3 text-gray-300">
                <li className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                  Trade data retained for 7 years for regulatory compliance
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                  Behavioral analytics data retained for 2 years
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                  System logs retained for 90 days for security monitoring
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                  Right to be forgotten with immediate data deletion
                </li>
              </ul>
            </div>

            {/* Compliance */}
            <div className="bg-gray-900/60 rounded-2xl border border-gray-700 p-8">
              <div className="flex items-center gap-4 mb-6">
                <div className="p-3 bg-teal-500/20 rounded-lg">
                  <FileText className="w-8 h-8 text-teal-400" />
                </div>
                <h2 className="text-2xl font-bold text-white">Regulatory Compliance</h2>
              </div>
              <p className="text-gray-300 leading-relaxed mb-6">
                Our security practices and data handling procedures are designed to meet or exceed global regulatory requirements. We maintain comprehensive documentation and undergo regular third-party audits to ensure ongoing compliance.
              </p>
              <ul className="space-y-3 text-gray-300">
                <li className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-teal-400" />
                  GDPR compliant data processing and transfer mechanisms
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-teal-400" />
                  CCPA and other US privacy law compliance
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-teal-400" />
                  Financial industry security best practices
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-teal-400" />
                  Regular third-party security audits and certifications
                </li>
              </ul>
            </div>

          </div>



        </div>
      </div>
    </div>
  );
}
