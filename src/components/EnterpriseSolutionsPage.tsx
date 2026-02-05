'use client';

import { useState } from 'react';
import { CheckIcon, ServerIcon, CloudIcon, UsersIcon, ShieldCheckIcon, ChartBarIcon, CogIcon } from '@heroicons/react/24/outline';
import EnterpriseContactModal from './EnterpriseContactModal';

export default function EnterpriseSolutionsPage() {
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);

  const deploymentOptions = [
    {
      title: "Cloud-Hosted Solution",
      icon: CloudIcon,
      description: "Fully managed enterprise solution on our secure infrastructure",
      features: [
        "Instant deployment and setup",
        "Automatic updates and maintenance",
        "24/7 monitoring and support",
        "Scalable infrastructure",
        "Enterprise-grade security",
        "Backup and disaster recovery"
      ],
      ideal: "Perfect for organizations wanting enterprise features without infrastructure management"
    },
    {
      title: "On-Site Server Solution",
      icon: ServerIcon,
      description: "Complete data sovereignty with your own dedicated infrastructure",
      features: [
        "100% data control and ownership",
        "Custom security configurations",
        "Air-gapped deployment options",
        "Compliance with strict data policies",
        "Local data processing",
        "Custom integration capabilities"
      ],
      ideal: "Ideal for organizations with strict data sovereignty requirements"
    }
  ];

  const enterpriseFeatures = [
    {
      icon: UsersIcon,
      title: "Multi-Account Management",
      description: "Create and manage unlimited sub-accounts based on your firm's requirements. Assign specific roles and permissions to each trader and risk manager."
    },
    {
      icon: ShieldCheckIcon,
      title: "Role-Based Access Control",
      description: "Granular permission system allowing admins to control strategy access between junior traders, senior traders, and portfolio managers with complete audit trails."
    },
    {
      icon: ChartBarIcon,
      title: "Advanced Analytics & Monitoring",
      description: "Comprehensive performance monitoring per trader, detailed strategy statistics, risk metrics, and custom reporting dashboards."
    },
    {
      icon: CogIcon,
      title: "Shared Strategy Management",
      description: "Enable collaboration between multiple traders and analysts on shared strategies with admin-controlled access permissions and real-time updates."
    }
  ];

  return (
    <div className="min-h-screen flex flex-col text-white bg-black/10">
      
      <div className="relative flex-1 overflow-hidden pointer-events-none">
        <main className="relative z-10 pb-32 pt-32 pointer-events-none">
          
          {/* Hero Section */}
          <section className="relative pt-4 md:pt-6 lg:pt-8 pb-24">
            <div className="container mx-auto px-6 pointer-events-auto">
              <div className="text-center max-w-4xl mx-auto">
                <h1 className="text-4xl md:text-6xl font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-[#ff4d00] to-indigo-400 leading-tight">
                  Enterprise Solutions
                </h1>
                <p className="text-xl md:text-2xl text-slate-200 mb-8">
                  Comprehensive trading AI solutions designed for prop firms, hedge funds, and investment banks with enterprise-grade security, compliance, and scalability.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <button
                    onClick={() => setIsContactModalOpen(true)}
                    className="relative z-10 px-8 py-3 rounded-full bg-black/80 text-white text-base font-semibold tracking-wide border border-white/50 shadow-[0_0_20px_rgba(255,255,255,0.5)] hover:bg-black hover:shadow-[0_0_30px_rgba(255,255,255,0.8)] transition-all duration-300"
                  >
                    Contact Sales
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Enterprise Features */}
          <section className="relative py-20">
            <div className="container mx-auto px-6 pointer-events-auto">
              <div className="text-center mb-16">
                <h2 className="text-3xl md:text-4xl font-bold text-white drop-shadow-[0_0_26px_rgba(15,23,42,1)] mb-4">
                  Enterprise-Grade Features
                </h2>
                <p className="text-xl text-slate-300 max-w-3xl mx-auto">
                  Built specifically for financial organizations requiring advanced user management, security, and compliance capabilities.
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                {enterpriseFeatures.map((feature, index) => (
                  <div key={index} className="bg-black/80 rounded-3xl p-8 border border-[#e066ff]/30 shadow-[0_0_40px_rgba(15,23,42,0.5)] hover:shadow-[0_0_60px_rgba(224,102,255,0.2)] transition-all">
                    <div className="flex items-start space-x-4">
                      <div className="flex-shrink-0">
                        <div className="w-12 h-12 bg-[#e066ff]/10 rounded-xl border border-[#e066ff]/30 flex items-center justify-center shadow-[0_0_20px_rgba(224,102,255,0.3)]">
                          <feature.icon className="w-6 h-6 text-[#e066ff]" />
                        </div>
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-white mb-2">{feature.title}</h3>
                        <p className="text-slate-300">{feature.description}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Deployment Options */}
          <section className="relative py-20">
            <div className="container mx-auto px-6 pointer-events-auto">
              <div className="text-center mb-16">
                <h2 className="text-3xl md:text-4xl font-bold text-white drop-shadow-[0_0_26px_rgba(15,23,42,1)] mb-4">
                  Deployment Options
                </h2>
                <p className="text-xl text-slate-300 max-w-3xl mx-auto">
                  Choose the deployment model that best fits your organization's security, compliance, and operational requirements.
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                {deploymentOptions.map((option, index) => (
                  <div key={index} className="bg-black/80 rounded-3xl p-8 border border-[#e066ff]/30 shadow-[0_0_40px_rgba(15,23,42,0.5)] hover:border-[#ff4d00]/50 transition-colors">
                    <div className="text-center mb-6">
                      <div className="w-20 h-20 bg-[#e066ff]/10 rounded-full border border-[#e066ff]/30 flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(224,102,255,0.3)]">
                        <option.icon className="w-10 h-10 text-[#e066ff]" />
                      </div>
                      <h3 className="text-2xl font-bold text-white mb-2">{option.title}</h3>
                      <p className="text-slate-300">{option.description}</p>
                    </div>

                    <div className="space-y-3 mb-8">
                      {option.features.map((feature, featureIndex) => (
                        <div key={featureIndex} className="flex items-center space-x-3">
                          <CheckIcon className="w-5 h-5 text-[#ff4d00] flex-shrink-0" />
                          <span className="text-slate-300">{feature}</span>
                        </div>
                      ))}
                    </div>

                    <div className="bg-[#e066ff]/5 rounded-xl p-4 border border-[#e066ff]/20">
                      <p className="text-sm text-[#e066ff] font-medium text-center">{option.ideal}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* CTA Section */}
          <section className="relative py-20">
            <div className="container mx-auto px-6 pointer-events-auto">
              <div className="max-w-4xl mx-auto text-center bg-black/80 rounded-3xl p-12 border border-[#ff4d00]/30 shadow-[0_0_80px_rgba(255,77,0,0.2)]">
                <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                  Ready to Transform Your Trading Operations?
                </h2>
                <p className="text-xl text-slate-300 mb-8">
                  Contact our enterprise team to discuss your specific requirements and get a customized solution proposal.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <button
                    onClick={() => setIsContactModalOpen(true)}
                    className="relative z-10 px-8 py-3 rounded-full bg-black/80 text-white text-base font-semibold tracking-wide border border-white/50 shadow-[0_0_20px_rgba(255,255,255,0.5)] hover:bg-black hover:shadow-[0_0_30px_rgba(255,255,255,0.8)] transition-all duration-300"
                  >
                    Contact Us
                  </button>
                </div>
              </div>
            </div>
          </section>

        </main>
      </div>

      <EnterpriseContactModal
        isOpen={isContactModalOpen}
        onClose={() => setIsContactModalOpen(false)}
      />
    </div>
  );
}
