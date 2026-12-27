import Head from "next/head";
import { useCallback, useEffect, useRef, useState } from "react";
import { SITE_URL } from "@/lib/site";
import { Button } from "./fields";
import { ExperienceForm, ProjectForm } from "./forms";

async function request(query, change) {
  const res = await fetch(
    `/api/edit${query}`,
    change && {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(change),
    },
  );
  const result = await res.json();
  if (!res.ok) throw new Error(result.error);
  return result;
}

const toSlug = (title) =>
  title
    .normalize("NFD")
    .toLowerCase()
    .replace(/[\u0300-\u036f'’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// Drops the blank lines that are handy while typing.
const tidy = ({ data, body }) => {
  const lines = (list) => list?.map((l) => l.trim()).filter(Boolean);
  if (body !== undefined) return { data, body };
  return {
    data: {
      ...data,
      jobs: data.jobs?.map((job) => ({ ...job, points: lines(job.points) })),
      more: lines(data.more),
    },
  };
};

const formatDate = (date) =>
  new Date(date).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });

const Badge = ({ color, children }) => (
  <span className={`rounded-full px-2 py-0.5 text-xs ${color}`}>
    {children}
  </span>
);

const Badges = ({ live, draft, changed }) => (
  <span className="flex flex-wrap gap-1">
    {live ? (
      <Badge color="bg-green-100 text-green-800">Live</Badge>
    ) : (
      <Badge color="bg-gray-200 text-gray-700">Not on site</Badge>
    )}
    {draft && <Badge color="bg-amber-100 text-amber-900">Draft</Badge>}
    {changed && !draft && (
      <Badge color="bg-blue-100 text-blue-800">Local copy differs</Badge>
    )}
  </span>
);

function Versions({ item, viewing, onView, onRestore }) {
  if (!item?.versions.length)
    return (
      <p className="text-sm text-gray-600">
        No versions yet. One is saved every time you publish.
      </p>
    );
  return (
    <ol className="space-y-2">
      {item.versions.map((version) => (
        <li
          key={version.id}
          className={`rounded border p-3 ${
            viewing === version.id ? "border-black" : "border-gray-200"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <time dateTime={version.publishedAt} className="text-sm font-medium">
              {formatDate(version.publishedAt)}
            </time>
            {version.id === item.current && (
              <Badge color="bg-green-100 text-green-800">Current</Badge>
            )}
          </div>
          <p className="mt-1 text-sm text-gray-600">{version.title}</p>
          <p className="mt-1 break-all font-mono text-xs text-gray-400">
            {version.file}
          </p>
          <div className="mt-2 flex gap-2">
            <Button onClick={() => onView(version)}>Preview</Button>
            <Button onClick={() => onRestore(version)}>
              Edit this version
            </Button>
          </div>
        </li>
      ))}
    </ol>
  );
}

export default function Editor() {
  const [list, setList] = useState({ entries: [], pictures: [] });
  const [open, setOpen] = useState(null); // { name, isNew, slug, autoSlug }
  const [entry, setEntry] = useState(null);
  const [saved, setSaved] = useState(null); // entry as last saved, as JSON
  const [version, setVersion] = useState(null); // { id, publishedAt, entry }
  const [tab, setTab] = useState("edit");
  const [view, setView] = useState("page");
  const [phone, setPhone] = useState(false);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState(null); // { bad, text, items, link }
  const frame = useRef(null);

  const item = list.entries.find(({ name }) => name === open?.name);
  const isProject = open && open.name !== "experience.json";
  const dirty = entry !== null && JSON.stringify(entry) !== saved;
  const slug = open?.isNew ? open.slug : item?.slug;

  // Runs one request at a time and shows what went wrong, if anything.
  const run = async (label, task) => {
    setBusy(label);
    setMessage(null);
    try {
      await task();
    } catch (error) {
      setMessage({ bad: true, text: error.message });
    } finally {
      setBusy("");
    }
  };
  const refresh = useCallback(async () => setList(await request("")), []);
  const load = (next) => {
    setEntry(next);
    setSaved(JSON.stringify(next));
    setVersion(null);
  };

  useEffect(() => {
    run("Loading…", refresh);
  }, [refresh]);

  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (event) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const mayLeave = () =>
    !dirty || window.confirm("Leave without saving your changes?");

  const openEntry = (name) => {
    if (!mayLeave()) return;
    run("Opening…", async () => {
      const next = await request(`?name=${encodeURIComponent(name)}`);
      setOpen({ name });
      setTab("edit");
      setView("page");
      load(next);
    });
  };

  const startNew = () => {
    if (!mayLeave()) return;
    const orders = list.entries.map(({ order }) => order ?? 0);
    setOpen({ name: null, isNew: true, slug: "", autoSlug: true });
    setTab("edit");
    setView("page");
    setMessage(null);
    load({
      data: { order: Math.max(0, ...orders) + 1, title: "", color: "#bae6fd" },
      body: "",
    });
  };

  const edit = (next) => {
    setVersion(null);
    setEntry(next);
    if (open.isNew && open.autoSlug)
      setOpen({ ...open, slug: toSlug(next.data.title || "") });
  };

  const send = (action) => {
    if (open.isNew && !open.slug) throw new Error("Add a title first.");
    const name = open.isNew ? `projects/${open.slug}.md` : open.name;
    return request("", {
      action,
      name,
      isNew: open.isNew,
      entry: tidy(entry),
    }).then((result) => ({ ...result, name }));
  };

  // Gives back the picture's /images/ path, or nothing if it didn't work.
  const upload = async (file) => {
    let path;
    await run("Adding picture…", async () => {
      const res = await fetch(
        `/api/picture?name=${encodeURIComponent(file.name)}`,
        { method: "POST", body: file },
      );
      const result = await res.json();
      if (!res.ok) throw new Error(result.error);
      await refresh();
      path = result.path;
    });
    return path;
  };

  const save = () =>
    run("Saving…", async () => {
      const { name } = await send("save");
      setOpen({ name });
      load(tidy(entry));
      await refresh();
      setMessage({ text: "Draft saved on this computer." });
    });

  const publish = () => {
    const title = isProject ? entry.data.title || "this project" : "Experience";
    if (!window.confirm(`Publish "${title}" to the live site?`)) return;
    run("Publishing…", async () => {
      const result = await send("publish");
      if (result.problems) {
        setMessage({
          bad: true,
          text: "Not published yet:",
          items: result.problems,
        });
        return;
      }
      setOpen({ name: result.name });
      load(tidy(entry));
      await refresh();
      const page = result.name.match(/^projects\/(.+)\.md$/)?.[1];
      setMessage({
        text: result.changed
          ? "Published. The live site will update within a couple of minutes."
          : "This exact version is already live.",
        link:
          SITE_URL +
          (page
            ? entry.data.external
              ? "/"
              : `/things/done/${page}`
            : "/experience"),
      });
    });
  };

  const discard = () => {
    if (!window.confirm("Delete this draft? This can't be undone.")) return;
    run("Deleting…", async () => {
      await request("", { action: "discard", name: open.name });
      const next = await request("");
      setList(next);
      if (next.entries.some(({ name }) => name === open.name))
        load(await request(`?name=${encodeURIComponent(open.name)}`));
      else {
        setOpen(null);
        setEntry(null);
      }
      setMessage({ text: "Draft deleted." });
    });
  };

  const takeDown = () => {
    if (!window.confirm(`Take "${item.title}" off the live site?`)) return;
    run("Removing…", async () => {
      await request("", { action: "unpublish", name: open.name });
      await refresh();
      setMessage({
        text: "Taken off the site. It's kept as a draft, with its versions.",
      });
    });
  };

  const fetchVersion = ({ id }) =>
    request(`?name=${encodeURIComponent(open.name)}&version=${id}`);
  const viewVersion = (v) =>
    run("Opening…", async () =>
      setVersion({ ...v, entry: await fetchVersion(v) }),
    );
  const restoreVersion = (v) => {
    if (dirty && !window.confirm("Replace your unsaved changes?")) return;
    run("Opening…", async () => {
      setEntry(await fetchVersion(v));
      setVersion(null);
      setTab("edit");
      setMessage({
        text: `Loaded the version from ${formatDate(v.publishedAt)}. Publish to put it back on the site.`,
      });
    });
  };

  // Cmd+S or Ctrl+S saves a draft.
  const saveRef = useRef(null);
  saveRef.current = dirty && !busy ? save : null;
  useEffect(() => {
    const onKey = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key === "s") {
        event.preventDefault();
        saveRef.current?.();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Send the preview whatever is being edited, or the version being looked at.
  const shown = version?.entry ?? entry;
  const sendPreview = useRef(null);
  sendPreview.current = () => {
    if (!shown || !frame.current) return;
    const card = { ...shown.data, name: open.name, slug: slug || "new" };
    const others = list.entries.filter(
      ({ name, live, slug: other }) => live && other && name !== open.name,
    );
    frame.current.contentWindow.postMessage(
      {
        type: "preview",
        view: isProject ? view : "experience",
        entry: isProject ? { ...shown, data: { ...shown.data, slug } } : shown,
        cards: isProject
          ? [...others, card]
              .map((c) => ({ ...c, title: c.title || "Untitled", img: c.img || "" }))
              .sort((a, b) => a.order - b.order)
          : [],
      },
      window.location.origin,
    );
  };
  useEffect(() => sendPreview.current());
  useEffect(() => {
    const onReady = ({ origin, data }) => {
      if (origin === window.location.origin && data?.type === "ready")
        sendPreview.current();
    };
    window.addEventListener("message", onReady);
    return () => window.removeEventListener("message", onReady);
  }, []);

  const tabClass = (on) =>
    `border-b-2 px-1 pb-1 text-sm ${on ? "border-black font-medium" : "border-transparent text-gray-500 hover:text-black"}`;

  return (
    <div className="flex h-screen flex-col bg-white text-gray-900">
      <Head>
        <title>{`${dirty ? "• " : ""}Editor`}</title>
        <meta name="robots" content="noindex" />
      </Head>

      <header className="flex h-14 shrink-0 items-center gap-3 border-b px-4">
        <h1 className="mr-auto font-display text-xl">Site editor</h1>
        <span role="status" className="text-sm text-gray-500">
          {busy || (dirty ? "Unsaved changes" : "")}
        </span>
        {item?.draft && (
          <Button danger disabled={!!busy} onClick={discard}>
            Delete draft
          </Button>
        )}
        {item?.live && item.slug && (
          <Button danger disabled={!!busy || dirty} onClick={takeDown}>
            Take off site
          </Button>
        )}
        <Button disabled={!entry || !!busy || !dirty} onClick={save}>
          Save draft
        </Button>
        <Button primary disabled={!entry || !!busy} onClick={publish}>
          Publish
        </Button>
      </header>

      {(list.error || message) && (
        <div
          role="alert"
          className={`flex items-start gap-4 border-b px-4 py-2 text-sm ${
            message?.bad || (!message && list.error)
              ? "bg-red-50 text-red-800"
              : "bg-green-50 text-green-900"
          }`}
        >
          <div className="mr-auto">
            {message?.text ?? list.error}{" "}
            {message?.link && (
              <a
                className="underline"
                href={message.link}
                target="_blank"
                rel="noreferrer"
              >
                View it
              </a>
            )}
            {message?.items && (
              <ul className="list-disc pl-5">
                {message.items.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
            )}
          </div>
          {message && (
            <button
              type="button"
              className="underline"
              onClick={() => setMessage(null)}
            >
              Dismiss
            </button>
          )}
        </div>
      )}

      <div className="flex min-h-0 flex-1">
        <nav
          aria-label="Content"
          className="w-60 shrink-0 overflow-y-auto border-r bg-gray-50 p-3"
        >
          <Button className="mb-3 w-full" disabled={!!busy} onClick={startNew}>
            + New project
          </Button>
          <ul className="space-y-1">
            {list.entries.map((e) => (
              <li key={e.name}>
                <button
                  type="button"
                  disabled={!!busy}
                  aria-current={open?.name === e.name}
                  className={`w-full rounded border-l-4 p-2 text-left text-sm ${
                    open?.name === e.name ? "bg-white shadow" : "hover:bg-white"
                  }`}
                  style={{ borderColor: e.color || "#d1d5db" }}
                  onClick={() => openEntry(e.name)}
                >
                  <span className="mb-1 block font-serif">{e.title}</span>
                  <Badges {...e} />
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {!entry ? (
          <p className="m-auto text-gray-500">
            Choose something to edit, or start a new project.
          </p>
        ) : (
          <>
            <section
              aria-label="Edit"
              className="flex w-[30rem] shrink-0 flex-col border-r"
            >
              <div className="flex gap-4 border-b px-4 pt-3">
                <button
                  type="button"
                  className={tabClass(tab === "edit")}
                  onClick={() => {
                    setTab("edit");
                    setVersion(null);
                  }}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className={tabClass(tab === "versions")}
                  onClick={() => setTab("versions")}
                >
                  Versions ({item?.versions.length ?? 0})
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-4">
                {tab === "versions" ? (
                  <Versions
                    item={item}
                    viewing={version?.id}
                    onView={viewVersion}
                    onRestore={restoreVersion}
                  />
                ) : isProject ? (
                  <ProjectForm
                    entry={entry}
                    slug={slug}
                    onSlug={
                      open.isNew
                        ? (next) =>
                            setOpen({ ...open, slug: next, autoSlug: false })
                        : null
                    }
                    pictures={list.pictures}
                    onUpload={upload}
                    onChange={edit}
                  />
                ) : (
                  <ExperienceForm entry={entry} onChange={edit} />
                )}
              </div>
            </section>

            <section
              aria-label="Preview"
              className="flex min-w-0 flex-1 flex-col bg-gray-100"
            >
              <div className="flex items-end gap-4 border-b bg-white px-4 pt-3">
                {isProject &&
                  [
                    ["page", "Page"],
                    ["home", "Homepage cards"],
                  ].map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      className={tabClass(view === id)}
                      onClick={() => setView(id)}
                    >
                      {label}
                    </button>
                  ))}
                <span className="mr-auto pb-1 text-sm text-gray-500">
                  {version
                    ? `Version from ${formatDate(version.publishedAt)}`
                    : isProject && view === "page" && entry.data.external
                      ? "The card links straight out, so this page won't exist"
                      : ""}
                </span>
                <button
                  type="button"
                  aria-pressed={phone}
                  className={tabClass(phone)}
                  onClick={() => setPhone(!phone)}
                >
                  Phone size
                </button>
              </div>
              <iframe
                ref={frame}
                title="Preview"
                src="/edit-preview"
                className={`min-h-0 flex-1 bg-white ${
                  phone ? "mx-auto my-4 w-[375px] rounded border shadow" : "w-full"
                }`}
              />
            </section>
          </>
        )}
      </div>
    </div>
  );
}
