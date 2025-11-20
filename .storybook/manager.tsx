import React from "react";
import {
  addons,
  type API,
  types,
  useStorybookState,
} from "storybook/manager-api";
import {
  IconButton,
  TooltipLinkList,
  WithTooltip,
} from "storybook/internal/components";

const ADDON_ID = "index-switcheroo";
const TOOL_ID = `${ADDON_ID}/switcher`;

const IndexSwitcher = ({ api }: { api: API }) => {
  const [activeIndex, setActiveIndex] = React.useState<"default" | "alt">(
    "default",
  );
  const { internal_index: index } = useStorybookState();

  React.useEffect(() => {
    if (index) {
      api.setIndex({
        ...index,
        entries: Object.fromEntries(
          Object.entries(index.entries).map(([k, v]) => [
            k,
            { ...v, id: v.id.endsWith(":alt") ? v.id.slice(0, -4) : v.id },
          ]),
        ),
      });
    }
  }, [index]);

  React.useEffect(() => {
    api.experimental_setFilter(ADDON_ID, (idx) => {
      const isAlt = idx.title.startsWith("Alt/");
      return activeIndex === "alt" ? isAlt : !isAlt;
    });
  }, [activeIndex]);

  return (
    <WithTooltip
      placement="bottom"
      tooltip={({ onHide }) => (
        <TooltipLinkList
          links={(["default", "alt"] as const).map((idx) => ({
            key: idx,
            id: idx,
            title: idx,
            active: idx === activeIndex,
            onClick() {
              setActiveIndex(idx);
              onHide();
            },
          }))}
        />
      )}
    >
      <IconButton title="Switch index">{activeIndex}</IconButton>
    </WithTooltip>
  );
};

addons.register(ADDON_ID, (api) => {
  addons.add(TOOL_ID, {
    type: types.TOOL,
    title: "Index Switcher",
    render: () => <IndexSwitcher api={api} />,
  });
});
