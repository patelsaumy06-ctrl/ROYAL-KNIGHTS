import { BarChart2, Users, CheckCircle2, AlertTriangle, MapPin, UploadCloud, Brain } from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { G, css } from '../styles/theme';
import StatCard from '../components/StatCard';
import BarChart from '../components/BarChart';
import Tag from '../components/Tag';
import { useMediaQuery } from '../hooks/useMediaQuery';
import EmergencyMode from '../components/EmergencyMode';
import './dashboard.css';

export default function Dashboard({
  onNav, emergency, setEmergency, onDeactivateEmergency, evaluateEmergency, riskScore,
  needsOverride: safeNeeds = [], volunteers = [], intelligence,
}) {
  const { isMobile } = useMediaQuery();
  const active = safeNeeds.filter(n => n.status !== 'resolved');
  const urgent = active.filter(n => n.priority === 'urgent');
  const resolved = safeNeeds.length - active.length;
  const available = volunteers.filter(v => v.available !== false).length;
  const top = [...volunteers].sort((a, b) => (b.tasks || 0) - (a.tasks || 0)).slice(0, 3);
  const prediction = active.length ? intelligence.predictions[0] : null;
  const efficiency = intelligence.impact.resourceDistributionEfficiencyPct;
  const distribution = [
    { name: 'Urgent', value: urgent.length, color: '#cd3535' },
    { name: 'Medium', value: active.filter(n => n.priority === 'medium').length, color: '#d98b14' },
    { name: 'Low', value: active.filter(n => n.priority === 'low').length, color: '#0b9775' },
  ];
  const other = active.length - distribution.reduce((sum, row) => sum + row.value, 0);
  if (other) distribution.push({ name: 'Unrated', value: other, color: G.t3 });
  const counts = new Map();
  for (const need of safeNeeds) {
    const label = need.category || 'Other';
    counts.set(label, (counts.get(label) || 0) + 1);
  }
  const categories = Array.from(counts, ([label, value]) => ({ label, value }));
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const gap = active.reduce((sum, n) => sum + Math.max(0, (n.volunteers || 0) - (n.assigned || 0)), 0);
  const allocation = [
    ['Available volunteers', available],
    ['Unfilled positions', gap],
    ['Open requests', active.length],
    ['Urgent requests', urgent.length],
  ];

  return (
    <div className="dashboard">
      <header className="dash-hero">
        <div>
          <h1>{greeting}</h1>
          <p>{urgent.length ? <><strong>{urgent.length} urgent {urgent.length === 1 ? 'request' : 'requests'}</strong> among {active.length} open.</> : 'No urgent requests.'} {available} volunteers available.</p>
        </div>
        <div className="dash-forecast">
          <h2><Brain size={18} /> Forecast</h2>
          {prediction ? <>
            <p>{prediction.predictedNeedType} · {prediction.region}</p>
            <p>Model confidence {prediction.confidenceScore}%</p>
          </> : <p>{intelligence.smartMode ? 'Waiting for open reports.' : 'Smart mode is off.'}</p>}
        </div>
        <div className="dash-actions">
          <button onClick={() => onNav('upload')}><UploadCloud size={17} />Upload data</button>
          <button onClick={() => onNav('volunteers')}><Users size={17} />Match volunteers</button>
        </div>
      </header>
      <EmergencyMode {...{ emergency, setEmergency, evaluateEmergency, onDeactivateEmergency, onNav, isMobile }} />

      <section className="dash-stats" aria-label="Request and volunteer counts" aria-live="polite">
        <StatCard label="Open needs" value={active.length} icon={<BarChart2 />} accent={G.blue} />
        <StatCard label="Volunteers" value={volunteers.length} icon={<Users />} accent={G.blue} />
        <StatCard label="Resolved" value={resolved} icon={<CheckCircle2 />} accent={G.greenDark} />
        <StatCard label="Urgent needs" value={urgent.length} icon={<AlertTriangle />} accent={urgent.length ? '#bc2929' : G.t3} />
      </section>
      <section className="dash-summary">
        <article>
          <h2>Response priorities</h2>
          <p>{urgent.length ? 'Review ' + urgent[0].category + ' in ' + urgent[0].location + ' first.' :
            active.length ? 'Review open requests and confirm volunteer coverage.' : 'Add a request to start tracking needs.'}</p>
        </article>
        <article>
          <h2>Distribution efficiency</h2>
          <strong>{safeNeeds.length && volunteers.length ? efficiency + '%' : '—'}</strong>
          <p>{safeNeeds.length && volunteers.length ? 'Estimate based on staffing, completions and risk.' : 'Requires requests and volunteers.'}</p>
        </article>
        <article>
          <h2>Crisis status</h2>
          <strong style={{ color: emergency ? '#b91c1c' : G.t1 }}>{emergency ? 'Emergency' : 'Monitoring'}</strong>
          <p>Risk score {riskScore}/100</p>
        </article>
      </section>
      <section className="dash-impact">
        <h2>Response overview</h2>
        <div className="dash-breakdown">
          <div className="dash-allocation">
            {allocation.map(([label, value]) => <div key={label}><strong>{value}</strong>{label}</div>)}
          </div>
          <div>
            <h3>Open needs by priority</h3>
            {active.length ? <div className="dash-pie">
              <div style={{ width: 130, height: 130 }}>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie data={distribution} dataKey="value" nameKey="name" innerRadius={38} outerRadius={58} isAnimationActive={false}>
                      {distribution.map(row => <Cell key={row.name} fill={row.color} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div>{distribution.map(row => <p key={row.name}><i style={{ background: row.color }} />{row.name} · {row.value}</p>)}</div>
            </div> : <p>No open requests.</p>}
          </div>
        </div>
      </section>
      <section className="dash-details">
        <article>
          <h2>Needs by category</h2>
          {categories.length ? <BarChart data={categories} height={isMobile ? 210 : 300} /> : <p>No reports yet.</p>}
        </article>
        <div>
          <article>
            <div className="dash-row"><h2>Urgent needs</h2><button style={css.btn('secondary',true)} onClick={()=>onNav('tasks')}>View tasks</button></div>
            {!urgent.length && <p>No urgent requests.</p>}
            {urgent.slice(0, 3).map(n => <div className="dash-row" key={n.id}>
              <div><b>{n.category}</b><p>{n.location} · {n.assigned || 0}/{n.volunteers || 0} assigned</p></div>
              <button style={css.btn('primary',true)} onClick={()=>onNav('volunteers',n.id)}>Match</button>
            </div>)}
          </article>
          <article>
            <div className="dash-row"><h2>Top volunteers</h2><button style={css.btn('secondary',true)} onClick={()=>onNav('volunteers')}>See all</button></div>
            {!top.length && <p>No volunteers added yet.</p>}
            {top.map(v => <div className="dash-row" key={v.id}><b>{v.name}</b><span>{v.tasks || 0} tasks</span></div>)}
          </article>
        </div>
      </section>
      {/* Full Needs Table */}
      <div style={css.card()}>
        <div style={{...css.flex(0,"center","space-between"),padding: isMobile ? "16px 14px 12px" : "20px 24px 16px",borderBottom:`1px solid ${G.border}`, flexWrap: "wrap", gap: 10}}>
          <div>
            <div style={{fontSize: isMobile ? 14 : 15,fontWeight:700,color:G.t1,letterSpacing:"-0.02em"}}>All Community Needs</div>
            <div style={{fontSize:12,color:G.t3,marginTop:2}}>{safeNeeds.length} records</div>
          </div>
          <div style={{display:"flex",gap:10, flexWrap: "wrap"}}>
            <button style={css.btn("secondary",true)} onClick={()=>onNav("tasks")} aria-label="Manage tasks">Manage Tasks</button>
            <button style={css.btn("primary",true)} onClick={()=>onNav("upload")} aria-label="Upload new data">+ Upload Data</button>
          </div>
        </div>
        <div style={{overflowX:"auto", WebkitOverflowScrolling: "touch"}}>
          <table style={{width:"100%",borderCollapse:"collapse", minWidth: isMobile ? 700 : "auto"}}>
            <thead>
              <tr style={{background:G.bg}}>
                {["Location","Category","Region","Priority","Progress","Status",""].map(h=>(
                  <th key={h} style={{padding: isMobile ? "12px 10px" : "14px 18px",textAlign:"left",fontSize:12,fontWeight:700,color:G.t3,textTransform:"uppercase",letterSpacing:"1px",borderBottom:`1px solid ${G.border}`}}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {!safeNeeds.length && <tr><td colSpan={7} style={{padding: 18}}>No requests yet.</td></tr>}
              {safeNeeds.map(n=>(
                <tr key={n.id} style={{transition:"background 0.15s"}}
                  onMouseEnter={e=>e.currentTarget.style.background="#F8FAFC"}
                  onMouseLeave={e=>e.currentTarget.style.background=""}>
                  <td style={{padding: isMobile ? "12px 10px" : "16px 18px",fontWeight:600,color:G.t1,fontSize:13.5,borderBottom:`1px solid ${G.borderLight}`}}>
                    <div style={{display:"flex",alignItems:"center",gap:8}}>
                      <MapPin size={14} color={G.t3}/>{n.location}
                    </div>
                  </td>
                  <td style={{padding: isMobile ? "12px 10px" : "16px 18px",color:G.t2,fontSize:13,borderBottom:`1px solid ${G.borderLight}`}}>{n.category}</td>
                  <td style={{padding: isMobile ? "12px 10px" : "16px 18px",color:G.t2,fontSize:13,borderBottom:`1px solid ${G.borderLight}`}}>{n.region}</td>
                  <td style={{padding: isMobile ? "12px 10px" : "16px 18px",borderBottom:`1px solid ${G.borderLight}`}}><Tag type={n.priority}>{n.priority || 'Unrated'}</Tag></td>
                  <td style={{padding: isMobile ? "12px 10px" : "16px 18px",borderBottom:`1px solid ${G.borderLight}`,minWidth:130}}>
                    <div style={{fontSize:13,color:G.t3,marginBottom:5,fontWeight:500}}>{n.assigned || 0}/{n.volunteers || 0} volunteers</div>
                    <div style={{background:G.bg,borderRadius:100,height:5,overflow:"hidden"}}>
                      <div style={{width:`${n.volunteers>0?(n.assigned/n.volunteers)*100:0}%`,background:`linear-gradient(90deg,${G.blue},${G.indigo})`,height:"100%",borderRadius:100,transition:"width 0.5s ease"}}/>
                    </div>
                  </td>
                  <td style={{padding: isMobile ? "12px 10px" : "16px 18px",borderBottom:`1px solid ${G.borderLight}`}}><Tag type={n.status}>{n.status || 'open'}</Tag></td>
                  <td style={{padding: isMobile ? "12px 10px" : "16px 18px",borderBottom:`1px solid ${G.borderLight}`}}>
                    {n.status!=="resolved" && <button style={{...css.btn("primary",true),padding:"6px 14px",fontSize:12, minHeight: 44}} onClick={()=>onNav("volunteers",n.id)} aria-label={`Assign volunteers for ${n.category}`}>Assign</button>}
                    {n.status==="resolved" && <span style={{fontSize:13,color:G.greenDark,fontWeight:700,display:"flex",alignItems:"center",gap:4}}><CheckCircle2 size={14}/>Done</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
