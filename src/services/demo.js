// In-memory per tab. No guest credentials, cloud documents or persistent records.
export const DEMO_EMAIL = 'preview@needlink.invalid';
const subscribers = new Set();
let snapshot = null;

function sampleData(type) {
  const first = { 'Relief NGO': 'Food', 'Health NGO': 'Medical', 'Disaster Relief': 'Shelter' }[type];
  const rows = [
    [first, 'Mehsana', 'urgent', 4, 1, 23.588, 72.369],
    ['Water', 'Visnagar', 'medium', 2, 0, 23.7, 72.55],
    [first, 'Mehsana', 'medium', 3, 1, 23.59, 72.38],
    ['Education', 'Patan', 'low', 2, 0, 23.85, 72.126],
    ['Water', 'Mehsana', 'urgent', 2, 2, 23.58, 72.37],
    ['Food', 'Patan', 'low', 1, 1, 23.85, 72.12],
  ];
  const needs = rows.map(([category, location, priority, volunteers, assigned, lat, lng], i) => ({
    id: 'sample-' + i, category, location, region: location, priority, volunteers, assigned, lat, lng,
    status: volunteers === assigned ? 'resolved' : 'open',
    deadline: new Date(Date.now() + (i + 1) * 86400000).toISOString().slice(0, 10),
    timestamp: new Date(Date.now() - i * 3600000).toISOString(),
  }));
  const volunteers = ['Asha Shah', 'Dev Patel', 'Mira Joshi', 'Aarav Rao', 'Isha Desai'].map((name, i) => ({
    id: 'member-' + i, name, skill: needs[i].category, region: needs[i].region,
    initials: name.split(' ').map(word => word[0]).join(''), color: '#2563eb',
    available: i !== 0 && i !== 2, assignedTaskId: i === 0 || i === 2 ? needs[i].id : null,
    tasks: 5 - i, points: (5 - i) * 10, lat: needs[i].lat, lng: needs[i].lng, rating: 4.5,
  }));
  return { needs, volunteers, uploads: [], notifications: [
    { id: 'intro', type: 'info', title: 'Welcome to the demo', body: 'Try assigning a volunteer or adding a sample request. Changes reset when you refresh or exit.', read: true },
  ] };
}

export function demoAccount(type = 'Relief NGO') {
  snapshot = null;
  demo.update(sampleData(type));
  return { name: 'Demo workspace', email: DEMO_EMAIL, type, demo: true };
}

export const demo = {
  read: () => snapshot,
  subscribe(listener) {
    subscribers.add(listener);
    return () => subscribers.delete(listener);
  },
  update(changes) {
    const next = { ...snapshot, ...changes };
    const open = next.needs.filter(n => n.status !== 'resolved');
    next.stats = {
      totalNeeds: open.length, volunteers: next.volunteers.length,
      resolved: next.needs.length - open.length, urgent: open.filter(n => n.priority === 'urgent').length,
    };
    snapshot = next;
    subscribers.forEach(listener => listener());
  },
  close() {
    snapshot = null;
    subscribers.forEach(listener => listener());
  },
};
