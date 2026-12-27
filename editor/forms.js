import { useRef } from "react";
import { ColorField, Field, LinesField, Rows, UploadButton } from "./fields";

export function ProjectForm({
  entry,
  slug,
  onSlug,
  pictures,
  onUpload,
  onChange,
}) {
  const { data, body } = entry;
  const textarea = useRef(null);
  const set = (key) => (value) =>
    onChange({ ...entry, data: { ...data, [key]: value } });

  // Typing can go on during an upload, so use what is there when it finishes.
  const latest = useRef(entry);
  latest.current = entry;
  const uploadThumbnail = async (file) => {
    const img = await onUpload(file);
    const now = latest.current;
    if (img) onChange({ ...now, data: { ...now.data, img } });
  };

  const insertPicture = (picture) => {
    const now = latest.current;
    const { body } = now;
    const at = textarea.current?.selectionStart ?? body.length;
    const before = body.slice(0, at).trimEnd();
    const after = body.slice(at).trimStart();
    const image = `![Describe the picture](${picture} "Caption shown under it")`;
    onChange({
      ...now,
      body: [before, image, after].filter(Boolean).join("\n\n"),
    });
  };

  return (
    <div className="space-y-4">
      <Field label="Title" value={data.title} onChange={set("title")} />
      {onSlug ? (
        <Field
          label="Address"
          hint={`/things/done/${slug || "…"} · can't be changed after saving`}
          value={slug}
          onChange={onSlug}
        />
      ) : (
        <p className="text-sm text-gray-600">/things/done/{slug}</p>
      )}
      <Field
        label="Summary"
        hint="One sentence, shown under the title"
        lines={2}
        value={data.summary}
        onChange={set("summary")}
      />
      <Field
        label="Details"
        hint="Where, when, tools"
        lines={2}
        value={data.meta}
        onChange={set("meta")}
      />
      <div className="grid grid-cols-[1fr_7rem_5rem] gap-3">
        <div>
          <Field
            label="Thumbnail"
            hint="Square works best"
            list="pictures"
            value={data.img}
            onChange={set("img")}
          />
          <div className="mt-1">
            <UploadButton onFile={uploadThumbnail}>
              Upload thumbnail…
            </UploadButton>
          </div>
        </div>
        <ColorField label="Color" value={data.color} onChange={set("color")} />
        <Field
          label="Order"
          type="number"
          value={data.order}
          onChange={(value) =>
            set("order")(value === "" ? undefined : Number(value))
          }
        />
      </div>
      <datalist id="pictures">
        {pictures.map((picture) => (
          <option key={picture} value={picture} />
        ))}
      </datalist>
      <Rows
        label="Links"
        one="link"
        items={data.links}
        blank={{ label: "", url: "" }}
        onChange={set("links")}
      >
        {(link, change) => (
          <div className="grid grid-cols-2 gap-2">
            <Field
              label="Label"
              value={link.label}
              onChange={(label) => change({ label })}
            />
            <Field
              label="Address"
              value={link.url}
              onChange={(url) => change({ url })}
            />
          </div>
        )}
      </Rows>
      <Field
        label="Outside link"
        hint="Optional. The card goes here instead of to a page"
        placeholder="https://"
        value={data.external}
        onChange={set("external")}
      />
      <div>
        <div className="flex items-end justify-between">
          <label htmlFor="body" className="text-sm font-medium">
            Write-up
            <span className="ml-2 text-xs font-normal text-gray-500">
              Markdown
            </span>
          </label>
          <span className="ml-auto mr-2">
            <UploadButton
              onFile={async (file) => {
                const picture = await onUpload(file);
                if (picture) insertPicture(picture);
              }}
            >
              Upload picture…
            </UploadButton>
          </span>
          <select
            aria-label="Insert a picture"
            className="rounded border border-gray-300 bg-white px-1 py-0.5 text-xs"
            value=""
            onChange={(event) => insertPicture(event.target.value)}
          >
            <option value="">Insert picture…</option>
            {pictures.map((picture) => (
              <option key={picture} value={picture}>
                {picture.replace("/images/", "")}
              </option>
            ))}
          </select>
        </div>
        <textarea
          id="body"
          ref={textarea}
          rows={24}
          className="mt-1 w-full rounded border border-gray-300 p-3 font-mono text-sm leading-relaxed focus:border-black focus:outline-none focus:ring-1 focus:ring-black"
          value={body}
          onChange={(event) => onChange({ ...entry, body: event.target.value })}
        />
      </div>
    </div>
  );
}

const Place = ({ item, change }) => (
  <>
    <Field
      label="Title"
      value={item.title}
      onChange={(title) => change({ title })}
    />
    <Field
      label="Place"
      value={item.place}
      onChange={(place) => change({ place })}
    />
    <Field
      label="Dates"
      value={item.dates}
      onChange={(dates) => change({ dates })}
    />
  </>
);

export function ExperienceForm({ entry, onChange }) {
  const { data } = entry;
  const set = (key) => (value) => onChange({ data: { ...data, [key]: value } });
  return (
    <div className="space-y-6">
      <Rows
        label="Work"
        one="job"
        items={data.jobs}
        blank={{ title: "", place: "", dates: "", color: "#bae6fd", points: [] }}
        onChange={set("jobs")}
      >
        {(job, change) => (
          <>
            <Place item={job} change={change} />
            <LinesField
              label="Points"
              lines={6}
              value={job.points}
              onChange={(points) => change({ points })}
            />
            <ColorField
              label="Color"
              value={job.color}
              onChange={(color) => change({ color })}
            />
          </>
        )}
      </Rows>
      <Rows
        label="Education"
        one="degree"
        items={data.education}
        blank={{ title: "", place: "", dates: "" }}
        onChange={set("education")}
      >
        {(degree, change) => <Place item={degree} change={change} />}
      </Rows>
      <Rows
        label="Skills"
        one="skill group"
        items={data.skills}
        blank={{ name: "", list: "" }}
        onChange={set("skills")}
      >
        {(skill, change) => (
          <>
            <Field
              label="Name"
              value={skill.name}
              onChange={(name) => change({ name })}
            />
            <Field
              label="List"
              lines={2}
              value={skill.list}
              onChange={(list) => change({ list })}
            />
          </>
        )}
      </Rows>
      <LinesField
        label="Also"
        lines={5}
        value={data.more}
        onChange={set("more")}
      />
    </div>
  );
}
