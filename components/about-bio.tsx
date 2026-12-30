const linkStyle = "underline decoration-ink/20 underline-offset-4 transition-colors hover:decoration-ink/40 focus-visible:decoration-ink/40";

export function AboutBio() {
  return (
    <div className="site-column flex flex-col gap-5 px-4 text-[16px] leading-6 tracking-[0.01em] text-ink md:text-[15px]">
      <p>
        I currently lead design at{" "}
        <a href="https://prax.io" target="_blank" rel="noreferrer" className={linkStyle}>Prax Industries</a>.{" "}
        Working on a diverse range of software, AI agents, and hardware for
        physical industries. Some of the products I&apos;ve helped build include
        Prism, ChatPLC, and more.
      </p>
      <p>
        My love for design started in 2015, when I began selling graphic designs
        on Shutterstock. In 2020, I discovered product design. From 2021 to 2024,
        I worked at <a href="https://caura.com" target="_blank" rel="noreferrer" className={linkStyle}>Caura</a>,
        a startup building a mobile app to help drivers better
        manage their vehicle, where I ended up leading product and design.
      </p>
      <p>
        After leaving Caura, I explored building my own products under my own
        design studio, called Visual Binary. In mid-2026, I decided I wanted to
        be back working on important products with an ambitious team, which
        brings me to where I am today.
      </p>
      <p>
        In my spare time I love running, producing songs, and making videos.
      </p>
      <p>I currently live in London.</p>
    </div>
  );
}
