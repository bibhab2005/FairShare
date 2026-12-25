import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../features/auth/context/AuthContext';
import Navbar from '../core/components/Navbar';
import { formatPaise } from '../core/utils/formatCurrency';
import {
  Plus, Trash2, Users, Receipt, Wallet, ArrowRight, Copy, Check, RotateCcw, Calculator
} from 'lucide-react';
import toast from 'react-hot-toast';

const toPaise = (val) => {
  const num = parseFloat(val);
  if (Number.isNaN(num) || num < 0) return 0;
  return Math.round(num * 100);
};

const paiseToInput = (paise) => {
  if (!paise) return '';
  return (paise / 100).toFixed(2).replace(/\.00$/, '');
};

const simplifyQuickDebts = (balances) => {
  const creditors = [];
  const debtors = [];

  for (const [id, amount] of Object.entries(balances)) {
    if (amount > 0) creditors.push({ id, amount });
    else if (amount < 0) debtors.push({ id, amount: -amount });
  }

  creditors.sort((a, b) => b.amount - a.amount);
  debtors.sort((a, b) => b.amount - a.amount);

  const transactions = [];
  let ci = 0;
  let di = 0;

  while (ci < creditors.length && di < debtors.length) {
    const creditor = creditors[ci];
    const debtor = debtors[di];
    const amountPaise = Math.min(creditor.amount, debtor.amount);

    transactions.push({ from: debtor.id, to: creditor.id, amountPaise });

    creditor.amount -= amountPaise;
    debtor.amount -= amountPaise;
    if (creditor.amount === 0) ci++;
    if (debtor.amount === 0) di++;
  }

  return transactions;
};

let nextId = 10;
const uid = (prefix) => `${prefix}-${++nextId}`;

export default function QuickSplit() {
  const { user } = useAuth();
  const defaultSelfName = user?.name?.split(' ')[0] || 'You';

  const [title, setTitle] = useState('');
  const [mode, setMode] = useState('items'); // 'items' | 'direct'
  const [people, setPeople] = useState([
    { id: 'p-1', name: defaultSelfName, directShare: '', paid: '' },
    { id: 'p-2', name: 'Friend 1', directShare: '', paid: '' },
    { id: 'p-3', name: 'Friend 2', directShare: '', paid: '' },
  ]);
  const [items, setItems] = useState([
    { id: 'i-1', name: '', amount: '', sharedBy: ['p-1', 'p-2', 'p-3'] },
  ]);
  const [extraCharges, setExtraCharges] = useState('');
  const [copied, setCopied] = useState(false);

  const addPerson = () => {
    const newId = uid('p');
    setPeople((prev) => [...prev, { id: newId, name: `Friend ${prev.length}`, directShare: '', paid: '' }]);
    setItems((prev) =>
      prev.map((item) =>
        item.sharedBy.length === people.length
          ? { ...item, sharedBy: [...item.sharedBy, newId] }
          : item
      )
    );
  };

  const removePerson = (personId) => {
    if (people.length <= 2) {
      toast.error('At least 2 people are required to split a bill.');
      return;
    }
    setPeople((prev) => prev.filter((p) => p.id !== personId));
    setItems((prev) =>
      prev.map((item) => ({
        ...item,
        sharedBy: item.sharedBy.filter((id) => id !== personId),
      }))
    );
  };

  const updatePerson = (personId, field, value) => {
    setPeople((prev) => prev.map((p) => (p.id === personId ? { ...p, [field]: value } : p)));
  };

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      { id: uid('i'), name: '', amount: '', sharedBy: people.map((p) => p.id) },
    ]);
  };

  const removeItem = (itemId) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((i) => i.id !== itemId));
  };

  const updateItem = (itemId, field, value) => {
    setItems((prev) => prev.map((i) => (i.id === itemId ? { ...i, [field]: value } : i)));
  };

  const toggleItemPerson = (itemId, personId) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item;
        const exists = item.sharedBy.includes(personId);
        return {
          ...item,
          sharedBy: exists
            ? item.sharedBy.filter((id) => id !== personId)
            : [...item.sharedBy, personId],
        };
      })
    );
  };

  const selectAllForItem = (itemId) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === itemId ? { ...item, sharedBy: people.map((p) => p.id) } : item
      )
    );
  };

  const handleReset = () => {
    setTitle('');
    setPeople([
      { id: 'p-1', name: defaultSelfName, directShare: '', paid: '' },
      { id: 'p-2', name: 'Friend 1', directShare: '', paid: '' },
      { id: 'p-3', name: 'Friend 2', directShare: '', paid: '' },
    ]);
    setItems([{ id: 'i-1', name: '', amount: '', sharedBy: ['p-1', 'p-2', 'p-3'] }]);
    setExtraCharges('');
  };

  const calculation = useMemo(() => {
    const shareMap = {};
    people.forEach((p) => {
      shareMap[p.id] = 0;
    });

    if (mode === 'items') {
      for (const item of items) {
        const amt = toPaise(item.amount);
        const count = item.sharedBy.length;
        if (amt > 0 && count > 0) {
          const base = Math.floor(amt / count);
          const rem = amt % count;
          item.sharedBy.forEach((pid, idx) => {
            if (shareMap[pid] !== undefined) {
              shareMap[pid] += base + (idx < rem ? 1 : 0);
            }
          });
        }
      }
    } else {
      for (const p of people) {
        shareMap[p.id] = toPaise(p.directShare);
      }
    }

    const subtotalPaise = Object.values(shareMap).reduce((sum, v) => sum + v, 0);
    const extraPaise = toPaise(extraCharges);

    if (extraPaise > 0 && people.length > 0) {
      if (subtotalPaise > 0) {
        let allocated = 0;
        const activeIds = people.filter((p) => shareMap[p.id] > 0).map((p) => p.id);
        const targetIds = activeIds.length > 0 ? activeIds : people.map((p) => p.id);
        const baseTotal = activeIds.length > 0 ? subtotalPaise : targetIds.length;

        targetIds.forEach((pid) => {
          const weight = activeIds.length > 0 ? shareMap[pid] : 1;
          const part = Math.floor((extraPaise * weight) / baseTotal);
          shareMap[pid] += part;
          allocated += part;
        });

        let rem = extraPaise - allocated;
        for (let i = 0; rem > 0; i = (i + 1) % targetIds.length) {
          shareMap[targetIds[i]] += 1;
          rem--;
        }
      } else {
        const base = Math.floor(extraPaise / people.length);
        const rem = extraPaise % people.length;
        people.forEach((p, idx) => {
          shareMap[p.id] += base + (idx < rem ? 1 : 0);
        });
      }
    }

    const totalBillPaise = Object.values(shareMap).reduce((sum, v) => sum + v, 0);
    const paidMap = {};
    let totalPaidPaise = 0;

    people.forEach((p) => {
      const paid = toPaise(p.paid);
      paidMap[p.id] = paid;
      totalPaidPaise += paid;
    });

    const remainingPaise = totalBillPaise - totalPaidPaise;
    const isBalanced = totalBillPaise > 0 && remainingPaise === 0;

    const netMap = {};
    people.forEach((p) => {
      netMap[p.id] = paidMap[p.id] - shareMap[p.id];
    });

    const settlements = isBalanced ? simplifyQuickDebts(netMap) : [];
    const nameById = Object.fromEntries(people.map((p) => [p.id, p.name.trim() || 'Unnamed']));

    return {
      shareMap,
      paidMap,
      netMap,
      totalBillPaise,
      totalPaidPaise,
      remainingPaise,
      isBalanced,
      settlements,
      nameById,
    };
  }, [people, items, mode, extraCharges]);

  const fillRemainingFor = (personId) => {
    if (calculation.remainingPaise <= 0) return;
    const currentPaid = calculation.paidMap[personId] || 0;
    updatePerson(personId, 'paid', paiseToInput(currentPaid + calculation.remainingPaise));
  };

  const handleCopySummary = async () => {
    const heading = title.trim() ? `${title.trim()} — Quick Split` : 'FairShare Quick Split';
    const lines = [
      heading,
      `Total Bill: ${formatPaise(calculation.totalBillPaise)}`,
      '',
      'Shares & Payments:',
      ...people.map((p) => {
        const name = calculation.nameById[p.id];
        const share = formatPaise(calculation.shareMap[p.id]);
        const paid = formatPaise(calculation.paidMap[p.id]);
        return `• ${name}: Ate ${share} | Paid ${paid}`;
      }),
      '',
      'Settlements:',
      ...(calculation.settlements.length > 0
        ? calculation.settlements.map(
            (s) =>
              `• ${calculation.nameById[s.from]} pays ${calculation.nameById[s.to]} ${formatPaise(s.amountPaise)}`
          )
        : ['• Everyone is already settled!']),
    ];

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      toast.success('Split summary copied!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Could not copy to clipboard');
    }
  };

  return (
    <div className="min-h-screen font-sans relative">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-semibold mb-2">
              <Calculator size={14} />
              No group or signup needed
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              Quick Bill Split
            </h1>
            <p className="text-slate-600 mt-1">
              Split restaurant bills, mixed cash/UPI payments, and different orders instantly.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/80 border border-slate-200 text-slate-600 hover:text-slate-900 text-sm font-medium transition-colors"
            >
              <RotateCcw size={15} />
              Reset
            </button>
            <Link
              to={user ? '/dashboard' : '/'}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition-colors"
            >
              {user ? 'Dashboard' : 'Home'}
            </Link>
          </div>
        </div>

        <div className="space-y-6">
          {/* Step 1: People */}
          <section className="bg-white/85 backdrop-blur-xl rounded-3xl p-5 sm:p-6 border border-white shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <Users size={18} />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">1. People ({people.length})</h2>
                  <p className="text-xs text-slate-500">Add everyone at the table — no FairShare account required</p>
                </div>
              </div>
              <button
                type="button"
                onClick={addPerson}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-sm font-semibold transition-colors"
              >
                <Plus size={16} />
                Add Person
              </button>
            </div>

            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Optional bill title (e.g. Friday Dinner)"
              className="w-full mb-4 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              {people.map((person) => (
                <div
                  key={person.id}
                  className="flex items-center gap-2 bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2"
                >
                  <input
                    type="text"
                    value={person.name}
                    onChange={(e) => updatePerson(person.id, 'name', e.target.value)}
                    placeholder="Name"
                    className="flex-1 min-w-0 bg-transparent text-sm font-medium text-slate-800 focus:outline-none"
                  />
                  {people.length > 2 && (
                    <button
                      type="button"
                      onClick={() => removePerson(person.id)}
                      className="text-slate-400 hover:text-red-500 transition-colors p-1"
                      aria-label={`Remove ${person.name}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Step 2: What Each Person Ate */}
          <section className="bg-white/85 backdrop-blur-xl rounded-3xl p-5 sm:p-6 border border-white shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-teal-100 text-teal-600 flex items-center justify-center">
                  <Receipt size={18} />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">2. Who Ate What</h2>
                  <p className="text-xs text-slate-500">Split by individual dishes or enter each person's total directly</p>
                </div>
              </div>

              <div className="inline-flex rounded-full bg-slate-100 p-1 self-start">
                <button
                  type="button"
                  onClick={() => setMode('items')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                    mode === 'items' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
                  }`}
                >
                  By Item
                </button>
                <button
                  type="button"
                  onClick={() => setMode('direct')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                    mode === 'direct' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
                  }`}
                >
                  By Person
                </button>
              </div>
            </div>

            {mode === 'items' ? (
              <div className="space-y-3">
                {items.map((item, idx) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-2xl bg-slate-50/90 border border-slate-200/80 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) => updateItem(item.id, 'name', e.target.value)}
                        placeholder={`Item ${idx + 1} (e.g. Pizza, Drinks)`}
                        className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                      />
                      <div className="flex items-center gap-2">
                        <div className="relative flex-1 sm:w-36">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">₹</span>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={item.amount}
                            onChange={(e) => updateItem(item.id, 'amount', e.target.value)}
                            placeholder="0.00"
                            className="w-full pl-7 pr-3 py-2 rounded-xl bg-white border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                          />
                        </div>
                        {items.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                            aria-label="Remove item"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs text-slate-500 mr-1">Shared by:</span>
                      {people.map((person) => {
                        const selected = item.sharedBy.includes(person.id);
                        return (
                          <button
                            key={person.id}
                            type="button"
                            onClick={() => toggleItemPerson(item.id, person.id)}
                            className={`px-2.5 py-1 rounded-full text-xs font-medium transition-all ${
                              selected
                                ? 'bg-emerald-500 text-white shadow-sm'
                                : 'bg-white border border-slate-200 text-slate-600 hover:border-emerald-300'
                            }`}
                          >
                            {person.name.trim() || 'Unnamed'}
                          </button>
                        );
                      })}
                      {item.sharedBy.length < people.length && (
                        <button
                          type="button"
                          onClick={() => selectAllForItem(item.id)}
                          className="text-xs text-emerald-600 font-medium ml-1 hover:underline"
                        >
                          All
                        </button>
                      )}
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={addItem}
                  className="w-full py-2.5 rounded-2xl border border-dashed border-emerald-300 text-emerald-700 hover:bg-emerald-50/70 text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Plus size={16} />
                  Add Another Item
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {people.map((person) => (
                  <div
                    key={person.id}
                    className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80"
                  >
                    <span className="text-sm font-medium text-slate-800 truncate">
                      {person.name.trim() || 'Unnamed'}
                    </span>
                    <div className="relative w-32 shrink-0">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">₹</span>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={person.directShare}
                        onChange={(e) => updatePerson(person.id, 'directShare', e.target.value)}
                        placeholder="0.00"
                        className="w-full pl-7 pr-3 py-1.5 rounded-xl bg-white border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                <label className="text-xs font-medium text-slate-600">
                  Tax / Tip / Service Charge (split proportionally):
                </label>
                <div className="relative w-28 shrink-0">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs">₹</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={extraCharges}
                    onChange={(e) => setExtraCharges(e.target.value)}
                    placeholder="0"
                    className="w-full pl-6 pr-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                  />
                </div>
              </div>
              <div className="text-sm font-semibold text-slate-900">
                Total Bill: <span className="text-emerald-600">{formatPaise(calculation.totalBillPaise)}</span>
              </div>
            </div>
          </section>

          {/* Step 3: Who Paid How Much */}
          <section className="bg-white/85 backdrop-blur-xl rounded-3xl p-5 sm:p-6 border border-white shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center">
                  <Wallet size={18} />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">3. Who Paid?</h2>
                  <p className="text-xs text-slate-500">
                    Enter cash / UPI amounts paid by each person (supports multiple payers)
                  </p>
                </div>
              </div>

              <div className="text-xs font-semibold px-3 py-1.5 rounded-full bg-slate-100 text-slate-700 self-start sm:self-auto">
                Paid {formatPaise(calculation.totalPaidPaise)} / {formatPaise(calculation.totalBillPaise)}
              </div>
            </div>

            <div className="space-y-2.5">
              {people.map((person) => (
                <div
                  key={person.id}
                  className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-800 truncate">
                      {person.name.trim() || 'Unnamed'}
                    </p>
                    <p className="text-xs text-slate-500">
                      Share: {formatPaise(calculation.shareMap[person.id])}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 ml-auto">
                    {calculation.remainingPaise > 0 && (
                      <button
                        type="button"
                        onClick={() => fillRemainingFor(person.id)}
                        className="px-2.5 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold whitespace-nowrap transition-colors"
                      >
                        + Fill {formatPaise(calculation.remainingPaise)}
                      </button>
                    )}
                    <div className="relative w-28 sm:w-32 shrink-0">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">₹</span>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={person.paid}
                        onChange={(e) => updatePerson(person.id, 'paid', e.target.value)}
                        placeholder="0.00"
                        className="w-full pl-7 pr-3 py-1.5 rounded-xl bg-white border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {calculation.totalBillPaise > 0 && calculation.remainingPaise !== 0 && (
              <p className="mt-3 text-xs font-medium text-amber-600">
                {calculation.remainingPaise > 0
                  ? `${formatPaise(calculation.remainingPaise)} remaining to be assigned to payers.`
                  : `Total paid exceeds the bill by ${formatPaise(Math.abs(calculation.remainingPaise))}.`}
              </p>
            )}
          </section>

          {/* Step 4: Who Owes Whom */}
          <section className="bg-white/90 backdrop-blur-xl rounded-3xl p-5 sm:p-6 border border-emerald-100 shadow-sm">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h2 className="text-lg font-semibold text-slate-900">4. Who Owes Whom</h2>
              {calculation.isBalanced && (
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold transition-colors"
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  {copied ? 'Copied' : 'Copy Summary'}
                </button>
              )}
            </div>

            {!calculation.isBalanced ? (
              <p className="text-sm text-slate-500 py-4 text-center">
                Enter the bill items (or shares) and match total payments to see the exact settlements.
              </p>
            ) : calculation.settlements.length === 0 ? (
              <p className="text-sm text-emerald-700 font-medium py-4 text-center">
                Everyone paid their exact share — nobody owes anything!
              </p>
            ) : (
              <div className="space-y-2.5">
                {calculation.settlements.map((s, idx) => (
                  <div
                    key={`${s.from}-${s.to}-${idx}`}
                    className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-100"
                  >
                    <div className="flex items-center gap-2 text-sm font-medium text-slate-800 flex-wrap">
                      <span className="font-semibold text-slate-900">{calculation.nameById[s.from]}</span>
                      <ArrowRight size={15} className="text-emerald-600 shrink-0" />
                      <span className="font-semibold text-slate-900">{calculation.nameById[s.to]}</span>
                    </div>
                    <span className="text-base font-bold text-emerald-700 shrink-0">
                      {formatPaise(s.amountPaise)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
