import { G, css } from '../styles/theme';

export default function Tag({type, children}) {
  const map = {
    urgent: [G.redLight, "#b91c1c"], medium: [G.amberLight, G.amberDark],
    low: [G.greenLight, G.greenDark], active: [G.blueLight, G.blue],
    resolved: ["#F0FDF4","#047857"], processing: [G.amberLight,G.amberDark],
    done: ["#F0FDF4","#047857"], open: ["#FFF7ED","#C2410C"],
  };
  const [bg,color] = map[type]||[G.bg,G.t2];
  return <span style={css.tag(bg,color)}>{children}</span>;
}
