'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { PageHero } from '@/components/experience/PageHero';
import { Sec, ArrowIcon, Check } from '@/components/experience/Sections';

const STEP_NAMES = [
  'Project Objective',
  'Business Challenge',
  'Scope & Deliverables',
  'Investment Range',
  'Target Timeline',
  'Project Brief & Contact',
];

/** Bring the questionnaire (not the page top) back into view between steps. */
function scrollToBrief() {
  const el = document.getElementById('brief');
  if (!el) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
}

/** A selectable answer tile. `kind` decides the indicator (box or radio). */
function Choice({
  selected,
  onClick,
  label,
  desc,
  kind = 'check',
  index,
}: {
  selected: boolean;
  onClick: () => void;
  label: string;
  desc?: string;
  kind?: 'check' | 'radio';
  index?: number;
}) {
  return (
    <button
      type="button"
      className={`sx-choice sx-choice--${kind}${desc ? '' : ' sx-choice--compact'}`}
      aria-pressed={selected}
      onClick={onClick}
    >
      {typeof index === 'number' && <span className="sx-choice__num sx-mono">{String(index + 1).padStart(2, '0')}</span>}
      <span className="sx-choice__text">
        <span className="sx-choice__label">{label}</span>
        {desc && <span className="sx-choice__desc">{desc}</span>}
      </span>
      <span className="sx-choice__mark" aria-hidden="true">
        {kind === 'check' && <Check />}
      </span>
    </button>
  );
}

function FieldError({ id, msg }: { id: string; msg?: string }) {
  if (!msg) return null;
  return (
    <p id={id} className="sx-field__error" role="alert">
      {msg}
    </p>
  );
}
import { ProjectDiscoveryData, ProjectSubmissionResponse } from '@/types/content';

const OBJECTIVE_OPTIONS = [
  { id: 'custom-software', label: 'Build custom software', desc: 'Bespoke web applications, portals, and core business tools.' },
  { id: 'saas-product', label: 'Develop a SaaS or digital product', desc: 'Zero-to-one product development, MVP to enterprise scale.' },
  { id: 'ai-automation', label: 'Introduce AI or automation', desc: 'LLM workflows, intelligent document triage, and operational pipelines.' },
  { id: 'modernize-systems', label: 'Modernize existing systems', desc: 'Refactoring legacy code, platform migrations, and eliminating tech debt.' },
  { id: 'ecommerce', label: 'Build or improve ecommerce', desc: 'High-speed headless storefronts, commerce APIs, and custom checkouts.' },
  { id: 'api-integration', label: 'Connect business applications', desc: 'CRM, ERP, payment gateways, and bidirectional data sync.' },
  { id: 'data-intelligence', label: 'Transform enterprise data & analytics', desc: 'Modern data warehouses, ingestion pipelines, and executive dashboards.' },
  { id: 'cloud-reliability', label: 'Improve cloud infrastructure or reliability', desc: 'AWS/GCP architectures, DevOps pipelines, and observability.' },
  { id: 'cro-performance', label: 'Improve website performance or conversion', desc: 'Core Web Vitals optimization and conversion-focused UX.' },
  { id: 'other-solution', label: 'Explore a different solution', desc: 'Advisory, feasibility studies, and tailored technology consultations.' },
];

const CHALLENGE_OPTIONS = [
  'Starting a new project',
  'Replacing an outdated system',
  'Improving an existing product',
  'Automating manual processes',
  'Connecting disconnected systems',
  'Improving customer experience',
  'Scaling a growing platform',
  'Exploring opportunities and requirements',
  'Other',
];

const SCOPE_OPTIONS = [
  'Discovery and technical planning',
  'Proof of concept',
  'MVP development',
  'Full product development',
  'Platform modernization',
  'API and systems integration',
  'AI workflow implementation',
  'Ecommerce implementation',
  'Performance and reliability improvements',
  'Ongoing engineering support',
  'Unsure / Need recommendations',
];

const BUDGET_OPTIONS = [
  { id: 'tier-0', label: 'Under $5,000', desc: 'Focused sprint, architecture audit, technical consultation, or discrete feature build' },
  { id: 'tier-1', label: '$5,000 to $15,000', desc: 'Starter build, MVP pilot, specialized automation workflow, or API integration' },
  { id: 'tier-2', label: '$15,000 to $35,000', desc: 'Full-scale custom application, headless storefront, or system rebuild' },
  { id: 'tier-3', label: '$35,000 to $75,000', desc: 'Complex multi-tier platform or multi-system enterprise integration' },
  { id: 'tier-4', label: '$75,000+', desc: 'Comprehensive digital transformation, large-scale portal or infrastructure' },
  { id: 'tier-unsure', label: 'Not sure yet', desc: 'Let us define the scope and provide tailored investment estimates' },
  { id: 'tier-discuss', label: 'Prefer to discuss the budget', desc: 'Review options directly during our technical discovery consultation' },
];

const TIMELINE_OPTIONS = [
  { id: 'asap', label: 'As soon as practical', desc: 'Ready to begin discovery and onboarding immediately' },
  { id: '2-4-weeks', label: 'Within 2 to 4 weeks', desc: 'Finalizing requirements and internal stakeholders' },
  { id: '1-3-months', label: 'Within 1 to 3 months', desc: 'Planned for upcoming quarter or fiscal roadmap' },
  { id: '3-months-plus', label: 'More than 3 months away', desc: 'Advance planning and architectural exploration' },
  { id: 'researching', label: 'Researching and planning', desc: 'Evaluating feasibility, scope, and technical direction' },
];

interface DiscoveryFormState {
  objectives: string[];
  challenges: string[];
  customChallenge: string;
  scopeDeliverables: string[];
  budgetRange: string;
  timeline: string;
  fullName: string;
  email: string;
  companyName: string;
  website: string;
  projectTitle: string;
  projectDescription: string;
  preferredContact: 'email' | 'video' | 'phone';
  additionalNotes: string;
}

function DiscoveryForm() {
  const searchParams = useSearchParams();
  const [isMounted, setIsMounted] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 6;

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Form State
  const [formData, setFormData] = useState<DiscoveryFormState>({
    objectives: [],
    challenges: [],
    customChallenge: '',
    scopeDeliverables: [],
    budgetRange: '',
    timeline: '',
    fullName: '',
    email: '',
    companyName: '',
    website: '',
    projectTitle: '',
    projectDescription: '',
    preferredContact: 'email',
    additionalNotes: '',
  });

  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState<ProjectSubmissionResponse | null>(null);

  // Handle URL Preselections (e.g. ?solution=operational-automation)
  useEffect(() => {
    const solutionParam = searchParams.get('solution');
    const serviceParam = searchParams.get('service');
    const target = solutionParam || serviceParam;

    if (target) {
      let matchedObjective = '';
      if (target.includes('automation') || target.includes('ai')) matchedObjective = 'Introduce AI or automation';
      else if (target.includes('startup') || target.includes('saas') || target.includes('mvp')) matchedObjective = 'Develop a SaaS or digital product';
      else if (target.includes('commerce') || target.includes('ecommerce')) matchedObjective = 'Build or improve ecommerce';
      else if (target.includes('moderniz') || target.includes('enterprise')) matchedObjective = 'Modernize existing systems';
      else if (target.includes('api') || target.includes('connected') || target.includes('integration')) matchedObjective = 'Connect business applications';
      else if (target.includes('cloud') || target.includes('reliability')) matchedObjective = 'Improve cloud infrastructure or reliability';
      else if (target.includes('conversion') || target.includes('experience')) matchedObjective = 'Improve website performance or conversion';
      else if (target.includes('software') || target.includes('portal')) matchedObjective = 'Build custom software';

      if (matchedObjective && !formData.objectives.includes(matchedObjective)) {
        setFormData((prev) => ({
          ...prev,
          objectives: [matchedObjective],
          projectTitle: `Project Consultation: ${target.replace(/-/g, ' ').toUpperCase()}`,
        }));
      }
    }
  }, [searchParams]);

  // Validation logic per step
  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    if (step === 1) {
      if (formData.objectives.length === 0) {
        newErrors.objectives = 'Please select at least one objective to continue.';
      }
    } else if (step === 2) {
      if (formData.challenges.length === 0) {
        newErrors.challenges = 'Please select a challenge that describes your situation.';
      }
      if (formData.challenges.includes('Other') && (!formData.customChallenge || formData.customChallenge.trim().length < 3)) {
        newErrors.customChallenge = 'Please describe your specific challenge.';
      }
    } else if (step === 3) {
      if (formData.scopeDeliverables.length === 0) {
        newErrors.scopeDeliverables = 'Please select at least one scope option or choose "Unsure / Need recommendations".';
      }
    } else if (step === 4) {
      if (!formData.budgetRange) {
        newErrors.budgetRange = 'Please select a budget range or select "Not sure yet".';
      }
    } else if (step === 5) {
      if (!formData.timeline) {
        newErrors.timeline = 'Please select your planned timeframe.';
      }
    } else if (step === 6) {
      if (!formData.fullName || formData.fullName.trim().length < 2) {
        newErrors.fullName = 'Full name is required.';
      }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!formData.email || !emailRegex.test(formData.email)) {
        newErrors.email = 'A valid work email is required.';
      }
      if (!formData.companyName || formData.companyName.trim().length < 2) {
        newErrors.companyName = 'Company name is required.';
      }
      if (!formData.projectDescription || formData.projectDescription.trim().length < 15) {
        newErrors.projectDescription = 'Please provide a brief description of your project (min 15 characters).';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      if (currentStep < totalSteps) {
        setCurrentStep((prev) => prev + 1);
        scrollToBrief();
      }
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setErrors({});
      setCurrentStep((prev) => prev - 1);
      scrollToBrief();
    }
  };

  const toggleObjective = (label: string) => {
    setFormData((prev) => {
      const exists = prev.objectives.includes(label);
      const updated = exists ? prev.objectives.filter((o) => o !== label) : [...prev.objectives, label];
      return { ...prev, objectives: updated };
    });
    if (errors.objectives) setErrors((prev) => ({ ...prev, objectives: '' }));
  };

  const toggleChallenge = (val: string) => {
    setFormData((prev) => {
      const exists = prev.challenges.includes(val);
      const updated = exists ? prev.challenges.filter((c) => c !== val) : [...prev.challenges, val];
      return { ...prev, challenges: updated };
    });
    if (errors.challenges) setErrors((prev) => ({ ...prev, challenges: '' }));
  };

  const toggleScope = (val: string) => {
    setFormData((prev) => {
      const exists = prev.scopeDeliverables.includes(val);
      const updated = exists ? prev.scopeDeliverables.filter((s) => s !== val) : [...prev.scopeDeliverables, val];
      return { ...prev, scopeDeliverables: updated };
    });
    if (errors.scopeDeliverables) setErrors((prev) => ({ ...prev, scopeDeliverables: '' }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(6)) return;

    setIsSubmitting(true);
    setErrors({});

    try {
      const response = await fetch('/api/start-a-project', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          website_url_hp: honeypot,
        }),
      });

      const result: ProjectSubmissionResponse = await response.json();

      if (response.ok && result.success) {
        setSubmissionResult(result);
        scrollToBrief();
      } else {
        if (result.validationErrors) {
          setErrors(result.validationErrors);
        } else {
          setErrors({ form: result.error || 'Failed to submit discovery brief. Please try again.' });
        }
      }
    } catch (err) {
      console.error('Submission error:', err);
      setErrors({ form: 'A network error occurred. Please check your connection and try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Jump back to an already-completed step from the rail.
  const goToStep = (step: number) => {
    if (step >= currentStep || isSubmitting) return;
    setErrors({});
    setCurrentStep(step);
    scrollToBrief();
  };

  const set = <K extends keyof DiscoveryFormState>(key: K, value: DiscoveryFormState[K]) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    if (errors[key as string]) setErrors((prev) => ({ ...prev, [key as string]: '' }));
  };

  // SUCCESS CONFIRMATION VIEW
  if (submissionResult?.success) {
    return (
      <Sec tone="paper" id="brief" label="Brief submitted" className="sx-brief">
        <div className="sx-done" role="status">
          <span className="sx-done__mark" aria-hidden="true">
            <Check />
          </span>
          <p className="sx-eyebrow sx-eyebrow--ink">Brief submitted successfully</p>
          <h2 className="sx-done__title">Thank you, {formData.fullName.split(' ')[0]}.</h2>
          <p className="sx-done__lead">
            Your project discovery brief has been safely received. Our senior engineering and strategy team is reviewing your requirements to prepare a tailored architectural discussion.
          </p>

          <div className="sx-done__card">
            <div className="sx-done__ref">
              <span className="sx-mono">Reference identifier</span>
              <strong className="sx-mono">{submissionResult.referenceId}</strong>
            </div>
            <h3>What happens next?</h3>
            <ol className="sx-next__list is-in">
              <li>
                <span className="sx-next__num sx-mono">01</span>
                <div>
                  <strong>Requirements Analysis</strong>
                  <p>We inspect your objective, timeline, and technical constraints.</p>
                </div>
              </li>
              <li>
                <span className="sx-next__num sx-mono">02</span>
                <div>
                  <strong>Direct Outreach</strong>
                  <p>
                    We will reach out via your preferred channel (<strong>{formData.email}</strong>) with initial scoping insights.
                  </p>
                </div>
              </li>
              <li>
                <span className="sx-next__num sx-mono">03</span>
                <div>
                  <strong>Discovery Session</strong>
                  <p>A focused 30-minute technical roadmap call with a principal engineer.</p>
                </div>
              </li>
            </ol>
          </div>

          <div className="sx-index__actions sx-done__actions">
            <Link href="/solutions" className="sx-pill">
              <span className="sx-btn__dot" aria-hidden="true" />
              Explore Solutions
            </Link>
            <Link href="/insights" className="sx-link sx-link--ink">
              Read Engineering Insights <ArrowIcon />
            </Link>
          </div>
        </div>
      </Sec>
    );
  }

  const progress = (currentStep / totalSteps) * 100;

  return (
    <Sec tone="paper" id="brief" label="Project discovery brief" className="sx-brief">
      <div className="sx-brief__grid" suppressHydrationWarning>
        {/* Step rail */}
        <aside className="sx-rail" aria-label="Questionnaire steps">
          <p className="sx-rail__label sx-mono">Discovery brief</p>
          <ol className="sx-rail__list">
            {STEP_NAMES.map((name, i) => {
              const step = i + 1;
              const state = step < currentStep ? 'done' : step === currentStep ? 'current' : 'todo';
              return (
                <li key={name} className={`sx-rail__item is-${state}`}>
                  <button
                    type="button"
                    onClick={() => goToStep(step)}
                    disabled={state !== 'done'}
                    aria-current={state === 'current' ? 'step' : undefined}
                  >
                    <span className="sx-rail__node" aria-hidden="true">
                      {state === 'done' ? <Check /> : String(step).padStart(2, '0')}
                    </span>
                    <span>{name}</span>
                  </button>
                </li>
              );
            })}
          </ol>
          <div className="sx-rail__help">
            <p>Prefer to talk first?</p>
            <a href="mailto:hello@solvixbit.com" className="sx-link sx-link--ink">
              hello@solvixbit.com <ArrowIcon diagonal />
            </a>
          </div>
        </aside>

        {/* Panel */}
        <div className="sx-panelcard">
          <div className="sx-panelcard__top">
            <span className="sx-mono">
              Step {currentStep} of {totalSteps} · {STEP_NAMES[currentStep - 1]}
            </span>
            <span className="sx-mono">~{Math.max(1, 4 - Math.floor(currentStep / 2))} min remaining</span>
          </div>
          <div
            className="sx-meter"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
            aria-label="Questionnaire progress"
          >
            <span style={{ transform: `scaleX(${progress / 100})` }} />
          </div>

          {!isMounted ? (
            <div className="sx-panelcard__loading">Loading discovery questionnaire...</div>
          ) : (
            <div className="sx-stepbody" key={currentStep}>
              {/* STEP 1: OBJECTIVE */}
              {currentStep === 1 && (
                <section aria-labelledby="step-1-heading">
                  <h2 id="step-1-heading" className="sx-stepbody__title">What are you looking to achieve?</h2>
                  <p className="sx-stepbody__lead">Select one or more goals that align with your immediate or long-term vision.</p>
                  {errors.objectives && <p className="sx-alert" role="alert">{errors.objectives}</p>}
                  <div className="sx-choices sx-choices--two">
                    {OBJECTIVE_OPTIONS.map((opt, i) => (
                      <Choice
                        key={opt.id}
                        index={i}
                        label={opt.label}
                        desc={opt.desc}
                        selected={formData.objectives.includes(opt.label)}
                        onClick={() => toggleObjective(opt.label)}
                      />
                    ))}
                  </div>
                </section>
              )}

              {/* STEP 2: BUSINESS CHALLENGE */}
              {currentStep === 2 && (
                <section aria-labelledby="step-2-heading">
                  <h2 id="step-2-heading" className="sx-stepbody__title">Which situation best describes your challenge?</h2>
                  <p className="sx-stepbody__lead">Select the primary operational or technical driver behind your initiative.</p>
                  {errors.challenges && <p className="sx-alert" role="alert">{errors.challenges}</p>}
                  <div className="sx-choices sx-choices--two">
                    {CHALLENGE_OPTIONS.map((c) => (
                      <Choice key={c} label={c} selected={formData.challenges.includes(c)} onClick={() => toggleChallenge(c)} />
                    ))}
                  </div>
                  {formData.challenges.includes('Other') && (
                    <div className="sx-field" style={{ marginTop: 24 }}>
                      <label htmlFor="customChallenge">Please explain your specific situation:</label>
                      <textarea
                        id="customChallenge"
                        value={formData.customChallenge}
                        onChange={(e) => set('customChallenge', e.target.value)}
                        rows={3}
                        aria-invalid={!!errors.customChallenge}
                        aria-describedby={errors.customChallenge ? 'customChallenge-error' : undefined}
                        placeholder="Briefly describe what friction or requirement your business is addressing..."
                      />
                      <FieldError id="customChallenge-error" msg={errors.customChallenge} />
                    </div>
                  )}
                </section>
              )}

              {/* STEP 3: SCOPE & DELIVERABLES */}
              {currentStep === 3 && (
                <section aria-labelledby="step-3-heading">
                  <h2 id="step-3-heading" className="sx-stepbody__title">What scope and deliverables do you anticipate?</h2>
                  <p className="sx-stepbody__lead">Select the services and deliverables you are considering. (You can choose multiple).</p>
                  {errors.scopeDeliverables && <p className="sx-alert" role="alert">{errors.scopeDeliverables}</p>}
                  <div className="sx-choices sx-choices--two">
                    {SCOPE_OPTIONS.map((item) => (
                      <Choice key={item} label={item} selected={formData.scopeDeliverables.includes(item)} onClick={() => toggleScope(item)} />
                    ))}
                  </div>
                </section>
              )}

              {/* STEP 4: BUDGET */}
              {currentStep === 4 && (
                <section aria-labelledby="step-4-heading">
                  <h2 id="step-4-heading" className="sx-stepbody__title">What investment range have you planned?</h2>
                  <p className="sx-stepbody__lead">
                    Providing an estimated range helps us recommend realistic architectural patterns and delivery models.
                  </p>
                  <p className="sx-stepbody__note">
                    * This is for scoping guidance only. No pricing commitments are finalized until formal requirements are reviewed.
                  </p>
                  {errors.budgetRange && <p className="sx-alert" role="alert">{errors.budgetRange}</p>}
                  <div className="sx-choices sx-choices--two">
                    {BUDGET_OPTIONS.map((b) => (
                      <Choice
                        key={b.id}
                        kind="radio"
                        label={b.label}
                        desc={b.desc}
                        selected={formData.budgetRange === b.label}
                        onClick={() => set('budgetRange', b.label)}
                      />
                    ))}
                  </div>
                </section>
              )}

              {/* STEP 5: TIMELINE */}
              {currentStep === 5 && (
                <section aria-labelledby="step-5-heading">
                  <h2 id="step-5-heading" className="sx-stepbody__title">When would you like to get started?</h2>
                  <p className="sx-stepbody__lead">Help us understand your scheduling and team availability.</p>
                  {errors.timeline && <p className="sx-alert" role="alert">{errors.timeline}</p>}
                  <div className="sx-choices">
                    {TIMELINE_OPTIONS.map((t) => (
                      <Choice
                        key={t.id}
                        kind="radio"
                        label={t.label}
                        desc={t.desc}
                        selected={formData.timeline === t.label}
                        onClick={() => set('timeline', t.label)}
                      />
                    ))}
                  </div>
                </section>
              )}

              {/* STEP 6: CONTACT & PROJECT BRIEF */}
              {currentStep === 6 && (
                <section aria-labelledby="step-6-heading">
                  <h2 id="step-6-heading" className="sx-stepbody__title">Contact Details &amp; Project Brief</h2>
                  <p className="sx-stepbody__lead">Please tell us who to connect with and share any additional technical context.</p>
                  {errors.form && <p className="sx-alert" role="alert">{errors.form}</p>}

                  <dl className="sx-summary">
                    <div>
                      <dt className="sx-mono">Objectives</dt>
                      <dd>{formData.objectives.join(', ') || 'None selected'}</dd>
                    </div>
                    <div>
                      <dt className="sx-mono">Challenge</dt>
                      <dd>{formData.challenges.join(', ') || 'None selected'}</dd>
                    </div>
                    <div>
                      <dt className="sx-mono">Budget range</dt>
                      <dd>{formData.budgetRange || 'Unspecified'}</dd>
                    </div>
                    <div>
                      <dt className="sx-mono">Timeline</dt>
                      <dd>{formData.timeline || 'Unspecified'}</dd>
                    </div>
                  </dl>

                  <form onSubmit={handleSubmit} className="sx-fields" noValidate>
                    {/* Honeypot field (hidden from real users) */}
                    <div style={{ display: 'none' }} aria-hidden="true">
                      <label htmlFor="website_url_hp">Leave empty</label>
                      <input
                        type="text"
                        id="website_url_hp"
                        name="website_url_hp"
                        value={honeypot}
                        onChange={(e) => setHoneypot(e.target.value)}
                        tabIndex={-1}
                        autoComplete="off"
                      />
                    </div>

                    <div className="sx-fields__row">
                      <div className="sx-field">
                        <label htmlFor="fullName">Full Name *</label>
                        <input
                          type="text"
                          id="fullName"
                          autoComplete="name"
                          value={formData.fullName}
                          onChange={(e) => set('fullName', e.target.value)}
                          placeholder="e.g. Jane Doe"
                          aria-invalid={!!errors.fullName}
                          aria-describedby={errors.fullName ? 'fullName-error' : undefined}
                        />
                        <FieldError id="fullName-error" msg={errors.fullName} />
                      </div>
                      <div className="sx-field">
                        <label htmlFor="email">Work Email *</label>
                        <input
                          type="email"
                          id="email"
                          autoComplete="email"
                          value={formData.email}
                          onChange={(e) => set('email', e.target.value)}
                          placeholder="jane@company.com"
                          aria-invalid={!!errors.email}
                          aria-describedby={errors.email ? 'email-error' : undefined}
                        />
                        <FieldError id="email-error" msg={errors.email} />
                      </div>
                    </div>

                    <div className="sx-fields__row">
                      <div className="sx-field">
                        <label htmlFor="companyName">Company Name *</label>
                        <input
                          type="text"
                          id="companyName"
                          autoComplete="organization"
                          value={formData.companyName}
                          onChange={(e) => set('companyName', e.target.value)}
                          placeholder="e.g. Acme Corp"
                          aria-invalid={!!errors.companyName}
                          aria-describedby={errors.companyName ? 'companyName-error' : undefined}
                        />
                        <FieldError id="companyName-error" msg={errors.companyName} />
                      </div>
                      <div className="sx-field">
                        <label htmlFor="website">Current Website (Optional)</label>
                        <input
                          type="text"
                          id="website"
                          autoComplete="url"
                          value={formData.website}
                          onChange={(e) => set('website', e.target.value)}
                          placeholder="https://company.com"
                        />
                      </div>
                    </div>

                    <div className="sx-field">
                      <label htmlFor="projectDescription">Project Description &amp; Goals *</label>
                      <textarea
                        id="projectDescription"
                        rows={5}
                        value={formData.projectDescription}
                        onChange={(e) => set('projectDescription', e.target.value)}
                        placeholder="Describe your current system, what you are looking to build or optimize, and any critical technical requirements..."
                        aria-invalid={!!errors.projectDescription}
                        aria-describedby={errors.projectDescription ? 'projectDescription-error' : undefined}
                      />
                      <FieldError id="projectDescription-error" msg={errors.projectDescription} />
                    </div>

                    <div className="sx-fields__row">
                      <div className="sx-field">
                        <label htmlFor="preferredContact">Preferred Contact Method</label>
                        <select
                          id="preferredContact"
                          value={formData.preferredContact}
                          onChange={(e) => set('preferredContact', e.target.value as DiscoveryFormState['preferredContact'])}
                        >
                          <option value="email">Email Consultation</option>
                          <option value="video">Video Call (Google Meet / Zoom)</option>
                          <option value="phone">Phone Discussion</option>
                        </select>
                      </div>
                      <div className="sx-field">
                        <label htmlFor="additionalNotes">Anything else we should know?</label>
                        <input
                          type="text"
                          id="additionalNotes"
                          value={formData.additionalNotes}
                          onChange={(e) => set('additionalNotes', e.target.value)}
                          placeholder="e.g. Existing GitHub repo, NDA required, RFP deadline"
                        />
                      </div>
                    </div>
                  </form>
                </section>
              )}
            </div>
          )}

          {/* Action buttons */}
          <div className="sx-stepnav">
            {currentStep > 1 ? (
              <button type="button" onClick={handleBack} className="sx-stepnav__back" disabled={isSubmitting}>
                <span aria-hidden="true">←</span> Back
              </button>
            ) : (
              <span />
            )}

            {currentStep < totalSteps ? (
              <button type="button" onClick={handleNext} className="sx-btn sx-btn--primary sx-stepnav__next">
                <span className="sx-btn__dot" aria-hidden="true" />
                Continue
                <ArrowIcon />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="sx-btn sx-btn--primary sx-stepnav__next"
              >
                <span className="sx-btn__dot" aria-hidden="true" />
                {isSubmitting ? 'Submitting Discovery Brief...' : 'Submit Project Brief'}
                <ArrowIcon />
              </button>
            )}
          </div>
        </div>
      </div>
    </Sec>
  );
}

export default function StartAProjectPage() {
  return (
    <main style={{ minHeight: '80vh' }}>
      <PageHero
        eyebrow="Let’s build something meaningful"
        title={<>What can we help <em>you solve?</em></>}
        lead="Tell us about your business, your challenge, and what you want to achieve. We’ll use your answers to understand the project and identify a suitable next step."
        secondary={{ label: 'Start the brief', href: '#brief', cursor: 'Start' }}
      >
        <ul className="sx-facts" aria-label="About the brief">
          <li><strong>6 steps</strong><span>About 4 minutes</span></li>
          <li><strong>No commitment</strong><span>Scoping guidance only</span></li>
          <li><strong>Senior review</strong><span>Read by an engineer</span></li>
        </ul>
      </PageHero>
      <Suspense
        fallback={
          <Sec tone="paper" id="brief" label="Project discovery brief" className="sx-brief">
            <div className="sx-panelcard__loading">Loading discovery questionnaire...</div>
          </Sec>
        }
      >
        <DiscoveryForm />
      </Suspense>
    </main>
  );
}
