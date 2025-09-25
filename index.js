// This file will be processed by Babel Standalone in the browser

// Since we are not using modules, we'll rely on global React and ReactDOM
// These are available via the import map in the original source, but for a build file,
// we assume they'd be included via script tags if this were a traditional build.
// For the Code Editor environment, React and ReactDOM are globally available.
const { useState, useEffect, useCallback, useMemo, useRef, StrictMode, Fragment } = React;

// --- From types.ts ---
const Role = {
  Admin: 'admin',
  Editor: 'editor',
  Viewer: 'viewer',
};
const View = {
  Main: 'main',
  Users: 'users',
  ScaleS: 'scaleS',
  ScaleO: 'scaleO',
  ScaleD: 'scaleD',
  Bands: 'bands',
};

// --- From constants.ts ---
const DEFAULT_SCALE_S = [
  [1, "No effect"], [2, "Very minor"], [3, "Minor/transient"],
  [4, "Minor injury; reversible"], [5, "Moderate transient"], [6, "Significant transient"],
  [7, "Severe transient / credible permanent"], [8, "Permanent minor"],
  [9, "Permanent major"], [10, "Death / catastrophic"]
];
const DEFAULT_SCALE_O = [
  [1, "Remote"], [2, "Very rare"], [3, "Infrequent"], [4, "Occasional"],
  [5, "Yearly"], [6, "Several/year"], [7, "Monthly"], [8, "Bi-weekly"],
  [9, "Weekly"], [10, "Very frequent"]
];
const DEFAULT_SCALE_D = [
  [1, "Almost certain"], [2, "Very likely"], [3, "High likelihood"], [4, "Likely"],
  [5, "Moderate"], [6, "Low-moderate"], [7, "Low"], [8, "Unlikely"],
  [9, "Very unlikely"], [10, "Undetectable"]
];
const DEFAULT_USERS = [{ username: 'admin', password: '1234', role: Role.Admin }];
const genId = () => typeof crypto?.randomUUID === 'function'
    ? crypto.randomUUID()
    : `id_${Date.now()}_${Math.random().toString(16).slice(2)}`;
const INITIAL_ROW = {
  id: genId(), mode: 'Example failure mode', cause: 'Example cause', effect: 'Example effect',
  s: 9, o: 2, d: 3, action: ''
};
const DEFAULT_BANDS = { low: 80, moderate: 200, high: 350 };

// --- From utils/rpnUtils.ts ---
const calcRPN = (s, o, d) => (s && o && d) ? s * o * d : undefined;
const bandOf = (rpn, thresholds) => {
  if (rpn === undefined) return undefined;
  if (rpn <= thresholds.low) return 'Low';
  if (rpn <= thresholds.moderate) return 'Moderate';
  if (rpn <= thresholds.high) return 'High';
  return 'Extreme';
};
const isCritical = (s, criticalS = 8) => (s ?? 0) >= criticalS;
const getBandClass = (band) => {
  switch (band) {
    case 'Low': return 'bg-green-100 text-green-900 border-green-200';
    case 'Moderate': return 'bg-yellow-100 text-yellow-900 border-yellow-200';
    case 'High': return 'bg-orange-200 text-orange-900 border-orange-300';
    case 'Extreme': return 'bg-red-200 text-red-900 border-red-300';
    default: return '';
  }
};
const getDescriptionFromScale = (scale, value) => {
    if (value === null) return 'Select a value';
    const item = scale.find(item => item[0] === value);
    return item ? `${item[0]}: ${item[1]}` : 'No description';
};

// --- From hooks/useLocalStorage.ts ---
function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const jsonValue = window.localStorage.getItem(key);
      return jsonValue ? JSON.parse(jsonValue) : (typeof initialValue === 'function' ? initialValue() : initialValue);
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
      return typeof initialValue === 'function' ? initialValue() : initialValue;
    }
  });
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
    }
  }, [key, value]);
  return [value, setValue];
}

// --- UI Components ---
const Card = ({ children, className = '', ...props }) => (
  <div className={`bg-gradient-to-b from-brand-panel to-brand-panel2 border border-brand-border rounded-2xl shadow-2xl p-4 md:p-6 ${className}`} {...props}>
    {children}
  </div>
);

const Button = ({ children, variant = 'default', className = '', ...props }) => {
  const baseClasses = 'cursor-pointer rounded-xl px-4 py-2.5 text-sm font-semibold transition-transform duration-150 ease-in-out hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-brand-panel focus:ring-brand-cyan disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none';
  const variantClasses = {
    primary: 'bg-gradient-to-r from-brand-accent2 to-brand-accent border-none text-emerald-950 font-bold shadow-lg',
    ghost: 'bg-transparent border border-dashed border-slate-600 hover:bg-slate-700/50',
    default: 'bg-gradient-to-b from-[#182234] to-[#111827] border border-[#2a3646] text-brand-ink hover:border-slate-500 shadow-md',
  };
  return <button className={`${baseClasses} ${variantClasses[variant]} ${className}`} {...props}>{children}</button>;
};

const Input = ({ className = '', ...props }) => (
  <input
    className={`bg-brand-bg border border-[#2a3646] rounded-lg text-brand-ink px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-brand-cyan focus:border-transparent disabled:bg-slate-800 disabled:cursor-not-allowed ${className}`}
    {...props}
  />
);

const Select = ({ className = '', children, ...props }) => (
  <select
    className={`bg-brand-bg border border-[#2a3646] rounded-lg text-brand-ink px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-brand-cyan focus:border-transparent disabled:bg-slate-800 disabled:cursor-not-allowed ${className}`}
    {...props}
  >{children}</select>
);

const Textarea = ({ className = '', ...props }) => (
  <textarea
    className={`bg-brand-bg border border-[#2a3646] rounded-lg text-brand-ink px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-brand-cyan focus:border-transparent disabled:bg-slate-800 disabled:cursor-not-allowed ${className}`}
    {...props}
  />
);

const Modal = ({ isOpen, onClose, children, title }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 animate-fade-in" onClick={onClose}>
      <style>{`
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        .animate-fade-in { animation: fade-in 0.2s ease-out; }
      `}</style>
      <Card className="max-w-lg w-full" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-xl font-bold mb-4">{title}</h2>
        {children}
      </Card>
    </div>
  );
};

// --- View Components ---
const LoginModal = ({ isOpen, onClose, onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const handleLogin = () => {
    setError('');
    if (!onLogin(username, password)) {
      setError('Invalid credentials');
    } else {
      onClose(); setUsername(''); setPassword('');
    }
  };
  const handleCancel = () => {
    onClose(); setUsername(''); setPassword(''); setError('');
  };
  return (
    <Modal isOpen={isOpen} onClose={handleCancel} title="Sign In">
      <div className="space-y-4">
        <div className="flex items-center gap-4"><label className="w-24 text-right text-brand-muted">Username</label><Input type="text" value={username} onChange={(e) => setUsername(e.target.value)} /></div>
        <div className="flex items-center gap-4"><label className="w-24 text-right text-brand-muted">Password</label><Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
        {error && <p className="text-red-400 text-center">{error}</p>}
        <div className="flex justify-end gap-2 pt-2"><Button onClick={handleCancel}>Cancel</Button><Button variant="primary" onClick={handleLogin}>Login</Button></div>
      </div>
    </Modal>
  );
};

const AddErrorModal = ({ isOpen, onClose, onSave, rows }) => {
  const [selectedRowId, setSelectedRowId] = useState(rows.length > 0 ? rows[0].id : '');
  const [note, setNote] = useState('');
  const handleSave = () => {
    if (!note.trim() || !selectedRowId) { alert('Please select a row and write a note.'); return; }
    onSave(selectedRowId, note); setNote(''); onClose();
  };
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Error">
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <label className="w-20">Row #</label>
          <Select value={selectedRowId} onChange={(e) => setSelectedRowId(e.target.value)} className="flex-1">
            {rows.map((row, index) => <option key={row.id} value={row.id}>{index + 1} &mdash; {row.mode || '(no title)'}</option>)}
          </Select>
        </div>
        <div><label className="block mb-1">Note</label><Textarea placeholder="What happened?" value={note} onChange={(e) => setNote(e.target.value)} rows={4}/></div>
        <div className="flex justify-end gap-2 pt-2"><Button onClick={onClose}>Cancel</Button><Button variant="primary" onClick={handleSave}>Save Error</Button></div>
      </div>
    </Modal>
  );
};

const MainView = ({ rows, errors, currentUser, bands, scales, updateRow, deleteRow, deleteError, setView }) => {
  const canEdit = currentUser?.role === Role.Admin || currentUser?.role === Role.Editor;
  const isAdmin = currentUser?.role === Role.Admin;
  const top10Rows = useMemo(() => {
    return rows.map(row => {
        const rpn = calcRPN(row.s, row.o, row.d);
        return { ...row, rpn, band: bandOf(rpn, bands) };
      }).filter(r => r.rpn !== undefined).sort((a, b) => b.rpn - a.rpn).slice(0, 10);
  }, [rows, bands]);
  const averages = useMemo(() => {
    const filled = rows.filter(r => r.s && r.o && r.d);
    if (!filled.length) return { s: '—', o: '—', d: '—' };
    const avg = (k) => (filled.reduce((a, r) => a + (r[k] || 0), 0) / filled.length).toFixed(2);
    return { s: avg('s'), o: avg('o'), d: avg('d') };
  }, [rows]);
  const StatPill = ({ children, className }) => <span className={`rounded-full px-3 py-1 text-sm ${className}`}>{children}</span>;
  return (
    <div className="space-y-4">
      <Card>
        <div className="flex flex-col md:flex-row gap-6">
          <div className="flex-1 min-w-[260px]">
            <h2 className="text-lg font-bold mb-2">Averages</h2>
            <div className="flex flex-wrap gap-2 text-brand-ink"><StatPill className="bg-sky-500/20">Avg S: {averages.s}</StatPill><StatPill className="bg-emerald-500/20">Avg O: {averages.o}</StatPill><StatPill className="bg-violet-500/20">Avg D: {averages.d}</StatPill><StatPill className="bg-brand-bg border border-[#2a3646]">Count: {rows.length}</StatPill></div>
          </div>
          <div className="flex-2 min-w-[320px]">
            <h2 className="text-lg font-bold mb-2">Top 10 RPN</h2>
            <div className="overflow-x-auto rounded-lg border border-brand-border max-h-80">
              <table className="w-full text-sm">
                <thead className="bg-[#0b1324] sticky top-0"><tr><th className="p-3 text-left font-semibold">#</th><th className="p-3 text-left font-semibold min-w-[240px]">Failure Mode</th><th className="p-3 text-left font-semibold">RPN</th><th className="p-3 text-left font-semibold">Band</th><th className="p-3 text-left font-semibold">S/O/D</th></tr></thead>
                <tbody>
                  {top10Rows.length > 0 ? top10Rows.map((row, index) => (<tr key={row.id} className="border-t border-brand-border bg-brand-panel hover:bg-brand-panel2/50"><td className="p-3">{index + 1}</td><td className="p-3 truncate max-w-xs">{row.mode || '(untitled)'}</td><td className="p-3 font-bold">{row.rpn}</td><td className="p-3"><span className={`font-bold py-1 px-2.5 rounded-full text-xs ${getBandClass(row.band)}`}>{row.band}</span></td><td className="p-3">{row.s}/{row.o}/{row.d}</td></tr>)) : (<tr><td colSpan={5} className="p-3 text-center text-brand-muted">No data yet</td></tr>)}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </Card>
      <div className="flex flex-wrap gap-3">
        <button onClick={() => setView(View.ScaleS)} className="text-sm py-1 px-3 rounded-lg bg-sky-500/15 border border-sky-500/35 hover:bg-sky-500/30 transition">Severity (S) scale</button>
        <button onClick={() => setView(View.ScaleO)} className="text-sm py-1 px-3 rounded-lg bg-emerald-500/15 border border-emerald-500/35 hover:bg-emerald-500/30 transition">Occurrence (O) scale</button>
        <button onClick={() => setView(View.ScaleD)} className="text-sm py-1 px-3 rounded-lg bg-violet-500/15 border border-violet-500/35 hover:bg-violet-500/30 transition">Detection (D) scale</button>
        {isAdmin && <button onClick={() => setView(View.Bands)} className="text-sm py-1 px-3 rounded-lg bg-slate-500/15 border border-slate-500/35 hover:bg-slate-500/30 transition">Edit Bands</button>}
      </div>
      <Card>
        <div className="overflow-x-auto rounded-lg border border-brand-border">
          <table className="w-full min-w-[1600px] text-sm">
            <thead className="bg-[#0b1324] sticky top-0"><tr>{['Failure Mode', 'Cause', 'Effect', 'Severity (S)', 'Occurrence (O)', 'Detection (D)', 'RPN', 'Action Plan', 'Band', 'Criticality', 'Del'].map(h => <th key={h} className="p-3 text-left font-semibold">{h}</th>)}</tr></thead>
            <tbody>
              {rows.map(row => {
                const rpn = calcRPN(row.s, row.o, row.d);
                const band = bandOf(rpn, bands);
                const isRowCritical = isCritical(row.s);
                return (
                  <tr key={row.id} className="border-t border-brand-border hover:bg-brand-panel2/50">
                    <td className={`p-2 align-top ${isRowCritical ? 'critical-glow rounded-lg' : ''}`}>
                      <Textarea disabled={!canEdit} value={row.mode} onChange={e => updateRow(row.id, 'mode', e.target.value)} rows={2} className={`${isRowCritical ? 'bg-transparent text-white focus:ring-red-500 placeholder:text-red-200/70 border-red-500/30' : ''}`} />
                    </td>
                    <td className="p-2 align-top"><Textarea disabled={!canEdit} value={row.cause} onChange={e => updateRow(row.id, 'cause', e.target.value)} rows={2} /></td>
                    <td className="p-2 align-top"><Textarea disabled={!canEdit} value={row.effect} onChange={e => updateRow(row.id, 'effect', e.target.value)} rows={2} /></td>
                    {(['s', 'o', 'd']).map(field => (<td key={field} className="p-2 align-top min-w-[120px]" title={getDescriptionFromScale(scales[field], row[field])}><Select disabled={!canEdit} value={row[field] ?? ''} onChange={e => updateRow(row.id, field, e.target.value)}><option value=""></option>{[...Array(10)].map((_, i) => <option key={i + 1} value={i + 1}>{i + 1}</option>)}</Select></td>))}
                    <td className="p-2 align-top font-bold text-lg text-center">{rpn}</td>
                    <td className="p-2 align-top min-w-[240px]"><Textarea disabled={!canEdit} value={row.action} onChange={e => updateRow(row.id, 'action', e.target.value)} rows={2} /></td>
                    <td className="p-2 align-top text-center">{band && <span className={`font-bold py-1 px-3 rounded-full text-xs ${getBandClass(band)}`}>{band}</span>}</td>
                    <td className="p-2 align-top text-center">{isRowCritical && <span className="font-bold text-xs py-1 px-2 rounded-md bg-red-400 text-red-900">⚠ Critical</span>}</td>
                    <td className="p-2 align-top text-center">{canEdit && <Button onClick={() => deleteRow(row.id)} className="w-10 h-10 p-0 flex items-center justify-center text-lg">✕</Button>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="text-brand-muted text-xs mt-3">Bands: Low ≤ {bands.low} • Moderate ≤ {bands.moderate} • High ≤ {bands.high} • Extreme > {bands.high}. Critical if S ≥ 8.</div>
      </Card>
      <Card>
        <h2 className="text-lg font-bold mb-2">Error Log</h2>
        <div className="overflow-x-auto rounded-lg border border-brand-border">
          <table className="w-full text-sm">
            <thead className="bg-[#0b1324]"><tr><th className="p-3 text-left font-semibold min-w-[170px]">Time</th><th className="p-3 text-left font-semibold">Row #</th><th className="p-3 text-left font-semibold min-w-[260px]">Error Note</th><th className="p-3 text-left font-semibold">Del</th></tr></thead>
            <tbody>
              {errors.length > 0 ? errors.map(error => { const rowIndex = rows.findIndex(r => r.id === error.rowId); return (<tr key={error.id} className="border-t border-brand-border hover:bg-brand-panel2/50"><td className="p-3">{error.time}</td><td className="p-3">{rowIndex !== -1 ? rowIndex + 1 : 'N/A'}</td><td className="p-3">{error.note}</td><td className="p-3">{canEdit && <Button onClick={() => deleteError(error.id)} className="w-8 h-8 p-0 flex items-center justify-center text-base">✕</Button>}</td></tr>); }) : (<tr><td colSpan={4} className="p-3 text-center text-brand-muted">No errors logged</td></tr>)}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

const UsersView = ({ users, setUsers, setCurrentUser }) => {
  const fileInputRef = useRef(null);
  const updateUser = (index, field, value) => { const newUsers = [...users]; newUsers[index] = { ...newUsers[index], [field]: value }; setUsers(newUsers); };
  const addUser = () => setUsers([...users, { username: `user${users.length + 1}`, password: '0000', role: Role.Viewer }]);
  const deleteUser = (index) => setUsers(users.filter((_, i) => i !== index));
  const exportUsers = () => { const blob = new Blob([JSON.stringify(users, null, 2)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'rpn-users.json'; a.click(); URL.revokeObjectURL(a.href); };
  const handleImport = (event) => {
    const file = event.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try { const result = JSON.parse(e.target?.result); if (Array.isArray(result)) { setUsers(result); setCurrentUser(null); alert('Users imported successfully. Please log in again.'); } else { throw new Error('Invalid format'); } } catch (err) { alert('Invalid or corrupted users.json file.'); }
    };
    reader.readAsText(file); if (fileInputRef.current) fileInputRef.current.value = "";
  };
  return (
    <Card>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
        <h2 className="text-xl font-bold">Users & Roles</h2>
        <div className="flex flex-wrap gap-2"><Button onClick={addUser}>+ Add User</Button><Button variant="ghost" onClick={exportUsers}>Export</Button><Button variant="ghost" onClick={() => fileInputRef.current?.click()}>Import</Button><input type="file" accept="application/json" ref={fileInputRef} onChange={handleImport} className="hidden" /></div>
      </div>
      <div className="overflow-x-auto rounded-lg border border-brand-border">
        <table className="w-full text-sm">
          <thead className="bg-[#0b1324]"><tr><th className="p-3 text-left font-semibold min-w-[140px]">Username</th><th className="p-3 text-left font-semibold min-w-[140px]">Role</th><th className="p-3 text-left font-semibold min-w-[140px]">Password</th><th className="p-3 text-left font-semibold">Del</th></tr></thead>
          <tbody>
            {users.map((user, index) => (<tr key={index} className="border-t border-brand-border hover:bg-brand-panel2/50"><td className="p-2"><Input value={user.username} onChange={e => updateUser(index, 'username', e.target.value)} /></td><td className="p-2"><Select value={user.role} onChange={e => updateUser(index, 'role', e.target.value)}>{Object.values(Role).map(r => <option key={r} value={r}>{r}</option>)}</Select></td><td className="p-2"><Input type="password" value={user.password || ''} autoComplete="new-password" placeholder="Set password" onChange={e => updateUser(index, 'password', e.target.value)} /></td><td className="p-2"><Button onClick={() => deleteUser(index)} className="w-10 h-10 p-0 flex items-center justify-center text-lg">✕</Button></td></tr>))}
          </tbody>
        </table>
      </div>
      <div className="text-brand-muted text-xs mt-3">Roles: <b>admin</b> (full), <b>editor</b> (RPN & Errors & Action Plan), <b>viewer</b> (read-only). Stored locally per device; share via Export/Import.</div>
    </Card>
  );
};

const ScaleView = ({ title, data, canEdit, onAdd, onReset, onUpdate, onDelete }) => (
  <Card>
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
      <h2 className="text-xl font-bold">{title}</h2>
      {canEdit && <div className="flex flex-wrap gap-2"><Button onClick={onAdd}>+ Add Row</Button><Button variant="ghost" onClick={onReset}>Reset</Button></div>}
    </div>
    <div className="overflow-x-auto rounded-lg border border-brand-border">
      <table className="w-full text-sm">
        <thead className="bg-[#0b1324]"><tr><th className="p-3 text-left font-semibold w-24">Value</th><th className="p-3 text-left font-semibold">Description</th>{canEdit && <th className="p-3 text-left font-semibold w-20">Del</th>}</tr></thead>
        <tbody>
          {data.map(([value, description], index) => (<tr key={index} className="border-t border-brand-border hover:bg-brand-panel2/50"><td className="p-2">{canEdit ? <Input type="number" value={value} onChange={e => onUpdate(index, parseInt(e.target.value) || 0, description)} /> : <b className="pl-3">{value}</b>}</td><td className="p-2"><Textarea value={description} onChange={e => onUpdate(index, value, e.target.value)} disabled={!canEdit} rows={1} className="resize-none"/></td>{canEdit && <td className="p-2"><Button onClick={() => onDelete(index)} className="w-10 h-10 p-0 flex items-center justify-center text-lg">✕</Button></td>}</tr>))}
        </tbody>
      </table>
    </div>
  </Card>
);

const BandsView = ({ thresholds, setThresholds, canEdit }) => {
  const handleThresholdChange = (key, value) => { const numericValue = parseInt(value, 10); if (value === '' || !isNaN(numericValue)) { setThresholds(prev => ({ ...prev, [key]: value === '' ? 0 : numericValue })); } };
  const handleReset = () => { if (confirm('Are you sure you want to reset the band thresholds to their default values?')) { setThresholds(DEFAULT_BANDS); } };
  return (
    <Card>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
        <h2 className="text-xl font-bold">Edit RPN Band Thresholds</h2>
        {canEdit && <Button variant="ghost" onClick={handleReset}>Reset to Default</Button>}
      </div>
      <div className="space-y-4 max-w-md">
        <p className="text-brand-muted">Set the upper limit for each RPN band. For example, the "Low" value is the highest RPN that is still considered low.</p>
        <div className="flex items-center gap-4"><label htmlFor="low" className="w-28 font-semibold">Low ≤</label><Input id="low" type="number" value={thresholds.low} onChange={e => handleThresholdChange('low', e.target.value)} disabled={!canEdit}/></div>
        <div className="flex items-center gap-4"><label htmlFor="moderate" className="w-28 font-semibold">Moderate ≤</label><Input id="moderate" type="number" value={thresholds.moderate} onChange={e => handleThresholdChange('moderate', e.target.value)} disabled={!canEdit}/></div>
        <div className="flex items-center gap-4"><label htmlFor="high" className="w-28 font-semibold">High ≤</label><Input id="high" type="number" value={thresholds.high} onChange={e => handleThresholdChange('high', e.target.value)} disabled={!canEdit}/></div>
        <div className="pl-32"><p className="text-brand-muted text-sm">Anything above {thresholds.high} is considered 'Extreme'.</p></div>
      </div>
    </Card>
  );
};

// --- App Component ---
const App = () => {
  const [rows, setRows] = useLocalStorage('rpn_rows_all', [INITIAL_ROW]);
  const [errors, setErrors] = useLocalStorage('rpn_errors_all', []);
  const [users, setUsers] = useLocalStorage('rpn_users_all', DEFAULT_USERS);
  const [currentUser, setCurrentUser] = useLocalStorage('rpn_me', null);
  const [scaleS, setScaleS] = useLocalStorage('rpn_scale_s_all', DEFAULT_SCALE_S);
  const [scaleO, setScaleO] = useLocalStorage('rpn_scale_o_all', DEFAULT_SCALE_O);
  const [scaleD, setScaleD] = useLocalStorage('rpn_scale_d_all', DEFAULT_SCALE_D);
  const [bands, setBands] = useLocalStorage('rpn_bands', DEFAULT_BANDS);
  const [currentView, setCurrentView] = useState(View.Main);
  const [isLoginOpen, setLoginOpen] = useState(false);
  const [isErrorModalOpen, setErrorModalOpen] = useState(false);
  
  const canEdit = currentUser?.role === Role.Admin || currentUser?.role === Role.Editor;
  const isAdmin = currentUser?.role === Role.Admin;
  const handleLogin = (username, pass) => { const u = username.trim(); const p = pass.trim(); const user = users.find(user => u === user.username && p === user.password); if (user) { setCurrentUser({ username: user.username, role: user.role }); return true; } return false; };
  const handleLogout = () => { setCurrentUser(null); setCurrentView(View.Main); };
  const addRow = useCallback(() => { if (!canEdit) return; setRows(prev => [...prev, { id: genId(), mode: '', cause: '', effect: '', s: null, o: null, d: null, action: '' }]); }, [canEdit, setRows]);
  const updateRow = useCallback((id, field, value) => { setRows(rows => rows.map(row => { if (row.id !== id) return row; const isNumField = field === 's' || field === 'o' || field === 'd'; const newValue = isNumField ? (String(value) === '' ? null : Number(value) || null) : value; return { ...row, [field]: newValue }; })); }, [setRows]);
  const deleteRow = useCallback((id) => { if (!canEdit) return; if (confirm('Are you sure you want to delete this row?')) setRows(rows => rows.filter(row => row.id !== id)); }, [canEdit, setRows]);
  const addError = useCallback((rowId, note) => { if (!canEdit) return; setErrors(errors => [...errors, { id: genId(), time: new Date().toLocaleString(), rowId, note }]); }, [canEdit, setErrors]);
  const deleteError = useCallback((id) => { if (!canEdit) return; setErrors(errors => errors.filter(e => e.id !== id)); }, [canEdit, setErrors]);
  const createScaleUpdater = useCallback((setScale) => (index, value, description) => { setScale(prev => { const newScale = [...prev]; newScale[index] = [value, description]; newScale.sort((a, b) => a[0] - b[0]); return newScale; }); }, []);
  const createScaleItemDeleter = useCallback((setScale) => (index) => setScale(prev => prev.filter((_, i) => i !== index)), []);
  const updateScaleS = createScaleUpdater(setScaleS); const updateScaleO = createScaleUpdater(setScaleO); const updateScaleD = createScaleUpdater(setScaleD);
  const deleteScaleItemS = createScaleItemDeleter(setScaleS); const deleteScaleItemO = createScaleItemDeleter(setScaleO); const deleteScaleItemD = createScaleItemDeleter(setScaleD);
  const renderView = () => {
    switch (currentView) {
      case View.Users: return <UsersView users={users} setUsers={setUsers} setCurrentUser={setCurrentUser} />;
      case View.ScaleS: return <ScaleView title="Severity (S) — Editable Scale" data={scaleS} canEdit={isAdmin} onAdd={() => setScaleS([...scaleS, [scaleS.length + 1, 'New severity']])} onReset={() => setScaleS(DEFAULT_SCALE_S)} onUpdate={updateScaleS} onDelete={deleteScaleItemS} />;
      case View.ScaleO: return <ScaleView title="Occurrence (O) — Editable Scale" data={scaleO} canEdit={isAdmin} onAdd={() => setScaleO([...scaleO, [scaleO.length + 1, 'New occurrence']])} onReset={() => setScaleO(DEFAULT_SCALE_O)} onUpdate={updateScaleO} onDelete={deleteScaleItemO} />;
      case View.ScaleD: return <ScaleView title="Detection (D) — Editable Scale" data={scaleD} canEdit={isAdmin} onAdd={() => setScaleD([...scaleD, [scaleD.length + 1, 'New detection']])} onReset={() => setScaleD(DEFAULT_SCALE_D)} onUpdate={updateScaleD} onDelete={deleteScaleItemD} />;
      case View.Bands: return <BandsView thresholds={bands} setThresholds={setBands} canEdit={isAdmin} />;
      default: return <MainView rows={rows} errors={errors} currentUser={currentUser} bands={bands} scales={{ s: scaleS, o: scaleO, d: scaleD }} updateRow={updateRow} deleteRow={deleteRow} deleteError={deleteError} setView={setCurrentView} />;
    }
  };
  return (
    <div className="max-w-7xl mx-auto p-2 sm:p-4 md:p-6">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold">KAUH Radiology FMEA — Simple RPN Tool</h1>
          <p className="text-brand-muted text-sm">{currentUser ? `Signed in as ${currentUser.username} — role: ${currentUser.role}` : 'Not signed in (viewer)'}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {currentView !== View.Main && <Button variant="ghost" onClick={() => setCurrentView(View.Main)}>← Back</Button>}
          {canEdit && <Button variant="primary" onClick={addRow}>+ Add Row</Button>}
          {canEdit && <Button variant="ghost" onClick={() => setErrorModalOpen(true)}>+ Add Error</Button>}
          {isAdmin && <Button variant="ghost" onClick={() => setCurrentView(View.Users)}>Users</Button>}
          {currentUser ? <Button variant="ghost" onClick={handleLogout}>Logout</Button> : <Button variant="ghost" onClick={() => setLoginOpen(true)}>Login</Button>}
        </div>
      </header>
      <main>{renderView()}</main>
      <LoginModal isOpen={isLoginOpen} onClose={() => setLoginOpen(false)} onLogin={handleLogin} />
      <AddErrorModal isOpen={isErrorModalOpen} onClose={() => setErrorModalOpen(false)} onSave={addError} rows={rows} />
    </div>
  );
};

// --- Mount the App ---
const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}
const root = ReactDOM.createRoot(rootElement);
root.render(
  <StrictMode>
    <App />
  </StrictMode>
);