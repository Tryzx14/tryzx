"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { profile, links, projects } from "../config";

const VERSION = "1.0.0";
const PROMPT = "C:\\Tryzx>";
const ART = String.raw` _____ ______   _______  __
|_   _|  _ \ \ / /__  /\ \/ /
  | | | |_) \ V /  / /  \  /
  | | |  _ < | |  / /_  /  \
  |_| |_| \_\|_| /____|/_/\_\ `;
const BOOT = ["Initialisation du système…", "Chargement du profil…", "Préparation de l’intégration Discord…", "Chargement des projets…", "Système prêt."];

const HELP: [string, string][] = [
  ["help", "Liste des commandes"], ["about", "Présentation"], ["projects", "Tous les projets"],
  ["project", "Détail : /project <nom>"], ["discord", "Présence et serveur"], ["youtube", "Chaîne et dernières vidéos"],
  ["github", "Profil et dépôts"], ["socials", "Réseaux sociaux"], ["contact", "Me contacter"],
  ["whoami", "Qui est Tryzx ?"], ["status", "État des intégrations"], ["date", "Date du jour"],
  ["banner", "Bannière d’accueil"], ["theme", "Thème clair ou sombre"], ["sound", "Activer ou couper les sons"], ["clear", "Effacer l’écran"],
];

const A = ({ href, children }: { href: string; children?: ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer">{children ?? href}</a>
);
const val = (v: string | string[]) => (v.length ? (Array.isArray(v) ? v.join(", ") : v) : <span className="dim">à compléter</span>);
const Table = ({ rows }: { rows: [string, ReactNode][] }) => (
  <dl>{rows.map(([k, v], i) => [<dt key={"k" + i}>{k}</dt>, <dd key={"v" + i}>{v}</dd>])}</dl>
);
const Banner = () => (
  <><pre aria-label="TRYZX">{ART}</pre>Bienvenue sur le terminal de Tryzx.<br />
    <span className="dim">Tapez /help pour afficher les commandes disponibles.</span></>
);

function Remote({ name, render, done }: { name: string; render: (d: any) => ReactNode; done: () => void }) {
  const [d, set] = useState<any>(null);
  useEffect(() => {
    fetch(`/api/${name}`).then((r) => r.json()).catch(() => ({ ok: false, reason: "réseau indisponible" })).then(set);
  }, [name]);
  useEffect(() => { if (d) done(); }, [d]); // eslint-disable-line react-hooks/exhaustive-deps
  return d ? <>{render(d)}</> : <span className="dim">Chargement <span className="cursor" /></span>;
}

const STATUS: Record<string, string> = { online: "En ligne", idle: "Absent", dnd: "Ne pas déranger", offline: "Hors ligne" };

const discord = (d: any) => (
  <>
    {d.ok ? (
      <>
        {d.avatar && <img className="avatar" src={d.avatar} alt="Avatar Discord" />}
        <Table rows={[["Utilisateur", d.username], ["Statut", STATUS[d.status] ?? d.status],
          ["Activité", d.activity ?? "Aucune"], ["Jeu / application", d.game ?? "Aucun"]]} />
      </>
    ) : <p>Présence Discord indisponible ({d.reason}).</p>}
    <p>{d.invite ? <A href={d.invite}>Rejoindre le serveur Discord</A> : <span className="dim">Invitation au serveur à configurer.</span>}</p>
  </>
);

const youtube = (d: any) =>
  !d.ok ? <p>Vidéos indisponibles ({d.reason}). <A href={links.youtube}>Voir la chaîne YouTube</A></p> : (
    <>
      {d.avatar && <img className="avatar" src={d.avatar} alt="" />}
      <h2><A href={links.youtube}>{d.name}</A></h2>
      {d.subscribers != null && <p>{d.subscribers.toLocaleString("fr-FR")} abonnés</p>}
      {d.videos.map((v: any) => (
        <div className="row" key={v.url}>
          {v.thumb && <img src={v.thumb} alt="" loading="lazy" />}
          <div><A href={v.url}>{v.title}</A><br /><span className="dim">{new Date(v.date).toLocaleDateString("fr-FR")}</span></div>
        </div>
      ))}
    </>
  );

const github = (d: any) =>
  !d.ok ? <p>GitHub indisponible ({d.reason}). <A href={`https://github.com/${links.githubUser}`}>Voir le profil</A></p> : (
    <>
      {d.avatar && <img className="avatar" src={d.avatar} alt="" />}
      <h2><A href={d.url}>{d.name}</A></h2>
      {d.repos.length ? <Table rows={d.repos.map((r: any) => [r.language ?? "—",
        <><A href={r.url}>{r.name}</A>{r.description && <div className="dim">{r.description}</div>}</>] as [string, ReactNode])} /> : <p>Aucun dépôt public.</p>}
    </>
  );

function run(cmd: string, arg: string, done: () => void): ReactNode {
  switch (cmd) {
    case "help": return <Table rows={HELP.map(([c, t]) => ["/" + c, t])} />;
    case "about": return <Table rows={[["Pseudo", profile.name], ["Description", val(profile.bio)], ["Intérêts", val(profile.interests)],
      ["Compétences", val(profile.skills)], ["Technologies", val(profile.technologies)], ["En ce moment", val(profile.now)]]} />;
    case "whoami": return <p>{profile.name} — {val(profile.bio)}</p>;
    case "projects": return projects.length
      ? <Table rows={projects.map((p) => [p.slug, `${p.name} [${p.status}]`])} />
      : <p>Aucun projet publié pour le moment.</p>;
    case "project": {
      if (!arg) return <p>Usage : /project &lt;nom&gt;</p>;
      const p = projects.find((x) => [x.slug, x.name].some((n) => n.toLowerCase() === arg.toLowerCase()));
      if (!p) return <p>Projet introuvable : « {arg} ». Tapez /projects pour voir la liste.</p>;
      return <>
        {p.image && <img className="avatar" src={p.image} alt={`Logo ${p.name}`} />}
        <h2>{p.name}</h2>
        <Table rows={[["Statut", p.status], ["Description", p.description], ["Technologies", p.technologies.join(", ")],
          ["Développement", val(p.notes ?? "")],
          ...(p.url ? [["Site", <A key="u" href={p.url} />] as [string, ReactNode]] : []),
          ...(p.repo ? [["Code source", <A key="r" href={p.repo} />] as [string, ReactNode]] : [])]} />
      </>;
    }
    case "discord": return <Remote name="discord" render={discord} done={done} />;
    case "youtube": return <Remote name="youtube" render={youtube} done={done} />;
    case "github": return <Remote name="github" render={github} done={done} />;
    case "socials": return <Table rows={[
      ["YouTube", <A key="y" href={links.youtube} />],
      ["GitHub", <A key="g" href={`https://github.com/${links.githubUser}`} />],
      ["Discord", "tapez /discord"],
      ...links.others.map((o) => [o.name, <A key={o.url} href={o.url} />] as [string, ReactNode])]} />;
    case "contact": return profile.email
      ? <p>E-mail : <a href={`mailto:${profile.email}`}>{profile.email}</a></p>
      : <p>Aucune adresse e-mail publiée. Voir /socials.</p>;
    case "status": return <>
      <p>Site : opérationnel</p>
      {["discord", "youtube", "github"].map((s) => (
        <div key={s}><Remote name={s} done={done} render={(d) => <>{s} : {d.ok ? "connecté" : `indisponible (${d.reason})`}</>} /></div>
      ))}
    </>;
    case "date": return <p>{new Date().toLocaleDateString("fr-FR", { dateStyle: "full" })}</p>;
    case "banner": return <Banner />;
    default: return <p>Commande inconnue : « {cmd} »<br />Tapez /help pour afficher les commandes disponibles.</p>;
  }
}

export default function Terminal() {
  const [step, setStep] = useState(0);
  const [typed, setTyped] = useState(0);
  const [log, setLog] = useState<{ id: number; cmd: string; out: ReactNode }[]>([]);
  const [input, setInput] = useState("");
  const [sound, setSound] = useState(false);
  const [time, setTime] = useState("");
  const history = useRef<string[]>([]);
  const pos = useRef(0);
  const nextId = useRef(0);
  const field = useRef<HTMLInputElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const audio = useRef<AudioContext | null>(null);
  const booting = step < BOOT.length;

  // Les sons ne démarrent qu'après /sound, donc après un geste de l'utilisateur.
  const beep = (freq: number, ms = 25, on = sound) => {
    if (!on) return;
    const a = (audio.current ??= new AudioContext());
    const o = a.createOscillator(), g = a.createGain();
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.025, a.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + ms / 1000);
    o.connect(g).connect(a.destination);
    o.start(); o.stop(a.currentTime + ms / 1000);
  };

  // Garde le début d'une longue sortie visible.
  const scroll = () => requestAnimationFrame(() => {
    const s = screen.current, last = s?.querySelector<HTMLElement>(".entry:last-of-type");
    if (s && last) s.scrollTop = Math.min(last.offsetTop - s.offsetTop, s.scrollHeight - s.clientHeight);
    else if (s) s.scrollTop = 0;
  });

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setStep(BOOT.length);
    const tick = () => setTime(new Date().toLocaleTimeString("fr-FR"));
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!booting) return;
    const line = BOOT[step];
    const t = setTimeout(() => {
      if (typed < line.length) setTyped(typed + 2);
      else { setStep(step + 1); setTyped(0); }
    }, typed < line.length ? 16 : 120);
    return () => clearTimeout(t);
  }, [step, typed, booting]);

  useEffect(() => {
    if (!booting) { field.current?.focus({ preventScroll: true }); return; }
    const skip = () => setStep(BOOT.length);
    addEventListener("keydown", skip);
    return () => removeEventListener("keydown", skip);
  }, [booting]);

  useEffect(() => { scroll(); }, [log]);

  function submit(raw: string) {
    const line = raw.trim();
    setInput("");
    if (!line) return;
    history.current.push(line);
    pos.current = history.current.length;
    const [head, ...rest] = line.split(/\s+/);
    const cmd = head.replace(/^\//, "").toLowerCase();
    if (cmd === "clear") return setLog([]);
    let out: ReactNode;
    if (cmd === "theme") {
      const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
      document.documentElement.dataset.theme = next;
      try { localStorage.theme = next; } catch {}
      out = <p>Thème {next === "light" ? "clair" : "sombre"} activé.</p>;
    } else if (cmd === "sound") {
      setSound(!sound);
      beep(660, 120, !sound);
      out = <p>Sons {sound ? "désactivés" : "activés"}.</p>;
    } else {
      out = run(cmd, rest.join(" "), scroll);
      beep(HELP.some(([c]) => c === cmd) ? 520 : 160, 70);
    }
    setLog((l) => [...l, { id: nextId.current++, cmd: line, out }]);
  }

  const options = input.startsWith("/project ")
    ? projects.map((p) => "/project " + p.slug)
    : HELP.map(([c]) => "/" + c);
  const matches = input ? options.filter((o) => o.startsWith(input.toLowerCase())) : [];

  function onKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      pos.current = Math.max(0, Math.min(history.current.length, pos.current + (e.key === "ArrowUp" ? -1 : 1)));
      setInput(history.current[pos.current] ?? "");
    } else if (e.key === "Tab" && !e.shiftKey && matches.length && matches[0] !== input) {
      e.preventDefault();
      setInput(matches[0]);
    } else if (e.key.length === 1) beep(900, 12);
  }

  return (
    <main onClick={() => booting && setStep(BOOT.length)}>
      <header><span>tryzx@tryzx.dev</span><span>Terminal v{VERSION}</span></header>
      <div className="screen" ref={screen} role="log" aria-live="polite"
        onClick={(e) => { if (!(e.target as HTMLElement).closest("a") && !getSelection()?.toString() && matchMedia("(pointer:fine)").matches) field.current?.focus(); }}>
        {booting ? (
          <>
            {BOOT.slice(0, step).map((l) => <p key={l}>{l}</p>)}
            <p>{BOOT[step].slice(0, typed)}<span className="cursor" /></p>
            <p className="dim">Appuyez sur une touche ou touchez l’écran pour passer.</p>
          </>
        ) : (
          <>
            <div className="entry"><Banner /></div>
            {log.map((e) => (
              <div className="entry" key={e.id}>
                <div><span className="dim">{PROMPT}</span> {e.cmd}</div>
                <div className="out">{e.out}</div>
              </div>
            ))}
            <form className="prompt" onSubmit={(e) => { e.preventDefault(); submit(input); }}>
              <label className="dim" htmlFor="cmd">{PROMPT}</label>
              <input id="cmd" ref={field} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={onKey}
                autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} enterKeyHint="send" />
            </form>
            {matches.length > 0 && matches[0] !== input && <p className="dim">Tab : {matches.slice(0, 4).join("  ")}</p>}
          </>
        )}
      </div>
      {!booting && (
        <nav className="chips" aria-label="Commandes suggérées">
          {["help", "about", "projects", "discord", "youtube", "github", "theme"].map((c) => (
            <button key={c} onClick={() => submit("/" + c)}>/{c}</button>
          ))}
        </nav>
      )}
      <footer><span>● {booting ? "Démarrage" : "Prêt"}</span><span className="host">tryzx.dev</span><span>{time}</span></footer>
    </main>
  );
}
