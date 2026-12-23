import { useState, useEffect } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import './App.css';

interface BlessType {
  id: string;
  name: string;
  squadOnly?: boolean;
}

const BLESS_TYPES: BlessType[] = [
  { id: 'affinity', name: 'Affinity' },
  { id: 'credit', name: 'Credit' },
  { id: 'resource', name: 'Resource' },
  { id: 'damage', name: 'Damage' },
  { id: 'health', name: 'Health' },
  { id: 'shield', name: 'Shield' },
  { id: 'iceblade', name: 'Iceblade of Narin' },
  { id: 'backup', name: 'Backup', squadOnly: true },
];

interface OutputLine {
  label: string;
  content: string;
}

type Theme = 'dark' | 'light';

function App() {
  const [theme, setTheme] = useState<Theme>(() =>
    localStorage.getItem('theme') === 'light' ? 'light' : 'dark'
  );
  const [formData, setFormData] = useState<Record<string, string>>({
    region: 'as',
    relay_name: 'larunda',
    relay_instance: '1',
    ...Object.fromEntries(BLESS_TYPES.map((b) => [`${b.id}_bless`, ''])),
  });
  const [output, setOutput] = useState<OutputLine[]>([]);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  useEffect(() => {
    document.documentElement.className = theme === 'dark' ? 'dark' : '';
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const generateOutput = (e: FormEvent) => {
    e.preventDefault();

    const now = new Date();
    const nextHour = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours() + 1, 0, 0, 0);
    const wait_minutes = Math.floor((nextHour.getTime() - now.getTime()) / 60000);

    const outputLines: OutputLine[] = [];
    const filledTypes = BLESS_TYPES.filter((b) => formData[`${b.id}_bless`]);
    const standardTypes = filledTypes.filter((b) => !b.squadOnly);

    // Bot Command
    let blessCommand = `!bless ${formData.region} ${formData.relay_name} ${formData.relay_instance} ${wait_minutes} min `;
    blessCommand += standardTypes.map((b) => b.id).join(' ');
    outputLines.push({ label: 'Bot Command', content: blessCommand });

    // Squad Message
    let rolesMessage = 'BLESSING ROLES: ';
    rolesMessage += filledTypes.map((b) => `@${formData[`${b.id}_bless`]} -> ${b.name} | `).join('');
    rolesMessage += `Blessing in ${wait_minutes} minutes`;
    outputLines.push({ label: 'Squad Message', content: rolesMessage });

    // Whispers
    const regionMap: Record<string, string> = { as: 'Asia', eu: 'Europe', na: 'NorthAmerica' };
    const regionFull = regionMap[formData.region] || 'Unknown';
    const nagMessage = `Reminder for bless at ${formData.relay_name.charAt(0).toUpperCase() + formData.relay_name.slice(1)} ${formData.relay_instance} in ${regionFull} region. You'll be on`;

    standardTypes.forEach((b) => {
      const blesser = formData[`${b.id}_bless`];
      outputLines.push({
        label: `Whisper ${blesser}`,
        content: `/w ${blesser} ${nagMessage} ${b.name}`
      });
    });

    // Roll call and thanks
    if (standardTypes.length > 0) {
      const rollCall = standardTypes.map((b) => formData[`${b.id}_bless`]);
      outputLines.push({ label: 'Roll Call', content: 'Roll call. @' + rollCall.join(' @') + ' :clem:' });
      outputLines.push({ label: 'Thank You', content: 'Thanks to ' + rollCall.join(', ') + ' for blessing' });
    }

    setOutput(outputLines);
  };

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 1000);
  };

  const content = (
    <div className="container mt-5">
      <div className="d-flex align-items-start justify-content-between mb-3">
        <div>
          <h1 className="display-4 mb-0">Warframe Bless Helper</h1>
          <p className="lead mb-0">Generate blessing messages for Warframe relays.</p>
        </div>
        <div className="ms-3">
          <button
            className="btn btn-outline-secondary"
            onClick={toggleTheme}
            title="Toggle color theme"
          >
            🌙 <span>{theme === 'dark' ? 'Dark' : 'Light'}</span>
          </button>
        </div>
      </div>

      <form onSubmit={generateOutput} className="mt-4">
        <div className="card">
          <div className="card-header">
            Blessing Setup
          </div>
          <div className="card-body">
            <div className="row">
              <div className="col-md-4 mb-3">
                <label htmlFor="region" className="form-label">Region</label>
                <select
                  className="form-select"
                  name="region"
                  value={formData.region}
                  onChange={handleInputChange}
                >
                  <option value="as">Asia</option>
                  <option value="eu">Europe</option>
                  <option value="na">North America</option>
                </select>
              </div>
              <div className="col-md-4 mb-3">
                <label htmlFor="relay_name" className="form-label">Relay Name</label>
                <select
                  className="form-select"
                  name="relay_name"
                  value={formData.relay_name}
                  onChange={handleInputChange}
                >
                  <option value="larunda">Larunda</option>
                  <option value="strata">Strata</option>
                  <option value="kronia">Kronia</option>
                  <option value="maroo">Maroo</option>
                  <option value="orcus">Orcus</option>
                  <option value="yuvan peak">Yuvan Peak</option>
                </select>
              </div>
              <div className="col-md-4 mb-3">
                <label htmlFor="relay_instance" className="form-label">Relay Instance</label>
                <select
                  className="form-select"
                  name="relay_instance"
                  value={formData.relay_instance}
                  onChange={handleInputChange}
                >
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                  <option value="4">4</option>
                  <option value="5">5</option>
                  <option value="6">6</option>
                  <option value="7">7</option>
                  <option value="69">69</option>
                </select>
              </div>
            </div>

            <div className="row">
              {BLESS_TYPES.map((bless) => (
                <div key={bless.id} className="col-md-6 mb-3">
                  <label htmlFor={`${bless.id}_bless`} className="form-label">{bless.name} Bless</label>
                  <input
                    type="text"
                    className="form-control"
                    name={`${bless.id}_bless`}
                    value={formData[`${bless.id}_bless`]}
                    onChange={handleInputChange}
                    placeholder="Tenno"
                    autoComplete="off"
                  />
                </div>
              ))}
            </div>

            <button type="submit" className="btn btn-primary">Generate Messages</button>
          </div>
        </div>
      </form>

      {output.length > 0 && (
        <div className="output-section">
          <div className="card">
            <div className="card-body">
              {output.map((item, index) => (
                <div key={index} className="output-item">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <strong>{item.label}:</strong>
                    <button
                      className="btn btn-sm btn-outline-secondary copy-btn"
                      onClick={() => copyToClipboard(item.content, index)}
                      title="Copy to clipboard"
                    >
                      {copiedIndex === index ? '✓' : '📋'}
                    </button>
                  </div>
                  <div className="text-break p-2 rounded" style={{ backgroundColor: 'var(--input-bg)', border: '1px solid var(--border)' }}>{item.content}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {content}
      <footer className="footer mt-auto py-3">
        <div className="container text-center">
          <span className="text-muted">Built with Gemini &amp; Copilot</span>
          <span className="mx-2">|</span>
          <a
            className="text-muted d-inline-flex align-items-center"
            href="https://github.com/cyroth/warframe-bless-react"
            target="_blank"
            rel="noopener noreferrer"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
              focusable="false"
              className="me-1"
              style={{ flex: '0 0 auto' }}
            >
              <path
                fill="currentColor"
                d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.19 0 .21.15.46.55.38C13.71 14.53 16 11.54 16 8c0-4.42-3.58-8-8-8z"
              />
            </svg>
            View on GitHub
          </a>
        </div>
      </footer>
    </>
  );
}

export default App;
