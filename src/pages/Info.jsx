import BrandMark from '../components/BrandMark';
import { CONTACT_URL, ROUTES, navigateLink } from '../seo/routes';

const content = {
  about: [
    ['Community coordination', 'Needlink AI helps NGOs organise field reports, prioritise local needs and match available volunteers to requests.'],
    ['Explore the workspace', 'Choose Try Demo on the sign-in page to explore example requests. Sign in with your organisation’s account to work with your own records.'],
  ],
  terms: [
    ['Using Needlink', 'Use your organisation’s account only with its permission. Keep sign-in details private and sign out on shared devices.'],
    ['Reports and volunteer details', 'Only submit information you are authorised to share. Check details for accuracy and avoid including sensitive personal information in reports. Use fictional information in the demo.'],
    ['Decisions in the field', 'Predictions, matches and scores are estimates. Confirm availability and local conditions with your team before assigning work. Contact local emergency services directly for urgent assistance.'],
  ],
  privacy: [
    ['Account information', 'Firebase Authentication handles sign-in and password resets. Needlink stores your name, organisation name and organisation type in Firestore under the account email.'],
    ['Workspace records', 'Reports can include locations, descriptions and priorities. Volunteer records can include names, skills, availability and task assignments. These records help the organisation match people to requests and monitor progress.'],
    ['Browser storage', 'The app uses browser storage for account sessions, preferences and offline report snapshots. Signing out may leave cached reports on this device. Clear site data after using a shared computer.'],
    ['Connected services', 'Depending on configuration, Google Maps and Firebase Analytics may receive browser and usage information. AI features may send prompts, reports or volunteer details to the configured analysis service. Avoid sharing sensitive details.'],
    ['Demo workspace', 'Sample records and edits stay in memory until you leave the demo or refresh. Maps, weather and analytics may still make network requests. Use fictional data only.'],
  ],
};

export default function Info({ page, onNav, signedIn }) {
  const back = signedIn ? 'landing' : 'portal';
  return <main className="auth-shell auth-register">
    <article className="auth-content">
      <BrandMark />
      <h1>{ROUTES[page].title.split(' | ')[0]}</h1>
      {page !== 'about' && <p><b>Draft for review</b></p>}
      {content[page].map(([heading, text]) => <section key={heading} style={{ marginTop: 22 }}>
        <h2 style={{ fontSize: 17 }}>{heading}</h2><p>{text}</p>
      </section>)}
      <p style={{ margin: '24px 0' }}>For questions or data requests, <a href={CONTACT_URL} target="_blank" rel="noopener noreferrer">contact the developer</a>.</p>
      <a href={ROUTES[back].path} onClick={e => navigateLink(e, onNav, back)}>{signedIn ? 'Back to home' : 'Back to sign in'}</a>
    </article>
  </main>;
}
