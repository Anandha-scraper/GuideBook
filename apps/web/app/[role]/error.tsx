'use client';
export default function ErrorPage({ reset }: { reset: () => void }) { return <section className="standalone-state"><h1>Your workspace could not load.</h1><p>Your last saved data is preserved. Check your connection and try again.</p><button className="button primary" onClick={reset}>Try again</button></section>; }
