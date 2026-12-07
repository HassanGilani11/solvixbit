'use client';

import React, { useState } from 'react';
import { Input, Textarea, Select } from '../../components/forms';
import { Toast } from '../../components/feedback';
import { LinkedInIcon } from '../../components/icons';
import { PageHero } from '@/components/experience/PageHero';
import { Sec, ArrowIcon, Check } from '@/components/experience/Sections';

const NEXT_STEPS = [
  {
    title: '24-Hour Architecture Review',
    body: 'A partner analyzes your scope, architecture requirements, and technical feasibility.',
  },
  {
    title: 'Discovery Strategy Call',
    body: 'A 30-minute technical consultation to clarify integrations, milestones, and stack.',
  },
  {
    title: 'Fixed Sprint Proposal',
    body: 'Clear deliverables, fixed sprint timeline, team allocation, and transparent pricing.',
  },
];

export default function ContactPage() {
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error'>('success');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [honeypot, setHoneypot] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    phone: '',
    service: 'software-development',
    budget: '$5k-$15k',
    timeline: '1-2 Months',
    message: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          website_url_hp: honeypot,
        }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setToastType('success');
        setToastMessage(`Inquiry received [${data.referenceId}]. A senior partner will contact you within 24 hours with an initial architecture scope.`);
        setFormData({
          name: '',
          email: '',
          company: '',
          phone: '',
          service: 'software-development',
          budget: '$5k-$15k',
          timeline: '1-2 Months',
          message: '',
        });
      } else {
        setToastType('error');
        setToastMessage(data.error || 'Failed to submit inquiry. Please try again or email hello@solvixbit.com.');
      }
    } catch (err) {
      setToastType('error');
      setToastMessage('Network error occurred. Please try again or email hello@solvixbit.com.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyEmail = () => {
    navigator.clipboard.writeText('hello@solvixbit.com');
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  return (
    <main style={{ minHeight: '100vh' }}>
      {toastMessage && <Toast message={toastMessage} type={toastType} onClose={() => setToastMessage(null)} />}

      {/* Hero */}
      <PageHero
        eyebrow="Project intake & direct partner access"
        title={<>Let’s engineer your <em>next breakthrough.</em></>}
        lead="Specify your project parameters below. You will receive an architectural scope analysis and a dedicated discovery session directly with our senior partners."
        primary={{ label: 'Fill in the brief', href: '#project-brief', cursor: 'Start' }}
        secondary={{ label: 'hello@solvixbit.com', href: 'mailto:hello@solvixbit.com', cursor: 'Email' }}
      />

      {/* Brief + partner access */}
      <Sec tone="paper" id="project-brief" label="Project brief" className="sx-intake">
        <div className="sx-intake__grid">
          {/* Form */}
          <div className="sx-formcard" data-reveal>
            <header className="sx-formcard__head">
              <p className="sx-eyebrow sx-eyebrow--ink">
                <span className="sx-sechead__tick" aria-hidden="true" />
                Project brief
              </p>
              <h2 className="sx-formcard__title">Project Parameters</h2>
              <p className="sx-formcard__lead">Please provide details on your requirements, tech stack, and goals.</p>
            </header>

            <form onSubmit={handleSubmit} className="sx-form">
              {/* Honeypot spam protection field */}
              <input
                type="text"
                name="website_url_hp"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                style={{ position: 'absolute', opacity: 0, pointerEvents: 'none', height: 0, width: 0 }}
              />

              <fieldset className="sx-form__group">
                <legend className="sx-form__legend sx-mono">
                  <span>01</span> About you
                </legend>
                <div className="sx-form__row">
                  <Input
                    label="Your Full Name"
                    required
                    placeholder="Alex Morgan"
                    autoComplete="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                  <Input
                    label="Work Email"
                    type="email"
                    required
                    placeholder="alex@company.com"
                    autoComplete="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
                <div className="sx-form__row">
                  <Input
                    label="Company / Organization"
                    placeholder="Acme Corp, Inc."
                    autoComplete="organization"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  />
                  <Input
                    label="Phone / Direct Channel (Optional)"
                    placeholder="+1 (555) 019-2834"
                    autoComplete="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
              </fieldset>

              <fieldset className="sx-form__group">
                <legend className="sx-form__legend sx-mono">
                  <span>02</span> The project
                </legend>
                <div className="sx-form__row">
                  <Select
                    label="Primary Service Interest"
                    required
                    value={formData.service}
                    onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                    options={[
                      { label: 'Custom Software Development', value: 'software-development' },
                      { label: 'Web Application Architecture', value: 'web-architecture' },
                      { label: 'Cloud Infrastructure & DevOps', value: 'cloud-infrastructure' },
                      { label: 'Connected Systems & API Integration', value: 'connected-systems' },
                      { label: 'AI & Intelligent Automation', value: 'intelligent-automation' },
                      { label: 'Enterprise System Modernization', value: 'system-modernization' },
                      { label: 'Data Engineering & Decision Systems', value: 'data-systems' },
                      { label: 'Design Systems & UX Engineering', value: 'ui-ux-engineering' },
                    ]}
                  />
                  <Select
                    label="Estimated Budget Scope"
                    value={formData.budget}
                    onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                    options={[
                      { label: 'Under $3,000 (Sprint / Consultation)', value: '<$3k' },
                      { label: '$3,000 to $5,000 (Starter / MVP Pilot)', value: '$3k-$5k' },
                      { label: '$5,000 to $15,000 (Standard Build)', value: '$5k-$15k' },
                      { label: '$15,000 to $35,000 (Full-Scale Application)', value: '$15k-$35k' },
                      { label: '$35,000 to $75,000+ (Enterprise Platform)', value: '$35k-$75k+' },
                      { label: 'Monthly Retainer / Advisory', value: 'retainer' },
                      { label: 'Prefer to discuss scope first', value: 'discuss' },
                    ]}
                  />
                </div>
                <Select
                  label="Target Launch Timeline"
                  value={formData.timeline}
                  onChange={(e) => setFormData({ ...formData, timeline: e.target.value })}
                  options={[
                    { label: 'Immediate (Next 30 Days)', value: 'Immediate' },
                    { label: 'Within 1 to 2 Months', value: '1-2 Months' },
                    { label: 'Next Quarter (Q3 / Q4)', value: 'Next Quarter' },
                    { label: 'Exploratory / Feasibility Stage', value: 'Exploratory' },
                  ]}
                />
                <Textarea
                  label="Project Summary & Objectives"
                  required
                  rows={6}
                  placeholder="Tell us about the challenges, required integrations, target audience, or current tech stack..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                />
              </fieldset>

              <div className="sx-form__submit">
                <button type="submit" disabled={isSubmitting} className="sx-btn sx-btn--primary sx-btn--lg sx-form__button">
                  <span className="sx-btn__dot" aria-hidden="true" />
                  <span>{isSubmitting ? 'Transmitting Scope...' : 'Submit Inquiry & Request Partner Call'}</span>
                  <ArrowIcon />
                </button>
                <ul className="sx-form__trust">
                  <li><Check /> Mutual NDA Protected</li>
                  <li><Check /> 24-Hour Review SLA</li>
                  <li><Check /> Direct Partner Access</li>
                </ul>
              </div>
            </form>
          </div>

          {/* Partner access + next steps */}
          <aside className="sx-intake__aside" aria-label="Direct contact and next steps">
            <div className="sx-access" data-reveal>
              <p className="sx-eyebrow sx-access__eyebrow">
                <span className="sx-dot" aria-hidden="true" /> Direct senior engagement
              </p>
              <h3 className="sx-access__title">Direct Senior Partner Access</h3>
              <p className="sx-access__lead">
                You communicate directly with senior software architects and creative directors who design systems and write production code.
              </p>

              <div className="sx-access__mail">
                <span className="sx-access__label sx-mono">Direct partner email</span>
                <a href="mailto:hello@solvixbit.com" className="sx-access__email" data-cursor="Email">
                  hello@solvixbit.com <ArrowIcon diagonal />
                </a>
                <button type="button" onClick={handleCopyEmail} className="sx-access__copy" aria-live="polite">
                  {copiedEmail ? 'Copied' : 'Copy'}
                </button>
              </div>

              <a
                href="https://www.linkedin.com/company/solvixbit/"
                target="_blank"
                rel="noopener noreferrer"
                className="sx-access__social"
              >
                <LinkedInIcon size={20} />
                <span>
                  <span className="sx-access__label sx-mono">LinkedIn company page</span>
                  <strong>/company/solvixbit</strong>
                </span>
                <span className="sx-access__follow">
                  Follow <ArrowIcon diagonal />
                </span>
              </a>

              <dl className="sx-access__facts">
                <div>
                  <dt className="sx-mono">Response SLA</dt>
                  <dd>&lt; 24 Hours</dd>
                </div>
                <div>
                  <dt className="sx-mono">Timezone</dt>
                  <dd>Global (US / EU / APAC)</dd>
                </div>
              </dl>
            </div>

            <div className="sx-next" data-reveal>
              <h3 className="sx-next__title">What happens next?</h3>
              <ol className="sx-next__list" data-inview>
                {NEXT_STEPS.map((step, i) => (
                  <li key={step.title}>
                    <span className="sx-next__num sx-mono">{String(i + 1).padStart(2, '0')}</span>
                    <div>
                      <strong>{step.title}</strong>
                      <p>{step.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        </div>
      </Sec>
    </main>
  );
}
