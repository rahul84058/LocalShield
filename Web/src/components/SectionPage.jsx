import React from 'react';

export default function SectionPage({ title, subtitle, children }) {
  return (
    <section className="section-page">
      <div className="section-header">
        <div>
          <h1>{title}</h1>
          <p className="page-title-desc">{subtitle}</p>
        </div>
      </div>
      <div className="section-body">{children}</div>
    </section>
  );
}
