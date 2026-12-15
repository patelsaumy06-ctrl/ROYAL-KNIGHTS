import { G, css } from '../styles/theme';

export default function StatCard({ label, value, delta, deltaColor, accent, icon }) {
  return <div style={css.card({padding: '16px', minWidth: 0})}>
    <div style={{...css.flex(8, 'center', 'space-between'), color: G.t2, fontSize: 14, fontWeight: 600}}>
      {label}<span aria-hidden style={{color: accent, flexShrink: 0}}>{icon}</span>
    </div>
    <div style={{fontSize: 28, fontVariantNumeric: 'tabular-nums', fontWeight: 700, color: G.t1, marginTop: 6}}>{value}</div>
    {delta && <div style={{fontSize: 13, color: deltaColor || G.t3}}>{delta}</div>}
  </div>;
}
