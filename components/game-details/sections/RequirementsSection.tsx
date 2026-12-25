import { StoreItem, StoreRequirementSpec } from "../types";
import { EmptyState, Section } from "./Section";

const PLATFORM_NAMES: Record<number, string> = {
  1: "Windows",
  2: "macOS",
  3: "Linux / SteamOS",
};

type RequirementRow = {
  label: string;
  read: typeof readOs;
};

function readOs(s: StoreRequirementSpec): string | undefined {
  return s.os_version;
}

const ROWS: RequirementRow[] = [
  { label: "OS", read: readOs },
  { label: "Processor", read: (s) => s.processor },
  { label: "Memory", read: (s) => s.memory && `${s.memory.amount} ${s.memory.units}` },
  { label: "Graphics", read: (s) => s.graphics },
  { label: "DirectX", read: (s) => s.directx },
  { label: "Storage", read: (s) => s.storage && `${s.storage.amount} ${s.storage.units}` },
];

/** Minimum vs recommended specs, from GetItems' structured requirements. */
export function RequirementsSection({ item }: { item: StoreItem }) {
  const platforms = item.extra_details?.system_requirements?.platforms ?? [];

  return (
    <Section id="requirements" title="System requirements">
      {platforms.length === 0 ? (
        <EmptyState>No system requirements listed.</EmptyState>
      ) : (
        <div className="flex flex-col gap-6">
          {platforms.map((platform) => (
            <table key={platform.platform} className="w-full table-fixed text-sm">
              <caption className="mb-2 text-left font-medium text-foreground">
                {PLATFORM_NAMES[platform.platform] ?? "Other"}
              </caption>
              <thead>
                <tr className="text-left text-muted-foreground">
                  <th className="w-24 pb-2 font-normal" />
                  <th className="pb-2 font-normal">Minimum</th>
                  <th className="pb-2 font-normal">Recommended</th>
                </tr>
              </thead>
              <tbody>
                {ROWS.map(({ label, read }) => {
                  const min = platform.minimum && read(platform.minimum);
                  const rec = platform.recommended && read(platform.recommended);
                  if (!min && !rec) return null;
                  return (
                    <tr key={label} className="border-t border-border/60 align-top">
                      <th scope="row" className="py-2 pr-2 text-left font-normal text-muted-foreground">
                        {label}
                      </th>
                      <td className="py-2 pr-3 text-foreground/90">{min ?? "–"}</td>
                      <td className="py-2 text-foreground/90">{rec ?? "–"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ))}
        </div>
      )}
    </Section>
  );
}
