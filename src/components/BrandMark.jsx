import { Handshake } from 'lucide-react';

export default function BrandMark({ size = 40 }) {
  return <span aria-hidden="true" style={{
    width: size, height: size, flexShrink: 0, display: 'inline-grid', placeItems: 'center',
    borderRadius: size * 0.28, background: 'linear-gradient(135deg,#2563eb,#634ae2)', color: 'white',
  }}><Handshake size={Math.round(size * 0.59)} strokeWidth={1.9} /></span>;
}
