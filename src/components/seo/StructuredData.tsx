import React from 'react';

export interface StructuredDataProps {
  type?: 'Organization' | 'WebSite' | 'ProfessionalService';
}

export const StructuredData: React.FC<StructuredDataProps> = () => {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.solvixbit.com').replace(/\/+$/, '');

  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: 'SOLVIXBIT',
    alternateName: 'Solvixbit Technologies',
    url: baseUrl,
    logo: `${baseUrl}/brand/solvixbit-horizontal-black-logo.png`,
    image: `${baseUrl}/og-image.jpg`,
    slogan: 'Technology That Solves.',
    description:
      'SOLVIXBIT is a technology solutions company helping businesses build, automate and scale through software engineering, AI, SaaS, ecommerce, mobile applications and digital transformation.',
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'US',
    },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'sales',
      email: 'hello@solvixbit.com',
      availableLanguage: ['English'],
    },
    sameAs: [
      'https://twitter.com/solvixbit',
      'https://www.linkedin.com/company/solvixbit/',
      'https://github.com/solvixbit',
    ],
    knowsAbout: [
      'Software Engineering',
      'Artificial Intelligence',
      'Process Automation',
      'SaaS Development',
      'Cloud Architecture',
      'Ecommerce Platforms',
      'Mobile Application Development',
    ],
    priceRange: '$$$$',
  };

  const webSiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'SOLVIXBIT',
    url: baseUrl,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webSiteSchema) }}
      />
    </>
  );
};
