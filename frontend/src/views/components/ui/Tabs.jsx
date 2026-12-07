import React, { useState } from 'react';

/**
 * @param {{ id: string, label: string, content: React.ReactNode }[]} tabs
 * @param {string} [defaultTab]  id of the initially active tab.
 */
export default function Tabs({ tabs, defaultTab }) {
  const [active, setActive] = useState(defaultTab ?? tabs[0]?.id);

  const current = tabs.find((t) => t.id === active);

  return (
    <div className="tabs">
      <div role="tablist" className="tabs-list" aria-label="Onglets">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            id={`tab-${tab.id}`}
            aria-selected={active === tab.id}
            aria-controls={`panel-${tab.id}`}
            className="tab-btn"
            onClick={() => setActive(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {current && (
        <div
          role="tabpanel"
          id={`panel-${current.id}`}
          aria-labelledby={`tab-${current.id}`}
          className="tab-panel"
        >
          {current.content}
        </div>
      )}
    </div>
  );
}
